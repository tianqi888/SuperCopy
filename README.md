# SuperCopy

<div align="center">

<img src="public/logo.svg" width="128" height="128" alt="SuperCopy Logo">

# SuperCopy

**A Lightweight LAN Clipboard Synchronization Tool**  

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org/)
[![Socket.io](https://img.shields.io/badge/Socket.io-4.x-black.svg)](https://socket.io/)

[**中文文档**](README_CN.md)

</div>

---

**SuperCopy** is a minimalist LAN clipboard synchronization tool. It enables seamless text syncing between your PC and mobile devices without installing any native apps—just use your mobile browser.

### ✨ Features
*   **Bi-directional Sync**: Copy on PC, view immediately on phone; Send from phone, write automatically to PC clipboard.
*   **Image Sync**: Supports PC-to-Mobile image synchronization (screenshots/copied images).
*   **History Log**: Keeps the last 50 clipboard items for easy access.
*   **Smart Tools**: Built-in text utilities like "Remove Empty Lines" to boost productivity.
*   **No App Required**: Web-based solution, compatible with any modern browser (iOS Safari, Android Chrome, etc.).
*   **Sleek Design**: Modern UI with Glassmorphism style and Dark Mode support.

### 🎯 Use Cases
*   **OTP Sync**: Receive SMS verification codes on PC and sync to mobile instantly.
*   **Social Sharing**: Screenshot on PC and send to phone for Instagram/TikTok posting.
*   **Seamless Reading**: Copy interesting articles on PC and continue reading on the go.
*   **Dev Testing**: Quickly send long URLs or Auth Tokens from PC to mobile test devices.

### 🚀 Quick Start

#### Prerequisites
*   Node.js (v18 or higher)
*   Devices connected to the same LAN (Wi-Fi)

#### Installation

1.  **Clone Repo**
    ```bash
    git clone https://github.com/yourusername/supercopy.git
    cd supercopy
    ```

2.  **Install Dependencies**
    ```bash
    npm install
    ```

3.  **Start Server**
    ```bash
    npm start
    ```

4.  **Access**
    *   The console will display the access URL (e.g., `http://192.168.1.100:3456`) after startup.
    *   Open this URL in your mobile browser.

---

## 🛠 Tech Stack

*   **Backend**: Node.js, Express, Socket.io, Clipboardy, PowerShell (for Image Sync)
*   **Frontend**: HTML5, Vanilla CSS (Glassmorphism), Vanilla JS

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

**Author**: 大可搞IT | WeChat Official Account: 大可搞IT
