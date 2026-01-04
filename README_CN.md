# SuperCopy - 局域网剪贴板同步

<div align="center">

<img src="public/logo.svg" width="128" height="128" alt="SuperCopy Logo">

# SuperCopy - 局域网剪贴板同步

**轻量级局域网剪贴板同步工具**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-green.svg)](https://nodejs.org/)
[![Socket.io](https://img.shields.io/badge/Socket.io-4.x-black.svg)](https://socket.io/)

[**English Documentation**](README.md)

</div>

---

**SuperCopy** 是一款极简的局域网剪贴板同步工具。它允许您在电脑和手机之间无缝同步文本内容，无需安装额外 App，只需手机浏览器即可使用。

### ✨ 核心功能
*   **双向同步**：电脑复制，手机即时显示；手机发送，电脑自动写入剪贴板。
*   **图片同步**：支持电脑到手机的图片同步（截图或复制图片），手机可直接预览和下载。
*   **历史记录**：自动保存最近 50 条剪贴板记录，支持一键回溯。
*   **智能处理**：内置“去除空行”等文本处理工具，提升办公效率。
*   **无需 App**：基于 Web 技术，任何现代浏览器（iOS Safari, Android Chrome 等）均可访问。
*   **极简设计**：玻璃拟态风格（Glassmorphism）UI，深色模式，不仅好用，而且好看。

### 🎯 使用场景
*   **跨设备验证码**: 电脑接收短信验证码，直接复制同步到手机 App 填写。
*   **素材传输**: 电脑上截图或保存的图片，秒传到手机发朋友圈或小红书。
*   **文本接力**: 电脑浏览网页看到好文章，复制后在手机上无缝继续阅读或分享。
*   **开发调试**: 移动端开发时，快速将复杂的测试 Token 或 URL 发送到手机。

### 🚀 快速开始

#### 环境要求
*   Node.js (v18 或更高版本)
*   电脑和手机连接在同一局域网（Wi-Fi）下

#### 安装运行

1.  **克隆项目**
    ```bash
    git clone https://github.com/yourusername/supercopy.git
    cd supercopy
    ```

2.  **安装依赖**
    ```bash
    npm install
    ```

3.  **启动服务**
    ```bash
    npm start
    ```

4.  **手机访问**
    *   服务启动后，控制台会输出访问地址（例如 `http://192.168.1.100:3456`）。
    *   在手机浏览器打开该地址即可。

---

## 🛠 技术栈

*   **后端**: Node.js, Express, Socket.io, Clipboardy, PowerShell (用于图片同步)
*   **前端**: HTML5, Vanilla CSS (Glassmorphism), Vanilla JS

## 📄 许可证

本项目采用 [MIT License](LICENSE) 许可证。

---

**作者**：大可搞IT | 公众号：大可搞IT
