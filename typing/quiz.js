// ==========================================
// 🚃 難読駅名 漢字4択クイズ エンジン（1/3）
// ==========================================

const STORAGE_QUIZ_BEST_KEY = "station_quiz_best_v1";
const STORAGE_QUIZ_HIST_KEY = "station_quiz_history_v1";

// 難読・特殊漢字メインのダミー変換辞書（ひらがな混じりを排除し、後ろほど画数が多い・難読字）
const FAKE_KANJI_MAP = {
  'あ': ['安', '阿', '吾', '亜', '畔', '粟', '逢', '鴉'],
  'い': ['伊', '井', '生', '飯', '射', '揖', '亥', '藺'],
  'う': ['宇', '鵜', '有', '卯', '兎', '宇', '蔚', '鬱'],
  'え': ['江', '恵', '絵', '枝', '柄', '荏', '頴', '穎'],
  'お': ['小', '尾', '大', '御', '於', '麻', '苧', '飫'],

  'か': ['香', '加', '鹿', '賀', '蚊', '河', '甲', '霞'],
  'き': ['木', '喜', '紀', '城', '鬼', '貴', '黄', '龜'],
  'く': ['久', '九', '来', '国', '苦', '倶', '玖', '驅'],
  'け': ['毛', '気', '家', '消', '化', '怪', '祁', '卦'],
  'こ': ['小', '古', '子', '粉', '木', '濃', '胡', '虚'],

  'さ': ['佐', '狭', '早', '茶', '砂', '差', '笹', '嵯'],
  'し': ['志', '四', '市', '紫', '師', '死', '宍', '偲'],
  'す': ['須', '洲', '栖', '巣', '酢', '寿', '簾', '諏'],
  'せ': ['瀬', '勢', '背', '狭', '畝', '是', '膳', '蟬'],
  'そ': ['曽', '祖', '外', '袖', '十', '麻', '苑', '蘇'],

  'た': ['田', '多', '高', '太', '立', '他', '鷹', '蓼'],
  'ち': ['千', '知', '地', '茅', '乳', '血', '智', '魑'],
  'つ': ['津', '都', '鶴', '通', '妻', '津', '綴', '蔦'],
  'て': ['手', '出', '寺', '天', '照', '丁', '徹', '貂'],
  'と': ['戸', '登', '都', '外', '渡', '十', '砥', '礪'],

  'な': ['奈', '名', '那', '菜', '七', '魚', '撫', '凪'],
  'に': ['仁', '新', '丹', '二', '荷', '煮', '贄', '邇'],
  'ぬ': ['沼', '布', '貫', '奴', '糠', '縫', '塗', '鵺'],
  'ね': ['根', '音', '寝', '子', '嶺', '寧', '禰', '峯'],
  'の': ['野', '乃', '能', '之', '埜', '箆', '暢', '濃'],

  'は': ['羽', '葉', '波', '端', '歯', '八', '母', '覇'],
  'ひ': ['日', '比', '飛', '氷', '火', '樋', '檜', '緋'],
  'ふ': ['布', '府', '生', '不', '二', '経', '斑', '撫'],
  'へ': ['辺', '部', '戸', '平', '経', '舳', '袰', '幣'],
  'ほ': ['保', '穂', '帆', '宝', '母', '星', '洞', '鳳'],

  'ま': ['真', '間', '馬', '麻', '魔', '摩', '纏', '繭'],
  'み': ['美', '三', '見', '水', '実', '御', '巳', '箕'],
  'む': ['武', '六', '無', '室', '夢', '務', '牟', '霧'],
  'め': ['目', '女', '芽', '妻', '馬', '米', '雌', '鳴'],
  'も': ['茂', '百', '藻', '最', '喪', '桃', '裳', '悶'],

  'や': ['矢', '八', '谷', '屋', '夜', '弥', '野', '耶'],
  'ゆ': ['由', '湯', '結', '油', '弓', '柚', '輸', '愈'],
  'よ': ['与', '四', '代', '世', '夜', '吉', '呼', '輿'],

  'ら': ['良', '羅', '来', '等', '裸', '螺', '嵐', '蘭'],
  'り': ['利', '里', '理', '梨', '李', '離', '龍', '璃'],
  'る': ['留', '流', '瑠', '類', '塁', '縷', '琉', '涙'],
  'れ': ['礼', '連', '例', '冷', '霊', '麗', '嶺', '蓮'],
  'ろ': ['呂', '路', '六', '露', '炉', '櫓', '蘆', '籠'],

  'わ': ['和', '輪', '曲', '羽', '倭', '湧', '鷲', '藁'],
  'ん': ['安', '音', '雲', '遠', '隠', '陰', '院', '韻'],

  'きょう': ['京', '郷', '経', '境', '凶', '恭', '饗', '峽'],
  'ばて': ['果', '端', '場手', '葉手', '涯', '畑', '果手', '場天'],
  'おび': ['帯', '尾美', '小日', '御尾', '飫肥', '尾日', '於美', '緒尾'],
  'とけ': ['解', '溶', '戸毛', '時計', '土気', '十毛', '融', '外毛'],
  'いち': ['一', '市', '櫟', '壱', '位置', '市井', '櫟木', '伊知'],
  'もと': ['本', '元', '下', '許', '基', '素', '求', '旧'],
  'かぐ': ['香久', '神楽', '家具', '鹿具', '香具', '嗅', '加具', '赫'],
  'やま': ['山', '八間', '矢間', '闇', '耶麻', '夜魔', '病', '八摩'],
  'まき': ['巻', '牧', '槙', '真木', '纏', '蒔', '薪', '槇'],
  'むく': ['向', '椋', '無垢', '六区', '剝', '報', '夢区', '牟久'],
  'はたけ': ['畑', '畠', '葉竹', '端毛', '旗毛', '機毛', '秦毛', '果毛'],
  'わき': ['脇', '掖', '湧', '和木', '分', '腋', '惑', '別'],
  'がみ': ['上', '神', '紙', '髪', '噛', '守', '加美', '賀美'],
  'みみ': ['耳', '美々', '三見', '見美', '御身', '実々', '深々', '巳々'],
  'なし': ['成', '梨', '無', '名師', '為', '済', '生', '亡'],
  'ゆう': ['結', '由宇', '夕', '悠', '雄', '遊', '幽', '憂'],
  'ざき': ['崎', '咲', '前', '先', '嵜', '﨑', '裂', '割'],
  'かさ': ['笠', '傘', '加佐', '風', '嵩', '瘡', '重', '飾'],
  'ぬい': ['縫', '布井', '抜', '沼井', '貫', '奴井', '縫衣', '布居'],
  'あやめ': ['菖蒲', '綾目', '文目', '彩芽', '漢女', '綾女', '彩目', '文芽'],
  'いけ': ['池', '生', '井毛', '行', '活', '埋', '伊毛', '井家'],
  'はし': ['箸', '橋', '端', '羽志', '嘴', '梯', '土師', '羽師'],
  'おし': ['忍', '押', '推', '惜', '圧', '於志', '御師', '押志'],
  'くすり': ['薬', '楠里', '久須利', '九摺', '奇', '楠理', '久摺', '薬里'],
  'みず': ['水', '瑞', '見図', '三津', '不見', '美豆', '水図', '御図'],
  'こし': ['越', '腰', '古志', '小師', '輿', '濾', '濃', '虎視'],
  'はな': ['放', '花', '華', '鼻', '離', '端', '英', '咄'],
  'てん': ['出', '天', '点', '展', '転', '典', '纏', '顛'],
  'うず': ['太', '渦', '珍', '宇津', '埋', '鶉', '蹲', '渦津'],
  'まさ': ['秦', '正', '雅', '真佐', '将', '政', '優', '勝'],
  'とどろき': ['驫木', '等々力', '轟', '轟木', '驫', '動木', '響', '百々呂木'],
  'あやし': ['愛子', '怪', '綾志', '彩師', '妖', '奇', '危志', '怪志'],
  'のぞき': ['及位', '覗', '望木', '野添', '臨', '望気', '覗木', '野覗'],
  'はなてん': ['放出', '花天', '華展', '鼻点', '離転', '端天', '放天', '花出'],
  'かたびら': ['帷子', '片平', '肩平', '片枚', '帷', '単衣', '潟平', '方平'],
  'つじ': ['辻', '通字', '津路', '図字', '辻子', '都路', '廿', '辻路'],
  'きれ': ['喜連', '切', '片', '布', '綺麗', '木礼', '霧礼', '切礼'],
  'うりわり': ['瓜破', '瓜割', '売割', '宇利割', '瓜輪里', '瓜理', '瓜羽里', '瓜分'],
  'くにじま': ['柴島', '国島', '邦島', '九二島', '久仁島', '国嶋', '椚島', '功島'],
  'みてじま': ['御幣島', '見手島', '三手島', '御手島', '見手嶋', '巳手島', '美手嶋', '御幣嶋'],
  'かむろ': ['学文路', '禿', '神室', '冠', '加室', '香室', '噛室', '神諸'],
  'すさみ': ['周参見', '須佐美', '寿佐見', '洲佐美', '荒海', '須佐海', '寿佐海', '洲佐海'],
  'こっとい': ['特牛', '骨太', '事問', '言問', '骨問', '牛問', '特問', '琴井'],
  'おおぼけ': ['大歩危', '大母家', '多歩危', '大保毛', '大暮気', '大洞毛', '大歩気', '大保気'],
  'こぼけ': ['小歩危', '子歩危', '古歩危', '小保毛', '木歩危', '粉歩危', '小歩気', '子保気'],
  'はげ': ['半家', '禿', '崖', '羽毛', '葉毛', '破家', '羽家', '葉家'],
  'ごめん': ['後免', '御免', '五面', '護面', '誤面', '碁面', '語面', '呉免'],
  'きゅうらぎ': ['厳木', '九良木', '旧良木', '急良木', '久良木', '朽木', '弓良木', '宮良木'],
  'そのぎ': ['彼杵', '園木', '其木', '苑木', '襲木', '備木', '染木', '曽乃木'],
  'えい': ['頴娃', '鋭', '英', '永', '栄', '映', '影', '詠'],
  'おといねっぷ': ['音威子府', '乙井根布', '御問根布', '音稲布', '弟稲府', '遠井根府', '鬼稲布', '音威根布'],
  'おしゃまんべ': ['長万部', '御社万部', '長萬部', '押谷万部', '忍万部', '御車万部', '長満部', '御謝万部'],
  'しむかっぷ': ['占冠', '志武勝', '霜甲', '紫武甲', '四無勝', '死無勝', '占甲', '志夢勝'],
  'あっけし': ['厚岸', '悪鬼師', '明消', '圧消', '厚消', '渥岸', '熱岸', '壓岸']
};

