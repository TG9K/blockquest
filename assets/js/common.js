/* =========================================================
   BlockQuest — 共通スクリプト（ヘッダー/フッター/擬似ログイン/進捗）
   ========================================================= */

const BQ = {
  /* ---- 擬似ログイン状態（localStorage） ---- */
  user() {
    try { return JSON.parse(localStorage.getItem('bq_user')); } catch (e) { return null; }
  },
  setUser(u) { localStorage.setItem('bq_user', JSON.stringify(u)); },
  logout() { localStorage.removeItem('bq_user'); location.href = 'index.html'; },
  isTeacher() { const u = this.user(); return !!u && u.role === 'teacher'; },

  /* ---- 進捗（localStorage） ---- */
  progress() {
    try { return JSON.parse(localStorage.getItem('bq_progress')) || {}; } catch (e) { return {}; }
  },
  levelKey(course, lesson, index) { return course + ':' + lesson + ':' + index; },
  getStars(course, lesson, index) {
    return this.progress()[this.levelKey(course, lesson, index)] || 0;
  },
  saveStars(course, lesson, index, stars) {
    const p = this.progress();
    const k = this.levelKey(course, lesson, index);
    p[k] = Math.max(p[k] || 0, stars);
    localStorage.setItem('bq_progress', JSON.stringify(p));
  },
  /* コース全体の達成率（%） */
  courseProgress(courseId) {
    const course = getCourse(courseId);
    let total = 0, done = 0;
    course.lessons.forEach(ls => {
      const lv = getLevels(courseId, ls.id);
      if (!lv) return;
      total += lv.length;
      lv.forEach((_, i) => { if (this.getStars(courseId, ls.id, i) > 0) done++; });
    });
    return total ? Math.round(done / total * 100) : 0;
  },

  /* ---- 便利関数 ---- */
  qs(name, def) {
    const v = new URLSearchParams(location.search).get(name);
    return v === null ? def : v;
  },
  initials(name) {
    if (!name) return '?';
    const parts = String(name).trim().split(/\s+/);
    // 日本語名は姓の1文字、英字名はイニシャル2文字
    if (/[^\x00-\x7F]/.test(parts[0])) return parts[0][0];
    return (parts.length > 1 ? parts[0][0] + parts[1][0] : parts[0].slice(0, 2)).toUpperCase();
  },
  starHtml(n, max) {
    max = max || 3;
    let s = '<span class="stars">';
    for (let i = 0; i < max; i++) s += i < n ? '★' : '<span class="off">★</span>';
    return s + '</span>';
  },
  esc(s) {
    return String(s).replace(/[&<>"']/g, c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  },
  toast(msg) {
    let t = document.getElementById('bq-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'bq-toast';
      t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);' +
        'background:#1b1d2a;color:#fff;padding:12px 22px;border-radius:999px;font-weight:700;' +
        'font-size:.9rem;z-index:200;box-shadow:0 10px 30px rgba(0,0,0,.25);opacity:0;' +
        'transition:opacity .2s, transform .2s;pointer-events:none;';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    requestAnimationFrame(() => { t.style.opacity = '1'; t.style.transform = 'translateX(-50%) translateY(-6px)'; });
    clearTimeout(t._tm);
    t._tm = setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(-50%)'; }, 2200);
  }
};

/* ---------- ヘッダー描画 ---------- */
function renderHeader() {
  const host = document.getElementById('site-header');
  if (!host) return;
  const page = document.body.dataset.page || '';
  const user = BQ.user();

  const links = [
    { id: 'home',    href: 'index.html',   label: 'ホーム' },
    { id: 'courses', href: 'courses.html', label: 'コース' },
    { id: 'classes', href: 'classes.html', label: 'クラス管理' },
    { id: 'teacher', href: 'teacher.html', label: '先生ダッシュボード' },
    { id: 'admin',   href: 'admin.html',   label: '管理' }
  ];

  const nav = links.map(l =>
    `<a href="${l.href}" class="${page === l.id ? 'active' : ''}">${l.label}</a>`).join('');

  const actions = user
    ? `<a class="user-chip" href="${user.role === 'teacher' ? 'teacher.html' : 'courses.html'}">
         <span class="avatar sm ${user.color || 'brand'}">${BQ.esc(BQ.initials(user.name))}</span>
         <span><span class="name">${BQ.esc(user.name)}</span><br>
         <span class="role">${user.role === 'teacher' ? '先生' : '児童・生徒'}</span></span>
       </a>
       <button class="btn btn-ghost btn-sm" onclick="BQ.logout()">ログアウト</button>`
    : `<a class="btn btn-ghost btn-sm" href="login.html">ログイン</a>
       <a class="btn btn-primary btn-sm" href="login.html?mode=signup">むりょうで はじめる</a>`;

  host.className = 'site-header';
  host.innerHTML = `
    <div class="wrap-lg inner">
      <a class="logo" href="index.html">
        <span class="logo-mark">◆</span> BlockQuest
      </a>
      <nav class="nav">${nav}</nav>
      <div class="header-actions">${actions}</div>
    </div>`;
}

/* ---------- フッター描画 ---------- */
function renderFooter() {
  const host = document.getElementById('site-footer');
  if (!host) return;
  host.className = 'site-footer';
  host.innerHTML = `
    <div class="wrap">
      <div class="footer-grid">
        <div>
          <div class="logo" style="color:#fff"><span class="logo-mark">◆</span> BlockQuest</div>
          <p class="small" style="margin-top:12px;max-width:34ch">
            だれでも無料で学べる、ブロックプログラミングの学習プラットフォーム（モックアップ）。
          </p>
        </div>
        <div><h4>まなぶ</h4><ul>
          <li><a href="courses.html">コース一覧</a></li>
          <li><a href="puzzle.html">パズルを試す</a></li>
          <li><a href="courses.html">学年別の目安</a></li>
        </ul></div>
        <div><h4>先生・学校</h4><ul>
          <li><a href="classes.html">クラスをつくる</a></li>
          <li><a href="teacher.html">ダッシュボード</a></li>
          <li><a href="admin.html">学校の管理</a></li>
        </ul></div>
        <div><h4>サポート</h4><ul>
          <li><a href="#">よくある質問</a></li>
          <li><a href="#">お問い合わせ</a></li>
          <li><a href="#">プライバシー</a></li>
        </ul></div>
      </div>
      <div class="footer-bottom">
        <span>© 2026 BlockQuest（架空のサービスです / デザインモックアップ）</span>
        <span>Blockly を利用した学習教材のプロトタイプ</span>
      </div>
    </div>`;
}

document.addEventListener('DOMContentLoaded', () => {
  renderHeader();
  renderFooter();
});
