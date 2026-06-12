// ── Search ──────────────────────────────
let searchTimer = null;

document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('searchInput');

    input?.addEventListener('input', () => {
        clearTimeout(searchTimer);
        const q = input.value.trim();
        if (!q) {
            document.getElementById('searchResults').classList.remove('show');
            return;
        }
        searchTimer = setTimeout(() => searchUsers(q), 400);
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.nav-search')) {
            document.getElementById('searchResults').classList.remove('show');
        }
    });

    // Check if already logged in
    if (localStorage.getItem('token')) {
        showApp();
    }
});

const searchUsers = async (q) => {
    try {
        const res = await userAPI.search(q);
        const dd = document.getElementById('searchResults');
        dd.innerHTML = '';
        if (!res.data.length) {
            dd.innerHTML = '<p style="padding:12px;color:var(--text-light);font-size:0.85rem">No users found</p>';
        } else {
            res.data.forEach(user => {
                const avatar = `https://ui-avatars.com/api/?name=${user.username}&background=6C63FF&color=fff`;
                const item = document.createElement('div');
                item.className = 'search-item';
                item.innerHTML = `<img src="${avatar}" alt=""/><span>${escapeHtml(user.username)}</span>`;
                item.onclick = () => {
                    openUserProfile(user._id);
                    dd.classList.remove('show');
                    document.getElementById('searchInput').value = '';
                };
                dd.appendChild(item);
            });
        }
        dd.classList.add('show');
    } catch { }
};

const loadSuggestedUsers = async () => {
    try {
        const res = await userAPI.search('a');
        const container = document.getElementById('suggestedUsers');
        container.innerHTML = '';
        res.data.slice(0, 4).forEach(user => {
            if (user._id === currentUser._id) return;
            const avatar = `https://ui-avatars.com/api/?name=${user.username}&background=6C63FF&color=fff`;
            const div = document.createElement('div');
            div.className = 'suggest-item';
            div.innerHTML = `
        <img src="${avatar}" alt="" onclick="openUserProfile('${user._id}')"/>
        <div class="suggest-item-info" onclick="openUserProfile('${user._id}')">
          <span>${escapeHtml(user.username)}</span>
          <small>${user.followersCount || 0} followers</small>
        </div>
        <button class="suggest-follow-btn" onclick="quickFollow('${user._id}', this)">Follow</button>`;
            container.appendChild(div);
        });
    } catch { }
};

const quickFollow = async (userId, btn) => {
    try {
        const res = await userAPI.follow(userId);
        btn.textContent = res.isFollowing ? 'Unfollow' : 'Follow';
        showToast(res.message, 'success');
    } catch (err) {
        showToast(err.message, 'error');
    }
};

// ── Helpers ──────────────────────────────
const showToast = (msg, type = '') => {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = `toast ${type}`;
    setTimeout(() => t.classList.add('hidden'), 3000);
};

const timeAgo = (date) => {
    const diff = Math.floor((Date.now() - new Date(date)) / 1000);
    if (diff < 60) return 'just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
};

const escapeHtml = (str) => {
    const d = document.createElement('div');
    d.appendChild(document.createTextNode(str || ''));
    return d.innerHTML;
};