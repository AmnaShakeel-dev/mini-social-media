const API = 'http://localhost:5000/api';

const getToken = () => localStorage.getItem('token');

const headers = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${getToken()}`
});

const apiCall = async (method, endpoint, body = null, isFormData = false) => {
    const options = {
        method,
        headers: isFormData
            ? { 'Authorization': `Bearer ${getToken()}` }
            : headers()
    };
    if (body) options.body = isFormData ? body : JSON.stringify(body);

    const res = await fetch(`${API}${endpoint}`, options);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Something went wrong');
    return data;
};

// Auth
const authAPI = {
    register: (body) => apiCall('POST', '/auth/register', body),
    login: (body) => apiCall('POST', '/auth/login', body),
    me: () => apiCall('GET', '/auth/me')
};

// Users
const userAPI = {
    getProfile: (id) => apiCall('GET', `/users/${id}`),
    update: (id, body) => apiCall('PUT', `/users/${id}`, body),
    follow: (id) => apiCall('POST', `/users/${id}/follow`),
    search: (q) => apiCall('GET', `/users/search?q=${q}`)
};

// Posts
const postAPI = {
    getAll: () => apiCall('GET', '/posts'),
    create: (fd) => apiCall('POST', '/posts', fd, true),
    update: (id, body) => apiCall('PUT', `/posts/${id}`, body),
    delete: (id) => apiCall('DELETE', `/posts/${id}`),
    like: (id) => apiCall('POST', `/posts/${id}/like`)
};

// Comments
const commentAPI = {
    get: (postId) => apiCall('GET', `/comments/${postId}`),
    create: (postId, body) => apiCall('POST', `/comments/${postId}`, body),
    delete: (id) => apiCall('DELETE', `/comments/${id}`)
};