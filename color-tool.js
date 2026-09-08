// Color Converter: hex <-> RGB <-> HSL.

const colorPicker = document.getElementById('colorPicker');
const hexInput = document.getElementById('hexInput');
const rgbOutput = document.getElementById('rgbOutput');
const hslOutput = document.getElementById('hslOutput');
const colorStatus = document.getElementById('colorStatus');

colorPicker.addEventListener('input', () => {
    hexInput.value = colorPicker.value.toUpperCase();
    hexInput.classList.remove('invalid');
    updateOutputs(colorPicker.value);
});

hexInput.addEventListener('input', () => {
    const normalized = normalizeHex(hexInput.value);
    if (normalized) {
        hexInput.classList.remove('invalid');
        colorPicker.value = normalized;
        updateOutputs(normalized);
        setStatus(colorStatus, '');
    } else {
        hexInput.classList.add('invalid');
        setStatus(colorStatus, 'Enter a valid hex color, e.g. #3366FF', 'error');
    }
});

document.querySelectorAll('.btn-copy').forEach((btn) => {
    btn.addEventListener('click', async () => {
        const targetId = btn.dataset.copyTarget;
        const text = document.getElementById(targetId).textContent;
        try {
            await navigator.clipboard.writeText(text);
            setStatus(colorStatus, 'Copied to clipboard.', 'success');
        } catch (err) {
            setStatus(colorStatus, 'Could not copy — your browser may not allow clipboard access here.', 'error');
        }
    });
});

function normalizeHex(value) {
    let v = value.trim();
    if (!v.startsWith('#')) v = `#${v}`;
    if (/^#[0-9a-fA-F]{3}$/.test(v)) {
        v = '#' + v.slice(1).split('').map((c) => c + c).join('');
    }
    return /^#[0-9a-fA-F]{6}$/.test(v) ? v.toUpperCase() : null;
}

function updateOutputs(hex) {
    const { r, g, b } = hexToRgb(hex);
    const { h, s, l } = rgbToHsl(r, g, b);
    rgbOutput.textContent = `rgb(${r}, ${g}, ${b})`;
    hslOutput.textContent = `hsl(${h}, ${s}%, ${l}%)`;
}

function hexToRgb(hex) {
    const int = parseInt(hex.slice(1), 16);
    return {
        r: (int >> 16) & 255,
        g: (int >> 8) & 255,
        b: int & 255,
    };
}

function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    return {
        h: Math.round(h * 360),
        s: Math.round(s * 100),
        l: Math.round(l * 100),
    };
}

// Initialize outputs for the default color on page load.
updateOutputs(normalizeHex(hexInput.value));
