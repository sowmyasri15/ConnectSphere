const API = 'http://localhost:5000/api';

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  toast.style.display = 'block';
  setTimeout(() => toast.remove(), 2400);
}

function getAuthToken() {
  return localStorage.getItem('token');
}

function redirectIfNotAuthenticated() {
  if (!localStorage.getItem('token')) {
    window.location.href = 'login.html';
  }
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('user');
  window.location.replace('login.html');
}

function setActiveUser() {
  document.querySelectorAll('#logoutBtn').forEach((btn) => {
    btn.onclick = (e) => {
      e.preventDefault();
      logout();
    };
  });

  document.querySelectorAll('.nav-link').forEach((link) => {
    const path = window.location.pathname.split('/').pop() || 'index.html';
    if (link.getAttribute('href') === path) {
      link.classList.add('active');
    }
  });
}

async function loadPreviewPosts() {
  const container = document.getElementById('previewPosts');
  if (!container) return;
  try {
    const response = await fetch(`${API}/posts`, {
      headers: { Authorization: `Bearer ${getAuthToken()}` }
    });
    const posts = await response.json();
    container.innerHTML = posts.slice(0, 3).map((post) => `
      <article class="post-card">
        <h3>${post.caption}</h3>
        <p>By ${post.user?.username || 'Guest'}</p>
        ${post.image ? `<img src="http://localhost:5000${post.image}" alt="Post" />` : ''}
      </article>
    `).join('');
  } catch (error) {
    console.error(error);
  }
}

async function loadAdminPanel() {
  const statsContainer = document.getElementById('adminStats');
  const contentContainer = document.getElementById('adminContent');
  if (!statsContainer || !contentContainer) return;

  try {
    const [statsRes, usersRes, postsRes] = await Promise.all([
      fetch(`${API}/admin/stats`, { headers: { Authorization: `Bearer ${getAuthToken()}` } }),
      fetch(`${API}/users`, { headers: { Authorization: `Bearer ${getAuthToken()}` } }),
      fetch(`${API}/posts`, { headers: { Authorization: `Bearer ${getAuthToken()}` } })
    ]);
    const stats = await statsRes.json();
    const users = await usersRes.json();
    const posts = await postsRes.json();
    const comments = posts.reduce((total, post) => total + (post.comments?.length || 0), 0);

    statsContainer.innerHTML = `
      <div><strong>${stats.users}</strong><br />Users</div>
      <div><strong>${stats.posts}</strong><br />Posts</div>
      <div><strong>${comments}</strong><br />Comments</div>
    `;

    contentContainer.innerHTML = `
      <div class="table-card">
        <table>
          <thead><tr><th>Users</th><th>Posts</th><th>Comments</th></tr></thead>
          <tbody>
            <tr><td>${users.length}</td><td>${posts.length}</td><td>${comments}</td></tr>
          </tbody>
        </table>
      </div>
    `;
  } catch (error) {
    contentContainer.innerHTML = '<p>Unable to load admin data.</p>';
  }
}

window.addEventListener('DOMContentLoaded', () => {
  setActiveUser();
  loadPreviewPosts();
  loadAdminPanel();
  const contactForm = document.getElementById('contactForm');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Thanks for reaching out!');
    });
  }
});
