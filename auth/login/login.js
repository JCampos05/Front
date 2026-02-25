import { Router } from '../../routes.js';
import { setToken } from '../../app.js';

export function init(_context) {
    const form = document.getElementById('form-login');
    const errMsg = document.getElementById('login-error-msg');
    const btnLogin = document.getElementById('btn-login');

    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const identifier = document.getElementById('login-identifier')?.value.trim();
        const password = document.getElementById('login-password')?.value;

        // Validación mínima de campos vacíos
        if (!identifier || !password) {
            _showError(errMsg, 'Completa todos los campos.');
            return;
        }

        _hideError(errMsg);
        btnLogin.disabled = true;
        btnLogin.textContent = 'Entrando...';

        // ── TODO: reemplazar este bloque cuando el backend esté listo ──
        // const res  = await fetch('/api/auth/login', {
        //   method:  'POST',
        //   headers: { 'Content-Type': 'application/json' },
        //   body:    JSON.stringify({ identifier, password }),
        // });
        // if (!res.ok) {
        //   const { message } = await res.json();
        //   _showError(errMsg, message || 'Credenciales incorrectas.');
        //   btnLogin.disabled    = false;
        //   btnLogin.textContent = 'Entrar';
        //   return;
        // }
        // const { token } = await res.json();
        // setToken(token);
        // ── FIN TODO ──────────────────────────────────────────────────

        // 🚧 Simulación: guardamos un token falso y navegamos
        setToken('dev-token-bypass');
        Router.navigate('#/dashboard');
    });
}

function _showError(el, msg) {
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
}

function _hideError(el) {
    if (!el) return;
    el.hidden = true;
    el.textContent = '';
}