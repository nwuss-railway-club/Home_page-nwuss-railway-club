// ==========================================
// ⚙️ タイピング判定・記録保存・振り返りエンジン
// ==========================================

const STORAGE_BEST_KEY = "station_typing_best_v2";
const STORAGE_HIST_KEY = "station_typing_history_v2";

const kanaMap = {
  'あ':['a'],'い':['i'],'う':['u'],'え':['e'],'お':['o'],
  'か':['ka'],'き':['ki'],'く':['ku'],'け':['ke'],'こ':['ko'],
  'さ':['sa'],'し':['si','shi'],'す':['su'],'せ':['se'],'そ':['so'],
  'た':['ta'],'ち':['ti','chi'],'つ':['tu','tsu'],'て':['te'],'と':['to'],
  'な':['na'],'に':['ni'],'ぬ':['nu'],'ね':['ne'],'の':['no'],
  'は':['ha'],'ひ':['hi'],'ふ':['hu','fu'],'へ':['he'],'ほ':['ho'],
  'ま':['ma'],'み':['mi'],'む':['mu'],'め':['me'],'も':['mo'],
  'や':['ya'],'ゆ':['yu'],'よ':['yo'],
  'ら':['ra'],'り':['ri'],'る':['ru'],'れ':['re'],'ろ':['ro'],
  'わ':['wa'],'を':['wo'],'ん':['nn','n'],
  'が':['ga'],'ぎ':['gi'],'ぐ':['gu'],'げ':['ge'],'ご':['go'],
  'ざ':['za'],'じ':['zi','ji'],'ず':['zu'],'ぜ':['ze'],'ぞ':['zo'],
  'だ':['da'],'ぢ':['di'],'づ':['du'],'で':['de'],'ど':['do'],
  'ば':['ba'],'び':['bi'],'ぶ':['bu'],'べ':['be'],'ぼ':['bo'],
  'ぱ':['pa'],'ぴ':['pi'],'ぷ':['pu'],'ぺ':['pe'],'ぽ':['po'],
  'きゃ':['kya'],'きゅ':['kyu'],'きょ':['kyo'],
  'しゃ':['sya','sha'],'しゅ':['syu','shu'],'しょ':['syo','sho'],
  'ちゃ':['tya','cha'],'ちゅ':['tyu','chu'],'ちょ':['tyo','cho'],
  'にゃ':['nya'],'にゅ':['nyu'],'にょ':['nyo'],
  'ひゃ':['hya'],'ひゅ':['hyu'],'ひょ':['hyo'],
  'みゃ':['mya'],'みゅ':['myu'],'みょ':['myo'],
  'りゃ':['rya'],'りゅ':['ryu'],'りょ':['ryo'],
  'ぎゃ':['gya'],'ぎゅ':['gyu'],'ぎょ':['gyo'],
  'じゃ':['zya','ja','jya'],'じゅ':['zyu','ju','jyu'],'じょ':['zyo','jo','jyo'],
  'びゃ':['bya'],'びゅ':['byu'],'びょ':['byo'],
  'ぴゃ':['pya'],'ぴゅ':['pyu'],'ぴょ':['pyo'],
  'ー':['-']
};

let selectedCourseId = "all";
let gameQuestions = [];
let sessionLogs = [];
let currentIndex = 0;
let missCount = 0;
let currentQMiss = 0;
let hintCount = 0;
let startTime = 0;
let timerInterval = null;
let isPlaying = false;
let isHardMode = false;
let hintUsedInCurrentQ = false;

let tokens = [];
let tokenIndex = 0;
let currentInput = "";
let completedRomaji = "";

function getBestRecords() {
  try { return JSON.parse(localStorage.getItem(STORAGE_BEST_KEY)) || {}; }
  catch { return {}; }
}

function getPlayHistory() {
  try { return JSON.parse(localStorage.getItem(STORAGE_HIST_KEY)) || []; }
  catch { return []; }
}

function updateBestRecordDisplay() {
  const bests = getBestRecords();
  const normalData = bests[`${selectedCourseId}_normal`];
  const hardData = bests[`${selectedCourseId}_hard`];

  document.getElementById('best-normal').innerText = normalData
    ? `${normalData.time.toFixed(1)}秒 (${normalData.rank.split(' ')[0]})` : '記録なし';
  document.getElementById('best-hard').innerText = hardData
    ? `${hardData.time.toFixed(1)}秒 (${hardData.rank.split(' ')[0]})` : '記録なし';
}

