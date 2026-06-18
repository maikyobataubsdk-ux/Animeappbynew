const ADMIN_CREDS = {
    username: 'admin',
    password: '28@RajPapa'
};

const SESSION_KEY = 'adminSession';
const LOGIN_TIME_KEY = 'adminLoggedAt';
const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours

export function adminLogin(username, password) {
    if (username === ADMIN_CREDS.username && password === ADMIN_CREDS.password) {
        localStorage.setItem(SESSION_KEY, 'true');
        localStorage.setItem(LOGIN_TIME_KEY, Date.now().toString());
        return true;
    }
    return false;
}

export function checkAdminSession() {
    const isLogged = localStorage.getItem(SESSION_KEY) === 'true';
    const loginTime = parseInt(localStorage.getItem(LOGIN_TIME_KEY) || '0');

    if (isLogged && (Date.now() - loginTime < SESSION_DURATION)) {
        return true;
    } else {
        adminLogout();
        return false;
    }
}

export function adminLogout() {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(LOGIN_TIME_KEY);
}

export function protectPage() {
    if (!checkAdminSession()) {
        const path = window.location.pathname;
        if (!path.endsWith('login.html')) {
            window.location.href = 'login.html';
        }
    } else {
        const path = window.location.pathname;
        if (path.endsWith('login.html')) {
            window.location.href = 'dashboard.html';
        }
    }
}
