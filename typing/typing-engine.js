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

let selectedCourseId = "nara";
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
let totalTypedChars = 0;
let allowExtraN = false;

function isCourseUnlocked(course) {
  if (!course.unlockDate) return true;
  return Date.now() >= new Date(course.unlockDate).getTime();
}

function getUnlockDateText(unlockDateStr) {
  const d = new Date(unlockDateStr);
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hour = d.getHours();
  return hour === 0 ? `${month}/${day} 解放` : `${month}/${day} ${hour}:00 解放`;
}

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
    ? `${normalData.score ? normalData.score + 'pt / ' : ''}${normalData.time.toFixed(1)}秒 (${normalData.rank.split(' ')[0]})` : '記録なし';
  document.getElementById('best-hard').innerText = hardData
    ? `${hardData.score ? hardData.score + 'pt / ' : ''}${hardData.time.toFixed(1)}秒 (${hardData.rank.split(' ')[0]})` : '記録なし';
}

function createCourseButton(course, isSpecial) {
  const unlocked = isCourseUnlocked(course);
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
    btn.innerHTML = `<strong>🔒 ${course.label}</strong><span>${getUnlockDateText(course.unlockDate)}</span>`;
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

  const specialCourses = COURSE_CONFIG.filter(c => c.group === "special");
  const regionCourses = COURSE_CONFIG.filter(c => c.group === "region");

  const specialGrid = document.createElement('div');
  specialGrid.className = 'course-grid special-grid';
  specialCourses.forEach(course => {
    specialGrid.appendChild(createCourseButton(course, true));
  });
  container.appendChild(specialGrid);

  const subTitle = document.createElement('div');
  subTitle.className = 'region-divider';
  subTitle.innerText = '▼ 地方別コース（順次解放！）';
  container.appendChild(subTitle);

  const regionGrid = document.createElement('div');
  regionGrid.className = 'course-grid region-grid';
  regionCourses.forEach(course => {
    regionGrid.appendChild(createCourseButton(course, false));
  });
  container.appendChild(regionGrid);

  updateBestRecordDisplay();
}

function selectCourse(courseId) {
  const courseObj = COURSE_CONFIG.find(c => c.id === courseId);
  if (courseObj && !isCourseUnlocked(courseObj)) return;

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
  const checkCourse = COURSE_CONFIG.find(c => c.id === selectedCourseId);
  if (checkCourse && !isCourseUnlocked(checkCourse)) {
    alert("このコースはまだ解放されていません！");
    return;
  }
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
  totalTypedChars = 0;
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
  allowExtraN = false;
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

  if (tokenIndex === 0 && currentInput === "") {
    allowExtraN = false;
  }

  // 直前に「ん」を n 1文字で確定した直後の n は2文字目として吸収
  if (allowExtraN && key === 'n') {
    allowExtraN = false;
    document.getElementById('romaji-box').classList.remove('shake');
    completedRomaji += 'n';
    totalTypedChars++;
    updateRomajiDisplay();
    return;
  }
  allowExtraN = false;

  const nextInput = currentInput + key;
  const matched = tokens[tokenIndex].filter(c => c.startsWith(nextInput));

  if (matched.length > 0) {
    document.getElementById('romaji-box').classList.remove('shake');
    totalTypedChars++;
    currentInput = nextInput;

    if (matched.includes(currentInput)) {
      if (currentInput === 'n' && tokens[tokenIndex].includes('nn')) {
        allowExtraN = true;
      }

      completedRomaji += currentInput;
      currentInput = "";
      tokenIndex++;

      if (tokenIndex >= tokens.length) {
        allowExtraN = false;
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

  // 🎯 学園祭版と同じスコア計算（基礎点: KPS×250+150、ローマ字なし×1.4、ミス-2pt、ヒント-15pt）
  const waitPenaltySec = Math.max(0, (gameQuestions.length - 1) * 0.65);
  const pureTypingTime = Math.max(rawTime - waitPenaltySec, 1.5);
  const actualKps = (completedRomaji.length / pureTypingTime);
  const modeMultiplier = isHardMode ? 1.4 : 1.0;

  const baseScore = (actualKps * 250) + 150;
  const rawScore = (baseScore * modeMultiplier) - (missCount * 2) - (hintCount * 15);
  const finalScore = Math.max(0, Math.round(rawScore));

  // 🏆 学園祭版と同じランク判定基準
  let rank = 'C (見習い駅員)';
  if (finalScore >= 340 && hintCount === 0) rank = 'SS (伝説の鉄道王！)';
  else if (finalScore >= 310) rank = 'S (鉄道マスター！)';
  else if (finalScore >= 260) rank = 'A (駅長クラス)';
  else if (finalScore >= 210) rank = 'B (車掌クラス)';

  const scoreEl = document.getElementById('final-score');
  if (scoreEl) scoreEl.innerText = finalScore;

  const kpsEl = document.getElementById('final-kps');
  if (kpsEl) kpsEl.innerText = actualKps.toFixed(2);

  const rankEl = document.getElementById('rank-display');
  if (rankEl) rankEl.innerText = rank;

  document.getElementById('result-review-list').innerHTML = buildReviewHTML(sessionLogs);

  // 自己ベストも「最高スコア（pt）」基準で比較・保存
  const bests = getBestRecords();
  const bestKey = `${selectedCourseId}_${isHardMode ? 'hard' : 'normal'}`;
  const prevBest = bests[bestKey];
  const prevBestScore = prevBest && prevBest.score ? prevBest.score : -1;
  const isNewRecord = finalScore > prevBestScore;

  document.getElementById('new-record-badge').classList.toggle('hidden', !isNewRecord);
  if (isNewRecord) {
    bests[bestKey] = {
      score: finalScore,
      time: parseFloat(finalTime),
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
    score: finalScore, time: finalTime, miss: missCount, hint: hintCount, rank: rank, logs: sessionLogs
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

function confirmQuit() {
  if (confirm("プレイを中断してコース選択に戻りますか？（現在の記録は保存されません）")) {
    backToTitle();
  }
}

initCourseButtons();
function buildShareText() {
  const modeText = document.getElementById('result-mode').innerText;
  const score = document.getElementById('final-score').innerText;
  const rank = document.getElementById('rank-display').innerText;
  const time = document.getElementById('final-time').innerText;
  const miss = document.getElementById('final-miss').innerText;
  const pageUrl = window.location.href;

  return [
    "🚃 難読駅名タイピングをプレイ！",
    modeText,
    "スコア: " + score + "pt / ランク: " + rank,
    "タイム: " + time + "秒（ミス: " + miss + "回）",
    "#難読駅名タイピング　" + pageUrl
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