// 特別コースと地方別コースを分けて描画
function initCourseButtons() {
  const container = document.getElementById('course-list');
  container.innerHTML = "";

  const specialCourses = COURSE_CONFIG.filter(c => c.group === "special");
  const regionCourses = COURSE_CONFIG.filter(c => c.group === "region");

  // 特別コース（上段）
  const specialGrid = document.createElement('div');
  specialGrid.className = 'course-grid special-grid';
  specialCourses.forEach((course, idx) => {
    const count = getFilteredStations(course.id).length;
    const btn = document.createElement('button');
    btn.className = 'course-card special-card' + (idx === 0 ? ' active' : '');
    btn.dataset.courseId = course.id;
    btn.innerHTML = `<strong>${course.label} <small>(${count}駅)</small></strong><span>${course.desc}</span>`;
    btn.onclick = () => selectCourse(course.id);
    specialGrid.appendChild(btn);
  });
  container.appendChild(specialGrid);

  // 地方別見出し
  const subTitle = document.createElement('div');
  subTitle.className = 'region-divider';
  subTitle.innerText = '▼ 地方別コース（北から南順）';
  container.appendChild(subTitle);

  // 地方別コース（下段）
  const regionGrid = document.createElement('div');
  regionGrid.className = 'course-grid region-grid';
  regionCourses.forEach(course => {
    const count = getFilteredStations(course.id).length;
    const btn = document.createElement('button');
    btn.className = 'course-card';
    btn.dataset.courseId = course.id;
    btn.innerHTML = `<strong>${course.label} <small>(${count}駅)</small></strong><span>${course.desc}</span>`;
    btn.onclick = () => selectCourse(course.id);
    regionGrid.appendChild(btn);
  });
  container.appendChild(regionGrid);

  updateBestRecordDisplay();
}

function selectCourse(courseId) {
  selectedCourseId = courseId;
  document.querySelectorAll('.course-card').forEach(card => {
    card.classList.toggle('active', card.dataset.courseId === courseId);
  });
  updateBestRecordDisplay();
}

function getFilteredStations(courseId) {
  if (courseId === "all") return [...STATIONS_DATA];
  if (courseId === "hard") return STATIONS_DATA.filter(s => s.level >= 3);
  if (courseId === "nara") return STATIONS_DATA.filter(s => s.pref === "奈良県");
  return STATIONS_DATA.filter(s => s.area === courseId);
}


function tokenizeKana(kana) {
  const result = [];
  let i = 0;
  while (i < kana.length) {
    if (kana[i] === 'っ' && i + 1 < kana.length) {
      let nextUnit = kana[i + 1];
      if (i + 2 < kana.length && 'ゃゅょ'.includes(kana[i + 2])) {
        nextUnit += kana[i + 2];
        i += 3;
      } else { i += 2; }
      const nextRomajis = kanaMap[nextUnit] || [nextUnit];
      result.push(nextRomajis.map(r => r[0] + r));
    } else if (i + 1 < kana.length && 'ゃゅょ'.includes(kana[i + 1])) {
      const unit = kana[i] + kana[i + 1];
      result.push(kanaMap[unit] || [unit]);
      i += 2;
    } else {
      const unit = kana[i];
      if (unit === 'ん') {
        const nextChar = kana[i + 1];
        result.push((!nextChar || 'あいうえおなにぬねのやゆよん'.includes(nextChar)) ? ['nn'] : ['n', 'nn']);
      } else {
        result.push(kanaMap[unit] || [unit]);
      }
      i += 1;
    }
  }
  return result;
}

function showOnlyScreen(screenId) {
  ['start-screen', 'play-screen', 'result-screen', 'history-screen'].forEach(id => {
    document.getElementById(id).classList.toggle('hidden', id !== screenId);
  });
}

function backToTitle() {
  isPlaying = false;
  clearInterval(timerInterval);
  updateBestRecordDisplay();
  showOnlyScreen('start-screen');
}

