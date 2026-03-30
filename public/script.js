/**
 * LIBRARY HUB - BACKEND INTEGRATION (Node.js + SQLite)
 * Full Feature Set: CRUD + Returns + Dashboard
 */

const API_URL = 'http://localhost:3000/api';

document.addEventListener('DOMContentLoaded', () => {
    refreshUI();
    initTransactionDates();
    setupSearchListeners();
});

// --- CORE UTILITY: REFRESH ALL COMPONENTS ---
async function refreshUI() {
    await Promise.all([
        renderMembers(),
        renderBooks(),
        renderTransactions(),
        populateLists(),
        updateDashboardStats()
    ]);
}

// --- DASHBOARD LOGIC ---
async function updateDashboardStats() {
    try {
        const [books, members, txns] = await Promise.all([
            fetch(`${API_URL}/books`).then(res => res.json()),
            fetch(`${API_URL}/members`).then(res => res.json()),
            fetch(`${API_URL}/transactions`).then(res => res.json())
        ]);

        const totalBooksEl = document.getElementById('dash-totalBooks');
        const totalMembersEl = document.getElementById('dash-totalMembers');
        const issuedBooksEl = document.getElementById('dash-issuedBooks');
        const recentActivityBody = document.getElementById('recentActivityBody');

        if (totalBooksEl) totalBooksEl.textContent = books.reduce((acc, b) => acc + (b.total_qty || 0), 0);
        if (totalMembersEl) totalMembersEl.textContent = members.length;
        if (issuedBooksEl) issuedBooksEl.textContent = txns.filter(t => t.status === 'Issued').length;

        if (recentActivityBody) {
            const recent = txns.slice(0, 3); // Server already sorted by DESC
            recentActivityBody.innerHTML = recent.map(t => `
                <tr>
                    <td>${t.book_title}</td>
                    <td>${t.member_name}</td>
                    <td><span class="badge ${t.status.toLowerCase()}">${t.status}</span></td>
                </tr>
            `).join('') || '<tr><td colspan="3" style="text-align:center">No recent activity</td></tr>';
        }
    } catch (err) {
        console.error("Dashboard sync failed:", err);
    }
}

// --- MEMBER CRUD ---
const memberForm = document.getElementById('memberForm');
if (memberForm) {
    memberForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        const newMember = {
            card_id: document.getElementById('cardID').value.trim(),
            name: document.getElementById('fullName').value.trim(),
            email: document.getElementById('email').value.trim(),
            type: document.getElementById('userType').value,
            dept: document.getElementById('dept').value
        };

        try {
            const response = await fetch(`${API_URL}/members`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newMember)
            });
            if (!response.ok) throw new Error(await response.text());
            showNotification(this, "Member Registered! 👤", "success");
            this.reset();
            refreshUI();
        } catch (err) { alert("Error: ID already exists or server is down."); }
    });
}

async function renderMembers(filter = "") {
    const tableBody = document.getElementById('memberTableBody');
    if (!tableBody) return;
    try {
        let members = await fetch(`${API_URL}/members`).then(res => res.json());
        if (filter) {
            members = members.filter(m => m.name.toLowerCase().includes(filter) || m.card_id.toLowerCase().includes(filter));
        }
        tableBody.innerHTML = members.map(m => `
            <tr>
                <td><strong>${m.name}</strong></td>
                <td><code>${m.card_id}</code></td>
                <td><span class="badge">${m.type}</span></td>
                <td>${m.dept}</td>
                <td><button class="delete-btn" onclick="deleteItem('members', '${m.card_id}')">Remove</button></td>
            </tr>
        `).join('') || '<tr><td colspan="5">No members found.</td></tr>';
    } catch (err) { console.error(err); }
}

// --- BOOK CRUD ---
const bookForm = document.getElementById('bookForm');
if (bookForm) {
    bookForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        const newBook = {
            isbn: document.getElementById('bIsbn').value.trim(),
            title: document.getElementById('bTitle').value.trim(),
            author: document.getElementById('bAuthor').value.trim(),
            category: document.getElementById('bCategory').value,
            total_qty: parseInt(document.getElementById('bQuantity').value)
        };
        try {
            const response = await fetch(`${API_URL}/books`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newBook)
            });
            if (!response.ok) throw new Error("Failed to add book");
            showNotification(this, "Book Added! 📚", "success");
            this.reset();
            refreshUI();
        } catch (err) { alert(err.message); }
    });
}

