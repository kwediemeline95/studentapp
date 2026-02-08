const API_BASE_URL = 'http://localhost:3000/api';

const api = {
    getToken() {
        return localStorage.getItem('token');
    },
    setToken(token) {
        localStorage.setItem('token', token);
    },
    removeToken() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    },
    getUser() {
        const user = localStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },
    setUser(user) {
        localStorage.setItem('user', JSON.stringify(user));
    },
    isAuthenticated() {
        return !!this.getToken();
    },

    async request(endpoint, options = {}) {
        const url = `${API_BASE_URL}${endpoint}`;
        const headers = { 'Content-Type': 'application/json', ...options.headers };

        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            const response = await fetch(url, { ...options, headers });
            const data = await response.json();

            if (!response.ok) {
                if (response.status === 401) {
                    this.removeToken();
                    window.location.href = 'index.html';
                }
                throw new Error(data.message || 'Request failed');
            }
            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    // Auth endpoints
    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        if (data.success) {
            this.setToken(data.data.token);
            this.setUser(data.data.user);
        }
        return data;
    },

    async register(userData) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    },

    async getProfile() {
        return this.request('/auth/profile');
    },

    // Students
    async getStudents() { return this.request('/students'); },
    async getStudent(id) { return this.request(`/students/${id}`); },
    async createStudent(data) {
        return this.request('/students', { method: 'POST', body: JSON.stringify(data) });
    },
    async updateStudent(id, data) {
        return this.request(`/students/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    },
    async deleteStudent(id) {
        return this.request(`/students/${id}`, { method: 'DELETE' });
    },
    async getStudentGrades(id) { return this.request(`/students/${id}/grades`); },

    // Teachers
    async getTeachers() { return this.request('/teachers'); },
    async getTeacher(id) { return this.request(`/teachers/${id}`); },
    async createTeacher(data) {
        return this.request('/teachers', { method: 'POST', body: JSON.stringify(data) });
    },
    async updateTeacher(id, data) {
        return this.request(`/teachers/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    },
    async deleteTeacher(id) {
        return this.request(`/teachers/${id}`, { method: 'DELETE' });
    },

    // Grades
    async getGrades() { return this.request('/grades'); },
    async getMyGrades() { return this.request('/grades/my-grades'); },
    async getMyAssignedGrades() { return this.request('/grades/my-assigned'); },
    async createGrade(data) {
        return this.request('/grades', { method: 'POST', body: JSON.stringify(data) });
    },
    async updateGrade(id, data) {
        return this.request(`/grades/${id}`, { method: 'PUT', body: JSON.stringify(data) });
    },
    async deleteGrade(id) {
        return this.request(`/grades/${id}`, { method: 'DELETE' });
    },

    logout() {
        this.removeToken();
        window.location.href = 'index.html';
    }
};

// Utility functions
function showAlert(message, type = 'success') {
    const existing = document.querySelector('.alert');
    if (existing) existing.remove();

    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.innerHTML = `<span>${type === 'success' ? '✓' : '✕'}</span><span>${message}</span>`;

    const main = document.querySelector('main') || document.body;
    main.insertBefore(alert, main.firstChild);

    setTimeout(() => alert.remove(), 5000);
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric'
    });
}

function getGradeColor(score) {
    if (score >= 90) return 'success';
    if (score >= 70) return 'primary';
    if (score >= 50) return 'warning';
    return 'danger';
}

function checkAuth() {
    if (!api.isAuthenticated()) {
        window.location.href = 'index.html';
        return false;
    }
    return true;
}
