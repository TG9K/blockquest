/* =========================================================
   BlockQuest — モックデータ
   実サービスでは API から取得する想定のダミーデータです。
   ========================================================= */

/* ---------- コース ---------- */
const COURSES = [
  {
    id: 'maze',
    title: '迷路であそぼう',
    subtitle: 'ブロックをならべてキャラクターをゴールへ導こう。はじめての1歩に。',
    grade: '小1〜小3',
    gradeKey: 'low',
    hours: '約6時間',
    level: 'にゅうもん',
    color: '#4f5bd5',
    icon: '🧭',
    tags: ['じゅんじょ', 'くりかえし', 'じょうけん'],
    ready: true,
    lessons: [
      { id: 'l1', title: 'まっすぐ すすむ', type: 'puzzle', desc: 'ブロックのつなげ方と「すすむ・まがる」をおぼえよう' },
      { id: 'l2', title: 'くりかえし',       type: 'puzzle', desc: 'おなじ動きは「くりかえす」ブロックでまとめよう' },
      { id: 'l3', title: 'じょうけん',       type: 'puzzle', desc: '「もし〜なら」でかしこく動かそう' },
      { id: 'l4', title: 'ふりかえりクイズ', type: 'quiz',   desc: '学んだことを4問でチェック' }
    ]
  },
  {
    id: 'artist',
    title: 'アーティスト：図形をえがこう',
    subtitle: '線をひくブロックで、正方形・星・雪の結晶をプログラミング。',
    grade: '小3〜小6',
    gradeKey: 'mid',
    hours: '約8時間',
    level: 'きそ',
    color: '#ef476f',
    icon: '🎨',
    tags: ['くりかえし', 'かんすう', '角度'],
    ready: false,
    lessons: [
      { id: 'l1', title: '線をひく',       type: 'puzzle', desc: '前にすすみながら線をえがく' },
      { id: 'l2', title: '正多角形',       type: 'puzzle', desc: 'くりかえしで図形をつくる' },
      { id: 'l3', title: 'じぶんの模様',   type: 'free',   desc: '自由制作とクラス内シェア' }
    ]
  },
  {
    id: 'game',
    title: 'ゲームをつくろう',
    subtitle: 'イベント・変数・当たり判定。オリジナルのミニゲームを完成させる。',
    grade: '小5〜中2',
    gradeKey: 'high',
    hours: '約12時間',
    level: 'おうよう',
    color: '#00b8a9',
    icon: '🎮',
    tags: ['イベント', '変数', '当たり判定'],
    ready: false,
    lessons: [
      { id: 'l1', title: 'スプライトを動かす', type: 'puzzle', desc: 'キー入力イベントを使う' },
      { id: 'l2', title: 'スコアと変数',       type: 'puzzle', desc: '点数を数える仕組み' },
      { id: 'l3', title: 'ゲームを仕上げる',   type: 'free',   desc: '自由制作' }
    ]
  },
  {
    id: 'data',
    title: 'データとアルゴリズム',
    subtitle: '並べかえ・探索を体験しながら「手順を考える力」を育てる。',
    grade: '中1〜中3',
    gradeKey: 'high',
    hours: '約10時間',
    level: 'おうよう',
    color: '#9b5de5',
    icon: '📊',
    tags: ['リスト', '並べかえ', '探索'],
    ready: false,
    lessons: [
      { id: 'l1', title: 'リストであつめる', type: 'puzzle', desc: 'データをまとめて扱う' },
      { id: 'l2', title: '並べかえ',         type: 'puzzle', desc: 'ソートの手順を組み立てる' }
    ]
  },
  {
    id: 'web',
    title: 'はじめてのWebページ',
    subtitle: 'ブロックからHTMLへ。テキストコーディングへの橋わたし。',
    grade: '小6〜中3',
    gradeKey: 'high',
    hours: '約8時間',
    level: 'きそ',
    color: '#ff9f1c',
    icon: '🌐',
    tags: ['HTML', 'CSS', 'テキスト移行'],
    ready: false,
    lessons: [
      { id: 'l1', title: '見出しと文章', type: 'puzzle', desc: 'ブロックで文書構造をつくる' },
      { id: 'l2', title: '色とレイアウト', type: 'puzzle', desc: 'スタイルを当てる' }
    ]
  },
  {
    id: 'ai',
    title: 'AIとなかよく',
    subtitle: '機械学習のしくみを体験。データのかたよりについても考えよう。',
    grade: '中1〜中3',
    gradeKey: 'high',
    hours: '約6時間',
    level: 'おうよう',
    color: '#2fb344',
    icon: '🤖',
    tags: ['分類', '学習データ', '倫理'],
    ready: false,
    lessons: [
      { id: 'l1', title: '分類してみよう', type: 'puzzle', desc: '画像を仕分けるモデルを作る' },
      { id: 'l2', title: 'かたよりを考える', type: 'quiz', desc: 'データの偏りとその影響' }
    ]
  }
];

