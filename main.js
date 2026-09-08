// Theme toggle (persisted in localStorage) + tab navigation between tools.

const themeToggle = document.getElementById('themeToggle');
const toolNav = document.getElementById('toolNav');

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
}

(function initTheme() {
    let saved = null;
    try {
        saved = localStorage.getItem('sqfc-theme');
    } catch (e) {
        // localStorage unavailable (private browsing etc.) — fall back to system preference only.
    }
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved || (prefersDark ? 'dark' : 'light'));
})();

themeToggle.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try {
        localStorage.setItem('sqfc-theme', next);
    } catch (e) {
        // ignore if storage isn't available
    }
});

toolNav.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;

    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    const target = btn.dataset.tool;
    document.querySelectorAll('.tool-panel').forEach((panel) => {
        panel.classList.toggle('hidden', panel.id !== `tool-${target}`);
    });
});

// Shared helper used by several tools to render a download link.
function renderDownloadLink(container, blob, filename) {
    container.innerHTML = '';
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.textContent = `Download ${filename}`;
    link.className = 'download-link';
    container.appendChild(link);
}

function setStatus(el, message, kind) {
    el.textContent = message;
    el.className = 'status' + (kind ? ` ${kind}` : '');
}
