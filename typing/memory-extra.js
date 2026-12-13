// ==========================================
// 🔥 1/4限定解放：神経衰弱「鬼畜タイムアタック（24枚・60秒）」プラグイン
// ==========================================

// ★ 2027年1月4日 0:00 (日本時間) より前は一切読み込まずに終了する
if (Date.now() >= new Date("2027-01-04T00:00:00+09:00").getTime()) {

  // 1. レイアウト調整（枚数選択を2×2にし、24枚時は6列表示にする）
  const extraStyle = document.createElement("style");
  extraStyle.textContent = `
    #level-options { grid-template-columns: repeat(2, 1fr) !important; }
    .card-grid.grid-24 { grid-template-columns: repeat(6, 1fr) !important; gap: 8px !important; }
    .card-grid.grid-24 .memory-card { padding: 4px 6px !important; }
    .card-grid.grid-24 .memory-card.flipped.type-kanji .card-text { font-size: 1.05rem !important; }
    .card-grid.grid-24 .memory-card.flipped.type-kana .card-text { font-size: 0.82rem !important; }
    .timer-danger { color: #e63946 !important; animation: blinkTimer 0.5s infinite alternate; }
    @keyframes blinkTimer { from { opacity: 1; } to { opacity: 0.4; } }
    @media (max-width: 600px) {
      #level-options { grid-template-columns: 1fr !important; }
      .card-grid.grid-24 { grid-template-columns: repeat(4, 1fr) !important; gap: 6px !important; }
      .card-grid.grid-24 .memory-card.flipped.type-kanji .card-text { font-size: 0.9rem !important; }
      .card-grid.grid-24 .memory-card.flipped.type-kana .card-text { font-size: 0.72rem !important; }
    }
  `;
  document.head.appendChild(extraStyle);

  // 2. 難易度選択欄に「🔥 鬼畜（24枚・60秒制限）」ボタンを追加
  const levelGrid = document.getElementById("level-options");
  if (levelGrid) {
    const oniBtn = document.createElement("button");
    oniBtn.className = "course-card special-card";
    oniBtn.dataset.pairs = "12";
    oniBtn.onclick = () => selectPairs(12);
    oniBtn.innerHTML = `
      <strong style="color: #e63946;">🔥 鬼畜（24枚・60秒）</strong>
      <span>12ペア＆制限時間60秒！</span>
    `;
    levelGrid.appendChild(oniBtn);
  }

  // 3. ゲーム開始処理の上書き（12ペア時は60秒カウントダウン発動）
  const _origStartMemory = startMemoryGame;
  startMemoryGame = function() {
    _origStartMemory();

    const grid = document.getElementById("card-grid");
    const timerEl = document.getElementById("timer");
    timerEl.classList.remove("timer-danger");

    if (selectedPairs === 12) {
      grid.classList.add("grid-24");
      document.getElementById("station-note").innerText = "🔥 鬼畜モード！60秒以内に全12ペアを揃えろ！";

      clearInterval(timerInterval);
      const limitSec = 60.0;
      startTime = Date.now();
      timerEl.innerText = "残り 60.0";

      timerInterval = setInterval(() => {
        const elapsed = (Date.now() - startTime) / 1000;
        const remaining = Math.max(0, limitSec - elapsed);
        timerEl.innerText = `残り ${remaining.toFixed(1)}`;

        if (remaining <= 10.0) {
          timerEl.classList.add("timer-danger");
        }

        if (remaining <= 0) {
          clearInterval(timerInterval);
          isLocked = true;
          document.getElementById("station-note").innerText = "⏰ タイムアップ！終電を逃しました…";
          setTimeout(() => {
            document.getElementById("result-rank").innerText = "⏰ タイムアップ（未達成）";
            document.getElementById("final-time").innerText = "60.0 (時間切れ)";
            document.getElementById("final-turns").innerText = turnCount;
            showScreen("result-screen");
          }, 1200);
        }
      }, 100);
    } else {
      grid.classList.remove("grid-24");
    }
  };
}