/* ---------- ステージ（Blockly パズル）定義 ----------
   grid の記号:  # 通れない  . 道  S スタート  G ゴール  * ジェム
   dir: 'E' 東 / 'S' 南 / 'W' 西 / 'N' 北
------------------------------------------------------- */
const LEVELS = {
  'maze:l1': [
    {
      title: 'まっすぐ すすもう',
      desc: '「まえに すすむ」ブロックをならべて、ゴールの旗まで進もう。ブロックはドラッグして下につなげてね。',
      grid: ['#######', '#S...G#', '#######'],
      dir: 'E', blocks: ['bq_move', 'bq_turn'], maxBlocks: 6, ideal: 4
    },
    {
      title: 'まがってみよう',
      desc: 'まっすぐだけでは着きません。「まがる」ブロックで向きを変えよう。まがるだけでは進まないよ。',
      grid: ['#####', '#S..#', '###.#', '###G#', '#####'],
      dir: 'E', blocks: ['bq_move', 'bq_turn'], maxBlocks: 8, ideal: 5
    },
    {
      title: 'ジェムを あつめよう',
      desc: '青いジェムの上で「ジェムを あつめる」を使ってから、ゴールへ向かおう。',
      grid: ['######', '#S.*G#', '######'],
      dir: 'E', blocks: ['bq_move', 'bq_turn', 'bq_collect'], maxBlocks: 8, ideal: 4
    },
    {
      title: 'まわり道',
      desc: 'ジェムを取ってから、コの字の道を通ってゴールへ。手順を頭の中でシミュレーションしてみよう。',
      grid: ['#######', '#S...*#', '#####.#', '#G....#', '#######'],
      dir: 'E', blocks: ['bq_move', 'bq_turn', 'bq_collect'], maxBlocks: 16, ideal: 13
    }
  ],
  'maze:l2': [
    {
      title: 'くりかえしを つかおう',
      desc: '同じブロックを7回ならべる代わりに、「◯回 くりかえす」の中に入れてみよう。ブロックは3個までしか使えません。',
      grid: ['##########', '#S......G#', '##########'],
      dir: 'E', blocks: ['bq_move', 'bq_turn', 'bq_repeat'], maxBlocks: 3, ideal: 2
    },
    {
      title: 'かいだんを のぼる',
      desc: '「すすむ→右→すすむ→左」がくり返されています。パターンを見つけてまとめよう。',
      grid: ['#######', '#S.####', '##..###', '###..##', '####G##', '#######'],
      dir: 'E', blocks: ['bq_move', 'bq_turn', 'bq_repeat'], maxBlocks: 6, ideal: 5
    },
    {
      title: 'ゴールまで ずっと',
      desc: '道が長くて何回か分かりません。「ゴールに つくまで くりかえす」を使えば数えなくても大丈夫。',
      grid: ['#########', '#S......#', '#######.#', '#....G#.#', '#.#####.#', '#.#####.#', '#.#####.#', '#.......#', '#########'],
      dir: 'E', blocks: ['bq_move', 'bq_turn', 'bq_repeat', 'bq_while_goal', 'bq_if_path', 'bq_if_else'], maxBlocks: 6, ideal: 4
    }
  ],
  'maze:l3': [
    {
      title: 'もし ジェムが あったら',
      desc: 'ジェムがある場所とない場所があります。「もし ジェムが あるなら」で判断しよう。',
      grid: ['#########', '#S.*.*.G#', '#########'],
      dir: 'E', blocks: ['bq_move', 'bq_turn', 'bq_collect', 'bq_repeat', 'bq_if_gem'], maxBlocks: 5, ideal: 4
    },
    {
      title: 'かべに ぶつからずに',
      desc: '「まえに 道が あるなら すすむ、なければ 右に まがる」。この2つの組み合わせだけでゴールできます。',
      grid: ['#########', '#S......#', '#######.#', '#....G#.#', '#.#####.#', '#.#####.#', '#.#####.#', '#.......#', '#########'],
      dir: 'E', blocks: ['bq_move', 'bq_turn', 'bq_collect', 'bq_repeat', 'bq_while_goal', 'bq_if_path', 'bq_if_else'], maxBlocks: 5, ideal: 4
    }
  ]
};