function startGame(hardMode) {
  isHardMode = hardMode;
  const pool = getFilteredStations(selectedCourseId);
  if (pool.length === 0) {
    alert("このコースの問題データがまだ登録されていません！");
    return;
  }

  const shuffled = pool.sort(() => Math.random() - 0.5);
  gameQuestions = shuffled.slice(0, Math.min(10, shuffled.length));
  sessionLogs = [];
  currentIndex = 0;
  missCount = 0;
  hintCount = 0;
  isPlaying = true;

  const courseObj = COURSE_CONFIG.find(c => c.id === selectedCourseId);
  document.getElementById('course-badge').innerText = courseObj ? courseObj.label : "";
  document.getElementById('q-total').innerText = gameQuestions.length;

  const modeBadge = document.getElementById('mode-badge');
  modeBadge.innerText = isHardMode ? '🔥 ローマ字なし' : '🔰 ローマ字あり';
  modeBadge.classList.toggle('hard', isHardMode);

  showOnlyScreen('play-screen');

  startTime = Date.now();
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    document.getElementById('timer').innerText = ((Date.now() - startTime) / 1000).toFixed(1);
  }, 100);

  loadQuestion();
}

function loadQuestion() {
  const q = gameQuestions[currentIndex];
  hintUsedInCurrentQ = false;
  currentQMiss = 0;
  document.getElementById('q-num').innerText = currentIndex + 1;
  document.getElementById('miss-count').innerText = missCount;
  document.getElementById('prefecture').innerText = q.pref;
  document.getElementById('station-kanji').innerText = q.kanji;
  document.getElementById('station-kana').innerText = '？？？';
  document.getElementById('station-note').innerText = '';
  document.getElementById('hint-btn').disabled = false;

  tokens = tokenizeKana(q.kana);
  tokenIndex = 0;
  currentInput = "";
  completedRomaji = "";
  updateRomajiDisplay();
}

function showHint() {
  const q = gameQuestions[currentIndex];
  if (!hintUsedInCurrentQ) {
    document.getElementById('station-kana').innerText = q.kana;
    hintUsedInCurrentQ = true;
    hintCount++;
    document.getElementById('hint-btn').disabled = true;
    updateRomajiDisplay();
  }
}

function updateRomajiDisplay() {
  const typedText = completedRomaji + currentInput;
  document.getElementById('typed-text').innerText = typedText;

  if (isHardMode && !hintUsedInCurrentQ) {
    document.getElementById('untyped-text').innerText = typedText.length === 0 ? '???' : '';
    return;
  }

  let remaining = "";
  if (tokenIndex < tokens.length) {
    const candidates = tokens[tokenIndex].filter(c => c.startsWith(currentInput));
    const activeCandidate = candidates[0] || tokens[tokenIndex][0];
    remaining += activeCandidate.slice(currentInput.length);
    for (let i = tokenIndex + 1; i < tokens.length; i++) {
      remaining += tokens[i][0];
    }
  }
  document.getElementById('untyped-text').innerText = remaining;
}

window.addEventListener('keydown', (e) => {
  if (!isPlaying || !/^[a-zA-Z\-]$/.test(e.key)) return;
  const key = e.key.toLowerCase();
  const nextInput = currentInput + key;
  const matched = tokens[tokenIndex].filter(c => c.startsWith(nextInput));

  if (matched.length > 0) {
    currentInput = nextInput;
    if (matched.includes(currentInput)) {
      completedRomaji += currentInput;
      currentInput = "";
      tokenIndex++;

      if (tokenIndex >= tokens.length) {
        const q = gameQuestions[currentIndex];
        sessionLogs.push({
          kanji: q.kanji, kana: q.kana, pref: q.pref,
          note: q.note || "", miss: currentQMiss, hint: hintUsedInCurrentQ
        });

        document.getElementById('station-kana').innerText = q.kana;
        if (q.note) document.getElementById('station-note').innerText = "💡 " + q.note;
        updateRomajiDisplay();

        setTimeout(() => {
          currentIndex++;
          if (currentIndex < gameQuestions.length) loadQuestion();
          else finishGame();
        }, 650);
        return;
      }
    }
    updateRomajiDisplay();
  } else {
    missCount++;
    currentQMiss++;
    document.getElementById('miss-count').innerText = missCount;
    const box = document.getElementById('romaji-box');
    box.classList.remove('shake');
    void box.offsetWidth;
    box.classList.add('shake');
  }
});

