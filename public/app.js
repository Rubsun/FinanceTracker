const API_URL = window.location.origin + '/api';
let token = localStorage.getItem('token');
let currentUser = null;
let currentPage = 1;
let currentFilter = '';

function showNotification(type, title, message, duration = 5000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    const icons = {
        success: '✅',
        error: '❌',
        info: 'ℹ️',
        warning: '⚠️'
    };

    toast.innerHTML = `
        <div class="toast-icon">${icons[type] || icons.info}</div>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close">&times;</button>
    `;

    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => {
        toast.classList.add('hiding');
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 300);
    });

    container.appendChild(toast);

    setTimeout(() => {
        if (toast.parentElement) {
            toast.classList.add('hiding');
            setTimeout(() => {
                if (toast.parentElement) {
                    toast.remove();
                }
            }, 300);
        }
    }, duration);
}

document.addEventListener('DOMContentLoaded', () => {
    setupAuthTabs();
    setupEventListeners();
    if (token) {
        checkAuth();
    }
});

function setupEventListeners() {
    const loginBtn = document.getElementById('login-btn');
    const registerBtn = document.getElementById('register-btn');
    const logoutBtn = document.getElementById('logout-btn');
    const addCategoryBtn = document.getElementById('add-category-btn');
    const addTransactionBtn = document.getElementById('add-transaction-btn');
    const closeCategoryModal = document.getElementById('close-category-modal');
    const closeTransactionModal = document.getElementById('close-transaction-modal');
    const submitCategoryBtn = document.getElementById('submit-category-btn');
    const submitTransactionBtn = document.getElementById('submit-transaction-btn');
    const loginPassword = document.getElementById('login-password');
    const registerPassword = document.getElementById('register-password');
    
    if (loginBtn) loginBtn.addEventListener('click', handleLogin);
    if (registerBtn) registerBtn.addEventListener('click', handleRegister);
    if (logoutBtn) logoutBtn.addEventListener('click', handleLogout);
    if (addCategoryBtn) addCategoryBtn.addEventListener('click', showAddCategoryModal);
    if (addTransactionBtn) addTransactionBtn.addEventListener('click', showAddTransactionModal);
    if (closeCategoryModal) closeCategoryModal.addEventListener('click', () => closeModal('add-category-modal'));
    if (closeTransactionModal) closeTransactionModal.addEventListener('click', () => closeModal('add-transaction-modal'));
    if (submitCategoryBtn) submitCategoryBtn.addEventListener('click', addCategory);
    if (submitTransactionBtn) submitTransactionBtn.addEventListener('click', addTransaction);
    
    if (loginPassword) {
        loginPassword.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleLogin();
        });
    }
    
    if (registerPassword) {
        registerPassword.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleRegister();
        });
    }
}

function setupAuthTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(`${tab}-form`).classList.add('active');
        });
    });
}

