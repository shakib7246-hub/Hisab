// Elements
const balanceEl = document.getElementById('total-balance');
const incomeEl = document.getElementById('total-income');
const expenseEl = document.getElementById('total-expense');
const listEl = document.getElementById('transaction-list');
const form = document.getElementById('transaction-form');
const modalOverlay = document.getElementById('modal-overlay');
const addBtn = document.getElementById('add-btn');
const closeBtn = document.getElementById('close-modal');

// State
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];

// Initialize
function init() {
    listEl.innerHTML = '';
    transactions.forEach(addTransactionDOM);
    updateValues();

    // Set default date to today
    document.getElementById('date').valueAsDate = new Date();
}

// Add transaction to DOM
function addTransactionDOM(transaction) {
    // Get sign
    const sign = transaction.type === 'income' ? '+' : '-';

    const item = document.createElement('li');
    item.classList.add('transaction-item');

    item.innerHTML = `
        <div class="t-info">
            <h4>${transaction.description}</h4>
            <p>${formatDate(transaction.date)}</p>
        </div>
        <div style="display:flex; align-items:center;">
             <span class="t-amount ${transaction.type}">
                ${sign}${formatMoney(transaction.amount)}
            </span>
            <button class="delete-btn" onclick="removeTransaction(${transaction.id})">&times;</button>
        </div>
    `;

    listEl.prepend(item); // Add new items to top
}

// Update the balance, income and expense
function updateValues() {
    const amounts = transactions.map(t => t.type === 'income' ? t.amount : -t.amount);

    const total = amounts.reduce((acc, item) => (acc += item), 0);

    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((acc, t) => (acc += t.amount), 0);

    const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((acc, t) => (acc += t.amount), 0);

    balanceEl.innerText = formatMoney(total);
    incomeEl.innerText = `+${formatMoney(income)}`;
    expenseEl.innerText = `-${formatMoney(expense)}`;
}

// Format money
function formatMoney(amount) {
    return '৳' + amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
}

// Format Date
function formatDate(dateStr) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString('en-US', options);
}

// Generate ID
function generateID() {
    return Math.floor(Math.random() * 100000000);
}

// Add New Transaction
function addTransaction(e) {
    e.preventDefault();

    const type = document.querySelector('input[name="type"]:checked').value;
    const description = document.getElementById('description').value;
    const amount = +document.getElementById('amount').value;
    const date = document.getElementById('date').value;

    if (description.trim() === '' || amount === 0 || date === '') {
        alert('Please add a valid description, amount and date');
        return;
    }

    const transaction = {
        id: generateID(),
        description,
        amount,
        date,
        type
    };

    transactions.push(transaction);
    addTransactionDOM(transaction);
    updateValues();
    updateLocalStorage();

    // Close modal and reset
    closeModal();
    form.reset();
    document.getElementById('date').valueAsDate = new Date();
}

// Remove Transaction
function removeTransaction(id) {
    transactions = transactions.filter(t => t.id !== id);
    updateLocalStorage();
    init();
}

// Update Local Storage
function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Export Data
function exportData() {
    const dataStr = JSON.stringify(transactions, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = 'transactions.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// Modal Handling
function openModal() {
    modalOverlay.classList.add('active');
}

function closeModal() {
    modalOverlay.classList.remove('active');
}

// Event Listeners
form.addEventListener('submit', addTransaction);
addBtn.addEventListener('click', openModal);
closeBtn.addEventListener('click', closeModal);
modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) closeModal();
});

// Expose remove function to window so onclick works
window.removeTransaction = removeTransaction;

init();
