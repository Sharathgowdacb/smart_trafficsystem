// Authentication Data
let allUsers = [];

// Load users from JSON
async function loadUsers() {
    try {
        const response = await fetch('data/users.json');
        allUsers = await response.json();
        console.log('Users loaded successfully:', allUsers);
    } catch (error) {
        console.error('Error loading users:', error);
        // Fallback data if JSON fails
        allUsers = [
            { id: 1, email: 'public@gmail.com', password: '1234', role: 'public', name: 'John Public' },
            { id: 2, email: 'police@gmail.com', password: 'admin123', role: 'police', name: 'Officer Smith' }
        ];
    }
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    loadUsers();
    setupEventListeners();
    checkExistingSession();
});

// Setup Event Listeners
function setupEventListeners() {
    const form = document.getElementById('loginForm');
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');

    form.addEventListener('submit', handleLogin);
    togglePassword.addEventListener('click', () => togglePasswordVisibility(passwordInput, togglePassword));
}

// Toggle Password Visibility
function togglePasswordVisibility(input, button) {
    if (input.type === 'password') {
        input.type = 'text';
        button.innerHTML = '<i class="fas fa-eye-slash"></i>';
    } else {
        input.type = 'password';
        button.innerHTML = '<i class="fas fa-eye"></i>';
    }
}

// Main Login Handler
async function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const role = document.querySelector('input[name="role"]:checked').value;
    const rememberMe = document.getElementById('rememberMe').checked;

    // Reset alerts
    clearAlerts();

    // Validation
    if (!email || !password) {
        showAlert('Please fill in all fields', 'error');
        return;
    }

    if (!isValidEmail(email)) {
        showAlert('Please enter a valid email address', 'error');
        return;
    }

    // Authenticate
    const user = authenticateUser(email, password, role);

    if (user) {
        // Show success animation
        showSuccessAnimation();

        // Save session
        saveSession(user, rememberMe);

        // Redirect after animation
        setTimeout(() => {
            redirectByRole(user.role);
        }, 1500);
    } else {
        showAlert('❌ Invalid credentials or role mismatch', 'error');
        
        // Shake animation
        document.querySelector('.login-card').style.animation = 'shake 0.5s ease';
        setTimeout(() => {
            document.querySelector('.login-card').style.animation = '';
        }, 500);
    }
}

// Email Validation
function isValidEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Authenticate User
function authenticateUser(email, password, selectedRole) {
    return allUsers.find(user => 
        user.email.toLowerCase() === email.toLowerCase() &&
        user.password === password &&
        user.role === selectedRole
    );
}

// Save Session to LocalStorage
function saveSession(user, rememberMe) {
    const sessionData = {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        loginTime: new Date().toISOString(),
        rememberMe: rememberMe
    };

    if (rememberMe) {
        localStorage.setItem('trafficSession', JSON.stringify(sessionData));
        localStorage.setItem('trafficRememberMe', 'true');
    } else {
        sessionStorage.setItem('trafficSession', JSON.stringify(sessionData));
    }

    console.log('Session saved:', sessionData);
}

// Check Existing Session
function checkExistingSession() {
    const localSession = localStorage.getItem('trafficSession');
    const sessionSession = sessionStorage.getItem('trafficSession');
    const rememberMe = localStorage.getItem('trafficRememberMe');

    if (localSession && rememberMe === 'true') {
        const session = JSON.parse(localSession);
        redirectByRole(session.role);
    } else if (sessionSession) {
        const session = JSON.parse(sessionSession);
        redirectByRole(session.role);
    }
}

// Show Alerts
function showAlert(message, type = 'info') {
    const alertBox = document.getElementById('alertBox');
    
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert ${type}`;
    
    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-check-circle';
    else if (type === 'error') icon = 'fa-exclamation-circle';
    else if (type === 'warning') icon = 'fa-exclamation-triangle';
    
    alertDiv.innerHTML = `<i class="fas ${icon}"></i><span>${message}</span>`;
    
    alertBox.appendChild(alertDiv);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        alertDiv.style.animation = 'slideUp 0.3s ease forwards';
        setTimeout(() => alertDiv.remove(), 300);
    }, 5000);
}

// Clear Alerts
function clearAlerts() {
    document.getElementById('alertBox').innerHTML = '';
}

// Success Animation
function showSuccessAnimation() {
    const animation = document.getElementById('successAnimation');
    animation.classList.add('show');
    
    setTimeout(() => {
        animation.classList.remove('show');
    }, 1500);
}

// Redirect Based on Role
function redirectByRole(role) {
    if (role === 'public') {
        window.location.href = 'index.html?role=public';
    } else if (role === 'police') {
        window.location.href = 'police-dashboard.html';
    }
}

// Logout Function (for use in other pages)
function logout() {
    localStorage.removeItem('trafficSession');
    sessionStorage.removeItem('trafficSession');
    localStorage.removeItem('trafficRememberMe');
    window.location.href = 'login.html';
}

// Get Current Session
function getCurrentSession() {
    const localSession = localStorage.getItem('trafficSession');
    const sessionSession = sessionStorage.getItem('trafficSession');
    
    if (localSession) return JSON.parse(localSession);
    if (sessionSession) return JSON.parse(sessionSession);
    return null;
}

// CSS Shake Animation
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        25% { transform: translateX(-10px); }
        75% { transform: translateX(10px); }
    }
    
    @keyframes slideUp {
        to {
            opacity: 0;
            transform: translateY(-10px);
        }
    }
`;
document.head.appendChild(style);