let selectedCourseId = "nara";
let gameQuestions = [];
let sessionLogs = [];
let currentIndex = 0;
let correctCount = 0;
let startTime = 0;
let timerInterval = null;
let isAnswering = false;

function getBestRecords() {
  try { return JSON.parse(localStorage.getItem(STORAGE_QUIZ_BEST_KEY)) || {}; }
  catch { return {}; }
}

function getPlayHistory() {
  try { return JSON.parse(localStorage.getItem(STORAGE_QUIZ_HIST_KEY)) || []; }
  catch { return []; }
}

function updateBestRecordDisplay() {
  const bests = getBestRecords();
  const bestData = bests[selectedCourseId];
  const el = document.getElementById('best-quiz');
  if (el) {
    el.innerText = bestData
      ? `${bestData.score}pt / ${bestData.correct}問正解・${bestData.time.toFixed(1)}秒 (${bestData.rank.split(' ')[0]})`
      : '記録なし';
  }
}
// ==========================================
// 🚃 難読駅名 漢字4択クイズ エンジン（2/3）
// ==========================================

const QUIZ_UNLOCK_DATES = {
  nara:       "2026-12-14T09:00:00+09:00",
  hokkaido:   "2026-12-16T09:00:00+09:00",
  tohoku:     "2026-12-18T09:00:00+09:00",
  kanto:      "2026-12-21T09:00:00+09:00",
  chubu:      "2026-12-23T09:00:00+09:00",
  kansai:     "2026-12-26T09:00:00+09:00",
  chushikoku: "2026-12-27T09:00:00+09:00",
  kyushu:     "2026-12-28T09:00:00+09:00",
  all:        "2026-12-29T09:00:00+09:00",
  hard:       "2026-12-30T09:00:00+09:00"
};