function buildReviewHTML(logs) {
  return logs.map(item => {
    let statusBadge = '<span class="rev-badge ok">✅ 完璧</span>';
    if (item.hint) statusBadge = '<span class="rev-badge hint">💡 ヒント</span>';
    else if (item.miss > 0) statusBadge = `<span class="rev-badge miss">⚠️ ミス${item.miss}</span>`;

    const noteHtml = item.note ? `<div class="rev-note">💡 ${item.note}</div>` : '';
    return `
      <div class="review-item">
        <div class="rev-main">
          <div>
            <span class="rev-pref">${item.pref}</span>
            <strong class="rev-kanji">${item.kanji}</strong>
            <span class="rev-kana">（${item.kana}）</span>
          </div>
          ${statusBadge}
        </div>
        ${noteHtml}
      </div>
    `;
  }).join('');
}

function finishGame() {
  isPlaying = false;
  clearInterval(timerInterval);
  const rawTime = (Date.now() - startTime) / 1000;
  const finalTime = rawTime.toFixed(1);

  showOnlyScreen('result-screen');

  const courseObj = COURSE_CONFIG.find(c => c.id === selectedCourseId);
  const courseName = courseObj ? courseObj.label : "";
  const modeName = isHardMode ? '🔥 ローマ字なし' : '🔰 ローマ字あり';
  document.getElementById('result-mode').innerText = `【${courseName} / ${modeName}】`;

  document.getElementById('final-time').innerText = finalTime;
  document.getElementById('final-miss').innerText = missCount;
  document.getElementById('final-hint').innerText = hintCount;

  const qCount = gameQuestions.length;
  const avgScoreTime = ((parseFloat(finalTime) + missCount * 1.0 + hintCount * 3.0) / qCount) * 10;

  let rank = 'C (見習い駅員)';
  if (isHardMode) {
    if (avgScoreTime <= 38 && hintCount === 0) rank = 'SS (伝説の鉄道王！)';
    else if (avgScoreTime <= 58 && hintCount <= 1) rank = 'S (鉄道マスター！)';
    else if (avgScoreTime <= 78) rank = 'A (駅長クラス)';
    else if (avgScoreTime <= 105) rank = 'B (車掌クラス)';
  } else {
    if (avgScoreTime <= 28 && hintCount === 0) rank = 'S (鉄道マスター！)';
    else if (avgScoreTime <= 45) rank = 'A (駅長クラス)';
    else if (avgScoreTime <= 65) rank = 'B (車掌クラス)';
  }
  document.getElementById('rank-display').innerText = rank;

  document.getElementById('result-review-list').innerHTML = buildReviewHTML(sessionLogs);

  const bests = getBestRecords();
  const bestKey = `${selectedCourseId}_${isHardMode ? 'hard' : 'normal'}`;
  const prevBest = bests[bestKey];
  const isNewRecord = !prevBest || avgScoreTime < prevBest.scoreTime;

  document.getElementById('new-record-badge').classList.toggle('hidden', !isNewRecord);
  if (isNewRecord) {
    bests[bestKey] = {
      time: parseFloat(finalTime),
      scoreTime: avgScoreTime,
      rank: rank,
      date: new Date().toLocaleDateString('ja-JP')
    };
    localStorage.setItem(STORAGE_BEST_KEY, JSON.stringify(bests));
  }

  const history = getPlayHistory();
  const now = new Date();
  const dateStr = `${now.getMonth()+1}/${now.getDate()} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
  history.unshift({
    date: dateStr, courseName: courseName, modeName: modeName,
    time: finalTime, miss: missCount, hint: hintCount, rank: rank, logs: sessionLogs
  });
  if (history.length > 20) history.pop();
  localStorage.setItem(STORAGE_HIST_KEY, JSON.stringify(history));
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
          <span class="hist-mode">${h.modeName}</span>
        </div>
        <div class="hist-summary">
          <span class="hist-rank">${h.rank.split(' ')[0]}</span>
          <span>${h.time}秒</span>
          <span class="hist-arrow" id="arrow-${idx}">▼</span>
        </div>
      </div>
      <div class="history-detail hidden" id="hist-detail-${idx}">
        <div class="hist-sub-stats">ミス: ${h.miss}回 ／ ヒント: ${h.hint}回</div>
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
    localStorage.removeItem(STORAGE_BEST_KEY);
    localStorage.removeItem(STORAGE_HIST_KEY);
    openHistory();
  }
}

initCourseButtons();
