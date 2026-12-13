// ==========================================
// 🏢 鉄道会社当てクイズ（独立ページ専用スクリプト）
// ==========================================

// ★テスト用スイッチ：true にすると日付に関係なく全コースを今すぐテストできます（本番公開時は false に戻す）
const IS_TEST_MODE = false;

const PREF_NAMES = {
  1:"北海道",2:"青森県",3:"岩手県",4:"宮城県",5:"秋田県",6:"山形県",7:"福島県",
  8:"茨城県",9:"栃木県",10:"群馬県",11:"埼玉県",12:"千葉県",13:"東京都",14:"神奈川県",
  15:"新潟県",16:"富山県",17:"石川県",18:"福井県",19:"山梨県",20:"長野県",21:"岐阜県",
  22:"静岡県",23:"愛知県",24:"三重県",25:"滋賀県",26:"京都府",27:"大阪府",28:"兵庫県",
  29:"奈良県",30:"和歌山県",31:"鳥取県",32:"島根県",33:"岡山県",34:"広島県",35:"山口県",
  36:"徳島県",37:"香川県",38:"愛媛県",39:"高知県",40:"福岡県",41:"佐賀県",42:"長崎県",
  43:"熊本県",44:"大分県",45:"宮崎県",46:"鹿児島県",47:"沖縄県"
};

const COMPANY_COURSES = [
  { id: "kansai",          title: "🦌 関西編",             desc: "奈良・大阪・京都・兵庫・滋賀・和歌山・三重", unlockDate: "2027-01-07T00:00:00+09:00", unlockLabel: "2027年1月7日(木) 解放", prefs: [24,25,26,27,28,29,30] },
  { id: "kanto",           title: "🗼 関東編",             desc: "東京・神奈川・千葉・埼玉・茨城・栃木・群馬", unlockDate: "2027-01-08T00:00:00+09:00", unlockLabel: "2027年1月8日(金) 解放", prefs: [8,9,10,11,12,13,14] },
  { id: "chubu",           title: "🗻 中部編",             desc: "愛知・静岡・岐阜・長野・新潟・富山・石川・福井・山梨", unlockDate: "2027-01-09T00:00:00+09:00", unlockLabel: "2027年1月9日(土) 解放", prefs: [15,16,17,18,19,20,21,22,23] },
  { id: "chushikoku",      title: "⛩️ 中国・四国編",       desc: "広島・岡山・山口・鳥取・島根・香川・愛媛・徳島・高知", unlockDate: "2027-01-10T00:00:00+09:00", unlockLabel: "2027年1月10日(日) 解放", prefs: [31,32,33,34,35,36,37,38,39] },
  { id: "kyushu",          title: "🌋 九州・沖縄編",       desc: "福岡・佐賀・長崎・熊本・大分・宮崎・鹿児島・沖縄", unlockDate: "2027-01-11T00:00:00+09:00", unlockLabel: "2027年1月11日(月) 解放", prefs: [40,41,42,43,44,45,46,47] },
  { id: "hokkaido_tohoku", title: "❄️ 北海道・東北編",     desc: "北海道・青森・岩手・宮城・秋田・山形・福島", unlockDate: "2027-01-12T00:00:00+09:00", unlockLabel: "2027年1月12日(火) 解放", prefs: [1,2,3,4,5,6,7] },
  { id: "all",             title: "🏢 全国全駅【最終章】", desc: "全国約9,000現役駅から出題！どこの鉄道会社？", unlockDate: "2027-01-13T00:00:00+09:00", unlockLabel: "2027年1月13日(水) 解放", prefs: null }
];

let selectedCourse = null;
let currentMode = "normal"; // "normal"（全10問） or "timeattack"（60秒）
let ekidataPool = null;
let allCompaniesList = [];
let quizList = [];
let quizIndex = 0;
let correctCount = 0;
let timerId = null;
let timeLeft = 15.0;
let historyLogs = [];
let hintUsedCount = 0;

function isCourseUnlocked(course) {
  if (IS_TEST_MODE) return true;
  return Date.now() >= new Date(course.unlockDate).getTime();
}

document.addEventListener("DOMContentLoaded", () => {
  renderCourseButtons();
  updateBestDisplay();
});

function renderCourseButtons() {
  const grid = document.getElementById("course-options");
  grid.innerHTML = "";
  COMPANY_COURSES.forEach(course => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.id = course.id;

    if (isCourseUnlocked(course)) {
      btn.className = "course-card";
      btn.onclick = () => selectCourse(course.id);
      btn.innerHTML = `
        <strong style="color: #0284c7;">${course.title}</strong>
        <span>${course.desc}</span>
      `;
    } else {
      btn.className = "course-card locked-card";
      btn.disabled = true;
      btn.innerHTML = `
        <strong style="color: #64748b;">🔒 ${course.title.replace(/^[^\s]+\s/, "")}（未開放）</strong>
        <span>${course.unlockLabel} 予定</span>
      `;
    }
    grid.appendChild(btn);
  });
}

