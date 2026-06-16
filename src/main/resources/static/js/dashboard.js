const API = 'http://localhost:8080';
const token = localStorage.getItem('token');

if (!token) window.location.href = '/index.html';

const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
};

// Set names on load
document.getElementById('sidebarName').textContent = localStorage.getItem('userName') || '';
document.getElementById('welcomeName').textContent = localStorage.getItem('userName') || '';

function showPage(page) {
    document.querySelectorAll('[id^="page-"]').forEach(el => el.classList.add('hidden'));
    document.getElementById(`page-${page}`).classList.remove('hidden');
    document.querySelectorAll('.sidebar-menu a').forEach(a => a.classList.remove('active'));
    event.target.closest('a').classList.add('active');

    if (page === 'overview') loadOverview();
    if (page === 'history') loadHistory();
    if (page === 'loans') loadLoans();
}

function logout() {
    localStorage.clear();
    window.location.href = '/index.html';
}

function fmt(amount) {
    return '₹' + parseFloat(amount).toLocaleString('en-IN', { minimumFractionDigits: 2 });
}

function fmtDate(ts) {
    return new Date(ts).toLocaleString('en-IN');
}

function badgeType(type) {
    const map = { DEPOSIT: 'badge-deposit', WITHDRAWAL: 'badge-withdrawal', TRANSFER: 'badge-transfer' };
    return `<span class="badge ${map[type] || ''}">${type}</span>`;
}

async function loadOverview() {
    try {
        const res = await fetch(`${API}/api/account/balance`, { headers });
        const data = await res.json();
        document.getElementById('balanceDisplay').textContent = fmt(data.balance);
        document.getElementById('headerBalance').textContent = fmt(data.balance);
        document.getElementById('accountNumber').textContent = data.accountNumber;

        const txnRes = await fetch(`${API}/api/transactions/history`, { headers });
        const txns = await txnRes.json();
        const tbody = document.getElementById('recentTxnBody');

        if (txns.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#aaa;">No transactions yet</td></tr>';
        } else {
            tbody.innerHTML = txns.slice(0, 5).map(t => `
                <tr>
                    <td>${fmtDate(t.timestamp)}</td>
                    <td>${t.description}</td>
                    <td>${badgeType(t.type)}</td>
                    <td><strong>${fmt(t.amount)}</strong></td>
                </tr>
            `).join('');
        }

        const loanRes = await fetch(`${API}/api/loan/my-loans`, { headers });
        const loans = await loanRes.json();
        document.getElementById('loanCount').textContent = loans.length;

    } catch (e) {
        console.error(e);
    }
}

async function deposit() {
    const amount = document.getElementById('depositAmount').value;
    const msgEl = document.getElementById('depositMsg');
    const errEl = document.getElementById('depositErr');
    msgEl.textContent = ''; errEl.textContent = '';

    if (!amount || amount <= 0) { errEl.textContent = 'Enter a valid amount'; return; }

    try {
        const res = await fetch(`${API}/api/account/deposit`, {
            method: 'POST', headers,
            body: JSON.stringify({ amount })
        });
        const data = await res.json();
        if (!res.ok) { errEl.textContent = data.error; return; }
        msgEl.textContent = `${data.message} | New Balance: ${fmt(data.newBalance)}`;
        document.getElementById('depositAmount').value = '';
    } catch (e) {
        errEl.textContent = 'Server error';
    }
}

async function withdraw() {
    const amount = document.getElementById('withdrawAmount').value;
    const msgEl = document.getElementById('withdrawMsg');
    const errEl = document.getElementById('withdrawErr');
    msgEl.textContent = ''; errEl.textContent = '';

    if (!amount || amount <= 0) { errEl.textContent = 'Enter a valid amount'; return; }

    try {
        const res = await fetch(`${API}/api/account/withdraw`, {
            method: 'POST', headers,
            body: JSON.stringify({ amount })
        });
        const data = await res.json();
        if (!res.ok) { errEl.textContent = data.error; return; }
        msgEl.textContent = `${data.message} | New Balance: ${fmt(data.newBalance)}`;
        document.getElementById('withdrawAmount').value = '';
    } catch (e) {
        errEl.textContent = 'Server error';
    }
}

async function transfer() {
    const toAccountNumber = document.getElementById('toAccount').value.trim();
    const amount = document.getElementById('transferAmount').value;
    const msgEl = document.getElementById('transferMsg');
    const errEl = document.getElementById('transferErr');
    msgEl.textContent = ''; errEl.textContent = '';

    if (!toAccountNumber || !amount) { errEl.textContent = 'Fill all fields'; return; }

    try {
        const res = await fetch(`${API}/api/account/transfer`, {
            method: 'POST', headers,
            body: JSON.stringify({ toAccountNumber, amount })
        });
        const data = await res.json();
        if (!res.ok) { errEl.textContent = data.error; return; }
        msgEl.textContent = `${data.message} | New Balance: ${fmt(data.newBalance)}`;
        document.getElementById('toAccount').value = '';
        document.getElementById('transferAmount').value = '';
    } catch (e) {
        errEl.textContent = 'Server error';
    }
}

async function loadHistory() {
    try {
        const res = await fetch(`${API}/api/transactions/history`, { headers });
        const txns = await res.json();
        const tbody = document.getElementById('allTxnBody');

        if (txns.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#aaa;">No transactions yet</td></tr>';
            return;
        }

        tbody.innerHTML = txns.map(t => `
            <tr>
                <td>${fmtDate(t.timestamp)}</td>
                <td>${t.description}</td>
                <td>${badgeType(t.type)}</td>
                <td><strong>${fmt(t.amount)}</strong></td>
            </tr>
        `).join('');
    } catch (e) {
        console.error(e);
    }
}

async function applyLoan() {
    const amount = document.getElementById('loanAmount').value;
    const purpose = document.getElementById('loanPurpose').value;
    const msgEl = document.getElementById('loanMsg');
    const errEl = document.getElementById('loanErr');
    msgEl.textContent = ''; errEl.textContent = '';

    if (!amount || !purpose) { errEl.textContent = 'Fill all fields'; return; }

    try {
        const res = await fetch(`${API}/api/loan/apply`, {
            method: 'POST', headers,
            body: JSON.stringify({ amount, purpose })
        });
        const data = await res.json();
        if (!res.ok) { errEl.textContent = data.error; return; }
        msgEl.textContent = `${data.message} (Loan ID: ${data.loanId})`;
        document.getElementById('loanAmount').value = '';
        document.getElementById('loanPurpose').value = '';
        loadLoans();
    } catch (e) {
        errEl.textContent = 'Server error';
    }
}

async function loadLoans() {
    try {
        const res = await fetch(`${API}/api/loan/my-loans`, { headers });
        const loans = await res.json();
        const tbody = document.getElementById('loanBody');

        if (loans.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:#aaa;">No loan applications</td></tr>';
            return;
        }

        const statusBadge = s => {
            const map = { PENDING: 'badge-pending', APPROVED: 'badge-approved', REJECTED: 'badge-rejected' };
            return `<span class="badge ${map[s]}">${s}</span>`;
        };

        tbody.innerHTML = loans.map(l => `
            <tr>
                <td>#${l.id}</td>
                <td><strong>${fmt(l.amount)}</strong></td>
                <td>${l.purpose}</td>
                <td>${fmtDate(l.appliedAt)}</td>
                <td>${statusBadge(l.status)}</td>
            </tr>
        `).join('');
    } catch (e) {
        console.error(e);
    }
}

loadOverview();