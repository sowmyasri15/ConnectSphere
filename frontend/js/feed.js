const API = 'http://localhost:5000/api';

function getAuthToken() {
  return localStorage.getItem('token');
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem('user') || 'null');
}

async function loadFeed() {
  const container = document.getElementById('feedPosts');
  if (!container) return;

  try {
    const response = await fetch(`${API}/posts`, { headers: { Authorization: `Bearer ${getAuthToken()}` } });
    const posts = await response.json();
    container.innerHTML = posts.map((post) => `
      <article class="post-card">
        <div class="post-head">
          <div class="post-user">
            <img src="${post.user?.profileImage ? `http://localhost:5000${post.user.profileImage}` : 'images/default-avatar.png'}" alt="avatar" />
            <div>
              <strong>${post.user?.name || 'User'}</strong>
              <div>@${post.user?.username || 'unknown'}</div>
            </div>
          </div>
          <div>${new Date(post.createdAt).toLocaleString()}</div>
        </div>
        ${post.image ? `<img class="post-image" src="http://localhost:5000${post.image}" alt="post" />` : ''}
        <p>${post.caption}</p>
        <div class="post-actions">
          <button onclick="toggleLike('${post._id}')">♥ ${post.likes?.length || 0}</button>
          <button onclick="toggleCommentBox('${post._id}')">💬 ${post.comments?.length || 0}</button>
          ${post.user?._id === getCurrentUser()?._id ? `<button onclick="deletePost('${post._id}')">Delete</button>` : ''}
        </div>
        <div class="comment-box" id="commentBox-${post._id}" style="display:none;">
          <input id="commentInput-${post._id}" placeholder="Write a comment..." />
          <button onclick="submitComment('${post._id}')">Post</button>
        </div>
        <div class="comment-list">
          ${(post.comments || []).map((comment) => `
            <div class="comment-item">
              <strong>${comment.user?.username || 'User'}:</strong> ${comment.text}
            </div>
          `).join('')}
        </div>
      </article>
    `).join('');
  } catch (error) {
    console.error(error);
  }
}

window.toggleLike = async (postId) => {
  try {
    const response = await fetch(`${API}/posts/${postId}/like`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${getAuthToken()}` }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Like failed');
    loadFeed();
  } catch (error) {
    alert(error.message);
  }
};

window.toggleCommentBox = (postId) => {
  const box = document.getElementById(`commentBox-${postId}`);
  if (box) box.style.display = box.style.display === 'flex' ? 'none' : 'flex';
};

window.submitComment = async (postId) => {
  const input = document.getElementById(`commentInput-${postId}`);
  try {
    const response = await fetch(`${API}/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${getAuthToken()}`
      },
      body: JSON.stringify({ postId, text: input.value })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Comment failed');
    loadFeed();
  } catch (error) {
    alert(error.message);
  }
};

window.deletePost = async (postId) => {
  try {
    const response = await fetch(`${API}/posts/${postId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${getAuthToken()}` }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Delete failed');
    loadFeed();
  } catch (error) {
    alert(error.message);
  }
};

window.addEventListener('DOMContentLoaded', () => {
  const token = getAuthToken();
  if (!token) {
    window.location.href = 'login.html';
    return;
  }
  loadFeed();
});
