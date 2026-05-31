// Главный скрипт инициализации приложения
(function() {
    // Получаем ссылки на DOM-элементы
    const loginPanel = document.getElementById('loginPanel');
    const shopPanel = document.getElementById('shopPanel');
    const userArea = document.getElementById('userArea');
    const loginBtn = document.getElementById('loginBtn');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const emailError = document.getElementById('emailError');
    const passwordError = document.getElementById('passwordError');
    const loginError = document.getElementById('loginError');

    // Функция экранирования HTML
    function escapeHtml(str) {
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }

    // Обновление интерфейса в зависимости от авторизации
    function updateUI() {
        const isValid = window.auth.isTokenValid();
        const userEmail = window.auth.getUserEmail();

        if (isValid && userEmail) {
            loginPanel.style.display = 'none';
            shopPanel.style.display = 'block';
            userArea.innerHTML = `
                <span class="user-name">${escapeHtml(userEmail)}</span>
                <button id="logoutBtn" class="logout-btn">Выйти</button>
            `;
            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', () => {
                    window.auth.clearAuthData();
                    updateUI();
                    window.network.showNetworkMessage('Вы вышли из системы', '#10b981');
                });
            }
        } else {
            if (window.auth.getToken() && !isValid) {
                window.auth.clearAuthData();
                window.network.showNetworkMessage('Сессия истекла, войдите снова', '#dc2626');
            }
            loginPanel.style.display = 'block';
            shopPanel.style.display = 'none';
            userArea.innerHTML = `<button id="gotoLoginBtn">Войти</button>`;
            const gotoBtn = document.getElementById('gotoLoginBtn');
            if (gotoBtn) {
                gotoBtn.addEventListener('click', () => {
                    document.querySelector('.login-form').scrollIntoView({ behavior: 'smooth' });
                });
            }
        }
    }

    // Валидация полей формы
    function validateForm() {
        let isValid = true;
        const email = emailInput.value.trim();
        const password = passwordInput.value;

        const emailRegex = /^[^\s@]+@([^\s@]+\.)+[^\s@]+$/;
        if (!email) {
            emailError.textContent = 'Email обязателен';
            isValid = false;
        } else if (!emailRegex.test(email)) {
            emailError.textContent = 'Введите корректный email (например, name@domain.com)';
            isValid = false;
        } else {
            emailError.textContent = '';
        }

        if (!password) {
            passwordError.textContent = 'Пароль обязателен';
            isValid = false;
        } else if (password.length < 6) {
            passwordError.textContent = 'Пароль должен содержать не менее 6 символов';
            isValid = false;
        } else {
            passwordError.textContent = '';
        }

        return isValid;
    }

    // Обработчик входа
    async function handleLogin() {
        if (!validateForm()) return;

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        loginBtn.disabled = true;
        loginBtn.textContent = 'Вход...';
        loginError.textContent = '';

        try {
            const response = await window.auth.performLogin(email, password);
            if (response.success) {
                window.auth.saveAuthData(response.token, response.user.email);
                updateUI();
                emailInput.value = '';
                passwordInput.value = '';
                window.network.showNetworkMessage('Вход выполнен успешно!', '#10b981');
            } else {
                loginError.textContent = response.message || 'Ошибка входа';
            }
        } catch (err) {
            loginError.textContent = err.message || 'Ошибка соединения с сервером';
            if (!navigator.onLine) {
                window.network.showNetworkMessage('Нет соединения. Проверьте интернет.', '#dc2626');
            }
        } finally {
            loginBtn.disabled = false;
            loginBtn.textContent = 'Войти';
        }
    }

    // Регистрация Service Worker
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', async () => {
            try {
                const registration = await navigator.serviceWorker.register('/service-worker.js');
                console.log('Service Worker registered with scope:', registration.scope);
            } catch (error) {
                console.error('Service Worker registration failed:', error);
            }
        });
    }

    // Инициализация приложения
    function init() {
        updateUI();
        loginBtn.addEventListener('click', handleLogin);
        window.network.initNetworkListeners();
    }

    // Запуск после полной загрузки DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();