async function renderBooks(filter = "") {
    const tableBody = document.getElementById('bookTableBody');
    if (!tableBody) return;
    try {
        let books = await fetch(`${API_URL}/books`).then(res => res.json());
        if (filter) {
            books = books.filter(b => b.title.toLowerCase().includes(filter) || b.isbn.toLowerCase().includes(filter));
        }
        tableBody.innerHTML = books.map(b => `
            <tr>
                <td><strong>${b.title}</strong></td>
                <td><code>${b.isbn}</code></td>
                <td>${b.available_qty} / ${b.total_qty}</td>
                <td>${b.category}</td>
                <td><button class="delete-btn" onclick="deleteItem('books', '${b.isbn}')">Delete</button></td>
            </tr>
        `).join('') || '<tr><td colspan="5">No books found.</td></tr>';
    } catch (err) { console.error(err); }
}

// --- TRANSACTION LOGIC ---
const transForm = document.getElementById('transactionForm');
if (transForm) {
    transForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        const payload = {
            member_id: document.getElementById('transMember').value,
            book_isbn: document.getElementById('transBook').value,
            issue_date: document.getElementById('issueDate').value,
            due_date: document.getElementById('dueDate').value
        };
        try {
            const response = await fetch(`${API_URL}/transactions`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!response.ok) throw new Error("Check book availability.");
            showNotification(this, "Book Issued! 📖", "success");
            this.reset();
            refreshUI();
            initTransactionDates();
        } catch (err) { alert(err.message); }
    });
}

async function renderTransactions() {
    const tableBody = document.getElementById('transTableBody');
    if (!tableBody) return;
    try {
        const txns = await fetch(`${API_URL}/transactions`).then(res => res.json());
        tableBody.innerHTML = txns.map(t => `
            <tr>
                <td>#${t.id}</td>
                <td>${t.member_name}<br><small>${t.member_id}</small></td>
                <td>${t.book_title}</td>
                <td>${t.issue_date}</td>
                <td>${t.due_date}</td>
                <td><span class="badge ${t.status.toLowerCase()}">${t.status}</span></td>
                <td>
                    ${t.status === 'Issued' 
                        ? `<button onclick="returnBook(${t.id})" class="submit-btn" style="padding:4px 8px; font-size:12px; background:#10B981;">Return</button>` 
                        : '---'}
                </td>
            </tr>
        `).join('') || '<tr><td colspan="7">No history.</td></tr>';
    } catch (err) { console.error(err); }
}

// Return Logic
async function returnBook(txnId) {
    if (!confirm("Confirm book return?")) return;
    try {
        const response = await fetch(`${API_URL}/transactions/${txnId}/return`, { method: 'PUT' });
        if (!response.ok) throw new Error("Return failed");
        refreshUI();
    } catch (err) { alert(err.message); }
}

// --- HELPERS ---
async function deleteItem(type, id) {
    if (!confirm(`Are you sure you want to delete this ${type.slice(0,-1)}?`)) return;
    try {
        await fetch(`${API_URL}/${type}/${id}`, { method: 'DELETE' });
        refreshUI();
    } catch (err) { console.error(err); }
}

async function populateLists() {
    const mList = document.getElementById('memberList');
    const bList = document.getElementById('bookList');
    if (!mList || !bList) return;
    try {
        const [members, books] = await Promise.all([
            fetch(`${API_URL}/members`).then(res => res.json()),
            fetch(`${API_URL}/books`).then(res => res.json())
        ]);
        mList.innerHTML = members.map(m => `<option value="${m.card_id}">${m.name}</option>`).join('');
        bList.innerHTML = books.map(b => `<option value="${b.isbn}">${b.title} (${b.available_qty} avail)</option>`).join('');
    } catch (err) { console.error(err); }
}

function initTransactionDates() {
    const issueInput = document.getElementById('issueDate');
    const dueInput = document.getElementById('dueDate');
    if (issueInput) {
        const today = new Date();
        issueInput.value = today.toISOString().split('T')[0];
        const due = new Date();
        due.setDate(today.getDate() + 14);
        if (dueInput) dueInput.value = due.toISOString().split('T')[0];
    }
}

function setupSearchListeners() {
    const bSearch = document.getElementById('bookSearch');
    const mSearch = document.getElementById('memberSearch');
    if (bSearch) bSearch.addEventListener('input', (e) => renderBooks(e.target.value.toLowerCase()));
    if (mSearch) mSearch.addEventListener('input', (e) => renderMembers(e.target.value.toLowerCase()));
}

function showNotification(form, text, type) {
    const msg = document.createElement('div');
    msg.className = `notification ${type}`;
    msg.style.cssText = "padding:12px; background:#EEF2FF; color:#6366F1; margin-bottom:15px; border-radius:8px; border-left:4px solid #6366F1; font-weight:500;";
    msg.textContent = text;
    form.prepend(msg);
    setTimeout(() => msg.remove(), 3000);
}