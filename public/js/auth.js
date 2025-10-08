document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (token) {
        window.location.replace('/dashboard.html');
        return;
    }

    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');

    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
});

async function handleLogin(e) {
    e.preventDefault();
    const form = e.target;
    const email = form.email.value;
    const password = form.password.value;
    const errorEl = document.getElementById('error-message');

    if (!email || !password) {
        showNotification('error', 'Ошибка', 'Заполните все поля');
        if (errorEl) {
            errorEl.textContent = 'Заполните все поля';
            errorEl.classList.add('show');
        }
        return;
    }

    try {
        const { response, data } = await api.login(email, password);

        if (response.ok) {
            localStorage.setItem('token', data.data.token);
            showNotification('success', 'Успешный вход', `Добро пожаловать, ${data.data.user.username}!`);
            
            setTimeout(() => {
                window.location.replace('/dashboard.html');
            }, 800);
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

async function handleRegister(e) {
    e.preventDefault();
    const form = e.target;
    const username = form.username.value;
    const email = form.email.value;
    const password = form.password.value;
    const errorEl = document.getElementById('error-message');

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
        const { response, data } = await api.register(username, email, password);

        if (response.ok) {
            localStorage.setItem('token', data.data.token);
            showNotification('success', 'Регистрация успешна', `Добро пожаловать, ${data.data.user.username}!`);
            
            setTimeout(() => {
                window.location.replace('/dashboard.html');
            }, 800);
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