function getQuizUnlockDate(course) {
  return Object.prototype.hasOwnProperty.call(QUIZ_UNLOCK_DATES, course.id)
    ? QUIZ_UNLOCK_DATES[course.id]
    : course.unlockDate;
}

function isCourseUnlocked(course) {
  const targetDate = getQuizUnlockDate(course);
  if (!targetDate) return true;
  return Date.now() >= new Date(targetDate).getTime();
}

function getUnlockDateText(unlockDateStr) {
  const d = new Date(unlockDateStr);
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hour = d.getHours();
  return hour === 0 ? `${month}/${day} 解放` : `${month}/${day} ${hour}:00 解放`;
}

function getFilteredStations(courseId) {
  if (courseId === "all") return [...STATIONS_DATA];
  if (courseId === "hard") return STATIONS_DATA.filter(s => s.level >= 3);
  if (courseId === "nara") return STATIONS_DATA.filter(s => s.pref === "奈良県");
  return STATIONS_DATA.filter(s => s.area === courseId);
}

function createCourseButton(course, isSpecial) {
  const unlocked = isCourseUnlocked(course);
  const targetDate = getQuizUnlockDate(course);
  const count = getFilteredStations(course.id).length;
  const btn = document.createElement('button');
  btn.className = 'course-card'
    + (isSpecial ? ' special-card' : '')
    + (course.id === selectedCourseId && unlocked ? ' active' : '')
    + (!unlocked ? ' locked' : '');
  btn.dataset.courseId = course.id;

  if (unlocked) {
    btn.innerHTML = `<strong>${course.label} <small>(${count}駅)</small></strong><span>${course.desc}</span>`;
    btn.onclick = () => selectCourse(course.id);
  } else {
    btn.disabled = true;
    btn.innerHTML = `<strong>🔒 ${course.label}</strong><span>${getUnlockDateText(targetDate)}</span>`;
  }
  return btn;
}

