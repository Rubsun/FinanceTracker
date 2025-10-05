let currentUser = null;
let currentPage = 1;
let currentFilter = '';

document.addEventListener('DOMContentLoaded', async () => {
    if (!checkAuth()) return;

    await initializeDashboard();
    setupEventListeners();
});

async function initializeDashboard() {
    try {
        const { response, data } = await api.getMe();
        if (response.ok) {
            currentUser = data.data.user;
            document.getElementById('username-display').textContent = currentUser.username;
            await loadDashboard();
        } else {
            logout();
        }
    } catch (error) {
        console.error('Failed to initialize dashboard:', error);
        logout();
    }
}

function setupEventListeners() {
    document.getElementById('logout-btn').addEventListener('click', () => {
        showNotification('info', 'Выход', 'Вы успешно вышли из системы');
        setTimeout(() => logout(), 500);
    });

    document.getElementById('add-category-btn').addEventListener('click', showAddCategoryModal);
    document.getElementById('add-transaction-btn').addEventListener('click', showAddTransactionModal);
    document.getElementById('close-category-modal').addEventListener('click', () => closeModal('add-category-modal'));
    document.getElementById('close-transaction-modal').addEventListener('click', () => closeModal('add-transaction-modal'));

    document.getElementById('category-form').addEventListener('submit', handleAddCategory);
    document.getElementById('transaction-form').addEventListener('submit', handleAddTransaction);

    document.getElementById('transaction-type').addEventListener('change', () => {
        loadCategories();
    });

    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.type;
            loadTransactions(1);
        });
    });

    window.onclick = function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.classList.remove('active');
        }
    }
}

async function loadDashboard() {
    await Promise.all([
        loadStats(),
        loadCategories(),
        loadTransactions()
    ]);
}

async function loadStats() {
    try {
        const { response, data } = await api.getStats();
        if (response.ok && data.success) {
            document.getElementById('total-income').textContent = formatCurrency(data.data.totalIncome);
            document.getElementById('total-expense').textContent = formatCurrency(data.data.totalExpense);
            document.getElementById('total-balance').textContent = formatCurrency(data.data.balance);
        }
    } catch (error) {
        console.error('Failed to load stats:', error);
    }
}

async function loadCategories() {
    try {
        const { response, data } = await api.getCategories();
        if (response.ok && data.success) {
            renderCategories(data.data);
            populateCategorySelect(data.data);
        }
    } catch (error) {
        console.error('Failed to load categories:', error);
    }
}

function renderCategories(categories) {
    const container = document.getElementById('categories-list');
    container.innerHTML = '';
    categories.forEach(cat => {
        const div = document.createElement('div');
        div.className = 'category-item';
        div.innerHTML = `
            <span>${cat.name}</span>
            <span class="category-badge ${cat.type}">${cat.type === 'income' ? 'Доход' : 'Расход'}</span>
        `;
        container.appendChild(div);
    });
}

function populateCategorySelect(categories) {
    const select = document.getElementById('transaction-category');
    const type = document.getElementById('transaction-type').value;
    select.innerHTML = '<option value="">Выберите категорию</option>';
    categories.filter(cat => cat.type === type).forEach(cat => {
        const option = document.createElement('option');
        option.value = cat._id;
        option.textContent = cat.name;
        select.appendChild(option);
    });
}

async function loadTransactions(page = 1) {
    try {
        const params = { page, limit: 10 };
        if (currentFilter) params.type = currentFilter;
        
        const { response, data } = await api.getTransactions(params);
        if (response.ok && data.success) {
            renderTransactions(data.data);
            renderPagination(data.pagination);
            currentPage = page;
        }
    } catch (error) {
        console.error('Failed to load transactions:', error);
    }
}

function renderTransactions(transactions) {
    const container = document.getElementById('transactions-list');
    container.innerHTML = '';
    if (transactions.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">Нет транзакций</p>';
        return;
    }
    transactions.forEach(trans => {
        const div = document.createElement('div');
        div.className = `transaction-item ${trans.type}`;
        div.innerHTML = `
            <div class="transaction-info">
                <h4>${trans.description || 'Без описания'}</h4>
                <p>${trans.category.name} • ${formatDate(trans.date)}</p>
            </div>
            <div class="transaction-amount">
                ${trans.type === 'income' ? '+' : '-'}${formatCurrency(trans.amount)}
            </div>
        `;
        container.appendChild(div);
    });
}

function renderPagination(pagination) {
    const container = document.getElementById('pagination');
    container.innerHTML = '';
    if (pagination.pages <= 1) return;

    for (let i = 1; i <= pagination.pages; i++) {
        const btn = document.createElement('button');
        btn.textContent = i;
        if (i === pagination.page) {
            btn.classList.add('active');
        }
        btn.addEventListener('click', () => loadTransactions(i));
        container.appendChild(btn);
    }
}

function showAddCategoryModal() {
    document.getElementById('add-category-modal').classList.add('active');
}

function showAddTransactionModal() {
    document.getElementById('transaction-date').value = new Date().toISOString().split('T')[0];
    loadCategories();
    document.getElementById('add-transaction-modal').classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

async function handleAddCategory(e) {
    e.preventDefault();
    const form = e.target;
    const name = form.querySelector('#category-name').value.trim();
    const type = form.querySelector('#category-type').value;

    if (!name) {
        showNotification('error', 'Ошибка', 'Введите название категории');
        return;
    }

    try {
        const { response, data } = await api.createCategory(name, type);
        if (response.ok) {
            closeModal('add-category-modal');
            form.querySelector('#category-name').value = '';
            showNotification('success', 'Успешно', `Категория "${name}" добавлена`);
            loadCategories();
        } else {
            showNotification('error', 'Ошибка', data.error || 'Ошибка создания категории');
        }
    } catch (error) {
        showNotification('error', 'Ошибка', 'Ошибка соединения');
    }
}

async function handleAddTransaction(e) {
    e.preventDefault();
    const form = e.target;
    const amount = parseFloat(form.querySelector('#transaction-amount').value);
    const type = form.querySelector('#transaction-type').value;
    const category = form.querySelector('#transaction-category').value;
    const description = form.querySelector('#transaction-description').value;
    const date = form.querySelector('#transaction-date').value;

    if (!amount || amount <= 0) {
        showNotification('error', 'Ошибка', 'Введите корректную сумму');
        return;
    }

    if (!category) {
        showNotification('error', 'Ошибка', 'Выберите категорию');
        return;
    }

    try {
        const { response, data } = await api.createTransaction({ amount, type, category, description, date });
        if (response.ok) {
            closeModal('add-transaction-modal');
            form.querySelector('#transaction-amount').value = '';
            form.querySelector('#transaction-description').value = '';
            showNotification('success', 'Успешно', `Транзакция на ${formatCurrency(amount)} добавлена`);
            loadDashboard();
        } else {
            showNotification('error', 'Ошибка', data.error || 'Ошибка создания транзакции');
        }
    } catch (error) {
        showNotification('error', 'Ошибка', 'Ошибка соединения');
    }
}
