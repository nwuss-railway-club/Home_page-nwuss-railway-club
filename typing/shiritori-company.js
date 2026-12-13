// ==========================================
// 🏢 1/6から順次解放：地方別＆全国 鉄道会社当てクイズ（ekidata-raw.js対応）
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

// 地方コース定義（1/6関西スタート 〜 1/12全国最終解放！）
const COMPANY_COURSES = [
  {
    id: "company_kansai",
    title: "🦌 鉄道会社当て【関西編】",
    desc: "奈良・大阪・京都・兵庫・滋賀・和歌山・三重",
    unlockDate: "2027-01-06T00:00:00+09:00",
    unlockLabel: "2027年1月6日(水) 解放",
    prefs: [24, 25, 26, 27, 28, 29, 30]
  },
  {
    id: "company_kanto",
    title: "🗼 鉄道会社当て【関東編】",
    desc: "東京・神奈川・千葉・埼玉・茨城・栃木・群馬",
    unlockDate: "2027-01-07T00:00:00+09:00",
    unlockLabel: "2027年1月7日(木) 解放",
    prefs: [8, 9, 10, 11, 12, 13, 14]
  },
  {
    id: "company_chubu",
    title: "🗻 鉄道会社当て【中部編】",
    desc: "愛知・静岡・岐阜・長野・新潟・富山・石川・福井・山梨",
    unlockDate: "2027-01-08T00:00:00+09:00",
    unlockLabel: "2027年1月8日(金) 解放",
    prefs: [15, 16, 17, 18, 19, 20, 21, 22, 23]
  },
  {
    id: "company_chushikoku",
    title: "⛩️ 鉄道会社当て【中国・四国編】",
    desc: "広島・岡山・山口・鳥取・島根・香川・愛媛・徳島・高知",
    unlockDate: "2027-01-09T00:00:00+09:00",
    unlockLabel: "2027年1月9日(土) 解放",
    prefs: [31, 32, 33, 34, 35, 36, 37, 38, 39]
  },
  {
    id: "company_kyushu",
    title: "🌋 鉄道会社当て【九州・沖縄編】",
    desc: "福岡・佐賀・長崎・熊本・大分・宮崎・鹿児島・沖縄",
    unlockDate: "2027-01-10T00:00:00+09:00",
    unlockLabel: "2027年1月10日(日) 解放",
    prefs: [40, 41, 42, 43, 44, 45, 46, 47]
  },
  {
    id: "company_hokkaido_tohoku",
    title: "❄️ 鉄道会社当て【北海道・東北編】",
    desc: "北海道・青森・岩手・宮城・秋田・山形・福島",
    unlockDate: "2027-01-11T00:00:00+09:00",
    unlockLabel: "2027年1月11日(月) 解放",
    prefs: [1, 2, 3, 4, 5, 6, 7]
  },
  {
    id: "company_all",
    title: "🏢 全国全駅・鉄道会社当て【最終章】",
    desc: "全国約9,000現役駅から出題！どこの鉄道会社？",
    unlockDate: "2027-01-12T00:00:00+09:00",
    unlockLabel: "2027年1月12日(火) 解放",
    prefs: null // 全都道府県
  }
];

function isCourseUnlocked(course) {
  if (IS_TEST_MODE) return true;
  return Date.now() >= new Date(course.unlockDate).getTime();
}

// 1. スタイル定義
const companyQuizStyle = document.createElement("style");
companyQuizStyle.textContent = `
  @media (min-width: 601px) {
    #cpu-level-options { grid-template-columns: repeat(2, 1fr) !important; }
  }
  .course-card.locked-card {
    opacity: 0.65;
    cursor: not-allowed;
    background: #f1f5f9 !important;
    border-color: #cbd5e1 !important;
  }
  .course-card.locked-card:hover { transform: none !important; box-shadow: none !important; }
  .comp-quiz-card {
    background: #fff;
    border: 3px solid #004098;
    border-radius: 10px;
    padding: 18px 12px;
    margin-bottom: 12px;
    text-align: center;
  }
  .comp-pref-badge {
    display: inline-block;
    background: #e8f1f5;
    color: #004098;
    font-size: 0.8rem;
    font-weight: bold;
    padding: 2px 10px;
    border-radius: 12px;
    margin-bottom: 6px;
  }
  .comp-quiz-kanji {
    font-size: 1.85rem;
    font-weight: bold;
    color: #004098;
    letter-spacing: 0.05em;
  }
  .comp-choice-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    margin-top: 10px;
  }
  .comp-choice-btn {
    background: #fff;
    border: 2px solid #004098;
    border-radius: 8px;
    padding: 14px 10px;
    font-size: 1.02rem;
    font-weight: bold;
    color: #004098;
    cursor: pointer;
    font-family: inherit;
    transition: transform 0.1s, background 0.15s;
  }
  .comp-choice-btn:hover { background: #e8f1f5; }
  .comp-choice-btn:active { transform: scale(0.96); }
  @media (max-width: 600px) {
    .comp-choice-grid { grid-template-columns: 1fr; }
  }
`;
document.head.appendChild(companyQuizStyle);

