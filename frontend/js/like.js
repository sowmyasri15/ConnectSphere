const API = 'http://localhost:5000/api';

function getAuthToken() {
  return localStorage.getItem('token');
}

window.addEventListener('DOMContentLoaded', () => {
  const token = getAuthToken();
  if (!token) {
    window.location.href = 'login.html';
    return;
  }
});
