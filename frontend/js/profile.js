let viewingUserId = null;

const showPage = (page) => {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));

    if (page === 'feed') {
        document.getElementById('feedPage').classList.add('active');
        document.querySelectorAll('.nav-btn')[0].classList.add('active');
    } else {
        document.getElementById('profilePage').classList.add('active');
        document.querySelectorAll('.nav-btn')[1].classList.add('active');
        loadProfile(currentUser._id);
    }
};

const openUserProfile = (userId) => {
    viewingUserId = userId;
    showPage('profile');
    loadProfile(userId);
};

const loadProfile = async (userId) => {
    try {
        const res = await userAPI.getProfile(userId);
        const { user, posts, isFollowing } = res.data;
        const isMe = currentUser && user._id === currentUser._id;
        const avatar = `https://ui-avatars.com/api/?name=${user.username}&background=6C63FF&color=fff&size=200`;

        document.getElementById('profileAvatar').src = avatar;
        document.getElementById('profileUsername').textContent = user.username;
        document.getElementById('profileBio').textContent = user.bio || 'No bio yet';
        document.getElementById('profilePostsCount').textContent = posts.length;
        document.getElementById('profileFollowersCount').textContent = user.followersCount || 0;
        document.getElementById('profileFollowingCount').textContent = user.followingCount || 0;

        // Show correct buttons
        document.getElementById('editProfileBtn').classList.toggle('hidden', !isMe);
        document.getElementById('followBtn').classList.toggle('hidden', isMe);

        if (!isMe) {
            const followBtn = document.getElementById('followBtn');
            followBtn.textContent = isFollowing ? 'Unfollow' : 'Follow';
            followBtn.className = isFollowing ? 'btn-secondary' : 'btn-primary';
        }

        // Load posts grid
        const grid = document.getElementById('profilePostsContainer');
        grid.innerHTML = '';
        posts.forEach(post => {
            const thumb = document.createElement('div');
            thumb.className = 'profile-post-thumb';
            thumb.onclick = () => openPostModal(post._id);
            thumb.innerHTML = post.image
                ? `<img src="http://localhost:5000${post.image}" alt="post"/>
           <div class="overlay">
             <span><i class="fas fa-heart"></i> ${post.likesCount || 0}</span>
             <span><i class="fas fa-comment"></i> ${post.commentsCount || 0}</span>
           </div>`
                : `<div class="no-image">${escapeHtml(post.content.substring(0, 60))}...</div>
           <div class="overlay">
             <span><i class="fas fa-heart"></i> ${post.likesCount || 0}</span>
           </div>`;
            grid.appendChild(thumb);
        });

    } catch (err) {
        showToast(err.message, 'error');
    }
};

const toggleFollow = async () => {
    if (!viewingUserId) return;
    try {
        const res = await userAPI.follow(viewingUserId);
        const btn = document.getElementById('followBtn');
        btn.textContent = res.isFollowing ? 'Unfollow' : 'Follow';
        btn.className = res.isFollowing ? 'btn-secondary' : 'btn-primary';
        showToast(res.message, 'success');

        // Update follower count
        const countEl = document.getElementById('profileFollowersCount');
        countEl.textContent = parseInt(countEl.textContent) + (res.isFollowing ? 1 : -1);
    } catch (err) {
        showToast(err.message, 'error');
    }
};

const toggleEditProfile = () => {
    const form = document.getElementById('editProfileForm');
    form.classList.toggle('hidden');
    if (!form.classList.contains('hidden')) {
        document.getElementById('editUsername').value = currentUser.username;
        document.getElementById('editBio').value = currentUser.bio || '';
    }
};

const saveProfile = async () => {
    const username = document.getElementById('editUsername').value.trim();
    const bio = document.getElementById('editBio').value.trim();
    try {
        const res = await userAPI.update(currentUser._id, { username, bio });
        currentUser = { ...currentUser, ...res.data };
        toggleEditProfile();
        loadProfile(currentUser._id);
        updateSidebar();
        showToast('Profile updated!', 'success');
    } catch (err) {
        showToast(err.message, 'error');
    }
};