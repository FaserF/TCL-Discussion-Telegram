<!-- readme:header-start -->
<!-- ha-marketplace:exclude-start -->
<p align="center">
  <img src="https://capsule-render.vercel.app/api?type=waving&color=3b82f6&height=200&section=header&text=TCL-Discussion-Telegram&fontSize=44&fontColor=ffffff&fontAlignY=40&desc=MkDocs%20Material%20documentation%20site%20and%20automated%20TCL%20Smart%20TV%20firmware%20tracker%20with%20Tel...&descAlignY=68&descSize=18" alt="TCL-Discussion-Telegram Banner" width="100%">
</p>
<!-- ha-marketplace:exclude-end -->

# TCL-Discussion-Telegram

<!-- ha-marketplace:exclude-start -->
[![CI](https://github.com/FaserF/TCL-Discussion-Telegram/actions/workflows/ci.yml/badge.svg)](https://github.com/FaserF/TCL-Discussion-Telegram/actions/workflows/ci.yml)
[![GitHub Release](https://img.shields.io/github/v/release/FaserF/TCL-Discussion-Telegram?style=flat-square)](https://github.com/FaserF/TCL-Discussion-Telegram/releases)
[![License](https://img.shields.io/github/license/FaserF/TCL-Discussion-Telegram.svg?style=flat-square)](LICENSE)
[![Hermes Agent](https://img.shields.io/badge/managed_by-Hermes_Fleet_AI-blue.svg)](https://github.com/apps/faserf-hermes-agent)
[![Documentation](https://img.shields.io/badge/docs-Astro_Starlight-blue.svg?style=flat-square)](https://faserf.github.io/TCL-Discussion-Telegram/)
<!-- ha-marketplace:exclude-end -->

MkDocs Material documentation site and automated TCL Smart TV firmware tracker with Telegram channel broadcasts

## 🧭 Quick Links

| | | | |
| :--- | :--- | :--- | :--- |
| [📖 Docs](https://faserf.github.io/TCL-Discussion-Telegram/) | [✨ Features](#-features) | [📦 Installation](#-installation) | [❓ FAQ](https://faserf.github.io/TCL-Discussion-Telegram/faq/) |
| [🛡️ Security](SECURITY.md) | [🤝 Contributing](#-contributing) | [❤️ Support](#-support-this-project) | [📄 License](#-license) |
<!-- readme:header-end -->

<!-- readme:docs-start -->
## 📖 Documentation & Guides

> Browse the interactive documentation UI at **[https://faserf.github.io/TCL-Discussion-Telegram/](https://faserf.github.io/TCL-Discussion-Telegram/)** — featuring full-text search, dark/light mode, configuration guides, and FAQ.

[❓ FAQ](https://faserf.github.io/TCL-Discussion-Telegram/faq/) · [🛡️ Security](https://faserf.github.io/TCL-Discussion-Telegram/security/) · [📄 Administration](https://faserf.github.io/TCL-Discussion-Telegram/administration/) · [📄 Chipsets](https://faserf.github.io/TCL-Discussion-Telegram/chipsets/) · [📄 Community](https://faserf.github.io/TCL-Discussion-Telegram/community/) · [📄 Contributing](https://faserf.github.io/TCL-Discussion-Telegram/contributing/) · [📄 Contribution Ota](https://faserf.github.io/TCL-Discussion-Telegram/contribution-ota/) · [📄 Distribution](https://faserf.github.io/TCL-Discussion-Telegram/distribution/)
<!-- readme:docs-end -->

<!-- readme:custom-start -->
![TCL Firmware Logo](docs/assets/logo.png)

A modern, community-driven documentation site and automated firmware tracking platform for TCL Smart TV enthusiasts. Built with **MkDocs Material** for speed, simplicity, and ease of contribution.

---

## ⚡ Automated TCL Firmware Tracker & API

This repository features a **100% dynamic, automated TCL TV Firmware Tracking Engine** powered by official TCL FOTA upgrade servers (`huan.tv`) and official Content Delivery Networks (`cedock.com`).

- 📊 **[Live Firmware Catalog](docs/firmwares.md)**: Real-time table covering 50+ TCL TV SoC platforms with latest verified OTA releases, package sizes, compilation dates, changelogs, and direct CDN download links.
- 🤖 **[Firmware Tracking Engine (`scripts/fetch_firmwares.py`)](scripts/fetch_firmwares.py)**: Modular Python package that tracks official TCL firmware releases, performs remote package extraction, and publishes updates.
- 🗄️ **[Structured JSON Datasets (`docs/assets/firmwares.json`)](docs/assets/firmwares.json)**: Machine-readable API dataset providing verified firmware details, hardware specifications, and deep Android build metadata.

---

## 📢 Telegram Channel Broadcast Integration

When a new TV platform is discovered or a new firmware update is released, the GitHub Actions CI workflow ([`.github/workflows/firmware-tracker.yml`](.github/workflows/firmware-tracker.yml)) automatically broadcasts formatted announcement messages to the Telegram community channel.

### Configuration via GitHub Secrets:
To activate automated Telegram notifications for your fork or channel, configure the following secrets in **Settings -> Secrets and variables -> Actions**:
- `TELEGRAM_BOT_TOKEN`: The bot token obtained from `@BotFather`.
- `TELEGRAM_CHANNEL_ID`: The target Telegram channel or group ID (e.g. `@your_channel` or `-100xxxxxxxxxx`).

---

## 📖 Key Features
- **Automated Firmware Tracking**: Runs daily at 04:00 UTC (06:00 German Time) to detect new OTA updates across all platforms.
- **Deep Firmware Extraction**: Extracts authentic Android OS versions, Google TV vs. Android TV UI flavors, Security Patch dates, and build fingerprints.
- **Premium Documentation**: Step-by-step flashing guides, unbricking tutorials, and secret service menu codes.
- **Hardware Explorer**: Comprehensive [Chipset & SoC Matrix](docs/chipsets.md) matching TV models to chassis platforms.
- **Safety Centric**: Integrated anti-scam warnings and official community links.
- **Community Driven**: Direct integration with Telegram (50K+ members).

---

## 🛠 Tech Stack
- **Engine**: [MkDocs Material](https://squidfunk.github.io/mkdocs-material/) (Static Site Generator)
- **Tracker**: Python 3 Standard Library (`hashlib`, `urllib`, `xml.etree.ElementTree`, `zipfile`)
- **CI/CD**: GitHub Actions & GitHub Pages
- **Styling**: Custom CSS variables (Slate & Red Theme)

---

## 💻 Local Development
To preview the website locally on Windows, you can use the provided PowerShell script:

1. Open PowerShell in the project root.
2. Run the following command:
   ```powershell
   ./dev.ps1
   ```
   *This will automatically check for Python, install dependencies, and start the server.*

3. Open [http://127.0.0.1:8000](http://127.0.0.1:8000) in your browser.

To manually run the firmware tracker locally:
```bash
python scripts/fetch_firmwares.py
```

---

## 🤝 Contributing
We welcome contributions! The easiest way to help is to use the **"Edit this page"** button (:pencil2:) directly on the website.

If you are a developer:
1. Fork the repository.
2. Create a new branch (`git checkout -b feature/amazing-guide`).
3. Commit your changes.
4. Open a Pull Request.

---

## ⚖️ Legal Disclaimer
This project is community-run and not affiliated with **TCL Electronics**. Use all firmware at your own risk.

---
*Visit us on Telegram: [@tclupdates](https://t.me/tclupdates)*

## 🌐 Download Troubleshooting (`ERR_CONNECTION_TIMED_OUT`)
- Firmware links in [`docs/firmwares.md`](docs/firmwares.md) point directly to official TCL FOTA CDN mirrors (`eu-update.cedock.com` / `na-update.cedock.com`).
- If a link times out or is blocked by your ISP/browser: disable browser **HTTPS-Only Mode** for `cedock.com` (official URLs use plain `http://`), try a different DNS/VPN region, or check the Telegram community mirror.
<!-- readme:custom-end -->

<!-- readme:install-start -->
## 📦 Installation

```bash
git clone https://github.com/FaserF/TCL-Discussion-Telegram.git
cd TCL-Discussion-Telegram
pip install -e .
```
<!-- readme:install-end -->

<!-- readme:support-start -->
## ❤️ Support This Project

> I maintain this project in my **free time** — bug hunting, new features, and testing on real hardware. Every donation helps keep open-source projects independent and 100% free.

<div align="center">

[![GitHub Sponsors](https://img.shields.io/badge/Sponsor%20on-GitHub-%23EA4AAA?style=for-the-badge&logo=github-sponsors&logoColor=white)](https://github.com/sponsors/FaserF)&nbsp;&nbsp;
[![PayPal](https://img.shields.io/badge/Donate%20via-PayPal-%2300457C?style=for-the-badge&logo=paypal&logoColor=white)](https://paypal.me/FaserF)

</div>

More sponsorship options: [https://fabiseitz.de/sponsor.html](https://fabiseitz.de/sponsor.html)
<!-- readme:support-end -->

<!-- readme:footer-start -->
## 🤖 Autonomous Agent Commands

Interact with `faserf-hermes-agent[bot]` in issues and pull requests:

- `@faserf-hermes-agent review` — Request an on-demand automated code review.
- `@faserf-hermes-agent resolve` — Request autonomous investigation and bugfix PR generation.
- `@faserf-hermes-agent help` — Display supported commands and capabilities.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome via the [issues page](https://github.com/FaserF/TCL-Discussion-Telegram/issues).

## 📄 License

Distributed under the [MIT License](LICENSE).
<!-- readme:footer-end -->
