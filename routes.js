import { isAuthenticated } from './app.js';

// ══════════════════════════════════════════════════════════════
// 🚧 MODO DESARROLLO — cambiar a false antes de producción
// ══════════════════════════════════════════════════════════════
const AUTH_BYPASS = true;

// ═══════════════════════════════════════════════════════════════
// TABLA DE RUTAS
// ═══════════════════════════════════════════════════════════════
export const routes = [
    {
        path: '#/login',
        view: 'auth/login/login.html',
        js: 'auth/login/login.js',
        css: 'auth/login/login.css',
        title: 'Iniciar sesión',
        auth: false,
        layout: 'blank',
    },
    {
        path: '#/',
        view: 'views/dashboard/dashboard.html',
        js: 'views/dashboard/dashboard.js',
        css: 'views/dashboard/dashboard.css',
        title: 'Dashboard',
        auth: true,
        layout: 'app',
    },
    {
        path: '#/dashboard',
        view: 'views/dashboard/dashboard.html',
        js: 'views/dashboard/dashboard.js',
        css: 'views/dashboard/dashboard.css',
        title: 'Dashboard',
        auth: true,
        layout: 'app',
    },
    {
        path: '#/bitacora',
        view: 'views/bitacora/bitacora.html',
        js: 'views/bitacora/bitacora.js',
        css: 'views/bitacora/bitacora.css',
        title: 'Bitácora de Préstamos',
        auth: true,
        layout: 'app',
    },
    {
        path: '#/prestamo/nuevo',
        view: 'views/prestamo-form/prestamo-form.html',
        js: 'views/prestamo-form/prestamo-form.js',
        css: 'views/prestamo-form/prestamo-form.css',
        title: 'Nuevo Préstamo',
        auth: true,
        layout: 'app',
        meta: { mode: 'nuevo' },
    },
    {
        path: '#/prestamo/:id',
        view: 'views/prestamo-form/prestamo-form.html',
        js: 'views/prestamo-form/prestamo-form.js',
        css: 'views/prestamo-form/prestamo-form.css',
        title: 'Registrar Entrega',
        auth: true,
        layout: 'app',
        meta: { mode: 'entrega' },
    },
    {
        path: '#/horario-entrega',
        view: 'views/horario-entrega/horario-entrega.html',
        js: 'views/horario-entrega/horario-entrega.js',
        css: 'views/horario-entrega/horario-entrega.css',
        title: 'Horario de Entrega',
        auth: true,
        layout: 'app',
    },
    {
        path: '#/carreras',
        view: 'views/carreras-form/carreras-form.html',
        js: 'views/carreras-form/carreras-form.js',
        css: 'views/carreras-form/carreras-form.css',
        title: 'Gestión de Carreras',
        auth: true,
        layout: 'app',
    },
    {
        path: '*',
        view: 'auth/views/login/login.html',
        js: 'auth/login/login.js',
        css: 'auth/login/login.css',
        title: 'No encontrado',
        auth: false,
        layout: 'blank',
    },
];


// ═══════════════════════════════════════════════════════════════
// CLASE ROUTER
// ═══════════════════════════════════════════════════════════════
export class Router {

    static init(outlet) {
        Router._outlet = outlet;
        Router._cssLoaded = new Set();
        window.addEventListener('hashchange', () => Router._resolve());
        Router._resolve();
    }

    static navigate(hash) {
        window.location.hash = hash;
    }

    static async _resolve() {
        const hash = window.location.hash || '#/';
        const { route, params } = Router._match(hash);

        // ── Guard de autenticación (desactivado en dev) ────────
        if (!AUTH_BYPASS) {
            if (route.auth && !isAuthenticated()) {
                Router.navigate('#/login');
                return;
            }
            if (!route.auth && hash !== '#/login' && isAuthenticated()) {
                Router.navigate('#/dashboard');
                return;
            }
        }

        Router._applyLayout(route.layout);
        await Router._loadView(route.view);
        Router._loadCSS(route.css, route.path);
        await Router._loadJS(route.js, { params, meta: route.meta || {} });
        Router._updateUI(route.title, hash, route.layout);
    }

    static _match(hash) {
        const cleanHash = hash.split('?')[0];

        for (const route of routes) {
            if (route.path === '*') continue;
            if (route.path === cleanHash) return { route, params: {} };

            const params = Router._extractParams(route.path, cleanHash);
            if (params !== null) return { route, params };
        }

        return { route: routes.find(r => r.path === '*'), params: {} };
    }

    static _extractParams(pattern, hash) {
        const pp = pattern.split('/');
        const hp = hash.split('/');
        if (pp.length !== hp.length) return null;

        const params = {};
        for (let i = 0; i < pp.length; i++) {
            if (pp[i].startsWith(':')) {
                params[pp[i].slice(1)] = hp[i];
            } else if (pp[i] !== hp[i]) {
                return null;
            }
        }
        return params;
    }

    static async _loadView(viewPath) {
        if (!Router._outlet) return;
        try {
            const res = await fetch(viewPath);
            if (!res.ok) throw new Error(`Vista no encontrada: ${viewPath}`);
            Router._outlet.innerHTML = await res.text();
        } catch (err) {
            console.error('[Router]', err.message);
            Router._outlet.innerHTML = `
        <div style="padding:2rem">
          <h2>Vista no disponible</h2>
          <p>${err.message}</p>
          <a href="#/dashboard">← Volver</a>
        </div>`;
        }
    }

    static _loadCSS(cssPath, routePath) {
        if (!cssPath || Router._cssLoaded.has(routePath)) return;
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = cssPath;
        document.head.appendChild(link);
        Router._cssLoaded.add(routePath);
    }

    static async _loadJS(jsPath, context = {}) {
        if (!jsPath) return;
        try {
            const mod = await import(`./${jsPath}?t=${Date.now()}`);
            if (typeof mod.init === 'function') await mod.init(context);
            else console.warn(`[Router] ${jsPath} no exporta init()`);
        } catch (err) {
            console.warn(`[Router] sin JS para ${jsPath}:`, err.message);
        }
    }

    static _applyLayout(layout) {
        const sidebar = document.getElementById('sidebar');
        const topbar = document.getElementById('topbar');
        if (!sidebar || !topbar) return;
        const isBlank = layout === 'blank';
        sidebar.hidden = isBlank;
        topbar.hidden = isBlank;
    }

    static _updateUI(title, hash, layout) {
        document.title = `${title} — Sistema de Préstamos`;
        if (layout === 'blank') return;

        const $t = document.getElementById('topbar-page-title');
        if ($t) $t.textContent = title;

        document.querySelectorAll('#nav-sidebar .nav-item').forEach(item => {
            const link = item.querySelector('a');
            const isActive = link && (
                link.getAttribute('href') === hash ||
                hash.startsWith(`#/${item.dataset.route || '__'}`)
            );
            item.classList.toggle('active', isActive);
            if (link) link.setAttribute('aria-current', isActive ? 'page' : 'false');
        });

        Router._updateBreadcrumb(title, hash);
    }

    static _updateBreadcrumb(title, hash) {
        const ol = document.querySelector('#breadcrumb ol');
        if (!ol) return;
        ol.innerHTML = `
      <li><a href="#/dashboard">Inicio</a></li>
      ${hash !== '#/dashboard' && hash !== '#/'
                ? `<li aria-current="page">${title}</li>`
                : ''}
    `;
    }
}