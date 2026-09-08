// JSON Formatter: validate, beautify, minify.

const jsonInput = document.getElementById('jsonInput');
const jsonStatus = document.getElementById('jsonStatus');

document.getElementById('jsonFormatBtn').addEventListener('click', () => {
    try {
        const parsed = JSON.parse(jsonInput.value);
        jsonInput.value = JSON.stringify(parsed, null, 2);
        setStatus(jsonStatus, 'Valid JSON — formatted.', 'success');
    } catch (err) {
        setStatus(jsonStatus, `Invalid JSON: ${err.message}`, 'error');
    }
});

document.getElementById('jsonMinifyBtn').addEventListener('click', () => {
    try {
        const parsed = JSON.parse(jsonInput.value);
        jsonInput.value = JSON.stringify(parsed);
        setStatus(jsonStatus, 'Valid JSON — minified.', 'success');
    } catch (err) {
        setStatus(jsonStatus, `Invalid JSON: ${err.message}`, 'error');
    }
});

document.getElementById('jsonCopyBtn').addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(jsonInput.value);
        setStatus(jsonStatus, 'Copied to clipboard.', 'success');
    } catch (err) {
        setStatus(jsonStatus, 'Could not copy — your browser may not allow clipboard access here.', 'error');
    }
});

document.getElementById('jsonClearBtn').addEventListener('click', () => {
    jsonInput.value = '';
    setStatus(jsonStatus, '');
});
