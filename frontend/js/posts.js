let currentPostId = null;

const loadFeed = async () => {
    const container = document.getElementById('postsContainer');
    container.innerHTML = '<div class="loader"><i class="fas fa-spinner fa-spin"></i></div>';
    try {
        const res = await postAPI.getAll();
        container.innerHTML = '';
        if (!res.data.length) {
            container.innerHTML = '<p style="text-align:center;color:var(--text-light);padding:40px">No posts yet. Be the first!</p>';
            return;
        }
        res.data.forEach(post => container.appendChild(createPostCard(post)));
    } catch (err) {
        container.innerHTML = `<p style="text-align:center;color:#EF4444;padding:40px">${err.message}</p>`;
    }
};

const createPostCard = (post) => {
    const isOwner = currentUser && post.author._id === currentUser._id;
    const isLiked = currentUser && post.likes?.includes(currentUser._id);
    const avatar = `https://ui-avatars.com/api/?name=${post.author.username}&background=6C63FF&color=fff`;
    const time = timeAgo(post.createdAt);

    const card = document.createElement('div');
    card.className = 'post-card';
    card.id = `post-${post._id}`;

    card.innerHTML = `
    <div class="post-header">
      <img src="${avatar}" alt="avatar" onclick="openUserProfile('${post.author._id}')"/>
      <div class="post-author">
        <strong onclick="openUserProfile('${post.author._id}')">${escapeHtml(post.author.username)}</strong>
        <span>${time}</span>
      </div>
      ${isOwner ? `
      <div class="post-menu">
        <button class="post-menu-btn" onclick="toggleMenu('${post._id}')">
          <i class="fas fa-ellipsis-h"></i>
        </button>
        <div class="post-menu-dropdown" id="menu-${post._id}">
          <button onclick="deletePost('${post._id}')">
            <i class="fas fa-trash"></i> Delete
          </button>
        </div>
      </div>` : ''}
    </div>
    <p class="post-content">${escapeHtml(post.content)}</p>
    ${post.image ? `<img src="http://localhost:5000${post.image}" class="post-image" onclick="openPostModal('${post._id}')"/>` : ''}
    <div class="post-actions">
      <button class="action-btn ${isLiked ? 'liked' : ''}" onclick="likePost('${post._id}', this)">
        <i class="fa${isLiked ? 's' : 'r'} fa-heart"></i>
        <span>${post.likesCount || 0}</span>
      </button>
      <button class="action-btn" onclick="openPostModal('${post._id}')">
        <i class="far fa-comment"></i>
        <span>${post.commentsCount || 0}</span>
      </button>
    </div>`;

    return card;
};

const createPost = async () => {
    const content = document.getElementById('postContent').value.trim();
    const file = document.getElementById('postImage').files[0];

    if (!content) { showToast('Write something first!', 'error'); return; }

    const fd = new FormData();
    fd.append('content', content);
    if (file) fd.append('image', file);

    try {
        const res = await postAPI.create(fd);
        document.getElementById('postContent').value = '';
        document.getElementById('postImage').value = '';
        document.getElementById('imagePreview').innerHTML = '';
        document.getElementById('charCount').textContent = '0/500';
        const container = document.getElementById('postsContainer');
        container.prepend(createPostCard(res.data));
        showToast('Post created!', 'success');
    } catch (err) {
        showToast(err.message, 'error');
    }
};

const deletePost = async (postId) => {
    if (!confirm('Delete this post?')) return;
    try {
        await postAPI.delete(postId);
        document.getElementById(`post-${postId}`)?.remove();
        showToast('Post deleted', 'success');
    } catch (err) {
        showToast(err.message, 'error');
    }
};

const likePost = async (postId, btn) => {
    try {
        const res = await postAPI.like(postId);
        const icon = btn.querySelector('i');
        const count = btn.querySelector('span');
        btn.classList.toggle('liked', res.liked);
        icon.className = res.liked ? 'fas fa-heart' : 'far fa-heart';
        count.textContent = res.likesCount;
    } catch (err) {
        showToast(err.message, 'error');
    }
};