async function checkAuth() {
    try {
        const response = await fetch(`${API_URL}/auth/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (response.ok) {
            const data = await response.json();
            currentUser = data.data.user;
            showMainScreen();
            loadDashboard();
        } else {
            localStorage.removeItem('token');
            token = null;
        }
    } catch (error) {
        console.error('Auth check failed:', error);
    }
}

async function handleLogin() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const errorEl = document.getElementById('auth-error');

    if (!email || !password) {
        showNotification('error', 'Ошибка', 'Заполните все поля');
        if (errorEl) {
            errorEl.textContent = 'Заполните все поля';
            errorEl.classList.add('show');
        }
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            token = data.data.token;
            currentUser = data.data.user;
            localStorage.setItem('token', token);
            
            const emailInput = document.getElementById('login-email');
            const passwordInput = document.getElementById('login-password');
            if (emailInput) emailInput.value = '';
            if (passwordInput) passwordInput.value = '';
            if (errorEl) errorEl.classList.remove('show');
            
            showNotification('success', 'Успешный вход', `Добро пожаловать, ${currentUser.username}!`);
            
            setTimeout(() => {
                showMainScreen();
                loadDashboard().catch(err => {
                    console.error('Failed to load dashboard:', err);
                    showNotification('error', 'Ошибка', 'Не удалось загрузить данные');
                });
            }, 500);
        } else {
            const errorMsg = data.error || 'Ошибка входа';
            showNotification('error', 'Ошибка входа', errorMsg);
            if (errorEl) {
                errorEl.textContent = errorMsg;
                errorEl.classList.add('show');
            }
        }
    } catch (error) {
        console.error('Login error:', error);
        const errorMsg = 'Ошибка соединения с сервером';
        showNotification('error', 'Ошибка', errorMsg);
        if (errorEl) {
            errorEl.textContent = errorMsg;
            errorEl.classList.add('show');
        }
    }
}

async function handleRegister() {
    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const errorEl = document.getElementById('register-error');

    if (!username || !email || !password) {
        showNotification('error', 'Ошибка', 'Заполните все поля');
        if (errorEl) {
            errorEl.textContent = 'Заполните все поля';
            errorEl.classList.add('show');
        }
        return;
    }

    if (password.length < 6) {
        showNotification('error', 'Ошибка', 'Пароль должен содержать минимум 6 символов');
        if (errorEl) {
            errorEl.textContent = 'Пароль должен содержать минимум 6 символов';
            errorEl.classList.add('show');
        }
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });

        const data = await response.json();

        if (response.ok) {
            token = data.data.token;
            currentUser = data.data.user;
            localStorage.setItem('token', token);
            
            const usernameInput = document.getElementById('register-username');
            const emailInput = document.getElementById('register-email');
            const passwordInput = document.getElementById('register-password');
            if (usernameInput) usernameInput.value = '';
            if (emailInput) emailInput.value = '';
            if (passwordInput) passwordInput.value = '';
            if (errorEl) errorEl.classList.remove('show');
            
            showNotification('success', 'Регистрация успешна', `Добро пожаловать, ${currentUser.username}! Вы успешно зарегистрированы.`);
            
            setTimeout(() => {
                showMainScreen();
                loadDashboard().catch(err => {
                    console.error('Failed to load dashboard:', err);
                    showNotification('error', 'Ошибка', 'Не удалось загрузить данные');
                });
            }, 500);
        } else {
            const errorMsg = data.error || 'Ошибка регистрации';
            showNotification('error', 'Ошибка регистрации', errorMsg);
            if (errorEl) {
                errorEl.textContent = errorMsg;
                errorEl.classList.add('show');
            }
        }
    } catch (error) {
        console.error('Register error:', error);
        const errorMsg = 'Ошибка соединения с сервером';
        showNotification('error', 'Ошибка', errorMsg);
        if (errorEl) {
            errorEl.textContent = errorMsg;
            errorEl.classList.add('show');
        }
    }
}

function handleLogout() {
    token = null;
    currentUser = null;
    localStorage.removeItem('token');
    showNotification('info', 'Выход', 'Вы успешно вышли из системы');
    setTimeout(() => {
        document.getElementById('auth-screen').classList.add('active');
        document.getElementById('main-screen').classList.remove('active');
    }, 500);
}

function showMainScreen() {
    try {
        const authScreen = document.getElementById('auth-screen');
        const mainScreen = document.getElementById('main-screen');
        const usernameDisplay = document.getElementById('username-display');
        
        if (!authScreen || !mainScreen) {
            console.error('Screen elements not found', { authScreen: !!authScreen, mainScreen: !!mainScreen });
            return;
        }
        
        console.log('Switching to main screen', { currentUser });
        
        authScreen.classList.remove('active');
        mainScreen.classList.add('active');
        
        if (usernameDisplay && currentUser) {
            usernameDisplay.textContent = currentUser.username;
        }
        
        console.log('Main screen should be visible now');
    } catch (error) {
        console.error('Error showing main screen:', error);
        showNotification('error', 'Ошибка', 'Не удалось переключить экран');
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
        const response = await fetch(`${API_URL}/transactions/stats/summary`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success) {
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
        const response = await fetch(`${API_URL}/categories`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success) {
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

document.getElementById('transaction-type').addEventListener('change', () => {
    loadCategories();
});

async function loadTransactions(page = 1) {
    try {
        let url = `${API_URL}/transactions?page=${page}&limit=10`;
        if (currentFilter) {
            url += `&type=${currentFilter}`;
        }
        const response = await fetch(url, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success) {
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

document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.type;
        loadTransactions(1);
    });
});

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

async function addCategory() {
    const name = document.getElementById('category-name').value;
    const type = document.getElementById('category-type').value;

    if (!name || !name.trim()) {
        showNotification('error', 'Ошибка', 'Введите название категории');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/categories`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ name: name.trim(), type })
        });

        const data = await response.json();
        if (response.ok) {
            closeModal('add-category-modal');
            document.getElementById('category-name').value = '';
            showNotification('success', 'Успешно', `Категория "${name}" добавлена`);
            loadCategories();
        } else {
            showNotification('error', 'Ошибка', data.error || 'Ошибка создания категории');
        }
    } catch (error) {
        showNotification('error', 'Ошибка', 'Ошибка соединения');
    }
}

async function addTransaction() {
    const amount = parseFloat(document.getElementById('transaction-amount').value);
    const type = document.getElementById('transaction-type').value;
    const category = document.getElementById('transaction-category').value;
    const description = document.getElementById('transaction-description').value;
    const date = document.getElementById('transaction-date').value;

    if (!amount || amount <= 0) {
        showNotification('error', 'Ошибка', 'Введите корректную сумму');
        return;
    }

    if (!category) {
        showNotification('error', 'Ошибка', 'Выберите категорию');
        return;
    }

    try {
        const response = await fetch(`${API_URL}/transactions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ amount, type, category, description, date })
        });

        const data = await response.json();
        if (response.ok) {
            closeModal('add-transaction-modal');
            document.getElementById('transaction-amount').value = '';
            document.getElementById('transaction-description').value = '';
            showNotification('success', 'Успешно', `Транзакция на ${formatCurrency(amount)} добавлена`);
            loadDashboard();
        } else {
            showNotification('error', 'Ошибка', data.error || 'Ошибка создания транзакции');
        }
    } catch (error) {
        showNotification('error', 'Ошибка', 'Ошибка соединения');
    }
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'RUB',
        minimumFractionDigits: 0
    }).format(amount);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    }).format(date);
}

window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('active');
    }
}