function selectCourse(id) {
  selectedCourse = COMPANY_COURSES.find(c => c.id === id);
  document.querySelectorAll("#course-options .course-card").forEach(b => {
    b.classList.toggle("active", b.dataset.id === id);
  });
  const btn10 = document.getElementById("start-10-btn");
  const btnTa = document.getElementById("start-ta-btn");
  if (btn10) btn10.disabled = false;
  if (btnTa) btnTa.disabled = false;
}

function parseCSV(text) {
  if (!text) return [];
  const lines = text.trim().split(/\r?\n/).filter(l => l.trim() !== "");
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map(h => h.replace(/^"|"$/g, "").trim());
  return lines.slice(1).map(line => {
    const cols = line.split(",").map(c => c.replace(/^"|"$/g, "").trim());
    const obj = {};
    headers.forEach((h, i) => { obj[h] = cols[i] || ""; });
    return obj;
  });
}

function loadEkidata() {
  if (ekidataPool) return ekidataPool;

  if (typeof RAW_STATION_CSV === "undefined" || typeof RAW_LINE_CSV === "undefined" || typeof RAW_COMPANY_CSV === "undefined") {
    alert("⚠️ eki4data-raw.js が読み込まれていません。");
    return [];
  }

  const stations = parseCSV(RAW_STATION_CSV);
  const lines = parseCSV(RAW_LINE_CSV);
  const companies = parseCSV(RAW_COMPANY_CSV);

  const companyMap = new Map();
  companies.forEach(c => {
    if (c.company_cd && c.company_name && c.e_status === "0") {
      companyMap.set(c.company_cd, c.company_name);
    }
  });
  allCompaniesList = Array.from(new Set(companyMap.values()));

  const lineInfoMap = new Map();
  lines.forEach(l => {
    if (l.line_cd && l.company_cd && l.e_status === "0") {
      lineInfoMap.set(l.line_cd, { company_cd: l.company_cd, line_name: l.line_name || "" });
    }
  });

  const stationCompanyMap = new Map();
  const stationInfoMap = new Map();
  const lineStationsMap = new Map();
  const stationLineCdsMap = new Map();

  stations.forEach(s => {
    if (s.e_status !== "0") return;
    const lInfo = lineInfoMap.get(s.line_cd);
    if (!lInfo) return;
    const compName = companyMap.get(lInfo.company_cd);
    if (!compName) return;

    if (!lineStationsMap.has(s.line_cd)) lineStationsMap.set(s.line_cd, new Set());
    lineStationsMap.get(s.line_cd).add(s.station_name);

    const gCd = s.station_g_cd || s.station_cd;
    const prefNum = Number(s.pref_cd);
    if (!stationLineCdsMap.has(gCd)) stationLineCdsMap.set(gCd, new Set());
    stationLineCdsMap.get(gCd).add(s.line_cd);

    if (!stationCompanyMap.has(gCd)) {
      stationCompanyMap.set(gCd, new Set());
      stationInfoMap.set(gCd, {
        name: s.station_name,
        prefCd: prefNum,
        pref: PREF_NAMES[prefNum] || "",
        lines: new Set()
      });
    }
    stationCompanyMap.get(gCd).add(compName);
    if (lInfo.line_name) stationInfoMap.get(gCd).lines.add(lInfo.line_name);
  });

  const pool = [];
  stationCompanyMap.forEach((compSet, gCd) => {
    if (compSet.size === 1) {
      const answer = Array.from(compSet)[0];
      const info = stationInfoMap.get(gCd);

      const siblingStations = new Set();
      (stationLineCdsMap.get(gCd) || new Set()).forEach(lc => {
        const stSet = lineStationsMap.get(lc);
        if (stSet) {
          stSet.forEach(stName => {
            if (stName !== info.name) siblingStations.add(stName);
          });
        }
      });
      const hintSamples = Array.from(siblingStations).sort(() => Math.random() - 0.5).slice(0, 3);

      pool.push({
        kanji: info.name,
        prefCd: info.prefCd,
        pref: info.pref,
        lineName: Array.from(info.lines).join("・"),
        hintStations: hintSamples,
        answer: answer
      });
    }
  });

  ekidataPool = pool;
  return ekidataPool;
}

