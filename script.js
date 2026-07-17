const USERS_KEY = 'smartEarthquakeUsers';
const CURRENT_USER_KEY = 'smartEarthquakeCurrentUser';

const demoUsers = [
    {
        name: 'System Admin',
        email: 'admin@smartdisaster.com',
        password: 'admin123',
        role: 'admin',
        phone: '0000000000'
    },
    {
        name: 'Rescue Company',
        email: 'company@smartdisaster.com',
        password: 'company123',
        role: 'company',
        phone: '9000000000'
    },
    {
        name: 'Volunteer Lead',
        email: 'volunteer@smartdisaster.com',
        password: 'volunteer123',
        role: 'volunteer',
        phone: '8000000000'
    }
];

function getUsers() {
    const storedUsers = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');

    if (!storedUsers.length) {
        localStorage.setItem(USERS_KEY, JSON.stringify(demoUsers));
        return demoUsers;
    }

    demoUsers.forEach((demoUser) => {
        const alreadyExists = storedUsers.some((storedUser) => storedUser.email.toLowerCase() === demoUser.email.toLowerCase());
        if (!alreadyExists) {
            storedUsers.push(demoUser);
        }
    });

    localStorage.setItem(USERS_KEY, JSON.stringify(storedUsers));
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
}

function showMessage(message, type = 'danger') {
    const alertBox = document.querySelector('.alert-message');
    if (!alertBox) {
        const box = document.createElement('div');
        box.className = `alert alert-${type} mt-3 alert-message`;
        box.textContent = message;
        document.body.appendChild(box);
        return;
    }

    alertBox.className = `alert alert-${type} mt-3 alert-message`;
    alertBox.textContent = message;
}

function loginAs(role, email, password) {
    const users = getUsers();
    const matchedUser = users.find((user) => user.role === role && user.email.toLowerCase() === email.toLowerCase() && user.password === password);

    if (!matchedUser) {
        showMessage('Invalid email or password for this role. Please try again.');
        return;
    }

    sessionStorage.setItem(CURRENT_USER_KEY, JSON.stringify(matchedUser));
    window.location.href = `${role}.html`;
}

function registerUser(name, email, password, role) {
    const users = getUsers();
    const exists = users.some((user) => user.email.toLowerCase() === email.toLowerCase());

    if (exists) {
        showMessage('An account with this email already exists. Please use another email.');
        return;
    }

    users.push({
        name,
        email,
        password,
        role,
        phone: ''
    });

    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    showMessage('Registration successful. You can now log in using your new role account.', 'success');
}

function showDashboardGreeting() {
    const welcomeMessage = document.getElementById('welcome-message');
    if (!welcomeMessage) {
        return;
    }

    const currentUser = JSON.parse(sessionStorage.getItem(CURRENT_USER_KEY) || 'null');
    if (!currentUser) {
        welcomeMessage.textContent = 'Dashboard';
        return;
    }

    const roleLabel = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);
    welcomeMessage.textContent = `${roleLabel} Dashboard — Welcome, ${currentUser.name}`;
}

document.addEventListener('DOMContentLoaded', () => {
    getUsers();
    showDashboardGreeting();

    const adminForm = document.getElementById('admin-login-form');
    const companyForm = document.getElementById('company-login-form');
    const volunteerForm = document.getElementById('volunteer-login-form');
    const registrationForm = document.getElementById('register-form');

    if (adminForm) {
        adminForm.addEventListener('submit', (event) => {
            event.preventDefault();
            loginAs('admin', document.getElementById('admin-email').value.trim(), document.getElementById('admin-password').value.trim());
        });
    }

    if (companyForm) {
        companyForm.addEventListener('submit', (event) => {
            event.preventDefault();
            loginAs('company', document.getElementById('company-email').value.trim(), document.getElementById('company-password').value.trim());
        });
    }

    if (volunteerForm) {
        volunteerForm.addEventListener('submit', (event) => {
            event.preventDefault();
            loginAs('volunteer', document.getElementById('volunteer-email').value.trim(), document.getElementById('volunteer-password').value.trim());
        });
    }

    if (registrationForm) {
        registrationForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const name = document.getElementById('full-name').value.trim();
            const email = document.getElementById('register-email').value.trim();
            const password = document.getElementById('register-password').value.trim();
            const confirmPasswordField = document.getElementById('confirm-password');
            const role = document.getElementById('member-type').value;

            if (!name || !email || !password || !role) {
                showMessage('Please complete all fields before registering.');
                return;
            }

            if (!confirmPasswordField) {
                showMessage('Password confirmation field is missing. Please refresh and try again.');
                return;
            }

            const confirmPassword = confirmPasswordField.value.trim();
            if (password !== confirmPassword) {
                showMessage('Passwords do not match. Please try again.');
                return;
            }

            registerUser(name, email, password, role);
            registrationForm.reset();
        });
    }
});