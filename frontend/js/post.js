const API = 'http://localhost:5000/api';

function getAuthToken() {
  return localStorage.getItem('token');
}

function previewImage(input) {
  const preview = document.getElementById('imagePreview');
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = (e) => {
      preview.src = e.target.result;
    };
    reader.readAsDataURL(input.files[0]);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  const token = getAuthToken();
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  document.getElementById('image').addEventListener('change', (e) => previewImage(e.target));

  document.getElementById('createPostForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('caption', document.getElementById('caption').value);
    formData.append('image', document.getElementById('image').files[0]);

    try {
      const response = await fetch(`${API}/posts`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${getAuthToken()}` },
        body: formData
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Post failed');
      window.location.href = 'feed.html';
    } catch (error) {
      alert(error.message);
    }
  });
});