function initCourseButtons() {
  const container = document.getElementById('course-list');
  container.innerHTML = "";

  const currentSelected = COURSE_CONFIG.find(c => c.id === selectedCourseId);
  if (!currentSelected || !isCourseUnlocked(currentSelected)) {
    const firstUnlocked = COURSE_CONFIG.find(c => isCourseUnlocked(c));
    if (firstUnlocked) selectedCourseId = firstUnlocked.id;
  }

  const specialGrid = document.createElement('div');
  specialGrid.className = 'course-grid special-grid';
  COURSE_CONFIG.filter(c => c.group === "special").forEach(c => {
    specialGrid.appendChild(createCourseButton(c, true));
  });
  container.appendChild(specialGrid);

  const subTitle = document.createElement('div');
  subTitle.className = 'region-divider';
  subTitle.innerText = '▼ 地方別コース（順次解放！）';
  container.appendChild(subTitle);

  const regionGrid = document.createElement('div');
  regionGrid.className = 'course-grid region-grid';
  COURSE_CONFIG.filter(c => c.group === "region").forEach(c => {
    regionGrid.appendChild(createCourseButton(c, false));
  });
  container.appendChild(regionGrid);

  updateBestRecordDisplay();
}

function selectCourse(courseId) {
  const courseObj = COURSE_CONFIG.find(c => c.id === courseId);
  if (courseObj && !isCourseUnlocked(courseObj)) return;

  selectedCourseId = courseId;
  document.querySelectorAll('.course-card').forEach(el => {
    el.classList.toggle('active', el.dataset.courseId === courseId);
  });
  updateBestRecordDisplay();
}

function showOnlyScreen(screenId) {
  ['start-screen', 'play-screen', 'result-screen', 'history-screen'].forEach(id => {
    document.getElementById(id).classList.toggle('hidden', id !== screenId);
  });
}

function backToTitle() {
  clearInterval(timerInterval);
  updateBestRecordDisplay();
  showOnlyScreen('start-screen');
}

