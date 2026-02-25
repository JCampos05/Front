import { Router } from './routes.js';

export const APP_NAME = 'Sistema de Préstamos';
export const API_BASE = '/api';

const TOKEN_KEY = 'spa_token';

export function getToken() { return localStorage.getItem(TOKEN_KEY); }
export function setToken(token) { localStorage.setItem(TOKEN_KEY, token); }
export function clearToken() { localStorage.removeItem(TOKEN_KEY); }
export function isAuthenticated() { return !!getToken(); }

export const Toast = {
    show(message, type = 'info', duration = 3500) {
        const container = document.getElementById('toast-container');
        if (!container) return;
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        toast.setAttribute('role', 'status');
        container.appendChild(toast);
        setTimeout(() => {
            toast.classList.add('toast-hide');
            toast.addEventListener('animationend', () => toast.remove(), { once: true });
        }, duration);
    },
};

document.addEventListener('DOMContentLoaded', async () => {
    _revealApp();
    await _loadComponents();
    _bindGlobalEvents();
    const outlet = document.getElementById('view-outlet');
    Router.init(outlet);
});

async function _loadComponents() {
    await _injectComponent('sidebar-placeholder', 'components/sidebar/sidebar.html');
    await _injectComponent('topbar-placeholder', 'components/topbar/topbar.html');
}

async function _injectComponent(containerId, path) {
    const el = document.getElementById(containerId);
    if (!el) return;
    try {
        const res = await fetch(path);
        if (!res.ok) throw new Error(`No se pudo cargar: ${path}`);
        el.innerHTML = await res.text();
    } catch (err) {
        console.error('[app]', err.message);
    }
}

function _bindGlobalEvents() {
    document.addEventListener('click', (e) => {
        if (e.target?.id === 'btn-logout') {
            clearToken();
            Router.navigate('#/login');
        }
        if (e.target?.classList.contains('btn-close-modal')) {
            e.target.closest('dialog')?.close();
        }
    });
}

function _revealApp() {
    const $loading = document.getElementById('app-loading-screen');
    const $layout = document.getElementById('app-layout');
    if ($loading) $loading.hidden = true;
    if ($layout) $layout.hidden = false;
}