/* ---------- クラスと児童生徒 ---------- */
const CLASSES = [
  {
    id: 'c1', name: '6年2組', code: 'HXP-4821', course: 'maze', grade: '小6',
    teacher: '田中 陽子', created: '2026-04-08', period: '月・水 3限',
    students: [
      { id: 's01', name: '青木 みなと', kana: 'あおき みなと', login: 'aoki_m',  progress: 92, stars: 11, lastActive: '2026-08-25', flag: null },
      { id: 's02', name: '井上 さくら', kana: 'いのうえ さくら', login: 'inoue_s', progress: 78, stars: 9,  lastActive: '2026-08-25', flag: null },
      { id: 's03', name: '上田 けんた', kana: 'うえだ けんた', login: 'ueda_k',  progress: 45, stars: 5,  lastActive: '2026-08-22', flag: 'slow' },
      { id: 's04', name: '遠藤 ひかる', kana: 'えんどう ひかる', login: 'endo_h',  progress: 100, stars: 12, lastActive: '2026-08-26', flag: 'done' },
      { id: 's05', name: '大野 そうた', kana: 'おおの そうた', login: 'ono_s',   progress: 61, stars: 7,  lastActive: '2026-08-24', flag: null },
      { id: 's06', name: '加藤 あやね', kana: 'かとう あやね', login: 'kato_a',  progress: 33, stars: 4,  lastActive: '2026-08-19', flag: 'help' },
      { id: 's07', name: '木村 りく',   kana: 'きむら りく',   login: 'kimura_r', progress: 88, stars: 10, lastActive: '2026-08-26', flag: null },
      { id: 's08', name: '小林 ゆい',   kana: 'こばやし ゆい', login: 'koba_y',  progress: 70, stars: 8,  lastActive: '2026-08-25', flag: null }
    ]
  },
  {
    id: 'c2', name: '5年1組', code: 'QTM-9137', course: 'maze', grade: '小5',
    teacher: '田中 陽子', created: '2026-04-09', period: '火・金 2限',
    students: [
      { id: 's11', name: '佐藤 はると', kana: 'さとう はると', login: 'sato_h',  progress: 55, stars: 6, lastActive: '2026-08-25', flag: null },
      { id: 's12', name: '鈴木 めい',   kana: 'すずき めい',   login: 'suzuki_m', progress: 40, stars: 4, lastActive: '2026-08-21', flag: 'slow' },
      { id: 's13', name: '高橋 そら',   kana: 'たかはし そら', login: 'taka_s',  progress: 67, stars: 8, lastActive: '2026-08-26', flag: null },
      { id: 's14', name: '田村 いつき', kana: 'たむら いつき', login: 'tamura_i', progress: 21, stars: 2, lastActive: '2026-08-14', flag: 'help' },
      { id: 's15', name: '中村 ののか', kana: 'なかむら ののか', login: 'naka_n', progress: 83, stars: 9, lastActive: '2026-08-25', flag: null },
      { id: 's16', name: '西村 かなた', kana: 'にしむら かなた', login: 'nishi_k', progress: 74, stars: 8, lastActive: '2026-08-24', flag: null }
    ]
  },
  {
    id: 'c3', name: 'プログラミングクラブ', code: 'ZBC-2054', course: 'game', grade: '中1〜中3',
    teacher: '田中 陽子', created: '2026-05-12', period: '木 放課後',
    students: [
      { id: 's21', name: '橋本 りお',   kana: 'はしもと りお', login: 'hashi_r', progress: 96, stars: 12, lastActive: '2026-08-26', flag: null },
      { id: 's22', name: '平野 だいち', kana: 'ひらの だいち', login: 'hirano_d', progress: 89, stars: 11, lastActive: '2026-08-26', flag: null },
      { id: 's23', name: '藤井 こはる', kana: 'ふじい こはる', login: 'fujii_k', progress: 64, stars: 7, lastActive: '2026-08-20', flag: null }
    ]
  }
];

/* ---------- 教職員（管理ページ用） ---------- */
const TEACHERS = [
  { id: 't1', name: '田中 陽子', email: 'tanaka@example.jp', role: '教員',   classes: 3, students: 17, last: '2026-08-26', status: 'active' },
  { id: 't2', name: '山口 健一', email: 'yamaguchi@example.jp', role: '教員', classes: 2, students: 58, last: '2026-08-25', status: 'active' },
  { id: 't3', name: '森 あかり',  email: 'mori@example.jp', role: '教員',    classes: 4, students: 121, last: '2026-08-26', status: 'active' },
  { id: 't4', name: '長谷川 誠', email: 'hasegawa@example.jp', role: '管理者', classes: 0, students: 0, last: '2026-08-24', status: 'active' },
  { id: 't5', name: '岡田 なつみ', email: 'okada@example.jp', role: '教員',  classes: 1, students: 29, last: '2026-07-18', status: 'invited' }
];

const SCHOOL = {
  name: 'サンプル市立みどり東小学校',
  plan: '学校ライセンス（スタンダード）',
  seats: 400,
  used: 312,
  expires: '2027-03-31',
  admin: '長谷川 誠'
};

/* ---------- ヘルパー ---------- */
function getCourse(id) { return COURSES.find(c => c.id === id) || COURSES[0]; }
function getClass(id)  { return CLASSES.find(c => c.id === id) || CLASSES[0]; }
function getLevels(courseId, lessonId) { return LEVELS[courseId + ':' + lessonId] || null; }