function confirmQuit() {
  if (confirm("プレイを中断してコース選択に戻りますか？（現在の記録は保存されません）")) {
    backToTitle();
  }
}

function startQuiz() {
  const checkCourse = COURSE_CONFIG.find(c => c.id === selectedCourseId);
  if (checkCourse && !isCourseUnlocked(checkCourse)) {
    alert("このコースはまだ解放されていません！");
    return;
  }

  const pool = getFilteredStations(selectedCourseId);
  if (pool.length === 0) {
    alert("このコースの問題データがまだ登録されていません！");
    return;
  }

  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  gameQuestions = shuffled.slice(0, Math.min(10, shuffled.length));

  sessionLogs = [];
  currentIndex = 0;
  correctCount = 0;

  const courseObj = COURSE_CONFIG.find(c => c.id === selectedCourseId);
  document.getElementById('course-badge').innerText = courseObj ? courseObj.label : "";
  document.getElementById('q-total').innerText = gameQuestions.length;

  showOnlyScreen('play-screen');

  startTime = Date.now();
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    document.getElementById('timer').innerText = ((Date.now() - startTime) / 1000).toFixed(1);
  }, 100);

  loadQuestion();
}

function pickHardKanji(list) {
  const weightedIndex = Math.floor(Math.sqrt(Math.random()) * list.length);
  return list[weightedIndex];
}

function createFakeStationName(kana) {
  let result = "";
  let i = 0;
  const extraKanaMap = {
    'きゃ': ['京', '香', '客'], 'きゅ': ['久', '九', '宮'], 'きょ': ['京', '清', '巨'],
    'しゃ': ['社', '車', '斜'], 'しゅ': ['朱', '守', '主'], 'しょ': ['所', '諸', '書'],
    'ちゃ': ['茶', '着', '嫡'], 'ちゅ': ['中', '忠', '注'], 'ちょ': ['長', '町', '千代'],
    'にゃ': ['若', '二谷'], 'にゅ': ['入', '乳'], 'にょ': ['女', '如'],
    'ひゃ': ['百', '白'], 'ひゅ': ['日向', '飛'], 'ひょ': ['表', '氷', '兵'],
    'みゃ': ['宮', '妙'], 'みゅ': ['美由', '御湯'], 'みょ': ['妙', '明'],
    'りゃ': ['略', '良'], 'りゅ': ['龍', '竜', '流'], 'りょ': ['両', '良', '涼'],
    'ぎゃ': ['逆', '行'], 'ぎゅ': ['牛', '久'], 'ぎょ': ['魚', '御', '行'],
    'じゃ': ['蛇', '邪', '社'], 'じゅ': ['寿', '樹', '十'], 'じょ': ['城', '条', '女'],
    'びゃ': ['白', '百'], 'びゅ': ['美由', '日向'], 'びょ': ['平等', '秒'],
    'ぴゃ': ['百', '白'], 'ぴゅ': ['飛', '日向'], 'ぴょ': ['表', '氷'],
    'が': ['賀', '我', '河', 'ヶ'], 'ぎ': ['木', '城', '義', '祇'], 'ぐ': ['具', '久', '宮'],
    'げ': ['毛', '下', '家', '気'], 'ご': ['五', '後', '御', '郷'],
    'ざ': ['座', '佐', '蔵'], 'じ': ['寺', '治', '路', '地'], 'ず': ['津', '図', '豆', '頭'],
    'ぜ': ['瀬', '膳', '是'], 'ぞ': ['曽', '蔵', '造'],
    'だ': ['田', '太', '多', '駄'], 'ぢ': ['地', '路', '治'], 'づ': ['津', '豆', '頭'],
    'で': ['出', '手', '伝'], 'ど': ['戸', '土', '度', '堂'],
    'ば': ['場', '馬', '羽', '葉'], 'び': ['美', '尾', '日', '備'], 'ぶ': ['部', '武', '生', '夫'],
    'べ': ['部', '辺', '戸', '江'], 'ぼ': ['母', '保', '暮', '坊'],
    'ぱ': ['羽', '葉', '波'], 'ぴ': ['日', '比', '飛'], 'ぷ': ['布', '府', '生'],
    'ぺ': ['辺', '部', '戸'], 'ぽ': ['保', '穂', '帆'],
    'っ': ['津', '都', '屈', '乙']
  };

  while (i < kana.length) {
    let matched = false;
    for (let len = 6; len >= 1; len--) {
      const sub = kana.slice(i, i + len);
      if (FAKE_KANJI_MAP[sub]) {
        result += pickHardKanji(FAKE_KANJI_MAP[sub]);
        i += len;
        matched = true;
        break;
      }
    }
    if (!matched) {
      const two = kana.slice(i, i + 2);
      if (extraKanaMap[two]) {
        result += pickHardKanji(extraKanaMap[two]);
        i += 2;
      } else if (extraKanaMap[kana[i]]) {
        result += pickHardKanji(extraKanaMap[kana[i]]);
        i += 1;
      } else {
        result += pickHardKanji(['野', '山', '川', '島', '谷', '原']);
        i += 1;
      }
    }
  }
  return result;
}

