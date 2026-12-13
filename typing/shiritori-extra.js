// ==========================================
// 🔥 1/6限定解放：4択駅名ラッシュ（60秒コンボ＆漢字トラップ＆「ん」地雷版）
// ==========================================

const NOW_TIME = Date.now();
const IS_DATE_JAN6  = NOW_TIME >= new Date("2026-01-06T00:00:00+09:00").getTime();
const IS_DATE_JAN12 = NOW_TIME >= new Date("2026-01-12T00:00:00+09:00").getTime();

function checkChoice4Unlocked() {
  if (!IS_DATE_JAN6) return false; // 1/6より前は完全ロック
  if (IS_DATE_JAN12) return true; // 1/12以降は全員無条件で解放
  const data = typeof getShiritoriStorage === "function" ? getShiritoriStorage() : { bestRally: 0, wins: 0 };
  return (data.wins >= 1) || (data.bestRally >= 10);
}


// 1. スタイル定義（ロック表示・4択グリッド・コンボ演出・漢字トラップカード）
const rushChoiceStyle = document.createElement("style");
rushChoiceStyle.textContent = `
  @media (min-width: 601px) {
    #cpu-level-options { grid-template-columns: repeat(2, 1fr) !important; }
  }
  .course-card.locked-card {
    opacity: 0.65;
    cursor: not-allowed;
    background: #f1f5f9 !important;
    border-color: #cbd5e1 !important;
  }
  .course-card.locked-card:hover {
    transform: none !important;
    box-shadow: none !important;
  }
  .shiritori-choice-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
    margin-top: 10px;
  }
  .st-choice-btn {
    background: #fff;
    border: 2px solid #004098;
    border-radius: 8px;
    padding: 12px 8px;
    cursor: pointer;
    font-family: inherit;
    transition: transform 0.1s, background 0.15s, border-color 0.2s;
  }
  .st-choice-btn:hover { background: #e8f1f5; }
  .st-choice-btn:active { transform: scale(0.96); }
  .st-choice-btn strong { display: block; font-size: 1.05rem; color: #004098; }
  .st-choice-btn span { display: block; font-size: 0.8rem; color: #555; margin-top: 2px; }

  /* 漢字のみ（読み隠し）トラップボタン */
  .st-choice-btn.kanji-only {
    background: #fdfaf0;
    border-color: #b76e00;
  }
  .st-choice-btn.kanji-only strong {
    font-size: 1.25rem;
    color: #b76e00;
    letter-spacing: 0.05em;
  }
  .st-choice-btn.kanji-only span {
    color: #d97706;
    font-weight: bold;
  }

  /* コンボ表示バッジ */
  .combo-pill {
    display: inline-block;
    background: #ffd700;
    color: #1e293b;
    font-size: 0.8rem;
    font-weight: bold;
    padding: 2px 8px;
    border-radius: 12px;
    margin-left: 6px;
  }
  @media (max-width: 600px) {
    .shiritori-choice-grid { grid-template-columns: 1fr; }
  }
`;
document.head.appendChild(rushChoiceStyle);

// 2. モード選択欄にボタンを追加＆状態更新
const levelGrid = document.getElementById("cpu-level-options");
let rushChoiceBtn = null;

if (levelGrid) {
  rushChoiceBtn = document.createElement("button");
  rushChoiceBtn.type = "button";
  rushChoiceBtn.dataset.level = "choice4";
  levelGrid.appendChild(rushChoiceBtn);
}

function updateChoice4ButtonState() {
  if (!rushChoiceBtn) return;
  if (checkChoice4Unlocked()) {
    rushChoiceBtn.disabled = false;
    rushChoiceBtn.className = "course-card special-card" + (cpuLevel === "choice4" ? " active" : "");
    rushChoiceBtn.onclick = () => selectCpuLevel("choice4");
    rushChoiceBtn.innerHTML = `
      <strong style="color: #198754;">🔥 4択駅名ラッシュ（解放済！）</strong>
      <span>60秒コンボ！漢字トラップ＆「ん」地雷に注意</span>
    `;
  } else {
    rushChoiceBtn.disabled = true;
    rushChoiceBtn.className = "course-card locked-card";
    rushChoiceBtn.onclick = null;
    const reasonText = !IS_DATE_JAN6
      ? "2027年1月6日(水) 午前0時 解放予定"
      : "条件：AIに1勝 or 10駅連続（1/12に全員解放）";
    rushChoiceBtn.innerHTML = `
      <strong style="color: #64748b;">🔒 4択駅名ラッシュ（未開放）</strong>
      <span>${reasonText}</span>
    `;
  }
}

