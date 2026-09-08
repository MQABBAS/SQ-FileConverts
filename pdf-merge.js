// PDF Merge tool: combine multiple PDF files into one, using pdf-lib.

const pdfMergeBox = document.getElementById('pdfMergeBox');
const pdfMergeInput = document.getElementById('pdfMergeInput');
const pdfMergeBrowseBtn = document.getElementById('pdfMergeBrowseBtn');
const pdfMergeList = document.getElementById('pdfMergeList');
const pdfMergeBtn = document.getElementById('pdfMergeBtn');
const pdfMergeClearBtn = document.getElementById('pdfMergeClearBtn');
const pdfMergeStatus = document.getElementById('pdfMergeStatus');
const pdfMergeDownloadArea = document.getElementById('pdfMergeDownloadArea');

let mergeFiles = [];

pdfMergeBrowseBtn.addEventListener('click', () => pdfMergeInput.click());

pdfMergeBox.addEventListener('dragover', (e) => {
    e.preventDefault();
    pdfMergeBox.classList.add('dragover');
});

pdfMergeBox.addEventListener('dragleave', () => {
    pdfMergeBox.classList.remove('dragover');
});

pdfMergeBox.addEventListener('drop', (e) => {
    e.preventDefault();
    pdfMergeBox.classList.remove('dragover');
    addFiles(e.dataTransfer.files);
});

pdfMergeInput.addEventListener('change', () => {
    addFiles(pdfMergeInput.files);
    pdfMergeInput.value = ''; // allow re-adding the same file later
});

pdfMergeClearBtn.addEventListener('click', () => {
    mergeFiles = [];
    renderList();
    pdfMergeDownloadArea.innerHTML = '';
    setStatus(pdfMergeStatus, '');
});

pdfMergeBtn.addEventListener('click', handleMerge);

function addFiles(fileList) {
    const incoming = Array.from(fileList).filter(
        (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    if (incoming.length < fileList.length) {
        setStatus(pdfMergeStatus, 'Some files were skipped — only PDFs are supported here.', 'error');
    } else {
        setStatus(pdfMergeStatus, '');
    }
    mergeFiles = mergeFiles.concat(incoming);
    renderList();
}

function renderList() {
    pdfMergeList.innerHTML = '';
    mergeFiles.forEach((file, index) => {
        const li = document.createElement('li');

        const label = document.createElement('span');
        label.textContent = `${index + 1}. ${file.name}`;

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.textContent = '✕';
        removeBtn.setAttribute('aria-label', `Remove ${file.name}`);
        removeBtn.addEventListener('click', () => {
            mergeFiles.splice(index, 1);
            renderList();
        });

        li.appendChild(label);
        li.appendChild(removeBtn);
        pdfMergeList.appendChild(li);
    });
}

async function handleMerge() {
    if (typeof PDFLib === 'undefined') {
        setStatus(pdfMergeStatus, 'PDF library failed to load. Check your internet connection and try again.', 'error');
        return;
    }
    if (mergeFiles.length < 2) {
        setStatus(pdfMergeStatus, 'Add at least two PDF files to merge.', 'error');
        return;
    }

    setStatus(pdfMergeStatus, 'Merging...');
    pdfMergeDownloadArea.innerHTML = '';

    try {
        const mergedPdf = await PDFLib.PDFDocument.create();

        for (const file of mergeFiles) {
            const bytes = await file.arrayBuffer();
            const sourcePdf = await PDFLib.PDFDocument.load(bytes);
            const pages = await mergedPdf.copyPages(sourcePdf, sourcePdf.getPageIndices());
            pages.forEach((page) => mergedPdf.addPage(page));
        }

        const mergedBytes = await mergedPdf.save();
        const blob = new Blob([mergedBytes], { type: 'application/pdf' });

        setStatus(pdfMergeStatus, 'Done!', 'success');
        renderDownloadLink(pdfMergeDownloadArea, blob, 'merged.pdf');
    } catch (err) {
        console.error(err);
        setStatus(pdfMergeStatus, 'Could not merge these files — make sure each one is a valid PDF.', 'error');
    }
}
