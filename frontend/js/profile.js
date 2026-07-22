const API = 'http://localhost:5000/api';

function getAuthToken() {
  return localStorage.getItem('token');
}

function getCurrentUser() {
  return JSON.parse(localStorage.getItem('user') || 'null');
}

function renderProfile(data) {
  const container = document.getElementById('profileContent') || document.getElementById('userProfileContent');
  if (!container) return;
  const user = data.user;
  const posts = data.posts || [];
  const currentUserId = getCurrentUser()?._id;
  const isFollowing = user.followers?.some((id) => id.toString() === currentUserId);
  container.innerHTML = `
    <div class="card profile-card">
      <div class="profile-banner">
        <img src="${user.coverImage ? `http://localhost:5000${user.coverImage}` : 'images/cover.jpg'}" alt="cover" />
        <div class="profile-meta">
          <img src="${user.profileImage ? `http://localhost:5000${user.profileImage}` : 'images/default-avatar.png'}" alt="avatar" />
          <div>
            <h2>${user.name}</h2>
            <p>@${user.username}</p>
            <p>${user.bio}</p>
          </div>
        </div>
      </div>
      <div class="profile-stats">
        <div><strong>${user.followers?.length || 0}</strong><br />Followers</div>
        <div><strong>${user.following?.length || 0}</strong><br />Following</div>
        <div><strong>${posts.length}</strong><br />Posts</div>
      </div>
      <div class="actions">
        <a href="edit-profile.html" class="btn btn-primary">Edit Profile</a>
        <button class="btn btn-secondary" data-follow-user="${user._id}" data-following="${isFollowing ? 'true' : 'false'}" onclick="toggleFollow('${user._id}')">${isFollowing ? 'Unfollow' : 'Follow'}</button>
      </div>
      <div class="profile-grid">
        ${posts.map((post) => `
          <div class="post-card">
            ${post.image ? `<img src="http://localhost:5000${post.image}" alt="post" />` : ''}
            <p>${post.caption}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

async function loadProfile() {
  try {
    const response = await fetch(`${API}/users/${getCurrentUser()?._id}`, {
      headers: { Authorization: `Bearer ${getAuthToken()}` }
    });
    const data = await response.json();
    renderProfile(data);
  } catch (error) {
    console.error(error);
  }
}

window.toggleFollow = async (userId) => {
  const button = document.querySelector(`[data-follow-user="${userId}"]`);
  const isFollowing = button?.dataset.following === 'true';
  const endpoint = isFollowing ? `${API}/follow/unfollow/${userId}` : `${API}/follow/${userId}`;
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { Authorization: `Bearer ${getAuthToken()}` }
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'Follow action failed');
    loadProfile();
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

  const editForm = document.getElementById('editProfileForm');
  if (editForm) {
    editForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById('name').value,
        username: document.getElementById('username').value,
        bio: document.getElementById('bio').value
      };

      try {
        const response = await fetch(`${API}/users/${getCurrentUser()?._id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getAuthToken()}`
          },
          body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Profile update failed');
        localStorage.setItem('user', JSON.stringify({ ...getCurrentUser(), ...data }));
        window.location.href = 'profile.html';
      } catch (error) {
        alert(error.message);
      }
    });
  }

  loadProfile();
});
