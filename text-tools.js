// Text Tools: live stats, case conversion, Base64 encode/decode.

const textToolsInput = document.getElementById('textToolsInput');
const textStats = document.getElementById('textStats');
const textToolsStatus = document.getElementById('textToolsStatus');

textToolsInput.addEventListener('input', updateStats);
updateStats();

function updateStats() {
    const value = textToolsInput.value;
    const chars = value.length;
    const words = value.trim() === '' ? 0 : value.trim().split(/\s+/).length;
    const lines = value === '' ? 0 : value.split('\n').length;
    textStats.textContent = `${chars} characters · ${words} words · ${lines} lines`;
}

document.getElementById('btnUpper').addEventListener('click', () => {
    textToolsInput.value = textToolsInput.value.toUpperCase();
    updateStats();
});

document.getElementById('btnLower').addEventListener('click', () => {
    textToolsInput.value = textToolsInput.value.toLowerCase();
    updateStats();
});

document.getElementById('btnTitle').addEventListener('click', () => {
    textToolsInput.value = textToolsInput.value.replace(/\w\S*/g, (word) =>
        word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
    );
    updateStats();
});

document.getElementById('btnSentence').addEventListener('click', () => {
    const lower = textToolsInput.value.toLowerCase();
    textToolsInput.value = lower.replace(/(^\s*\w|[.!?]\s+\w)/g, (match) => match.toUpperCase());
    updateStats();
});

document.getElementById('btnB64Encode').addEventListener('click', () => {
    try {
        textToolsInput.value = toBase64(textToolsInput.value);
        setStatus(textToolsStatus, 'Encoded to Base64.', 'success');
        updateStats();
    } catch (err) {
        setStatus(textToolsStatus, 'Could not encode this text.', 'error');
    }
});

document.getElementById('btnB64Decode').addEventListener('click', () => {
    try {
        textToolsInput.value = fromBase64(textToolsInput.value);
        setStatus(textToolsStatus, 'Decoded from Base64.', 'success');
        updateStats();
    } catch (err) {
        setStatus(textToolsStatus, 'This doesn’t look like valid Base64.', 'error');
    }
});

document.getElementById('btnTextCopy').addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(textToolsInput.value);
        setStatus(textToolsStatus, 'Copied to clipboard.', 'success');
    } catch (err) {
        setStatus(textToolsStatus, 'Could not copy — your browser may not allow clipboard access here.', 'error');
    }
});

document.getElementById('btnTextClear').addEventListener('click', () => {
    textToolsInput.value = '';
    updateStats();
    setStatus(textToolsStatus, '');
});

// Base64 helpers that are safe for non-ASCII (unicode) text, unlike raw btoa/atob.
function toBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    bytes.forEach((b) => { binary += String.fromCharCode(b); });
    return btoa(binary);
}

function fromBase64(b64) {
    const binary = atob(b64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
}
