/* =========================================================
   BlockQuest — パズル画面（Blockly + 迷路シミュレーター）
   ========================================================= */

/* ---------- 現在のステージ ---------- */
const P = {
  courseId: BQ.qs('course', 'maze'),
  lessonId: BQ.qs('lesson', 'l1'),
  index: parseInt(BQ.qs('level', '0'), 10) || 0
};
let course = getCourse(P.courseId);
let levels = getLevels(P.courseId, P.lessonId) || getLevels('maze', 'l1');
if (P.index >= levels.length) P.index = 0;
let level = levels[P.index];
let lesson = (course.lessons.find(l => l.id === P.lessonId)) || course.lessons[0];

/* ---------- 迷路の状態 ---------- */
const DIRS = { E: 0, S: 1, W: 2, N: 3 };
const DELTA = [[1, 0], [0, 1], [-1, 0], [0, -1]];
let grid, cols, rows, startPos, goalPos, allGems;

function parseGrid() {
  grid = level.grid.map(r => r.split(''));
  rows = grid.length; cols = grid[0].length;
  allGems = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const c = grid[y][x];
    if (c === 'S') startPos = { x, y };
    if (c === 'G') goalPos = { x, y };
    if (c === '*') allGems.push(x + ',' + y);
  }
}
function walkable(x, y) {
  if (x < 0 || y < 0 || x >= cols || y >= rows) return false;
  return grid[y][x] !== '#';
}

/* ---------- 迷路の描画 ---------- */
function drawMaze() {
  const g = document.getElementById('mazeGrid');
  g.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
  g.innerHTML = '';
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const c = grid[y][x];
    const d = document.createElement('div');
    d.className = 'mcell' + (c === '#' ? ' wall' : ' path');
    if (c === 'G') d.innerHTML = '<span class="flag">🏁</span>';
    if (c === '*') d.innerHTML = `<span class="gem" data-k="${x},${y}">💎</span>`;
    g.appendChild(d);
  }
  const a = document.getElementById('actor');
  a.style.width = (100 / cols) + '%';
  a.style.height = (100 / rows) + '%';
  placeActor(startPos.x, startPos.y, DIRS[level.dir], true);
}

function placeActor(x, y, dir, instant) {
  const a = document.getElementById('actor');
  a.style.transition = instant ? 'none' : '';
  a.style.left = (x * 100 / cols) + '%';
  a.style.top = (y * 100 / rows) + '%';
  document.getElementById('actorBody').style.transform = 'rotate(' + (dir * 90 + 90) + 'deg)';
  if (instant) requestAnimationFrame(() => { a.style.transition = ''; });
}

function showGems(taken) {
  document.querySelectorAll('#mazeGrid .gem').forEach(el => {
    el.classList.toggle('taken', taken.indexOf(el.dataset.k) >= 0);
  });
}

/* ---------- Blockly ---------- */
let workspace = null;
let gen = null;

const BLOCK_DEFS = [
  { type: 'bq_start', message0: '▶ はじめ', nextStatement: null, colour: '#8b90a6',
    tooltip: 'ここから実行がはじまります' },
  { type: 'bq_move', message0: 'まえに すすむ', previousStatement: null, nextStatement: null,
    colour: '#4f5bd5', tooltip: '向いている方向に1マス進みます' },
  { type: 'bq_turn', message0: '%1 に まがる', args0: [
      { type: 'field_dropdown', name: 'DIR', options: [['右', 'right'], ['左', 'left']] }],
    previousStatement: null, nextStatement: null, colour: '#6f7ae0',
    tooltip: 'その場で向きを変えます（進みません）' },
  { type: 'bq_collect', message0: 'ジェムを あつめる', previousStatement: null, nextStatement: null,
    colour: '#ff9f1c', tooltip: '足元のジェムを拾います' },
  { type: 'bq_repeat', message0: '%1 かい くりかえす', args0: [
      { type: 'field_number', name: 'TIMES', value: 4, min: 1, max: 30, precision: 1 }],
    message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }],
    previousStatement: null, nextStatement: null, colour: '#2fb344',
    tooltip: '中のブロックを指定した回数くりかえします' },
  { type: 'bq_while_goal', message0: 'ゴールに つくまで くりかえす',
    message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }],
    previousStatement: null, nextStatement: null, colour: '#27a03c',
    tooltip: 'ゴールに着くまで中のブロックをくりかえします' },
  { type: 'bq_if_path', message0: 'もし %1 に みちが あるなら', args0: [
      { type: 'field_dropdown', name: 'WHERE', options: [['まえ', 'ahead'], ['ひだり', 'left'], ['みぎ', 'right']] }],
    message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }],
    previousStatement: null, nextStatement: null, colour: '#9b5de5',
    tooltip: '道があるときだけ中のブロックを実行します' },
  { type: 'bq_if_else', message0: 'もし %1 に みちが あるなら', args0: [
      { type: 'field_dropdown', name: 'WHERE', options: [['まえ', 'ahead'], ['ひだり', 'left'], ['みぎ', 'right']] }],
    message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }],
    message2: 'でなければ', args2: [],
    message3: '%1', args3: [{ type: 'input_statement', name: 'ELSE' }],
    previousStatement: null, nextStatement: null, colour: '#8b4fd8',
    tooltip: '条件によって実行するブロックを切りかえます' },
  { type: 'bq_if_gem', message0: 'もし ジェムが あるなら',
    message1: '%1', args1: [{ type: 'input_statement', name: 'DO' }],
    previousStatement: null, nextStatement: null, colour: '#c86ae0',
    tooltip: '足元にジェムがあるときだけ実行します' }
];

