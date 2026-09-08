// QR Code Generator, using the qrcode.js library.

const qrText = document.getElementById('qrText');
const qrGenerateBtn = document.getElementById('qrGenerateBtn');
const qrStatus = document.getElementById('qrStatus');
const qrCanvas = document.getElementById('qrCanvas');
const qrDownloadArea = document.getElementById('qrDownloadArea');

qrGenerateBtn.addEventListener('click', handleGenerate);
qrText.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleGenerate();
});

function handleGenerate() {
    if (typeof QRCode === 'undefined') {
        setStatus(qrStatus, 'QR code library failed to load. Check your internet connection and try again.', 'error');
        return;
    }

    const value = qrText.value.trim();
    if (!value) {
        setStatus(qrStatus, 'Enter some text or a URL first.', 'error');
        return;
    }

    QRCode.toCanvas(qrCanvas, value, { width: 256, margin: 2 }, (err) => {
        if (err) {
            console.error(err);
            setStatus(qrStatus, 'Could not generate a QR code for this input.', 'error');
            return;
        }

        qrCanvas.classList.remove('hidden');
        setStatus(qrStatus, 'Done!', 'success');

        qrDownloadArea.innerHTML = '';
        const link = document.createElement('a');
        link.href = qrCanvas.toDataURL('image/png');
        link.download = 'qrcode.png';
        link.textContent = 'Download PNG';
        link.className = 'download-link';
        qrDownloadArea.appendChild(link);
    });
}
