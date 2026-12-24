import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import FlashingGuide from './pages/FlashingGuide';
import FAQ from './pages/FAQ';
import Contribute from './pages/Contribute';
import './index.css';

const THEME_STORAGE_KEY = 'faserf-theme';
const OLED_STORAGE_KEY = 'faserf-oled';

const getInitialTheme = () => {
  const stored = localStorage.getItem(THEME_STORAGE_KEY) || localStorage.getItem('theme');
  const oledStored = localStorage.getItem(OLED_STORAGE_KEY) === 'true';
  if (stored === 'oled' || (stored === 'dark' && oledStored)) return 'oled';
  if (stored === 'light' || stored === 'dark' || stored === 'auto') {
    return stored;
  }
  return 'auto';
};

const resolveDark = (mode) => {
  if (mode === 'dark' || mode === 'oled') return true;
  if (mode === 'light') return false;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
};

const App = () => {
  const [theme, setTheme] = useState(getInitialTheme);
  const [isDark, setIsDark] = useState(() => resolveDark(theme));

  useEffect(() => {
    const root = document.documentElement;
    const isOled = theme === 'oled';
    root.setAttribute('data-faserf-theme', isOled ? 'dark' : theme);
    root.setAttribute('data-faserf-eco', 'app');

    if (isOled) {
      root.setAttribute('data-faserf-oled', 'true');
      localStorage.setItem(OLED_STORAGE_KEY, 'true');
      localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    } else {
      root.removeAttribute('data-faserf-oled');
      localStorage.setItem(OLED_STORAGE_KEY, 'false');
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    }

    const applyResolved = () => {
      const dark = resolveDark(theme);
      setIsDark(dark);
      root.classList.toggle('dark', dark);
    };

    applyResolved();

    if (theme === 'auto' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', applyResolved);
      return () => mq.removeEventListener('change', applyResolved);
    }
    return undefined;
  }, [theme]);

  const cycleTheme = () => {
    setTheme((prev) => {
      if (prev === 'light') return 'dark';
      if (prev === 'dark') return 'oled';
      if (prev === 'oled') return 'light';
      return resolveDark(prev) ? 'light' : 'dark';
    });
  };

  const resolvedTheme = isDark ? 'dark' : 'light';

  return (
    <Router>
      <div className="bg-bg text-text min-h-dvh overflow-x-clip transition-colors duration-300">
        <Navbar theme={theme} resolvedTheme={resolvedTheme} cycleTheme={cycleTheme} />
        <main>
          <Routes>
            <Route path="/" element={<Home theme={resolvedTheme} />} />
            <Route path="/guides" element={<FlashingGuide />} />
            <Route path="/faq" element={<FAQ theme={resolvedTheme} />} />
            <Route path="/contribute" element={<Contribute />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
};

export default App;
