const API = 'http://localhost:8080';
const token = localStorage.getItem('token');
const role = localStorage.getItem('userRole');

if (!token || role !== 'ADMIN') window.location.href = '/index.html';

const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
};

function showPage(page) {
    document.querySelectorAll('[id^="page-"]').forEach(el => el.classList.add('hidden'));
    document.getElementById(`page-${page}`).classList.remove('hidden');
    document.querySelectorAll('.sidebar-menu a').forEach(a => a.classList.remove('active'));
    event.target.closest('a').classList.add('active');

    if (page === 'users') loadUsers();
    if (page === 'loans') loadAllLoans();
    if (page === 'pending') loadPendingLoans();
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

function statusBadge(s) {
    const map = { PENDING: 'badge-pending', APPROVED: 'badge-approved', REJECTED: 'badge-rejected' };
    return `<span class="badge ${map[s]}">${s}</span>`;
}

async function loadUsers() {
    try {
        const res = await fetch(`${API}/api/admin/users`, { headers });
        const users = await res.json();
        const tbody = document.getElementById('usersBody');
        tbody.innerHTML = users.map(u => `
            <tr>
                <td>#${u.id}</td>
                <td>${u.name}</td>
                <td>${u.email}</td>
                <td><span class="badge ${u.role === 'ADMIN' ? 'badge-approved' : 'badge-deposit'}">${u.role}</span></td>
                <td>${fmtDate(u.createdAt)}</td>
            </tr>
        `).join('');
    } catch (e) {
        console.error(e);
    }
}

async function loadAllLoans() {
    try {
        const res = await fetch(`${API}/api/admin/loans`, { headers });
        const loans = await res.json();
        const tbody = document.getElementById('allLoansBody');
        tbody.innerHTML = loans.map(l => `
            <tr>
                <td>#${l.id}</td>
                <td>${l.user.name}</td>
                <td>${fmt(l.amount)}</td>
                <td>${l.purpose}</td>
                <td>${statusBadge(l.status)}</td>
                <td>${fmtDate(l.appliedAt)}</td>
            </tr>
        `).join('');
    } catch (e) {
        console.error(e);
    }
}

async function loadPendingLoans() {
    try {
        const res = await fetch(`${API}/api/admin/loans/pending`, { headers });
        const loans = await res.json();
        const tbody = document.getElementById('pendingLoansBody');

        if (loans.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:#aaa;">No pending loans</td></tr>';
            return;
        }

        tbody.innerHTML = loans.map(l => `
            <tr>
                <td>#${l.id}</td>
                <td>${l.user.name}</td>
                <td><strong>${fmt(l.amount)}</strong></td>
                <td>${l.purpose}</td>
                <td>${fmtDate(l.appliedAt)}</td>
                <td>
                    <button class="btn btn-success" style="padding:4px 12px;font-size:12px;" onclick="approveLoan(${l.id})">✅ Approve</button>
                    <button class="btn btn-danger" style="padding:4px 12px;font-size:12px;margin-left:6px;" onclick="rejectLoan(${l.id})">❌ Reject</button>
                </td>
            </tr>
        `).join('');
    } catch (e) {
        console.error(e);
    }
}

async function approveLoan(id) {
    if (!confirm('Approve this loan and credit the amount to the customer\'s account?')) return;
    try {
        const res = await fetch(`${API}/api/admin/loans/${id}/approve`, { method: 'PUT', headers });
        const data = await res.json();
        alert(data.message || data.error);
        loadPendingLoans();
    } catch (e) {
        alert('Error approving loan');
    }
}

async function rejectLoan(id) {
    if (!confirm('Reject this loan application?')) return;
    try {
        const res = await fetch(`${API}/api/admin/loans/${id}/reject`, { method: 'PUT', headers });
        const data = await res.json();
        alert(data.message || data.error);
        loadPendingLoans();
    } catch (e) {
        alert('Error rejecting loan');
    }
}

// Load users by default
loadUsers();