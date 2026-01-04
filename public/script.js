const socket = io();

// UI Elements
const statusIndicator = document.getElementById('status-indicator');
const pcContentDiv = document.getElementById('pc-content');
const btnCopy = document.getElementById('btn-copy');
const mobileInput = document.getElementById('mobile-input');
const btnSend = document.getElementById('btn-send');
const toast = document.getElementById('toast');

let currentPcText = '';
let currentPcType = 'text';

// Status Handling
socket.on('connect', () => {
    statusIndicator.classList.remove('offline');
    statusIndicator.classList.add('online');
});

socket.on('disconnect', () => {
    statusIndicator.classList.remove('online');
    statusIndicator.classList.add('offline');
});

// Receive Clip from PC
socket.on('clip-update', (data) => {
    // Determine format: old string format or new object format
    let type = 'text';
    let text = '';

    if (typeof data === 'string') {
        text = data;
    } else if (data && typeof data === 'object') {
        type = data.type;
        text = data.content;
    }

    console.log('Received clip:', type);
    currentPcText = text; // Keep raw content even if image base64
    currentPcType = type;

    if (!text) {
        pcContentDiv.innerHTML = '<span class="placeholder">（空）</span>';
    } else {
        if (type === 'image') {
            pcContentDiv.innerHTML = `<img src="${text}" class="clip-image" alt="Clipboard Image" />`;
        } else {
            pcContentDiv.textContent = text;
        }
    }

    // Highlight update
    pcContentDiv.style.backgroundColor = 'rgba(56, 189, 248, 0.2)';
    setTimeout(() => {
        pcContentDiv.style.backgroundColor = 'rgba(15, 23, 42, 0.6)'; // reset to dark
    }, 500);
});

// Receive History from Server
socket.on('history-update', (history) => {
    const historyList = document.getElementById('history-list');
    historyList.innerHTML = ''; // Clear current

    if (!history || history.length === 0) {
        historyList.innerHTML = '<div class="empty-history">暂无记录</div>';
        return;
    }

    history.forEach((text, index) => {
        const item = document.createElement('div');
        item.className = 'history-item ripple';

        let displayContent = '';
        let isImage = false;

        if (text.startsWith('data:image')) {
            displayContent = `<div class="history-thumb-container" style="display:flex; justify-content:center; background:#1e293b; padding:4px; border-radius:4px;"><img src="${text}" style="max-height: 80px; max-width:100%; object-fit:contain;" /></div>`;
            isImage = true;
        } else {
            // Escape HTML to prevent injection
            displayContent = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
        }

        item.innerHTML = `
            <div class="history-text">${displayContent}</div>
            <div class="history-meta">
                <span>#${index + 1}</span>
                <span>${isImage ? '点击下载' : '点击复制'}</span>
            </div>
        `;

        item.addEventListener('click', () => {
            // Copy logic reused
            if (isImage) {
                // If clicking history image, just load it into view or download
                // For simplicity, load into view
                currentPcText = text;
                currentPcType = 'image';
                pcContentDiv.innerHTML = `<img src="${text}" class="clip-image" alt="Clipboard Image" />`;
                showToast('已加载图片，请点击大按钮下载');
            } else {
                copyToClipboard(text);
            }
        });

        historyList.appendChild(item);
    });
});

async function copyToClipboard(text) {
    if (!text) return;
    try {
        await navigator.clipboard.writeText(text);
        showToast('已复制!');
    } catch (err) {
        // Fallback
        const textArea = document.createElement("textarea");
        textArea.value = text;
        document.body.appendChild(textArea);
        textArea.select();
        try {
            document.execCommand('copy');
            showToast('已复制 (Fallback)!');
        } catch (err) {
            console.error('Copy failed', err);
            showToast('复制失败');
        }
        document.body.removeChild(textArea);
    }
}

// Copy to Phone Clipboard (Or Download Image)
btnCopy.addEventListener('click', async () => {
    if (!currentPcText) {
        showToast('内容为空');
        return;
    }

    // Check if it's an image (base64)
    if (currentPcType === 'image' || currentPcText.startsWith('data:image')) {
        // Try to write to clipboard if secure context, else download
        try {
            const response = await fetch(currentPcText);
            const blob = await response.blob();

            // Try Async Clipboard API (Image)
            // Note: This often requires HTTPS or localhost context on mobile
            let clipboardWritten = false;

            if (navigator.clipboard && navigator.clipboard.write) {
                try {
                    // PNG must be supported
                    await navigator.clipboard.write([
                        new ClipboardItem({
                            [blob.type]: blob
                        })
                    ]);
                    showToast('图片已复制!');
                    clipboardWritten = true;
                } catch (e) {
                    console.log('Clipboard write failed, fallback to download', e);
                }
            }

            if (!clipboardWritten) {
                // Fallback: Trigger Download
                const a = document.createElement('a');
                a.href = currentPcText;
                a.download = `clip_${Date.now()}.png`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                showToast('已下载图片(长按保存)');
            }

        } catch (err) {
            console.error('Image handling failed', err);
            showToast('图片处理失败');
        }
        return;
    }

    // Text Copy Logic
    copyToClipboard(currentPcText);
});


// Send to PC
btnSend.addEventListener('click', () => {
    const text = mobileInput.value;
    if (text) {
        socket.emit('client-clip', text);
        showToast('已发送到电脑!');
        mobileInput.value = ''; // clear after send
    } else {
        showToast('请输入内容');
    }
});

// Remove Empty Lines
const btnRemoveEmpty = document.getElementById('btn-remove-empty');
btnRemoveEmpty.addEventListener('click', () => {
    if (!currentPcText || currentPcType === 'image') return;

    // Split by new line, filter out empty or whitespace only lines, then join
    const lines = currentPcText.split(/\r?\n/);
    const cleanedLines = lines.filter(line => line.trim() !== '');
    const newText = cleanedLines.join('\n'); // Join with single newline

    if (newText !== currentPcText) {
        currentPcText = newText;
        pcContentDiv.textContent = currentPcText; // Update UI
        // Optional: Notify visuals
        pcContentDiv.style.backgroundColor = 'rgba(34, 197, 94, 0.2)'; // Success Green
        setTimeout(() => {
            pcContentDiv.style.backgroundColor = 'rgba(15, 23, 42, 0.6)';
        }, 500);
        showToast('已去除空行');
    } else {
        showToast('无需处理');
    }
});

// Clear History
const btnClearHistory = document.getElementById('btn-clear-history');
btnClearHistory.addEventListener('click', () => {
    if (confirm('确定要清空所有历史记录吗？')) {
        socket.emit('clear-history');
        showToast('历史记录已清空');
    }
});

let toastTimeout;
function showToast(msg) {
    if (toastTimeout) clearTimeout(toastTimeout);

    toast.textContent = msg;
    toast.classList.remove('hidden');

    toastTimeout = setTimeout(() => {
        toast.classList.add('hidden');
    }, 2000);
}