const CATEGORY_OF = {
  bq_move: 'move', bq_turn: 'move', bq_collect: 'move',
  bq_repeat: 'loop', bq_while_goal: 'loop',
  bq_if_path: 'cond', bq_if_else: 'cond', bq_if_gem: 'cond'
};
const CATEGORY_META = {
  move: { name: 'うごき', colour: '#4f5bd5' },
  loop: { name: 'くりかえし', colour: '#2fb344' },
  cond: { name: 'じょうけん', colour: '#9b5de5' }
};

function buildToolbox() {
  const groups = { move: [], loop: [], cond: [] };
  level.blocks.forEach(t => groups[CATEGORY_OF[t]].push({ kind: 'block', type: t }));
  const used = Object.keys(groups).filter(k => groups[k].length);

  if (level.blocks.length <= 4) {
    // ブロックが少ないときは常時表示のフライアウト
    return { kind: 'flyoutToolbox', contents: level.blocks.map(t => ({ kind: 'block', type: t })) };
  }
  return {
    kind: 'categoryToolbox',
    contents: used.map(k => ({
      kind: 'category', name: CATEGORY_META[k].name, colour: CATEGORY_META[k].colour,
      contents: groups[k]
    }))
  };
}

function defGen(name, fn) {
  if (gen.forBlock) gen.forBlock[name] = fn;
  gen[name] = fn;
}

let loopVar = 0;
function registerGenerators() {
  defGen('bq_start', () => '');
  defGen('bq_move', () => 'move();\n');
  defGen('bq_turn', b => `turn('${b.getFieldValue('DIR')}');\n`);
  defGen('bq_collect', () => 'collect();\n');
  defGen('bq_repeat', b => {
    const n = Number(b.getFieldValue('TIMES')) || 0;
    const v = 'i' + (loopVar++);
    return `for (var ${v} = 0; ${v} < ${n}; ${v}++) {\n${gen.statementToCode(b, 'DO')}}\n`;
  });
  defGen('bq_while_goal', b =>
    `while (notGoal()) {\n${gen.statementToCode(b, 'DO')}}\n`);
  defGen('bq_if_path', b =>
    `if (path('${b.getFieldValue('WHERE')}')) {\n${gen.statementToCode(b, 'DO')}}\n`);
  defGen('bq_if_else', b =>
    `if (path('${b.getFieldValue('WHERE')}')) {\n${gen.statementToCode(b, 'DO')}} else {\n` +
    `${gen.statementToCode(b, 'ELSE')}}\n`);
  defGen('bq_if_gem', b =>
    `if (gemHere()) {\n${gen.statementToCode(b, 'DO')}}\n`);
}

function wsKey() { return `bq_ws_${P.courseId}_${P.lessonId}_${P.index}`; }