function startCompanyQuiz(mode = "normal") {
  if (!selectedCourse) return;
  currentMode = mode;

  const fullPool = loadEkidata();
  if (!fullPool || fullPool.length === 0) return;

  const targetPool = selectedCourse.prefs
    ? fullPool.filter(item => selectedCourse.prefs.includes(item.prefCd))
    : fullPool;

  const localCompanies = Array.from(new Set(targetPool.map(item => item.answer)));
  const choiceSource = localCompanies.length >= 4 ? localCompanies : allCompaniesList;

  const limitCount = currentMode === "timeattack" ? 100 : 10;
  const picked = [...targetPool].sort(() => Math.random() - 0.5).slice(0, limitCount);
  quizList = picked.map(item => {
    const dummies = choiceSource.filter(c => c !== item.answer).sort(() => Math.random() - 0.5).slice(0, 3);
    return { ...item, choices: [item.answer, ...dummies] };
  });

  quizIndex = 0;
  correctCount = 0;
  historyLogs = [];
  hintUsedCount = 0;

  const modeLabel = currentMode === "timeattack" ? "⚡ 60秒TA" : "🚃 全10問";
  document.getElementById("course-badge").innerText = `${selectedCourse.title}（${modeLabel}）`;
  document.getElementById("start-screen").classList.add("hidden");
  document.getElementById("result-screen").classList.add("hidden");
  document.getElementById("play-screen").classList.remove("hidden");

  clearInterval(timerId);

  if (currentMode === "timeattack") {
    timeLeft = 60.0;
    const timerEl = document.getElementById("turn-timer");
    timerEl.innerText = timeLeft.toFixed(1);

    timerId = setInterval(() => {
      timeLeft -= 0.1;
      if (timeLeft <= 0) {
        clearInterval(timerId);
        timerEl.innerText = "0.0";
        finishQuiz(true);
      } else {
        timerEl.innerText = timeLeft.toFixed(1);
      }
    }, 100);
  }

  renderQuestion();
}

function restartSameMode() {
  startCompanyQuiz(currentMode);
}

function showCompanyHint() {
  const q = quizList[quizIndex];
  const hintBox = document.getElementById("hint-box");
  const hintBtn = document.getElementById("hint-btn");
  if (!q || !hintBox) return;

  hintUsedCount++;
  if (hintBtn) hintBtn.disabled = true;

  if (q.hintStations && q.hintStations.length > 0) {
    hintBox.innerText = `💡 ヒント：同じ路線には「${q.hintStations.join("・")}」などの駅があります`;
  } else {
    hintBox.innerText = `💡 ヒント：この駅は「${q.pref}」にある単独路線の駅です`;
  }
  hintBox.classList.remove("hidden");
}

function renderQuestion() {
  const q = quizList[quizIndex];
  if (!q) {
    finishQuiz();
    return;
  }

  if (currentMode === "timeattack") {
    document.getElementById("q-progress").innerText = `正解 ${correctCount}問（${quizIndex + 1}問目）`;
  } else {
    document.getElementById("q-progress").innerText = `${quizIndex + 1} / ${quizList.length}`;
  }

  document.getElementById("q-pref").innerText = `📍 ${q.pref || "日本全国"}`;
  document.getElementById("q-label").innerText = `Q${quizIndex + 1}. この駅はどこの鉄道会社？`;
  document.getElementById("q-kanji").innerText = q.kanji;
  document.getElementById("quiz-feedback").innerText = "";

  const hintBox = document.getElementById("hint-box");
  const hintBtn = document.getElementById("hint-btn");
  if (hintBox) {
    hintBox.classList.add("hidden");
    hintBox.innerText = "";
  }
  if (hintBtn) hintBtn.disabled = false;

  if (currentMode === "normal") {
    clearInterval(timerId);
    timeLeft = 15.0;
    const timerEl = document.getElementById("turn-timer");
    timerEl.innerText = timeLeft.toFixed(1);

    timerId = setInterval(() => {
      timeLeft -= 0.1;
      if (timeLeft <= 0) {
        clearInterval(timerId);
        timerEl.innerText = "0.0";
        handleAnswer(null);
      } else {
        timerEl.innerText = timeLeft.toFixed(1);
      }
    }, 100);
  }

  const choicesBox = document.getElementById("comp-choices-box");
  choicesBox.innerHTML = "";
  const shuffled = [...q.choices].sort(() => Math.random() - 0.5);
  shuffled.forEach(choiceName => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "comp-choice-btn";
    btn.innerText = choiceName;
    btn.onclick = () => handleAnswer(choiceName);
    choicesBox.appendChild(btn);
  });
}

