const API = 'http://localhost:5000/api';

function getAuthToken() {
  return localStorage.getItem('token');
}

async function performSearch(query) {
  const results = document.querySelector('.search-results');
  if (!results) return;
  if (!query.trim()) {
    results.style.display = 'none';
    return;
  }

  try {
    const [usersRes, postsRes] = await Promise.all([
      fetch(`${API}/users`, { headers: { Authorization: `Bearer ${getAuthToken()}` } }),
      fetch(`${API}/posts`, { headers: { Authorization: `Bearer ${getAuthToken()}` } })
    ]);
    const users = await usersRes.json();
    const posts = await postsRes.json();
    const normalizedQuery = query.toLowerCase();
    const filteredUsers = users.filter((user) => user.username.toLowerCase().includes(normalizedQuery) || user.name.toLowerCase().includes(normalizedQuery));
    const filteredPosts = posts.filter((post) => post.caption.toLowerCase().includes(normalizedQuery));

    const html = [];
    if (filteredUsers.length) {
      html.push('<div><strong>Users</strong></div>');
      html.push(...filteredUsers.map((user) => `<div><a href="user-profile.html?id=${user._id}">${user.name} (@${user.username})</a></div>`));
    }
    if (filteredPosts.length) {
      html.push('<div><strong>Posts</strong></div>');
      html.push(...filteredPosts.map((post) => `<div>${post.caption}</div>`));
    }
    results.innerHTML = html.length ? html.join('') : '<div>No matches found</div>';
    results.style.display = 'block';
  } catch (error) {
    console.error(error);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('searchInput');
  if (input) {
    input.addEventListener('input', (e) => performSearch(e.target.value));
  }
});
