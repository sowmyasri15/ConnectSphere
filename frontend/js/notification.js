const API = 'http://localhost:5000/api';

function getAuthToken() {
  return localStorage.getItem('token');
}

window.addEventListener('DOMContentLoaded', async () => {
  const token = getAuthToken();
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  const container = document.getElementById('notificationsList');
  if (!container) return;
  container.innerHTML = '<p>No notifications yet. Follow more people to see updates.</p>';
});
