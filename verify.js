const fetch = global.fetch;
const base = 'http://127.0.0.1:5000/api';

async function req(path, opts = {}) {
  const res = await fetch(base + path, opts);
  const text = await res.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  return { ok: res.ok, status: res.status, data };
}

(async () => {
  const suffix = Date.now();
  const user1 = { name: 'Alice Demo', username: 'alice_demo_' + suffix, email: 'alice_' + suffix + '@example.com', password: 'secret123' };
  const user2 = { name: 'Bob Demo', username: 'bob_demo_' + suffix, email: 'bob_' + suffix + '@example.com', password: 'secret123' };

  const reg1 = await req('/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(user1) });
  console.log('register1', reg1.status, reg1.data);

  const reg2 = await req('/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(user2) });
  console.log('register2', reg2.status, reg2.data);

  const login1 = await req('/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: user1.email, password: user1.password }) });
  console.log('login1', login1.status, login1.data.token ? 'token-ok' : login1.data);

  const token = login1.data.token;
  const me = await req('/auth/me', { headers: { Authorization: `Bearer ${token}` } });
  console.log('me', me.status, me.data.username);

  const createPost = await req('/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ caption: 'Hello from ConnectSphere' })
  });
  console.log('createPost', createPost.status, createPost.data);

  const posts = await req('/posts', { headers: { Authorization: `Bearer ${token}` } });
  console.log('posts', posts.status, Array.isArray(posts.data) ? posts.data.length : posts.data);

  const comment = await req('/comments', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ postId: posts.data[0]._id, text: 'Great post' })
  });
  console.log('comment', comment.status, comment.data);

  const like = await req('/posts/' + posts.data[0]._id + '/like', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
  console.log('like', like.status, like.data);

  const followTargetId = reg2.data.user.id || reg2.data.user._id;
  const follow = await req('/follow/' + followTargetId, { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
  console.log('follow', follow.status, follow.data);

  const users = await req('/users', { headers: { Authorization: `Bearer ${token}` } });
  console.log('users', users.status, Array.isArray(users.data) ? users.data.length : users.data);
})();
