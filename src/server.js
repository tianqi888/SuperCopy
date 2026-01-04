import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import clipboardy from 'clipboardy';
import ip from 'ip';
import qrcode from 'qrcode-terminal';
import path from 'path';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = createServer(app);
const io = new Server(server);

const PORT = 3456;

// Host static files from public directory
app.use(express.static(path.join(__dirname, '../public')));

let lastClip = '';

const MAX_HISTORY = 50;
let history = [];

function updateHistory(text) {
    // Remove if already exists to move to top
    history = history.filter(item => item !== text);
    // Add to top
    history.unshift(text);
    // Limit size
    if (history.length > MAX_HISTORY) {
        history.pop();
    }
}



// PowerShell script to get clipboard content (Text or Image Base64)
// Force UTF-8 encoding for Output
const psScript = `
$OutputEncoding = [System.Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName System.Windows.Forms
$clip = [System.Windows.Forms.Clipboard]
if ($clip::ContainsText()) {
    Write-Output ("TEXT:" + $clip::GetText())
} elseif ($clip::ContainsImage()) {
    $img = $clip::GetImage()
    $ms = New-Object System.IO.MemoryStream
    $img.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    $base64 = [Convert]::ToBase64String($ms.ToArray())
    Write-Output ("IMAGE:" + $base64)
} else {
    Write-Output "NONE"
}
`;

// PowerShell script for Image ONLY (optimized)
const psImageScript = `
$OutputEncoding = [System.Console]::OutputEncoding = [System.Text.Encoding]::UTF8
Add-Type -AssemblyName System.Windows.Forms
$clip = [System.Windows.Forms.Clipboard]
if ($clip::ContainsImage()) {
    $img = $clip::GetImage()
    $ms = New-Object System.IO.MemoryStream
    $img.Save($ms, [System.Drawing.Imaging.ImageFormat]::Png)
    $base64 = [Convert]::ToBase64String($ms.ToArray())
    Write-Output ('IMAGE:' + $base64)
} else {
    Write-Output "NONE"
}
`;

// Function to read clipboard safely
async function checkClipboard() {
    try {
        // 1. Try Text First (Fast & Cheap)
        let textClip = '';
        try {
            textClip = await clipboardy.read();
        } catch (e) {
            // If clipboard access fails, assume empty
        }

        // Critical Logic:
        // If textClip returns something valid (non-empty), we TREAT IT AS TEXT CONTENT.
        // We only proceed to Image Check if textClip is empty or null, 
        // OR if the current lastClip is ALREADY an image (to detect if it changed back to text or different image)

        const isLastClipImage = typeof lastClip === 'string' && lastClip.startsWith('data:image');

        if (textClip && textClip.trim().length > 0) {
            // We have valid text.
            if (textClip !== lastClip) {
                lastClip = textClip;
                updateHistory(lastClip);
                console.log('Clipboard updated from PC (Text):', lastClip.substring(0, 50) + '...');
                io.emit('clip-update', { type: 'text', content: lastClip });
                io.emit('history-update', history);
            }
            // If text is same as last, do nothing. Return.
            return;
        }

        // 2. If text is empty, it MIGHT be an image.
        // OR it might just be empty.
        // If lastClip was an image, and now text is empty, it's consistent. We check if image changed.
        // If lastClip was text ("abc"), and now text is empty, user might have cleared clipboard OR copied image.
        // So we MUST check image.

        // Use EncodedCommand to avoid all quoting/escaping issues
        const scriptBuffer = Buffer.from(psImageScript, 'utf16le');
        const scriptBase64 = scriptBuffer.toString('base64');
        const command = `powershell -NoProfile -Sta -ExecutionPolicy Bypass -EncodedCommand ${scriptBase64}`;

        exec(command, { maxBuffer: 1024 * 1024 * 50, encoding: 'utf8' }, (err, stdout, stderr) => {
            if (err) {
                // console.error('PS Image Check Error:', err);
                return;
            }
            const output = stdout.trim();

            if (output.startsWith('IMAGE:')) {
                const base64Content = 'data:image/png;base64,' + output.substring(6);

                if (base64Content !== lastClip) {
                    lastClip = base64Content;
                    updateHistory(base64Content);

                    console.log('Clipboard updated from PC (Image)', base64Content.substring(0, 20) + '...');
                    io.emit('clip-update', { type: 'image', content: base64Content });
                    io.emit('history-update', history);
                }
            } else if (output === 'NONE') {
                // Clipboard is truly empty or contains file handles/unsupported
                // If we previously had something, and now we have nothing, update to empty?
                // For now, let's keep the last clip visible rather than clearing it automatically
                // unless user explicitly expects sync deletion.
            }
        });

    } catch (err) {
        console.error('Check Clipboard Error:', err);
    }
}


// Polling interval can be increased as PS execution is heavier
setInterval(checkClipboard, 2000);

io.on('connection', (socket) => {
    console.log('A user connected');

    // Send the current clipboard content and history on connect
    // Convert lastClip string to object format if it was initialized empty
    const initData = typeof lastClip === 'string' && lastClip.startsWith('data:image')
        ? { type: 'image', content: lastClip }
        : { type: 'text', content: lastClip };

    socket.emit('clip-update', initData);
    socket.emit('history-update', history);


    // Handle incoming clipboard content from client (Mobile -> PC)
    socket.on('client-clip', async (data) => {
        if (data && data !== lastClip) {
            console.log('Received clip from client:', data.substring(0, 50) + '...');
            try {
                await clipboardy.write(data);
                lastClip = data;
                updateHistory(lastClip);
                // Broadcast to others
                socket.broadcast.emit('clip-update', data);
                io.emit('history-update', history);
            } catch (err) {
                console.error('Failed to write to PC clipboard:', err);
            }
        }
    });

    // Clear history handler
    socket.on('clear-history', () => {
        history = [];
        io.emit('history-update', history);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});

server.listen(PORT, () => {
    const localIp = ip.address();
    const url = `http://${localIp}:${PORT}`;

    console.log('\n==================================================');
    console.log(`🚀 SuperCopy Server Running!`);
    console.log(`👉 Access on your specific device: ${url}`);
    console.log('==================================================\n');

    // Generate QR Code for easy access
    qrcode.generate(url, { small: true });
});
