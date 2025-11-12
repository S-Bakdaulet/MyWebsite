// main.js — posts, gallery, game shared functions

/* ---------------- POSTS (index.html) ---------------- */
function getPosts() {
  const raw = localStorage.getItem('site_posts');
  return raw ? JSON.parse(raw) : [];
}
function savePosts(list) {
  localStorage.setItem('site_posts', JSON.stringify(list));
}
function renderPosts() {
  const c = document.getElementById('postsContainer');
  if (!c) return;
  c.innerHTML = '';
  const posts = getPosts().slice().reverse();
  if (posts.length === 0) c.innerHTML = '<p class="note">Жаңалықтар жоқ.</p>';
  posts.forEach((p, idx) => {
    const el = document.createElement('div');
    el.className = 'card';
    el.innerHTML = `<h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.body)}</p>
      <small class="note">Дата: ${new Date(p.date).toLocaleString()}</small>
      <div style="margin-top:8px"><button onclick="deletePost(${p.id})" class="small">Жою</button></div>`;
    c.appendChild(el);
  });
}
function initPosts() {
  const form = document.getElementById('postForm');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('postTitle').value.trim();
    const body = document.getElementById('postBody').value.trim();
    if (!title || !body) return alert('Тақырып пен хабарлама керек.');
    const posts = getPosts();
    posts.push({ id: Date.now(), title, body, date: Date.now() });
    savePosts(posts);
    form.reset();
    renderPosts();
  });
  document.getElementById('clearPostsBtn')?.addEventListener('click', () => {
    if (confirm('Барлық жазбаларды жоясыз ба?')) {
      localStorage.removeItem('site_posts');
      renderPosts();
    }
  });
  renderPosts();
}
function deletePost(id) {
  const posts = getPosts().filter(p => p.id !== id);
  savePosts(posts);
  renderPosts();
}

/* ---------------- GALLERY ---------------- */
function getImages() {
  const raw = localStorage.getItem('site_images');
  return raw ? JSON.parse(raw) : [];
}
function saveImages(list) {
  localStorage.setItem('site_images', JSON.stringify(list));
}
function initGallery() {
  const fileInput = document.getElementById('imageInput');
  const grid = document.getElementById('galleryGrid');
  const clearBtn = document.getElementById('clearGallery');

  function render() {
    grid.innerHTML = '';
    const imgs = getImages().slice().reverse();
    if (imgs.length === 0) grid.innerHTML = '<p class="note">Галерея бос.</p>';
    imgs.forEach((i, idx) => {
      const d = document.createElement('div');
      d.innerHTML = `<img src="${i.data}" alt="${escapeHtml(i.name)}" />
        <div style="display:flex;gap:6px;margin-top:6px">
          <button class="small" onclick="downloadImage(${i.id})">Жүктеу</button>
          <button class="small" onclick="deleteImage(${i.id})">Жою</button>
        </div>`;
      grid.appendChild(d);
    });
  }

  fileInput?.addEventListener('change', (ev) => {
    const files = ev.target.files;
    if (!files || files.length === 0) return;
    const list = getImages();
    Array.from(files).forEach(file => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = e.target.result;
        list.push({ id: Date.now() + Math.random(), name: file.name, data });
        saveImages(list);
        render();
      };
      reader.readAsDataURL(file);
    });
    fileInput.value = '';
  });

  clearBtn?.addEventListener('click', () => {
    if (confirm('Галереяны толығымен тазалайсыз ба?')) {
      localStorage.removeItem('site_images');
      render();
    }
  });

  window.deleteImage = function(id) {
    const list = getImages().filter(i => i.id !== id);
    saveImages(list);
    render();
  };

  window.downloadImage = function(id) {
    const item = getImages().find(i => i.id === id);
    if (!item) return alert('Сурет табылмады');
    const a = document.createElement('a');
    a.href = item.data;
    a.download = item.name || 'image.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  render();
}

/* ---------------- GAME ---------------- */
function initGame() {
  const startBtn = document.getElementById('startBtn');
  const targetArea = document.getElementById('targetArea');
  const scoreEl = document.getElementById('score');
  let score = 0, timeLeft = 10, timer;

  if (!startBtn) return;
  startBtn.addEventListener('click', () => {
    startBtn.disabled = true;
    score = 0;
    scoreEl.textContent = 'Ұпай: 0';
    targetArea.innerHTML = '';
    timeLeft = 10;
    spawnTarget();
    timer = setInterval(() => {
      timeLeft--;
      if (timeLeft <= 0) {
        clearInterval(timer);
        targetArea.innerHTML = `<p class="note">Ойын аяқталды. Ұпай: ${score}</p>`;
        startBtn.disabled = false;
      }
    }, 1000);
  });

  function spawnTarget() {
    targetArea.innerHTML = '';
    const t = document.createElement('div');
    t.className = 'target';
    t.style.left = Math.random() * (targetArea.clientWidth - 60) + 'px';
    t.style.top = Math.random() * (targetArea.clientHeight - 60) + 'px';
    t.textContent = '⚡';
    t.onclick = () => {
      score++;
      scoreEl.textContent = 'Ұпай: ' + score;
      spawnTarget();
    };
    targetArea.appendChild(t);
  }
}

/* ---------------- HELPERS ---------------- */
function escapeHtml(s='') {
  return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}
