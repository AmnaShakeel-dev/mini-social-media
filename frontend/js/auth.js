let currentUser = null;

const handleLogin = async () => {
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errEl = document.getElementById('authError');

    if (!email || !password) {
        errEl.textContent = 'Please fill all fields';
        return;
    }

    try {
        const res = await authAPI.login({ email, password });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('userId', res.data._id);
        currentUser = res.data;
        showApp();
    } catch (err) {
        errEl.textContent = err.message;
    }
};

const handleRegister = async () => {
    const username = document.getElementById('regUsername').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;
    const errEl = document.getElementById('authError');

    if (!username || !email || !password) {
        errEl.textContent = 'Please fill all fields';
        return;
    }

    try {
        const res = await authAPI.register({ username, email, password });
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('userId', res.data._id);
        currentUser = res.data;
        showApp();
    } catch (err) {
        errEl.textContent = err.message;
    }
};

const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    currentUser = null;
    document.getElementById('authScreen').classList.remove('hidden');
    document.getElementById('appScreen').classList.add('hidden');
    showToast('Logged out!');
};

const toggleAuth = () => {
    document.getElementById('loginForm').classList.toggle('active');
    document.getElementById('registerForm').classList.toggle('active');
    document.getElementById('authError').textContent = '';
};

const showApp = async () => {
    document.getElementById('authScreen').classList.add('hidden');
    document.getElementById('appScreen').classList.remove('hidden');
    await loadCurrentUser();
    loadFeed();
    loadSuggestedUsers();
};

const loadCurrentUser = async () => {
    try {
        const res = await authAPI.me();
        currentUser = res.data;
        updateSidebar();
    } catch {
        handleLogout();
    }
};

const updateSidebar = () => {
    if (!currentUser) return;
    const avatar = currentUser.avatar?.startsWith('http')
        ? currentUser.avatar
        : `https://ui-avatars.com/api/?name=${currentUser.username}&background=6C63FF&color=fff`;

    document.getElementById('sidebarAvatar').src = avatar;
    document.getElementById('sidebarUsername').textContent = currentUser.username;
    document.getElementById('sidebarBio').textContent = currentUser.bio || 'No bio yet';
    document.getElementById('sidebarFollowers').textContent = currentUser.followersCount || 0;
    document.getElementById('sidebarFollowing').textContent = currentUser.followingCount || 0;
    document.getElementById('createPostAvatar').src = avatar;
};