function generateChoices(correctStation) {
  const distractors = new Set();
  const sameKanaKanjis = STATIONS_DATA
    .filter(s => s.kana === correctStation.kana)
    .map(s => s.kanji);

  let safety = 0;
  while (distractors.size < 3 && safety < 80) {
    safety++;
    const fake = createFakeStationName(correctStation.kana);
    if (!sameKanaKanjis.includes(fake) && !distractors.has(fake)) {
      distractors.add(fake);
    }
  }

  if (distractors.size < 3) {
    const others = STATIONS_DATA
      .filter(s => !sameKanaKanjis.includes(s.kanji) && s.level >= 2)
      .sort(() => Math.random() - 0.5);
    for (const o of others) {
      distractors.add(o.kanji);
      if (distractors.size === 3) break;
    }
  }

  const allChoices = [
    { kanji: correctStation.kanji },
    ...Array.from(distractors).map(k => ({ kanji: k }))
  ];

  return allChoices.sort(() => Math.random() - 0.5);
}

function loadQuestion() {
  isAnswering = true;
  const q = gameQuestions[currentIndex];

  document.getElementById('q-num').innerText = currentIndex + 1;
  document.getElementById('correct-count').innerText = correctCount;
  document.getElementById('prefecture').innerText = q.pref;
  document.getElementById('station-kana').innerText = q.kana;
  document.getElementById('judge-text').innerText = '';
  document.getElementById('station-note').innerText = '';

  const choices = generateChoices(q);
  const container = document.getElementById('choices-container');
  container.innerHTML = '';

  choices.forEach(choice => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.innerText = choice.kanji;
    btn.dataset.kanji = choice.kanji;
    btn.onclick = () => checkAnswer(choice, btn);
    container.appendChild(btn);
  });
}

function checkAnswer(selectedStation, clickedBtn) {
  if (!isAnswering) return;
  isAnswering = false;

  const q = gameQuestions[currentIndex];
  const isCorrect = selectedStation.kanji === q.kanji;
  const allBtns = document.querySelectorAll('.choice-btn');

  allBtns.forEach(btn => {
    btn.disabled = true;
    if (btn.dataset.kanji === q.kanji) {
      btn.classList.add('correct');
    }
  });

  const judgeEl = document.getElementById('judge-text');
  if (isCorrect) {
    correctCount++;
    document.getElementById('correct-count').innerText = correctCount;
    judgeEl.innerText = '⭕ 正解！';
    judgeEl.style.color = '#198754';
  } else {
    clickedBtn.classList.add('wrong');
    judgeEl.innerText = `❌ 不正解…（正解：${q.kanji}）`;
    judgeEl.style.color = '#dc3545';
  }

  if (q.note) {
    document.getElementById('station-note').innerText = '💡 ' + q.note;
  }

  sessionLogs.push({
    kanji: q.kanji,
    kana: q.kana,
    pref: q.pref,
    note: q.note || "",
    isCorrect: isCorrect,
    userChoice: selectedStation.kanji
  });

  setTimeout(() => {
    currentIndex++;
    if (currentIndex < gameQuestions.length) {
      loadQuestion();
    } else {
      finishQuiz();
    }
  }, 1200);
}
// ==========================================
// 🚃 難読駅名 漢字4択クイズ エンジン（3/3）
// ==========================================