function initBlockly() {
  if (typeof Blockly === 'undefined') {
    document.getElementById('blocklyArea').innerHTML =
      '<div class="offline-note"><b>Blockly を読み込めませんでした。</b><br>' +
      'このページは CDN から Blockly を取得します。インターネット接続を確認して再読み込みしてください。</div>';
    return;
  }
  Blockly.defineBlocksWithJsonArray(BLOCK_DEFS);
  gen = (Blockly.JavaScript && Blockly.JavaScript.javascriptGenerator) || Blockly.JavaScript;
  registerGenerators();

  workspace = Blockly.inject('blocklyDiv', {
    toolbox: buildToolbox(),
    renderer: 'zelos',
    media: 'https://unpkg.com/blockly@13.2.1/media/',
    maxBlocks: level.maxBlocks + 1,
    trashcan: true,
    scrollbars: true,
    sounds: false,
    zoom: { controls: true, wheel: true, startScale: 0.9, minScale: 0.5, maxScale: 1.6 },
    grid: { spacing: 24, length: 3, colour: '#e9ebf4', snap: true },
    move: { drag: true, wheel: true, scrollbars: true }
  });

  loadWorkspace();
  lastSnapshot = snapshot();
  workspace.addChangeListener(onWsChange);
  setInterval(syncWorkspace, 400);
  updateBlockCount();
  window.addEventListener('resize', () => Blockly.svgResize(workspace));
}

function newStartBlock() {
  workspace.clear();
  const b = workspace.newBlock('bq_start');
  b.initSvg(); b.render();
  b.moveBy(30, 26);
  lockStart();
}
function lockStart() {
  const s = workspace.getBlocksByType('bq_start', false)[0];
  if (s) { s.setDeletable(false); s.setMovable(false); }
}

function loadWorkspace() {
  const saved = localStorage.getItem(wsKey());
  if (saved) {
    try {
      Blockly.serialization.workspaces.load(JSON.parse(saved), workspace);
      if (!workspace.getBlocksByType('bq_start', false).length) newStartBlock();
      else lockStart();
      return;
    } catch (e) { /* 壊れていたら作り直す */ }
  }
  newStartBlock();
}

let lastSnapshot = '';

function snapshot() {
  try { return JSON.stringify(Blockly.serialization.workspaces.save(workspace)); }
  catch (e) { return null; }
}

function saveWorkspace() {
  const s = snapshot();
  if (s === null) return;
  lastSnapshot = s;
  try { localStorage.setItem(wsKey(), s); } catch (e) { /* 保存できなくても続行 */ }
}

/* ワークスペースの変更を反映する。Blockly の change イベントに加えて
   一定間隔でも差分を見ることで、取りこぼしなく保存・カウントできる。 */
function syncWorkspace() {
  if (!workspace) return;
  const s = snapshot();
  if (s === null || s === lastSnapshot) return;
  lastSnapshot = s;
  try { localStorage.setItem(wsKey(), s); } catch (e) { /* noop */ }
  updateBlockCount();
  if (document.getElementById('codePanel').classList.contains('open')) renderCode();
}

function onWsChange(ev) {
  if (ev && ev.isUiEvent) return;
  syncWorkspace();
}

function blockCount() {
  if (!workspace) return 0;
  return workspace.getAllBlocks(false).filter(b => b.type !== 'bq_start' && !b.isInsertionMarker()).length;
}

function updateBlockCount() {
  const used = blockCount();
  document.getElementById('blkUsed').textContent = used;
  document.getElementById('blkMax').textContent = level.maxBlocks;
  const el = document.getElementById('blkCounter');
  el.classList.toggle('over', used > level.maxBlocks);
}

/* ---------- コード生成 ---------- */
function generateCode() {
  loopVar = 0;
  const start = workspace.getBlocksByType('bq_start', false)[0];
  if (!start) return '';
  gen.STATEMENT_PREFIX = 'hl(%1);\n';
  gen.addReservedWords('hl,move,turn,collect,path,notGoal,gemHere');
  gen.init(workspace);
  let code = gen.blockToCode(start);
  if (Array.isArray(code)) code = code[0];
  return gen.finish(code);
}

