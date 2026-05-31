// -----------------------------  Конфигурация API (имитация)  -----------------------------
const TOKEN_KEY = 'jwt_token';
const USER_KEY = 'user_email';

// Имитация запроса к API
async function mockLoginApi(email, password) {
    if (!navigator.onLine) {
        throw new Error('Нет соединения с интернетом');
    }
    await new Promise(resolve => setTimeout(resolve, 800));
    if (email && password && password.length >= 6) {
        const payload = {
            email: email,
            exp: Date.now() + 3600 * 1000 // токен живёт 1 час
        };
        const fakeToken = btoa(JSON.stringify(payload));
        return { success: true, token: fakeToken, user: { email } };
    } else {
        throw new Error('Неверный email или пароль');
    }
}

// Обёртка для вызова (можно заменить на реальный fetch)
async function performLogin(email, password) {
    return await mockLoginApi(email, password);
}

// Сохранение данных авторизации
function saveAuthData(token, email) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, email);
}

// Получение токена
function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

// Получение email пользователя
function getUserEmail() {
    return localStorage.getItem(USER_KEY);
}

// Очистка данных авторизации
function clearAuthData() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

// Проверка валидности токена (по сроку действия)
function isTokenValid() {
    const token = getToken();
    if (!token) return false;
    try {
        const payload = JSON.parse(atob(token));
        if (payload.exp && payload.exp > Date.now()) {
            return true;
        }
    } catch (e) {
        return false;
    }
    return false;
}

// Экспорт глобальных функций (для использования в main.js)
window.auth = {
    performLogin,
    saveAuthData,
    getToken,
    getUserEmail,
    clearAuthData,
    isTokenValid
};