// 2. ボタン一括追加（順次解放）
function appendCompanyQuizButtons() {
  const levelGrid = document.getElementById("cpu-level-options");
  if (!levelGrid) return;

  COMPANY_COURSES.forEach(course => {
    if (document.querySelector(`[data-level="${course.id}"]`)) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.level = course.id;

    if (isCourseUnlocked(course)) {
      btn.className = "course-card special-card";
      btn.onclick = () => selectCpuLevel(course.id);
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
    levelGrid.appendChild(btn);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", appendCompanyQuizButtons);
} else {
  appendCompanyQuizButtons();
}
// 3. クイズロジック本体（地方別絞り込み＆路線名解説付き）
{
  let ekidataPool = null;
  let allCompaniesList = [];

  function parseCSV(text) {
    const lines = text.trim().split(/\r?\n/);
    const headers = lines[0].split(",").map(h => h.replace(/^"|"$/g, "").trim());
    return lines.slice(1).map(line => {
      const cols = line.split(",").map(c => c.replace(/^"|"$/g, "").trim());
      const obj = {};
      headers.forEach((h, i) => { obj[h] = cols[i] || ""; });
      return obj;
    });
  }

  // eki4data-raw.js の変数からデータ（都道府県コード・路線名含む）を解析
  function loadEkidataFromRaw() {
    if (ekidataPool) return ekidataPool;

    if (typeof RAW_STATION_CSV === "undefined" || typeof RAW_LINE_CSV === "undefined" || typeof RAW_COMPANY_CSV === "undefined") {
      throw new Error("eki4data-raw.js が読み込まれていません");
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
        lineInfoMap.set(l.line_cd, {
          company_cd: l.company_cd,
          line_name: l.line_name || ""
        });
      }
    });

    const stationCompanyMap = new Map();
    const stationInfoMap = new Map();

    stations.forEach(s => {
      if (s.e_status !== "0") return;
      const lInfo = lineInfoMap.get(s.line_cd);
      if (!lInfo) return;
      const compName = companyMap.get(lInfo.company_cd);
      if (!compName) return;

      const gCd = s.station_g_cd || s.station_cd;
      const prefNum = Number(s.pref_cd);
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
      if (lInfo.line_name) {
        stationInfoMap.get(gCd).lines.add(lInfo.line_name);
      }
    });

    const pool = [];
    stationCompanyMap.forEach((compSet, gCd) => {
      if (compSet.size === 1) {
        const answer = Array.from(compSet)[0];
        const info = stationInfoMap.get(gCd);
        pool.push({
          kanji: info.name,
          prefCd: info.prefCd,
          pref: info.pref,
          lineName: Array.from(info.lines).join("・"),
          answer: answer
        });
      }
    });

    ekidataPool = pool;
    return ekidataPool;
  }

  let activeCourse = null;
  let quizList = [];
  let quizIndex = 0;
  let correctCount = 0;

  const logBox = document.getElementById("battle-log");
  const nextCharBox = document.querySelector(".next-char-box");
  const inputArea = document.querySelector(".shiritori-input-area");

  const quizArea = document.createElement("div");
  quizArea.id = "company-quiz-area";
  quizArea.className = "hidden";
  if (inputArea && inputArea.parentNode) {
    inputArea.parentNode.insertBefore(quizArea, inputArea.nextSibling);
  }

  const _origStartShiritori = startShiritori;
  startShiritori = function() {
    _origStartShiritori();

    activeCourse = COMPANY_COURSES.find(c => c.id === cpuLevel) || null;

    if (activeCourse) {
      document.getElementById("cpu-badge").innerText = activeCourse.title;
      if (logBox) logBox.classList.add("hidden");
      if (nextCharBox) nextCharBox.classList.add("hidden");
      if (inputArea) inputArea.classList.add("hidden");
      quizArea.classList.remove("hidden");

      clearInterval(turnTimerId);

      try {
        const fullPool = loadEkidataFromRaw();

        // 地方別フィルタリング（全国コースなら全駅、地方コースなら該当都道府県のみ）
        const targetPool = activeCourse.prefs
          ? fullPool.filter(item => activeCourse.prefs.includes(item.prefCd))
          : fullPool;

        // 選択肢も同じ地方内の鉄道会社プールから選ぶ（地方の鉄道会社が4社未満なら全国から補充）
        const localCompanies = Array.from(new Set(targetPool.map(item => item.answer)));
        const choiceSource = localCompanies.length >= 4 ? localCompanies : allCompaniesList;

        const picked = [...targetPool].sort(() => Math.random() - 0.5).slice(0, 10);
        quizList = picked.map(item => {
          const dummies = choiceSource
            .filter(c => c !== item.answer)
            .sort(() => Math.random() - 0.5)
            .slice(0, 3);
          return {
            ...item,
            choices: [item.answer, ...dummies]
          };
        });

        quizIndex = 0;
        correctCount = 0;
        renderCompanyQuestion();
      } catch (err) {
        console.error(err);
        quizArea.innerHTML = `
          <div class="comp-quiz-card" style="color: #e63946;">
            ⚠️ 駅データの読み込みに失敗しました。<br>
            <small>HTMLファイルで eki4data-raw.js が先に読み込まれているか確認してください。</small>
          </div>
        `;
      }
    } else {
      if (logBox) logBox.classList.remove("hidden");
      if (nextCharBox) nextCharBox.classList.remove("hidden");
      if (inputArea) inputArea.classList.remove("hidden");
      quizArea.classList.add("hidden");
    }
  };

  function renderCompanyQuestion() {
    const q = quizList[quizIndex];
    document.getElementById("rally-count").innerText = `${quizIndex + 1} / ${quizList.length}`;
    document.getElementById("input-error-msg").innerText = "";

    clearInterval(turnTimerId);
    turnTimeLeft = 15.0;
    const timerEl = document.getElementById("turn-timer");
    timerEl.innerText = turnTimeLeft.toFixed(1);

    turnTimerId = setInterval(() => {
      turnTimeLeft -= 0.1;
      if (turnTimeLeft <= 0) {
        clearInterval(turnTimerId);
        timerEl.innerText = "0.0";
        handleCompanyAnswer(null);
      } else {
        timerEl.innerText = turnTimeLeft.toFixed(1);
      }
    }, 100);

    const shuffledChoices = [...q.choices].sort(() => Math.random() - 0.5);
    const prefHtml = q.pref ? `<div class="comp-pref-badge">📍 ${q.pref}</div>` : "";

    quizArea.innerHTML = `
      <div class="comp-quiz-card">
        ${prefHtml}
        <div style="font-size: 0.85rem; color: #64748b; margin-bottom: 4px;">Q${quizIndex + 1}. この駅はどこの鉄道会社？</div>
        <div class="comp-quiz-kanji">${q.kanji}</div>
      </div>
      <div class="comp-choice-grid" id="comp-choices-box"></div>
    `;

    const choicesBox = document.getElementById("comp-choices-box");
    shuffledChoices.forEach(choiceName => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "comp-choice-btn";
      btn.innerText = choiceName;
      btn.onclick = () => handleCompanyAnswer(choiceName);
      choicesBox.appendChild(btn);
    });
  }

  function handleCompanyAnswer(selected) {
    clearInterval(turnTimerId);
    const q = quizList[quizIndex];
    const errEl = document.getElementById("input-error-msg");
    const lineText = q.lineName ? `（${q.lineName}）` : "";

    document.querySelectorAll(".comp-choice-btn").forEach(b => b.disabled = true);

    if (selected === q.answer) {
      correctCount++;
      errEl.style.color = "#198754";
      errEl.innerText = `⭕ 正解！「${q.kanji}」は ${q.answer}${lineText} の駅です！`;
    } else if (selected === null) {
      errEl.style.color = "#e63946";
      errEl.innerText = `⏰ 時間切れ！正解は「${q.answer}${lineText}」でした！`;
    } else {
      errEl.style.color = "#e63946";
      errEl.innerText = `❌ 不正解… 正解は「${q.answer}${lineText}」でした！`;
    }

    setTimeout(() => {
      quizIndex++;
      if (quizIndex < quizList.length) {
        renderCompanyQuestion();
      } else {
        rallyCount = correctCount;
        finishShiritori(correctCount >= 7, `${activeCourse.title} 全${quizList.length}問中、${correctCount}問正解しました！`);
      }
    }, 1800);
  }

  const _origFinishShiritori = finishShiritori;
  finishShiritori = function(isWin, reasonText) {
    _origFinishShiritori(isWin, reasonText);
    if (activeCourse) {
      document.getElementById("final-cpu").innerText = `${activeCourse.title}（${correctCount} / ${quizList.length}問正解）`;
      let rank = "C (見習い駅員)";
      if (correctCount === 10) rank = "SS (鉄道会社マスター！)";
      else if (correctCount >= 8) rank = "S (鉄道博士！)";
      else if (correctCount >= 6) rank = "A (駅長クラス)";
      else if (correctCount >= 4) rank = "B (車掌クラス)";
      document.getElementById("result-rank").innerText = rank;
    }
  };
}