function renderCode() {
  let code = '';
  try { code = generateCode().replace(/hl\('[^']*'\);\n?/g, ''); } catch (e) { code = '// エラー'; }
  document.getElementById('codeBody').textContent = code.trim() || '// ブロックをつなげてみよう';
}

/* ---------- 実行（シミュレーション） ---------- */
let frames = [], frameIdx = 0, timer = null, result = null;

function simulate() {
  parseGrid();
  const st = { x: startPos.x, y: startPos.y, dir: DIRS[level.dir], taken: [], block: null };
  const out = [];
  let steps = 0;
  let outcome = 'incomplete';

  const snap = (note) => out.push({
    x: st.x, y: st.y, dir: st.dir, taken: st.taken.slice(), block: st.block, note: note || null
  });
  const tick = () => { if (++steps > 600) { outcome = 'loop'; throw 'STOP'; } };

  const api = {
    hl(id) { st.block = id; snap(); },
    move() {
      tick();
      const nx = st.x + DELTA[st.dir][0], ny = st.y + DELTA[st.dir][1];
      if (!walkable(nx, ny)) { outcome = 'wall'; snap('bump'); throw 'STOP'; }
      st.x = nx; st.y = ny; snap('move');
    },
    turn(d) { tick(); st.dir = (st.dir + (d === 'right' ? 1 : 3)) % 4; snap('turn'); },
    collect() {
      tick();
      const k = st.x + ',' + st.y;
      if (allGems.indexOf(k) >= 0 && st.taken.indexOf(k) < 0) { st.taken.push(k); snap('gem'); }
      else { outcome = 'nogem'; snap('bump'); throw 'STOP'; }
    },
    path(where) {
      tick();
      const d = where === 'ahead' ? st.dir : where === 'right' ? (st.dir + 1) % 4 : (st.dir + 3) % 4;
      return walkable(st.x + DELTA[d][0], st.y + DELTA[d][1]);
    },
    notGoal() { tick(); return !(st.x === goalPos.x && st.y === goalPos.y); },
    gemHere() {
      tick();
      const k = st.x + ',' + st.y;
      return allGems.indexOf(k) >= 0 && st.taken.indexOf(k) < 0;
    }
  };

  let code;
  try { code = generateCode(); }
  catch (e) { return { frames: [], outcome: 'error', message: 'コードを生成できませんでした' }; }

  snap();
  try {
    new Function('hl', 'move', 'turn', 'collect', 'path', 'notGoal', 'gemHere', code)(
      api.hl, api.move, api.turn, api.collect, api.path, api.notGoal, api.gemHere);
    outcome = 'ran';
  } catch (e) {
    if (e !== 'STOP') { console.error(e); return { frames: out, outcome: 'error', message: String(e) }; }
  }

  if (outcome === 'ran' || outcome === 'incomplete') {
    const atGoal = st.x === goalPos.x && st.y === goalPos.y;
    const gemsLeft = allGems.length - st.taken.length;
    if (atGoal && gemsLeft === 0) outcome = 'success';
    else if (atGoal) outcome = 'gemleft';
    else outcome = 'notgoal';
  }
  return { frames: out, outcome };
}

/* ---------- アニメーション ---------- */
function stopRun() {
  clearInterval(timer); timer = null;
  document.getElementById('btnRun').disabled = false;
  document.getElementById('btnRun').innerHTML = '▶ じっこう';
}

function resetMaze() {
  stopRun();
  frames = []; frameIdx = 0; result = null;
  parseGrid(); drawMaze(); showGems([]);
  if (workspace) workspace.highlightBlock(null);
  setMessage('');
}

function runProgram(stepMode) {
  if (!workspace) return;
  if (timer) { stopRun(); return; }
  if (blockCount() === 0) { BQ.toast('まずブロックをつなげてみよう'); return; }

  parseGrid(); drawMaze(); showGems([]);
  result = simulate();
  frames = result.frames; frameIdx = 0;

  if (result.outcome === 'error') { setMessage('⚠ ' + (result.message || 'エラーが発生しました'), 'bad'); return; }

  if (stepMode) { document.getElementById('btnStep').disabled = false; nextFrame(); return; }

  document.getElementById('btnRun').disabled = true;
  document.getElementById('btnRun').innerHTML = '⏹ ちゅうし';
  document.getElementById('btnRun').disabled = false;
  timer = setInterval(() => { if (!nextFrame()) finishRun(); }, 190);
}

function nextFrame() {
  if (frameIdx >= frames.length) return false;
  const f = frames[frameIdx++];
  placeActor(f.x, f.y, f.dir);
  showGems(f.taken);
  if (workspace && f.block) workspace.highlightBlock(f.block);
  const a = document.getElementById('actor');
  a.classList.toggle('bump', f.note === 'bump');
  if (f.note === 'gem') { a.classList.add('sparkle'); setTimeout(() => a.classList.remove('sparkle'), 400); }
  return true;
}

function stepOnce() {
  if (!frames.length || frameIdx >= frames.length) runProgram(true);
  else if (!nextFrame()) finishRun();
  if (frameIdx >= frames.length && frames.length) finishRun();
}

function finishRun() {
  stopRun();
  if (workspace) workspace.highlightBlock(null);
  if (!result) return;
  const msgs = {
    wall:    ['💥 かべに ぶつかってしまった！ ブロックの順番を見直そう。', 'bad'],
    nogem:   ['💎 そこにはジェムがないよ。ジェムのマスの上で「あつめる」を使おう。', 'bad'],
    loop:    ['🔁 ずっとくりかえしています。条件やくりかえす回数を見直そう。', 'bad'],
    notgoal: ['🚩 まだゴールに着いていません。あと少し！', 'bad'],
    gemleft: ['💎 ジェムを取り残しているよ。全部あつめてからゴールしよう。', 'bad'],
    success: ['', 'good']
  };
  const m = msgs[result.outcome];
  if (result.outcome === 'success') {
    const used = blockCount();
    let stars = 1;
    if (used <= level.ideal) stars = 3;
    else if (used <= level.ideal + 2) stars = 2;
    BQ.saveStars(P.courseId, P.lessonId, P.index, stars);
    showSuccess(stars, used);
  } else if (m) {
    setMessage(m[0], m[1]);
  }
}

function setMessage(text, kind) {
  const el = document.getElementById('runMsg');
  el.textContent = text;
  el.className = 'run-msg' + (text ? ' show ' + (kind || '') : '');
}

/* ---------- クリア演出 ---------- */
function showSuccess(stars, used) {
  document.getElementById('okStars').innerHTML =
    [0, 1, 2].map(i => `<span class="${i < stars ? '' : 'off'}">★</span>`).join('');
  document.getElementById('okUsed').textContent = used;
  document.getElementById('okIdeal').textContent = level.ideal;
  document.getElementById('okComment').textContent =
    stars === 3 ? 'かんぺき！ いちばん少ないブロック数でクリアしました。'
    : stars === 2 ? 'クリア！ もう少しまとめられるかも？'
    : 'クリア！ ブロックを減らせないか考えてみよう。';

  const hasNext = P.index + 1 < levels.length;
  const nb = document.getElementById('okNext');
  nb.textContent = hasNext ? 'つぎのステージへ →' : 'レッスン一覧へもどる';
  nb.onclick = () => {
    location.href = hasNext
      ? `puzzle.html?course=${P.courseId}&lesson=${P.lessonId}&level=${P.index + 1}`
      : `course.html?id=${P.courseId}`;
  };
  document.getElementById('okModal').classList.add('open');
}

/* ---------- 画面まわり ---------- */
function renderStageNav() {
  const nav = document.getElementById('stageNav');
  nav.innerHTML = levels.map((lv, i) => {
    const stars = BQ.getStars(P.courseId, P.lessonId, i);
    const cls = i === P.index ? 'current' : stars > 0 ? 'done' : '';
    return `<a class="stage ${cls}" style="width:34px;height:34px;border-radius:9px;font-size:.85rem"
      title="${BQ.esc(lv.title)}"
      href="puzzle.html?course=${P.courseId}&lesson=${P.lessonId}&level=${i}">${i + 1}</a>`;
  }).join('');
}

function initPage() {
  document.getElementById('crumbCourse').textContent = course.title;
  document.getElementById('crumbCourse').href = 'course.html?id=' + P.courseId;
  document.getElementById('stageLabel').textContent =
    `${lesson.title}・ステージ ${P.index + 1} / ${levels.length}`;
  document.getElementById('lvTitle').textContent = level.title;
  document.getElementById('lvDesc').textContent = level.desc;
  document.getElementById('goalGems').textContent = allGems.length
    ? `ジェムを ${allGems.length} 個あつめて ゴールへ` : 'ゴールの旗までたどりつこう';
  document.getElementById('idealNum').textContent = level.ideal;
  renderStageNav();
  drawMaze();

  document.getElementById('btnRun').onclick = () => runProgram(false);
  document.getElementById('btnStep').onclick = stepOnce;
  document.getElementById('btnReset').onclick = resetMaze;
  document.getElementById('btnClear').onclick = () => {
    if (!workspace) return;
    if (confirm('ブロックを全部けしますか？')) { newStartBlock(); saveWorkspace(); resetMaze(); }
  };
  document.getElementById('btnCode').onclick = () => {
    const p = document.getElementById('codePanel');
    p.classList.toggle('open');
    if (p.classList.contains('open')) renderCode();
  };
  document.getElementById('btnHint').onclick = () => {
    document.getElementById('hintModal').classList.add('open');
  };
  document.querySelectorAll('[data-close]').forEach(b => {
    b.onclick = () => b.closest('.modal-back').classList.remove('open');
  });
  document.getElementById('hintText').textContent = level.desc;
}

parseGrid();
document.addEventListener('DOMContentLoaded', () => {
  initPage();
  initBlockly();
});
