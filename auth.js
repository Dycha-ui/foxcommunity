const firebaseConfig = {
  apiKey: "AIzaSyA0RR8FbqfgotyxQjOh5qM1UnFOvizQrFM",
  authDomain: "fox-community.firebaseapp.com",
  projectId: "fox-community",
  storageBucket: "fox-community.firebasestorage.app",
  messagingSenderId: "984542261390",
  appId: "1:984542261390:web:8a48b191bddb5d47b899df",
  measurementId: "G-FMMNCJYJES"
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);

// --- Toast ---
function showToast(message, type = 'info') {
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();

    const colors = {
        success: '#22c55e',
        error: '#ef4444',
        info: '#f97316'
    };

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.style.borderLeftColor = colors[type] || colors.info;
    toast.innerHTML = `
        <span style="color:${colors[type] || colors.info};flex-shrink:0;">
            ${type === 'success' ? '✓' : type === 'error' ? '✕' : '!'}
        </span>
        <span>${message}</span>
    `;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));

    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3500);
}

// --- Loading state ---
function setLoading(btn, loading) {
    if (loading) {
        btn.dataset.originalText = btn.textContent;
        btn.textContent = 'Proszę czekać...';
        btn.disabled = true;
        btn.style.opacity = '0.6';
    } else {
        btn.textContent = btn.dataset.originalText || btn.textContent;
        btn.disabled = false;
        btn.style.opacity = '1';
    }
}

// --- Register ---
async function handleRegister(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const passwordConfirm = document.getElementById('regPasswordConfirm').value;

    if (!email || !password) {
        showToast('Wypełnij wszystkie pola', 'error');
        return;
    }

    if (password.length < 6) {
        showToast('Hasło musi mieć minimum 6 znaków', 'error');
        return;
    }

    if (password !== passwordConfirm) {
        showToast('Hasła nie są identyczne', 'error');
        return;
    }

    setLoading(btn, true);
    try {
        await auth.createUserWithEmailAndPassword(email, password);
        await auth.currentUser.sendEmailVerification();
        showToast('Konto stworzone! Sprawdź email w celu weryfikacji.', 'success');
        setTimeout(() => window.location.href = '/', 1500);
    } catch (err) {
        const messages = {
            'auth/email-already-in-use': 'Ten email jest już zarejestrowany',
            'auth/invalid-email': 'Nieprawidłowy adres email',
            'auth/weak-password': 'Hasło jest za słabe (min. 6 znaków)',
            'auth/too-many-requests': 'Zbyt wiele prób. Spróbuj za chwilę'
        };
        showToast(messages[err.code] || 'Błąd rejestracji: ' + err.message, 'error');
    }
    setLoading(btn, false);
}

// --- Login ---
async function handleLogin(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
        showToast('Wypełnij wszystkie pola', 'error');
        return;
    }

    setLoading(btn, true);
    try {
        await auth.signInWithEmailAndPassword(email, password);
        showToast('Zalogowano pomyślnie!', 'success');
        setTimeout(() => window.location.href = '/dashboard.html', 800);
    } catch (err) {
        const messages = {
            'auth/user-not-found': 'Nie znaleziono konta z tym emailem',
            'auth/wrong-password': 'Nieprawidłowe hasło',
            'auth/invalid-email': 'Nieprawidłowy adres email',
            'auth/too-many-requests': 'Zbyt wiele prób. Spróbuj za chwilę',
            'auth/invalid-credential': 'Nieprawidłowy email lub hasło'
        };
        showToast(messages[err.code] || 'Błąd logowania: ' + err.message, 'error');
    }
    setLoading(btn, false);
}

// --- Forgot Password ---
async function handleForgotPassword(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const email = document.getElementById('forgotEmail').value.trim();

    if (!email) {
        showToast('Podaj adres email', 'error');
        return;
    }

    setLoading(btn, true);
    try {
        await auth.sendPasswordResetEmail(email);
        showToast('Link do resetu hasła wysłany na email!', 'success');
        setTimeout(() => window.location.href = '/', 2000);
    } catch (err) {
        const messages = {
            'auth/user-not-found': 'Nie znaleziono konta z tym emailem',
            'auth/invalid-email': 'Nieprawidłowy adres email',
            'auth/too-many-requests': 'Zbyt wiele prób. Spróbuj za chwilę'
        };
        showToast(messages[err.code] || 'Błąd: ' + err.message, 'error');
    }
    setLoading(btn, false);
}

// --- Logout ---
async function handleLogout() {
    try {
        await auth.signOut();
        window.location.href = '/';
    } catch (err) {
        showToast('Błąd wylogowania', 'error');
    }
}

// --- Password toggle ---
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const icon = input.parentElement.querySelector('.toggle-icon');
    if (input.type === 'password') {
        input.type = 'text';
        icon.textContent = '👁️';
    } else {
        input.type = 'password';
        icon.textContent = '👁️‍🗨️';
    }
}