updateChoice4ButtonState();
const _origUpdateBest = updateShiritoriBestDisplay;
updateShiritoriBestDisplay = function() {
  _origUpdateBest();
  updateChoice4ButtonState();
};

// 3. 進化版ゲームロジック
if (IS_DATE_JAN6) {
  let currentCombo = 0;
  let maxCombo = 0;

  const inputArea = document.querySelector(".shiritori-input-area") || document.getElementById("shiritori-form");
  const choiceBox = document.createElement("div");
  choiceBox.id = "shiritori-choice-box";
  choiceBox.className = "shiritori-choice-grid hidden";
  if (inputArea && inputArea.parentNode) {
    inputArea.parentNode.insertBefore(choiceBox, inputArea.nextSibling);
  }

  // ゲーム開始処理の上書き
  const _origStartShiritori = startShiritori;
  startShiritori = function() {
    _origStartShiritori();

    if (cpuLevel === "choice4") {
      currentCombo = 0;
      maxCombo = 0;
      document.getElementById("cpu-badge").innerHTML = `🔥 4択駅名ラッシュ <span id="combo-display" class="combo-pill">0コンボ</span>`;
      if (inputArea) inputArea.classList.add("hidden");
      choiceBox.classList.remove("hidden");

      // トータル60秒カウントダウンに変更
      clearInterval(turnTimerId);
      turnTimeLeft = 60.0;
      const timerEl = document.getElementById("turn-timer");
      timerEl.innerText = turnTimeLeft.toFixed(1);

      turnTimerId = setInterval(() => {
        turnTimeLeft -= 0.1;
        if (turnTimeLeft <= 0) {
          clearInterval(turnTimerId);
          timerEl.innerText = "0.0";
          finishShiritori(false, "⏰ 60秒終了！タイムアップです！");
        } else {
          timerEl.innerText = turnTimeLeft.toFixed(1);
        }
      }, 100);

      renderEvolutionChoices();
    } else {
      if (inputArea) inputArea.classList.remove("hidden");
      choiceBox.classList.add("hidden");
    }
  };

  // ターンUI更新の上書き（60秒タイマーをリセットしない）
  const _origUpdateTurnUI = updateTurnUI;
  updateTurnUI = function() {
    if (cpuLevel === "choice4") {
      document.getElementById("rally-count").innerText = rallyCount;
      document.getElementById("target-char").innerText = currentTargetChar;
      const comboEl = document.getElementById("combo-display");
      if (comboEl) comboEl.innerText = `${currentCombo}コンボ`;
      return;
    }
    _origUpdateTurnUI();
  };

  // 進化版4択ボタン生成（漢字のみトラップ＆「ん」地雷付き）
  function renderEvolutionChoices() {
    // 1. 正解駅（頭文字一致 ＋ 「ん」で終わらない未使用駅）
    const correctPool = ALL_DICT.filter(s =>
      !usedWords.has(s.kana) &&
      !s.kana.endsWith("ん") &&
      getFirstChar(s.kana) === currentTargetChar
    );

    if (correctPool.length === 0) {
      finishShiritori(true, `🎉 「${currentTargetChar}」から始まる駅をすべて繋ぎきりました！（完全制覇！）`);
      return;
    }
    const correctSt = correctPool[Math.floor(Math.random() * correctPool.length)];

    // 2. ダミー駅3つ（確率で「ん」で終わる地雷駅を1つ混ぜる！）
    const dummies = [];
    const minePool = ALL_DICT.filter(s =>
      !usedWords.has(s.kana) &&
      s.kana.endsWith("ん") &&
      getFirstChar(s.kana) === currentTargetChar
    );
    if (minePool.length > 0 && Math.random() < 0.45) {
      dummies.push(minePool[Math.floor(Math.random() * minePool.length)]);
    }

    const otherDummyPool = ALL_DICT.filter(s =>
      !usedWords.has(s.kana) &&
      s.kana !== correctSt.kana &&
      getFirstChar(s.kana) !== currentTargetChar
    );
    const shuffledOthers = otherDummyPool.sort(() => Math.random() - 0.5);
    while (dummies.length < 3 && shuffledOthers.length > 0) {
      dummies.push(shuffledOthers.pop());
    }

    const options = [correctSt, ...dummies].sort(() => Math.random() - 0.5);

    // 5駅に1回（rallyCountが5の倍数付近）は「漢字のみ（読み隠し）」トラップを発動！
    const isKanjiTrapTurn = rallyCount > 2 && (rallyCount % 4 === 0);

    choiceBox.innerHTML = "";
    options.forEach(st => {
      const btn = document.createElement("button");
      btn.type = "button";

      if (isKanjiTrapTurn && st.kanji && st.kanji !== st.kana) {
        btn.className = "st-choice-btn kanji-only";
        btn.innerHTML = `<strong>${st.kanji}</strong><span>🔍 読みを推理！（ひらがな隠し）</span>`;
      } else {
        btn.className = "st-choice-btn";
        btn.innerHTML = `<strong>${st.kana}</strong><span>（${st.kanji}）</span>`;
      }

      btn.onclick = () => handleEvolutionClick(st);
      choiceBox.appendChild(btn);
    });
  }

  // タップ判定処理
  function handleEvolutionClick(st) {
    const errEl = document.getElementById("input-error-msg");

    // 頭文字が違う場合
    if (getFirstChar(st.kana) !== currentTargetChar) {
      currentCombo = 0;
      turnTimeLeft = Math.max(0.1, turnTimeLeft - 3.0);
      errEl.style.color = "#e63946";
      errEl.innerText = `❌ 「${st.kana}（${st.kanji}）」は「${getFirstChar(st.kana)}」から始まります！（-3.0秒 / コンボリセット）`;
      updateTurnUI();
      return;
    }

    // 「ん」地雷を踏んだ場合！
    if (st.kana.endsWith("ん")) {
      currentCombo = 0;
      turnTimeLeft = Math.max(0.1, turnTimeLeft - 5.0);
      errEl.style.color = "#e63946";
      errEl.innerText = `💣 「ん」地雷！「${st.kana}（${st.kanji}）」は最後に「ん」がつきます！（-5.0秒）`;
      updateTurnUI();
      renderEvolutionChoices();
      return;
    }

    // 正解！
    usedWords.add(st.kana);
    appendLog("player", "あなた", st.kana, st.kanji);
    rallyCount++;
    currentCombo++;
    if (currentCombo > maxCombo) maxCombo = currentCombo;

    // 5連続コンボごとに＋3.0秒のタイムボーナス！
    if (currentCombo % 5 === 0) {
      turnTimeLeft += 3.0;
      errEl.style.color = "#198754";
      errEl.innerText = `🔥 ${currentCombo}連続コンボ達成！残り時間 ＋3.0秒 ボーナス！`;
    } else {
      errEl.style.color = "#198754";
      errEl.innerText = `⭕ ナイス！（${currentCombo}コンボ中）`;
    }

    // --- ここから追加（AI車掌のターン） ---
    const playerLastChar = getLastChar(st.kana);
    const cpuCandidates = ALL_DICT.filter(s =>
      !usedWords.has(s.kana) &&
      !s.kana.endsWith("ん") &&
      getFirstChar(s.kana) === playerLastChar
    );

    if (cpuCandidates.length === 0) {
      finishShiritori(true, `🎉 AI車掌が「${playerLastChar}」から始まる駅を返せませんでした！（完全勝利！）`);
      return;
    }

    const cpuChoice = cpuCandidates[Math.floor(Math.random() * cpuCandidates.length)];
    usedWords.add(cpuChoice.kana);
    appendLog("cpu", "AI車掌", cpuChoice.kana, cpuChoice.kanji);
    rallyCount++;

    currentTargetChar = getLastChar(cpuChoice.kana);
    // --- ここまで追加 ---

    updateTurnUI();
    renderEvolutionChoices();
  }

  // リザルト表示の上書き（最大コンボ数も表示）
  const _origFinishShiritori = finishShiritori;
  finishShiritori = function(isWin, reasonText) {
    _origFinishShiritori(isWin, reasonText);
    if (cpuLevel === "choice4") {
      document.getElementById("final-cpu").innerText = `4択ラッシュ（最大 ${maxCombo}コンボ）`;
      if (isWin || rallyCount >= 30) {
        document.getElementById("result-rank").innerText = "SS (音速の鉄道王！)";
      }
    }
  };
}
