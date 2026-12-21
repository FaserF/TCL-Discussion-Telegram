# Administration Guide

<div id="auth-gate" style="display:none; text-align:center; padding: 60px 20px; background: rgba(255,255,255,0.02); border-radius: 20px; border: 1px solid rgba(255,255,255,0.1); margin: 20px 0;">
    <div style="font-size: 3rem; margin-bottom: 20px;">🔒</div>
    <h2 style="margin-bottom: 10px;">Restricted Access</h2>
    <p style="opacity: 0.8; margin-bottom: 30px;">This page is reserved for community administrators.<br>Please sign in with your official Telegram account.</p>

    <div style="display: flex; justify-content: center; margin-bottom: 20px;">
        <script async src="https://telegram.org/js/telegram-widget.js?22"
            data-telegram-login="tcl_group_mgmt_bot"
            data-size="large"
            data-onauth="onTelegramAuth(user)"
            data-request-access="write"></script>
    </div>
</div>

<div id="admin-content" style="display:none" markdown="1">

!!! caution "Privacy Warning"
    This website is hosted on GitHub Pages. While this page is protected by a login gate, the **source code** of this page is public in the [GitHub Repository](https://github.com/FaserF/TCL-Discussion-Telegram/blob/main/docs/administration.md). Do not store sensitive passwords or private keys directly in this file.

This page is for community administrators and moderators. It explains how to manage the dynamic parts of the TCL Firmware Hub, such as the announcement banner.

## :material-bullhorn: Managing the Announcement Banner

We use a GitHub Actions workflow to update the news banner without touching the code. This ensures even non-developers can push critical updates.

### 1. Triggering the Update

1.  Go to the **[GitHub Actions Tab](https://github.com/FaserF/TCL-Discussion-Telegram/actions/workflows/update-news.yml)**.

2.  Click the **"Run workflow"** button on the right.

3.  Fill in the fields:
    *   **Show Banner?**: Uncheck to hide the banner.
    *   **Banner Text**: The message to display. (e.g., "New V562 Firmware is out!")
    *   **Link URL**: Optional. Link to the Telegram post or download.
    *   **Date Override**: Use `YYYY-MM-DD` if you want to push a message with a specific timestamp.

### 2. How it works

* When you click "Run", the workflow updates `docs/assets/news.json`.

* The website fetches this file instantly for every visitor.

* **Persistence:** If a user clicks "Close" on the banner, they won't see it again until you change the **Date**. The modern `banner.js` uses `localStorage` to remember the dismissal status based on the date string.

---

## :material-database-edit: Maintaining Chipsets

If a new TV model or chipset is released:

1.  Open `docs/chipsets.md` in the GitHub editor.

2.  Add the new entry to the **Mapping Table**.

3.  Commit the changes. The site will rebuild automatically in ~2 minutes.

---

## :material-security: Safety & Community Reports

* **Scam Alerts:** If a new Telegram scam and targeting the group is reported, use the **Banner** (see above) to push a warning immediately.
* **Broken Links:** If the `@FirmwareTCLbot` is down or links are broken, update the banner to inform users while the dev team works on a fix.

---

## :material-robot-confused: Rose Bot Administration

The **Rose Bot** (@MissRose_bot) is our primary automation tool for moderation, filters, and welcome messages. This section explains how admins can interact with and configure the bot.

### 1. Connecting to the Bot

To manage group settings privately or via the web dashboard, you must first connect your account:

1.  **Start the Bot:** Message [@MissRose_bot](https://t.me/MissRose_bot) and press `/start`.
2.  **Request Connection:** In the **TCL Discussion Group**, type `/connect`.
3.  **Confirm:** Rose will send you a PM with a button to confirm the connection. Once connected, you can send commands to her PM instead of the group, keeping the chat clean.

### 2. Management via Private Message (Recommended)

While you can use commands in the group, we recommend managing settings via Private Messages to keep the public chat clean:

1.  Use the `/connect` command as described above.
2.  Once connected, you can send any configuration command (like `/filter` or `/setwelcome`) directly to Rose's PM.
3.  The bot will apply those settings to the TCL Discussion Group automatically.

### 3. Core Admin Commands

Here are the most common commands you'll need. You can find the full documentation at [missrose.org](https://missrose.org/guide/).

| Command | Purpose | Official Guide |
| :--- | :--- | :--- |
| `/rules` | View or edit the group rules. | [Rules Guide](https://missrose.org/guide/rules/) |
| `/setwelcome` | Update the randomized welcome msg. | [Notes/Welcome](https://missrose.org/guide/notes/) |
| `/filter` | Add a new keyword trigger. | [Filters Guide](https://missrose.org/guide/filters/) |
| `/locks` | View or modify locked media/message types. | [Locks Guide](https://missrose.org/guide/locks/) |
| `/antiflood` | View or adjust flood control limits. | [Antiflood Guide](https://missrose.org/guide/antiflood/) |
| `/config` | Access the general bot configuration. | [General Setup](https://missrose.org/guide/getting-started/) |
| `/adminlist` | See all authorized group admins. | — |

### 4. Active Bot Settings & Rules

*   **Group Rules:**
    1. Group language is English
    2. Search for a download link by using the „search button“ in the top
    3. If asking for help provide your TV chipset + version or full firmware
    4. Prefer to use the search function before posting issues/questions
    5. No spamming, swear words, insulting or advertising is allowed
*   **Anti-Flood:** 7 messages limit -> 15-minute temporary mute (`tmute 900`).
*   **Warns Limit:** 3 warns -> Ban.
*   **Active Locks:** `anonchannel`, `bot`, `button`, `cashtag`, `command`, `contact`, `externalreply`, `invitelink`, `location`.

!!! important "Avoid Chat Spam"
    Whenever possible, use the **Web Dashboard** or **Private Messages** to Rose for configuration. Only use commands in the main group for testing or immediate moderation actions.

---

## :material-robot: Telegram Welcome Message (Randomized)

Copy this entire block. The `%%%` markers allow the bot to pick a random variation each time a new member joins.

```text
/setwelcome
Welcome to {chatname}, {username}! 🚀✨

Before posting read [this pinned message](https://t.me/tclupdates_discussion/273156).

📍 **Your Journey Starts Here:**
- 🛠 [Installation Guides](https://FaserF.github.io/TCL-Discussion-Telegram/guides)
- 🧠 [Chipset & Platform Database](https://FaserF.github.io/TCL-Discussion-Telegram/chipsets)
- 🔓 [Rooting & Custom ROMs](https://FaserF.github.io/TCL-Discussion-Telegram/rooting)

🛡 **STAY SAFE:** Admins and Mods will **NEVER** PM you to sell anything. Protect yourself by reading our [Safety Guide](https://FaserF.github.io/TCL-Discussion-Telegram/safety).

⚠️ **English Only** | 🔍 **Search Before Asking**

[Open Documentation Hub](buttonurl://https://FaserF.github.io/TCL-Discussion-Telegram/)
[Updates Channel](buttonurl://https://t.me/tclupdates)
[Firmware Bot](buttonurl://@FirmwareTCLbot)
%%%
Hey {username}, welcome aboard {chatname}! 👋🏻

We're glad to have you here! Before posting read [this pinned message](https://t.me/tclupdates_discussion/273156).

Before you dive in:
- 📖 [Help & FAQ](https://FaserF.github.io/TCL-Discussion-Telegram/faq/)
- ⚙️ [Update Notes](https://FaserF.github.io/TCL-Discussion-Telegram/guides)

🗣 **Note:** This group is English-only.
🔍 **Pro Tip:** Millions of questions have been answered—use the search button first!

[Documentation Hub & FAQ](buttonurl://https://FaserF.github.io/TCL-Discussion-Telegram/faq/)
[Check Updates](buttonurl://https://t.me/tclupdates)
[Firmware Bot](buttonurl://@FirmwareTCLbot)
%%%
Greetings {username}! Welcome to {chatname}. 🎉

Looking for the latest firmware or technical support? Before posting read [this pinned message](https://t.me/tclupdates_discussion/273156).

🌟 **Quick Links:**
- [Firmware Installation Masterclass](https://FaserF.github.io/TCL-Discussion-Telegram/guides)
- [Official Safety & Anti-Scam Guide](https://FaserF.github.io/TCL-Discussion-Telegram/safety)

Remember: This is an English-only community. Please use the search function before posting new questions.

[Visit Documentation Hub](buttonurl://https://FaserF.github.io/TCL-Discussion-Telegram/)
[Join Channel](buttonurl://https://t.me/tclupdates)
[Firmware Bot](buttonurl://@FirmwareTCLbot)
```

---

## :material-filter-variant: Rose Bot Filters

Use these commands to set up automatic responses for common questions. We use Rose's multi-trigger syntax to keep the group clean.

**How to use:** Copy and paste these blocks directly into the Telegram group.

### 1. Firmware & Update Assistance

Triggers when people ask about versions, changelogs, where to find software, or "can I update" questions.

```text
/filter ("is my tv software outdated?", "where to look for firmware", "where to look for software", "where i can download", "software update for", "latest firmware", "latest version", "latest update", "what changes", "last update", "patch notes", "what is new", "change log", "what's new", changelog, "can i update", "any new update", "soft update", "new sw", "sw version", "firmware link", "google tv update", "android tv update")
Looking for the latest firmware or wondering if your TV is up to date? 🚀

Check our **Firmware Database** for all chipsets and current versions. Also, keep an eye on the **Updates Channel** for real-time notifications.

[Open Firmware Database](buttonurl://https://FaserF.github.io/TCL-Discussion-Telegram/chipsets/)
[Join Updates Channel](buttonurl://https://t.me/tclupdates)
[Use Firmware Bot](buttonurl://@FirmwareTCLbot)
```

### 2. Installation & USB Troubleshooting

Triggers for flashing, upgrading, and common USB recognition issues.

```text
/filter ("how to install", "how to upgrade", "issues installing", "no file on usb", "how to flash", "flash firmware", "update via usb", "usb update", "install firmware", "how to update", "usb not found", "file not found")
Need help installing a firmware update? 🛠

Whether you are using a Local Update (OTA) or an IMG file, our **Installation Masterclass** covers all steps and common pitfalls (like "no file found").

[Installation Guide](buttonurl://https://FaserF.github.io/TCL-Discussion-Telegram/guides/)
[Troubleshooting FAQ](buttonurl://https://FaserF.github.io/TCL-Discussion-Telegram/faq/)
```

### 3. Downgrading & Shop Reset

Triggers for safety-critical operations like rolling back or resetting specialized modes.

```text
/filter (downgrade, "down grade", "reset shop", "shop reset", "go back to old", "roll back", "rollback", "previous version")
Thinking about downgrading your software? ⚠️

Downgrading can be tricky and might require a **factory reset** or a **Shop Reset**. Please read our guide on how to safely return to an older version.

[Downgrade Guide](buttonurl://https://FaserF.github.io/TCL-Discussion-Telegram/faq/#how-to-downgrade)
[Shop Reset Guide](buttonurl://https://FaserF.github.io/TCL-Discussion-Telegram/reset-shop/)
```

### 4. Root, Bootloader & Custom ROMs

```text
/filter (root, "unlock bootloader", "custom rom", "rooting")
Interested in rooting your TCL TV? 🔓

Rooting allows for deeper customization but carries risks. Check our dedicated section for verified methods and warnings.

[Rooting & ROMs Guide](buttonurl://https://FaserF.github.io/TCL-Discussion-Telegram/rooting/)
```

### 5. Technical Optimizations & Features

Triggers for Performance, Gamebar, 5G Wi-Fi, and Play Store issues.

```text
/filter ("speed up", country, gamebar, 5g, "play store shortcut", "playstore", "tv slow", "tv lagging", "high ping", "factory reset", "hard reset")
Looking for specific features or optimizations? ⚡️

We have sections covering Wi-Fi issues (5G), the Gamebar feature, and tips on how to speed up your Android TV experience.

[Optimization & FAQ](buttonurl://https://FaserF.github.io/TCL-Discussion-Telegram/faq/)
```

---

### Internal Links

* [View news.json](https://github.com/FaserF/TCL-Discussion-Telegram/blob/main/docs/assets/news.json)
* [Workflow Code](https://github.com/FaserF/TCL-Discussion-Telegram/blob/main/.github/workflows/update-news.yml)

</div>