function handleAnswer(selected) {
  if (currentMode === "normal") {
    clearInterval(timerId);
  }

  const q = quizList[quizIndex];
  const fbEl = document.getElementById("quiz-feedback");
  const lineText = q.lineName ? `（${q.lineName}）` : "";
  const isCorrect = selected === q.answer;

  document.querySelectorAll(".comp-choice-btn").forEach(b => b.disabled = true);

  if (isCorrect) {
    correctCount++;
    fbEl.style.color = "#198754";
    fbEl.innerText = `⭕ 正解！「${q.kanji}」は ${q.answer}${lineText} の駅です！`;
  } else if (selected === null) {
    fbEl.style.color = "#e63946";
    fbEl.innerText = `⏰ 時間切れ！正解は「${q.answer}${lineText}」でした！`;
  } else {
    fbEl.style.color = "#e63946";
    fbEl.innerText = `❌ 不正解… 正解は「${q.answer}${lineText}」でした！`;
  }

  historyLogs.push({ kanji: q.kanji, pref: q.pref, answer: q.answer, lineName: q.lineName, isCorrect });

  const delay = currentMode === "timeattack" ? 800 : 1800;
  setTimeout(() => {
    if (currentMode === "timeattack" && timeLeft <= 0) return;
    quizIndex++;
    if (quizIndex < quizList.length) {
      renderQuestion();
    } else {
      finishQuiz();
    }
  }, delay);
}

function finishQuiz(isTimeUp = false) {
  clearInterval(timerId);
  document.getElementById("play-screen").classList.add("hidden");
  document.getElementById("result-screen").classList.remove("hidden");

  const saved = JSON.parse(localStorage.getItem("companyQuizRecord") || '{"best":0,"bestTa":0,"clears":0}');

  if (currentMode === "timeattack") {
    document.getElementById("result-title").innerText = isTimeUp ? "⏰ 60秒終了！タイムアップ！" : "🎉 全問踏破！";
    document.getElementById("result-reason").innerText = `${selectedCourse.title}（60秒タイムアタック）で ${correctCount}問 正解しました！（ヒント使用：${hintUsedCount}回）`;
    document.getElementById("final-course").innerText = `${selectedCourse.title}（60秒TA）`;
    document.getElementById("final-score").parentElement.innerHTML = `正解数：<strong id="final-score">${correctCount}</strong> 問`;

    let rank = "C (見習い駅員)";
    if (correctCount >= 20) rank = "SS (音速の鉄道王！)";
    else if (correctCount >= 15) rank = "S (新幹線マスター！)";
    else if (correctCount >= 10) rank = "A (特急クラス)";
    else if (correctCount >= 5) rank = "B (快速クラス)";
    document.getElementById("result-rank").innerText = rank;

    if (correctCount > (saved.bestTa || 0)) saved.bestTa = correctCount;
  } else {
    const isClear = correctCount >= 7;
    document.getElementById("result-title").innerText = isClear ? "🎉 合格クリア！" : "🚃 お疲れさまでした！";
    document.getElementById("result-reason").innerText = `${selectedCourse.title} で 10問中 ${correctCount}問 正解しました！（ヒント使用：${hintUsedCount}回）`;
    document.getElementById("final-course").innerText = `${selectedCourse.title}（全10問）`;
    document.getElementById("final-score").parentElement.innerHTML = `正解数：<strong id="final-score">${correctCount}</strong> / 10問`;

    let rank = "C (見習い駅員)";
    if (correctCount === 10 && hintUsedCount === 0) rank = "SS (ノーヒント鉄道王！)";
    else if (correctCount === 10) rank = "S+ (全問正解マスター！)";
    else if (correctCount >= 8) rank = "S (鉄道博士！)";
    else if (correctCount >= 6) rank = "A (駅長クラス)";
    else if (correctCount >= 4) rank = "B (車掌クラス)";
    document.getElementById("result-rank").innerText = rank;

    if (correctCount > (saved.best || 0)) saved.best = correctCount;
    if (isClear) saved.clears = (saved.clears || 0) + 1;
  }

  localStorage.setItem("companyQuizRecord", JSON.stringify(saved));
  updateBestDisplay();

  const reviewEl = document.getElementById("review-list");
  reviewEl.innerHTML = `<strong>📋 今回の出題と路線データ：</strong>` + historyLogs.map((h, i) => {
    const mark = h.isCorrect ? "⭕" : "❌";
    const line = h.lineName ? ` / ${h.lineName}` : "";
    return `<div style="margin-top:4px;">${mark} Q${i + 1}. <strong>${h.kanji}</strong>（${h.pref}）➡ ${h.answer}${line}</div>`;
  }).join("");
}

function updateBestDisplay() {
  const saved = JSON.parse(localStorage.getItem("companyQuizRecord") || '{"best":0,"bestTa":0,"clears":0}');
  const bestEl = document.getElementById("best-score");
  const bestTaEl = document.getElementById("best-ta-score");
  if (bestEl) bestEl.innerText = saved.best > 0 ? saved.best : "--";
  if (bestTaEl) bestTaEl.innerText = saved.bestTa > 0 ? saved.bestTa : "--";
}

function quitQuiz() {
  clearInterval(timerId);
  backToStart();
}

function backToStart() {
  document.getElementById("play-screen").classList.add("hidden");
  document.getElementById("result-screen").classList.add("hidden");
  document.getElementById("start-screen").classList.remove("hidden");
}