const openPostModal = async (postId) => {
    currentPostId = postId;
    document.getElementById('postModal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    try {
        const [postRes, commentsRes] = await Promise.all([
            postAPI.getPost(postId),
            commentAPI.get(postId)
        ]);

        const post = postRes.data;
        const avatar = `https://ui-avatars.com/api/?name=${post.author.username}&background=6C63FF&color=fff`;

        document.getElementById('modalPostContent').innerHTML = `
      <div class="post-header">
        <img src="${avatar}" alt="avatar"/>
        <div class="post-author">
          <strong>${escapeHtml(post.author.username)}</strong>
          <span>${timeAgo(post.createdAt)}</span>
        </div>
      </div>
      <p class="post-content">${escapeHtml(post.content)}</p>
      ${post.image ? `<img src="http://localhost:5000${post.image}" class="post-image"/>` : ''}
    `;

        const cc = document.getElementById('commentsContainer');
        cc.innerHTML = '';
        if (!commentsRes.data.length) {
            cc.innerHTML = '<p style="color:var(--text-light);font-size:0.9rem">No comments yet</p>';
        } else {
            commentsRes.data.forEach(c => cc.appendChild(createCommentCard(c)));
        }
    } catch (err) {
        showToast(err.message, 'error');
    }
};

const createCommentCard = (comment) => {
    const avatar = `https://ui-avatars.com/api/?name=${comment.author.username}&background=6C63FF&color=fff`;
    const div = document.createElement('div');
    div.className = 'comment-card';
    div.innerHTML = `
    <img src="${avatar}" alt="avatar"/>
    <div class="comment-bubble">
      <strong>${escapeHtml(comment.author.username)}</strong>
      <p>${escapeHtml(comment.content)}</p>
      <small>${timeAgo(comment.createdAt)}</small>
    </div>`;
    return div;
};

const submitComment = async () => {
    const input = document.getElementById('commentInput');
    const content = input.value.trim();
    if (!content) return;

    try {
        const res = await commentAPI.create(currentPostId, { content });
        const cc = document.getElementById('commentsContainer');
        const empty = cc.querySelector('p');
        if (empty) empty.remove();
        cc.prepend(createCommentCard(res.data));
        input.value = '';

        // Update comment count on feed card
        const postCard = document.getElementById(`post-${currentPostId}`);
        if (postCard) {
            const countEl = postCard.querySelectorAll('.action-btn')[1]?.querySelector('span');
            if (countEl) countEl.textContent = parseInt(countEl.textContent || 0) + 1;
        }
        showToast('Comment added!', 'success');
    } catch (err) {
        showToast(err.message, 'error');
    }
};

const closeModal = () => {
    document.getElementById('postModal').classList.add('hidden');
    document.body.style.overflow = '';
    currentPostId = null;
};

const toggleMenu = (postId) => {
    document.querySelectorAll('.post-menu-dropdown').forEach(m => {
        if (m.id !== `menu-${postId}`) m.classList.remove('show');
    });
    document.getElementById(`menu-${postId}`)?.classList.toggle('show');
};

// Char counter
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('postContent')?.addEventListener('input', function () {
        document.getElementById('charCount').textContent = `${this.value.length}/500`;
    });

    document.getElementById('postImage')?.addEventListener('change', function () {
        const file = this.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            document.getElementById('imagePreview').innerHTML =
                `<img src="${e.target.result}" alt="preview"/>`;
        };
        reader.readAsDataURL(file);
    });

    document.addEventListener('click', (e) => {
        if (!e.target.closest('.post-menu')) {
            document.querySelectorAll('.post-menu-dropdown').forEach(m => m.classList.remove('show'));
        }
    });
});