function buildReviewHTML(logs) {
  return logs.map(item => {
    const badge = item.isCorrect
      ? '<span class="rev-badge ok">⭕ 正解</span>'
      : `<span class="rev-badge hint">❌ 誤答（${item.userChoice}）</span>`;
    const noteHtml = item.note ? `<div class="rev-note">💡 ${item.note}</div>` : '';
    return `
      <div class="review-item">
        <div class="rev-main">
          <div>
            <span class="rev-pref">${item.pref}</span>
            <strong class="rev-kanji">${item.kanji}</strong>
            <span class="rev-kana">（${item.kana}）</span>
          </div>
          ${badge}
        </div>
        ${noteHtml}
      </div>
    `;
  }).join('');
}

function finishQuiz() {
  clearInterval(timerInterval);
  const rawTime = (Date.now() - startTime) / 1000;
  const finalTime = rawTime.toFixed(1);
  const rate = Math.round((correctCount / gameQuestions.length) * 100);

  showOnlyScreen('result-screen');

  const courseObj = COURSE_CONFIG.find(c => c.id === selectedCourseId);
  const courseName = courseObj ? courseObj.label : "";
  document.getElementById('result-mode').innerText = `【${courseName} / 漢字4択クイズ】`;

  document.getElementById('final-correct').innerText = correctCount;
  document.getElementById('final-time').innerText = finalTime;
  document.getElementById('final-rate').innerText = rate;

  // 🎯 スコア計算（正解1問30pt + 回答スピードボーナス）
  const waitPenaltySec = Math.max(0, (gameQuestions.length - 1) * 1.2);
  const pureThinkTime = Math.max(rawTime - waitPenaltySec, 2.0);
  const speedBonus = Math.max(0, Math.round((50 - pureThinkTime) * 2 * (correctCount / gameQuestions.length)));
  const finalScore = (correctCount * 30) + speedBonus;

  // 🏆 ランク判定基準
  let rank = 'C (見習い駅員)';
  if (correctCount === 10 && finalScore >= 340) rank = 'SS (伝説の鉄道王！)';
  else if (finalScore >= 300) rank = 'S (鉄道マスター！)';
  else if (finalScore >= 240) rank = 'A (駅長クラス)';
  else if (finalScore >= 180) rank = 'B (車掌クラス)';

  document.getElementById('final-score').innerText = finalScore;
  document.getElementById('rank-display').innerText = rank;
  document.getElementById('result-review-list').innerHTML = buildReviewHTML(sessionLogs);

  // 💾 自己ベスト更新判定
  const bests = getBestRecords();
  const prevBest = bests[selectedCourseId];
  const prevBestScore = prevBest && prevBest.score ? prevBest.score : -1;
  const isNewRecord = finalScore > prevBestScore;

  document.getElementById('new-record-badge').classList.toggle('hidden', !isNewRecord);
  if (isNewRecord) {
    bests[selectedCourseId] = {
      score: finalScore,
      correct: correctCount,
      time: parseFloat(finalTime),
      rank: rank,
      date: new Date().toLocaleDateString('ja-JP')
    };
    localStorage.setItem(STORAGE_QUIZ_BEST_KEY, JSON.stringify(bests));
  }

  // 📜 履歴保存（直近20件）
  const history = getPlayHistory();
  const now = new Date();
  const dateStr = `${now.getMonth() + 1}/${now.getDate()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  history.unshift({
    date: dateStr,
    courseName: courseName,
    score: finalScore,
    correct: correctCount,
    time: finalTime,
    rank: rank,
    logs: sessionLogs
  });
  if (history.length > 20) history.pop();
  localStorage.setItem(STORAGE_QUIZ_HIST_KEY, JSON.stringify(history));
}

function openHistory() {
  showOnlyScreen('history-screen');
  const history = getPlayHistory();
  const listEl = document.getElementById('history-list');

  if (history.length === 0) {
    listEl.innerHTML = '<div class="empty-msg">まだプレイ記録がありません。まずは1回遊んでみましょう！</div>';
    return;
  }

  listEl.innerHTML = history.map((h, idx) => `
    <div class="history-card">
      <div class="history-header" onclick="toggleHistoryDetail(${idx})">
        <div>
          <span class="hist-date">${h.date}</span>
          <strong>${h.courseName}</strong>
        </div>
        <div class="hist-summary">
          <span class="hist-rank">${h.rank.split(' ')[0]}</span>
          <span>${h.score}pt (${h.correct}/10問)</span>
          <span class="hist-arrow" id="arrow-${idx}">▼</span>
        </div>
      </div>
      <div class="history-detail hidden" id="hist-detail-${idx}">
        <div class="hist-sub-stats">クリアタイム: ${h.time}秒</div>
        <div class="review-list">${buildReviewHTML(h.logs)}</div>
      </div>
    </div>
  `).join('');
}

function toggleHistoryDetail(idx) {
  const detail = document.getElementById(`hist-detail-${idx}`);
  const arrow = document.getElementById(`arrow-${idx}`);
  const isHidden = detail.classList.toggle('hidden');
  arrow.innerText = isHidden ? '▼' : '▲';
}

function clearHistory() {
  if (confirm('保存されている最高記録と過去の戦績をすべて削除しますか？')) {
    localStorage.removeItem(STORAGE_QUIZ_BEST_KEY);
    localStorage.removeItem(STORAGE_QUIZ_HIST_KEY);
    openHistory();
  }
}

function buildShareText() {
  const modeText = document.getElementById('result-mode').innerText;
  const score = document.getElementById('final-score').innerText;
  const rank = document.getElementById('rank-display').innerText;
  const correct = document.getElementById('final-correct').innerText;
  const time = document.getElementById('final-time').innerText;
  const pageUrl = window.location.href;

  return [
    "🚃 難読駅名 漢字4択クイズをプレイ！",
    modeText,
    `スコア: ${score}pt / ランク: ${rank}`,
    `正解数: ${correct}/10問（タイム: ${time}秒）`,
    `#難読駅名クイズ\n${pageUrl}`
  ].join("\n");
}

