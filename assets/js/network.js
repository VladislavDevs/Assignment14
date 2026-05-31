// Управление уведомлениями о состоянии сети
let notificationTimeout;

function showNetworkMessage(message, bgColor = '#1f2937') {
    const notif = document.getElementById('networkNotification');
    if (!notif) return;
    notif.textContent = message;
    notif.style.backgroundColor = bgColor;
    notif.classList.add('show');
    if (notificationTimeout) clearTimeout(notificationTimeout);
    notificationTimeout = setTimeout(() => {
        notif.classList.remove('show');
    }, 3000);
}

// Обработчики изменения сети
function handleNetworkChange() {
    if (navigator.onLine) {
        showNetworkMessage('Соединение восстановлено', '#10b981');
    } else {
        showNetworkMessage('Вы в офлайне. Некоторые функции могут быть недоступны.', '#dc2626');
    }
}

// Перехват глобального fetch для показа сообщения в офлайне (улучшение UX)
const originalFetch = window.fetch;
window.fetch = function(...args) {
    if (!navigator.onLine) {
        showNetworkMessage('Вы находитесь в офлайн-режиме. Запрос не отправлен.', '#dc2626');
        return Promise.reject(new Error('Offline'));
    }
    return originalFetch(...args);
};

// Инициализация слушателей сети
function initNetworkListeners() {
    window.addEventListener('online', handleNetworkChange);
    window.addEventListener('offline', handleNetworkChange);
    // Первоначальная проверка
    if (!navigator.onLine) {
        showNetworkMessage('Вы в офлайне', '#dc2626');
    }
}

// Экспорт
window.network = {
    showNetworkMessage,
    initNetworkListeners
};