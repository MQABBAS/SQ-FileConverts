if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
        'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js';
}

const uploadBox = document.getElementById('uploadBox');
const fileInput = document.getElementById('fileInput');
const browseBtn = document.getElementById('browseBtn');
const fileNameEl = document.getElementById('fileName');
const convertOptions = document.getElementById('convertOptions');
const unsupportedMsg = document.getElementById('unsupportedMsg');
const formatSelect = document.getElementById('formatSelect');
const convertBtn = document.getElementById('convertBtn');
const statusMsg = document.getElementById('statusMsg');
const downloadArea = document.getElementById('downloadArea');

const FORMAT_OPTIONS = {
    image: [
        { value: 'image/png', label: 'PNG' },
        { value: 'image/jpeg', label: 'JPEG' },
        { value: 'image/webp', label: 'WebP' },
    ],
    pdf: [
        { value: 'text/plain', label: 'Text (.txt)' },
    ],
    text: [
        { value: 'application/pdf', label: 'PDF' },
    ],
};

const EXTENSION_FOR_MIME = {
    'image/png': 'png',
    'image/jpeg': 'jpg',
    'image/webp': 'webp',
    'text/plain': 'txt',
    'application/pdf': 'pdf',
};

let currentFile = null;
let currentCategory = null;

browseBtn.addEventListener('click', () => fileInput.click());

uploadBox.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadBox.classList.add('dragover');
});

uploadBox.addEventListener('dragleave', () => {
    uploadBox.classList.remove('dragover');
});

uploadBox.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadBox.classList.remove('dragover');
    handleFile(e.dataTransfer.files[0]);
});

fileInput.addEventListener('change', () => {
    handleFile(fileInput.files[0]);
});

convertBtn.addEventListener('click', handleConvert);

function handleFile(file) {
    if (!file) return;

    currentFile = file;
    currentCategory = detectCategory(file);
    fileNameEl.textContent = file.name;
    statusMsg.textContent = '';
    downloadArea.innerHTML = '';

    if (currentCategory === 'unsupported') {
        convertOptions.classList.add('hidden');
        unsupportedMsg.classList.remove('hidden');
        return;
    }

    unsupportedMsg.classList.add('hidden');
    populateFormatSelect(currentCategory);
    convertOptions.classList.remove('hidden');
}

function detectCategory(file) {
    const type = file.type;
    const name = file.name.toLowerCase();

    if (type.startsWith('image/')) return 'image';
    if (type === 'application/pdf' || name.endsWith('.pdf')) return 'pdf';
    if (type === 'text/plain' || name.endsWith('.txt')) return 'text';
    return 'unsupported';
}

function populateFormatSelect(category) {
    formatSelect.innerHTML = '';
    FORMAT_OPTIONS[category].forEach((opt) => {
        const optionEl = document.createElement('option');
        optionEl.value = opt.value;
        optionEl.textContent = opt.label;
        formatSelect.appendChild(optionEl);
    });
}

async function handleConvert() {
    if (!currentFile) return;

    const targetFormat = formatSelect.value;
    statusMsg.textContent = 'Converting...';
    downloadArea.innerHTML = '';

    try {
        let blob;
        let downloadName;

        if (currentCategory === 'image') {
            blob = await convertImage(currentFile, targetFormat);
            downloadName = replaceExtension(currentFile.name, EXTENSION_FOR_MIME[targetFormat]);
        } else if (currentCategory === 'pdf') {
            blob = await convertPdfToText(currentFile);
            downloadName = replaceExtension(currentFile.name, 'txt');
        } else if (currentCategory === 'text') {
            blob = await convertTextToPdf(currentFile);
            downloadName = replaceExtension(currentFile.name, 'pdf');
        }

        statusMsg.textContent = 'Done!';
        showDownloadLink(blob, downloadName);
    } catch (err) {
        console.error(err);
        statusMsg.textContent = 'Something went wrong converting this file.';
    }
}

function convertImage(file, mimeType) {
    return new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const img = new Image();

        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            const ctx = canvas.getContext('2d');

            // JPEG has no transparency channel; fill white first so
            // transparent pixels don't render as black.
            if (mimeType === 'image/jpeg') {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
            }

            ctx.drawImage(img, 0, 0);
            URL.revokeObjectURL(objectUrl);

            canvas.toBlob((blob) => {
                if (blob) resolve(blob);
                else reject(new Error('Image conversion produced no output.'));
            }, mimeType, 0.92);
        };

        img.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('Could not load image.'));
        };

        img.src = objectUrl;
    });
}

async function convertPdfToText(file) {
    if (typeof pdfjsLib === 'undefined') {
        throw new Error('PDF library failed to load. Check your internet connection and try again.');
    }
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    let fullText = '';

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const content = await page.getTextContent();
        const pageText = content.items.map((item) => item.str).join(' ');
        fullText += pageText + '\n\n';
    }

    return new Blob([fullText], { type: 'text/plain' });
}

async function convertTextToPdf(file) {
    if (typeof window.jspdf === 'undefined') {
        throw new Error('PDF library failed to load. Check your internet connection and try again.');
    }
    const text = await file.text();
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });

    const margin = 40;
    const lineHeight = 14;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const maxLineWidth = pageWidth - margin * 2;

    doc.setFontSize(11);
    const lines = doc.splitTextToSize(text, maxLineWidth);

    let y = margin;
    lines.forEach((line) => {
        if (y > pageHeight - margin) {
            doc.addPage();
            y = margin;
        }
        doc.text(line, margin, y);
        y += lineHeight;
    });

    return doc.output('blob');
}

function showDownloadLink(blob, filename) {
    const url = URL.createObjectURL(blob);
    downloadArea.innerHTML = '';

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.textContent = `Download ${filename}`;
    link.className = 'download-link';

    downloadArea.appendChild(link);
}

function replaceExtension(name, newExt) {
    const dotIndex = name.lastIndexOf('.');
    const base = dotIndex !== -1 ? name.slice(0, dotIndex) : name;
    return `${base}.${newExt}`;
}