async function shareResult() {
  const text = buildShareText();
  const isWebProtocol = window.location.protocol === "http:" || window.location.protocol === "https:";

  // スマホなど OS標準の共有シート（AirDrop / Instagram / Discord / LINE等）が使える場合
  if (navigator.share && isWebProtocol) {
    try {
      await navigator.share({ text: text });
      return;
    } catch (err) {
      if (err.name === "AbortError") return;
    }
  }

  // PCや非対応ブラウザでは各種SNS選択モーダルを開く
  openShareModal(text);
}

function openShareModal(text) {
  document.getElementById('share-preview-text').value = text;
  const modal = document.getElementById('share-modal');
  modal.style.visibility = 'visible';
  modal.style.opacity = '1';
}

function closeShareModal() {
  const modal = document.getElementById('share-modal');
  modal.style.visibility = 'hidden';
  modal.style.opacity = '0';
}

function shareToX() {
  const text = buildShareText();
  const url = "https://x.com" + "/intent/tweet?text=" + encodeURIComponent(text);
  window.open(url, "_blank", "noopener,noreferrer");
}

function shareToLine() {
  const text = buildShareText();
  const url = "https://line.me" + "/R/msg/text/?" + encodeURIComponent(text);
  window.open(url, "_blank", "noopener,noreferrer");
}

function shareToMail() {
  const text = buildShareText();
  const subject = encodeURIComponent("🚃 難読駅名 漢字4択クイズの結果");
  const body = encodeURIComponent(text);
  window.location.href = `mailto:?subject=${subject}&body=${body}`;
}

function copyResultText() {
  const text = buildShareText();
  navigator.clipboard.writeText(text).then(() => {
    alert("結果とサイトのURLをクリップボードにコピーしました！\nDiscordやInstagramなどお好きなSNSに貼り付けてシェアできます。");
  }).catch(() => {
    prompt("以下のテキストをコピーしてシェアしてください：", text);
  });
}

initCourseButtons();
