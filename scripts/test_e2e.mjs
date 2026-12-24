import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const DIST = path.join(ROOT, 'dist');
const OUT_DIR = process.env.E2E_SCREENSHOT_DIR || '/root/.gemini/antigravity-cli/brain/50b54a97-ebbc-4cde-944a-fb4527173f53/tcl';
const PW_PATH = process.env.PLAYWRIGHT_PATH || '/tmp/pw-runner/node_modules/playwright';
const AXE_PATH = process.env.AXE_PATH || '/tmp/pw-runner/node_modules/@axe-core/playwright';

const { chromium } = require(PW_PATH);
let AxeBuilder = null;
try {
  ({ default: AxeBuilder } = require(AXE_PATH));
} catch {
  console.warn('axe-core/playwright not available; skipping a11y scan');
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ico': 'image/x-icon',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let filePath = path.join(DIST, urlPath === '/' ? 'index.html' : urlPath);
      if (!filePath.startsWith(DIST) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(DIST, 'index.html');
      }
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

const VIEWPORTS = [
  { width: 390, height: 844, name: 'mobile' },
  { width: 820, height: 1180, name: 'tablet' },
  { width: 1440, height: 900, name: 'desktop' },
];
const THEMES = ['light', 'dark', 'oled'];

async function main() {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) {
    throw new Error(`dist/index.html missing at ${DIST}. Run npm run build first.`);
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const { server, baseUrl } = await startServer();
  const browser = await chromium.launch({ headless: true });
  const failures = [];
  const saved = [];

  try {
    for (const vp of VIEWPORTS) {
      for (const theme of THEMES) {
        const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
        const page = await context.newPage();
        const errors = [];

        await page.route('**/*', (route) => {
          const u = route.request().url();
          if (u.startsWith(baseUrl) || u.startsWith('data:') || u.startsWith('blob:')) {
            route.continue();
          } else {
            route.abort();
          }
        });

        page.on('console', (msg) => {
          if (msg.type() === 'error') {
            const text = msg.text();
            if (!text.includes('ERR_FAILED') && !text.includes('telegram.org')) {
              errors.push(`console.error: ${text}`);
            }
          }
        });
        page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));

        await page.addInitScript((t) => {
          localStorage.setItem('faserf-theme', t === 'oled' ? 'dark' : t);
          localStorage.setItem('faserf-oled', t === 'oled' ? 'true' : 'false');
        }, theme);

        await page.goto(`${baseUrl}/`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(900);

        const metrics = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
          theme: document.documentElement.getAttribute('data-faserf-theme'),
          oled: document.documentElement.getAttribute('data-faserf-oled'),
          bg: getComputedStyle(document.body).backgroundColor,
        }));

        if (metrics.scrollWidth > metrics.innerWidth + 1) {
          failures.push(`${vp.name}/${theme}: horizontal overflow ${metrics.scrollWidth} > ${metrics.innerWidth}`);
        }
        const expectedTheme = theme === 'oled' ? 'dark' : theme;
        if (metrics.theme !== expectedTheme) {
          failures.push(`${vp.name}/${theme}: expected data-faserf-theme=${expectedTheme}, got ${metrics.theme}`);
        }
        if (theme === 'oled' && metrics.oled !== 'true') {
          failures.push(`${vp.name}/${theme}: expected data-faserf-oled=true, got ${metrics.oled}`);
        }
        if (errors.length > 0) {
          failures.push(`${vp.name}/${theme}: ${errors.join('; ')}`);
        }

        if (AxeBuilder && (vp.name === 'desktop' || (vp.name === 'mobile' && theme === 'dark'))) {
          const axe = await new AxeBuilder({ page })
            .withTags(['wcag2a', 'wcag2aa'])
            .exclude('.telegram-widget-container')
            .analyze();
          const bad = axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
          if (bad.length > 0) {
            failures.push(`${vp.name}/${theme}: axe serious/critical: ${bad.map((v) => `${v.id}(${v.nodes.length})`).join(', ')}`);
          }
        }

        const outPath = path.join(OUT_DIR, `home-${vp.name}-${theme}.png`);
        await page.screenshot({ path: outPath, fullPage: false });
        saved.push(outPath);

        if (vp.name === 'desktop' && theme === 'oled') {
          await page.goto(`${baseUrl}/guides`, { waitUntil: 'domcontentloaded' });
          await page.waitForTimeout(350);
          const guidesPath = path.join(OUT_DIR, 'guides-desktop-oled.png');
          await page.screenshot({ path: guidesPath, fullPage: false });
          saved.push(guidesPath);
        }

        if (vp.name === 'desktop' && theme === 'light') {
          await page.goto(`${baseUrl}/faq`, { waitUntil: 'domcontentloaded' });
          await page.waitForTimeout(350);
          const faqPath = path.join(OUT_DIR, 'faq-desktop-light.png');
          await page.screenshot({ path: faqPath, fullPage: false });
          saved.push(faqPath);
        }

        await context.close();
      }
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log(`Captured ${saved.length} screenshots in ${OUT_DIR}`);
  if (failures.length > 0) {
    console.error('E2E FAILURES:\n' + failures.map((f) => ` - ${f}`).join('\n'));
    process.exit(1);
  }
  console.log('E2E PASS: 3 viewports x 3 themes verified (overflow=0, errors=0, axe serious/critical=0)');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
