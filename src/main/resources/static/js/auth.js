const API = 'http://localhost:8080';

function showTab(tab) {
    document.getElementById('loginForm').style.display = tab === 'login' ? 'block' : 'none';
    document.getElementById('registerForm').style.display = tab === 'register' ? 'block' : 'none';
    document.querySelectorAll('.tab').forEach((t, i) => {
        t.classList.toggle('active', (tab === 'login' && i === 0) || (tab === 'register' && i === 1));
    });
}

async function login() {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errEl = document.getElementById('loginError');
    errEl.textContent = '';

    if (!email || !password) { errEl.textContent = 'Please fill all fields'; return; }

    try {
        const res = await fetch(`${API}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) { errEl.textContent = data.error || 'Login failed'; return; }

        // Store auth data in localStorage
        localStorage.setItem('token', data.token);
        localStorage.setItem('userName', data.name);
        localStorage.setItem('userEmail', data.email);
        localStorage.setItem('userRole', data.role);

        // Redirect based on role
        if (data.role === 'ADMIN') {
            window.location.href = '/pages/admin.html';
        } else {
            window.location.href = '/pages/dashboard.html';
        }
    } catch (e) {
        errEl.textContent = 'Server error. Please try again.';
    }
}

async function register() {
    const name = document.getElementById('regName').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const errEl = document.getElementById('registerError');
    const okEl = document.getElementById('registerSuccess');
    errEl.textContent = ''; okEl.textContent = '';

    if (!name || !email || !password) { errEl.textContent = 'Please fill all fields'; return; }
    if (password.length < 6) { errEl.textContent = 'Password must be at least 6 characters'; return; }

    try {
        const res = await fetch(`${API}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password })
        });
        const data = await res.json();
        if (!res.ok) { errEl.textContent = data.error || 'Registration failed'; return; }

        okEl.textContent = `Account created! Your account number: ${data.accountNumber}`;
        setTimeout(() => showTab('login'), 3000);
    } catch (e) {
        errEl.textContent = 'Server error. Please try again.';
    }
}

// Auto-redirect if already logged in
if (localStorage.getItem('token')) {
    const role = localStorage.getItem('userRole');
    window.location.href = role === 'ADMIN' ? '/pages/admin.html' : '/pages/dashboard.html';
}