// ★ 2027年1月3日 0:00 (日本時間) より前は準備中メッセージを表示して停止
if (Date.now() < new Date("2027-01-03T00:00:00+09:00").getTime()) {
  const startScreen = document.getElementById("start-screen");
  if (startScreen) {
    startScreen.innerHTML = `
      <div class="welcome-note" style="text-align: center; padding: 30px 16px;">
        <h3 style="color: #004098; margin-bottom: 10px;">🎍 2027年1月3日 午前0時 公開予定！</h3>
        <p>「難読駅名 神経衰弱」は現在公開準備中です。<br>（1/3）をお楽しみに！</p>
      </div>
    `;
  }
} else {
  // ▼ 1月3日 0:00 以降に本来のゲーム処理を実行

// ==========================================
// 🃏 難読駅名 神経衰弱 ゲームエンジン
// ==========================================

let selectedArea = "nara";
let selectedPairs = 6;
let cards = [];
let flippedCards = [];
let matchedPairs = 0;
let turnCount = 0;
let isLocked = false;
let startTime = 0;
let timerInterval = null;

function selectArea(area) {
  selectedArea = area;
  document.querySelectorAll('#area-options .course-card').forEach(el => {
    el.classList.toggle('active', el.dataset.area === area);
  });
}

function selectPairs(pairs) {
  selectedPairs = pairs;
  document.querySelectorAll('#level-options .course-card').forEach(el => {
    el.classList.toggle('active', Number(el.dataset.pairs) === pairs);
  });
}

function showScreen(id) {
  ['start-screen', 'play-screen', 'result-screen'].forEach(s => {
    document.getElementById(s).classList.toggle('hidden', s !== id);
  });
}

function backToTitle() {
  clearInterval(timerInterval);
  showScreen('start-screen');
}

function quitMemoryGame() {
  if (confirm("ゲームを中断してタイトルに戻りますか？")) {
    backToTitle();
  }
}

function startMemoryGame() {
  if (typeof STATIONS_DATA === "undefined") {
    alert("駅データ（STATIONS_DATA）が読み込まれていません。scriptタグのファイル名を確認してください。");
    return;
  }

  let pool = [...STATIONS_DATA];
  if (selectedArea === "nara") pool = pool.filter(s => s.pref === "奈良県");
  else if (selectedArea === "hard") pool = pool.filter(s => s.level >= 3);

  // 同じ読み（kana）の駅が重複しないように抽出
  const shuffled = pool.sort(() => Math.random() - 0.5);
  const chosenStations = [];
  const usedKanas = new Set();
  for (const st of shuffled) {
    if (!usedKanas.has(st.kana)) {
      usedKanas.add(st.kana);
      chosenStations.push(st);
      if (chosenStations.length === selectedPairs) break;
    }
  }

  // 漢字カードとひらがなカードのペアを作成してシャッフル
  cards = [];
  chosenStations.forEach((st, idx) => {
    cards.push({ id: idx, type: "kanji", text: st.kanji, station: st });
    cards.push({ id: idx, type: "kana",  text: st.kana,  station: st });
  });
  cards.sort(() => Math.random() - 0.5);

  flippedCards = [];
  matchedPairs = 0;
  turnCount = 0;
  isLocked = false;

  document.getElementById('matched-count').innerText = 0;
  document.getElementById('total-pairs').innerText = selectedPairs;
  document.getElementById('turn-count').innerText = 0;
  document.getElementById('station-note').innerText = "カードをタップしてペアを探そう！";

  const grid = document.getElementById('card-grid');
  grid.innerHTML = "";
  cards.forEach((card, index) => {
    const btn = document.createElement('button');
    btn.className = 'memory-card';
    btn.dataset.index = index;
    btn.innerText = "🚃";
    btn.onclick = () => flipCard(btn, card);
    grid.appendChild(btn);
  });

  showScreen('play-screen');
  startTime = Date.now();
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    document.getElementById('timer').innerText = ((Date.now() - startTime) / 1000).toFixed(1);
  }, 100);
}

function flipCard(btn, card) {
  if (isLocked || btn.classList.contains('flipped') || btn.classList.contains('matched')) return;

  btn.classList.add('flipped', `type-${card.type}`);
  const tagLabel = card.type === "kanji" ? "漢字" : "読み";

  // ★追加：文字数に応じてフォント縮小用クラスを判定
  const textLen = card.text.length;
  let lenClass = "";
  if (card.type === "kanji") {
    if (textLen >= 6) lenClass = "len-long";
    else if (textLen >= 4) lenClass = "len-mid";
  } else {
    if (textLen >= 9) lenClass = "len-long";
    else if (textLen >= 6) lenClass = "len-mid";
  }

  // ★変更：2つ目のspanに card-text と lenClass を追加
  btn.innerHTML = `<span class="card-type-tag">${tagLabel}</span><span class="card-text ${lenClass}">${card.text}</span>`;
  flippedCards.push({ btn, card });


  if (flippedCards.length === 2) {
    isLocked = true;
    turnCount++;
    document.getElementById('turn-count').innerText = turnCount;

    const [first, second] = flippedCards;
    if (first.card.id === second.card.id) {
      // ペア成立
      setTimeout(() => {
        first.btn.classList.add('matched');
        second.btn.classList.add('matched');
        matchedPairs++;
        document.getElementById('matched-count').innerText = matchedPairs;

        const st = first.card.station;
        document.getElementById('station-note').innerText =
          `⭕ ペア成立！【${st.pref}】${st.kanji}（${st.kana}）${st.note ? " - " + st.note : ""}`;

        flippedCards = [];
        isLocked = false;

        if (matchedPairs === selectedPairs) {
          finishMemoryGame();
        }
      }, 400);
    } else {
      // 不一致
      setTimeout(() => {
        [first, second].forEach(item => {
          item.btn.classList.remove('flipped', 'type-kanji', 'type-kana');
          item.btn.innerText = "🚃";
        });
        flippedCards = [];
        isLocked = false;
      }, 850);
    }
  }
}

function finishMemoryGame() {
  clearInterval(timerInterval);
  const finalTime = ((Date.now() - startTime) / 1000).toFixed(1);

  let rank = 'C (見習い駅員)';
  if (turnCount <= selectedPairs + 2) rank = 'SS (神の記憶力・鉄道王！)';
  else if (turnCount <= selectedPairs * 1.6) rank = 'S (鉄道マスター！)';
  else if (turnCount <= selectedPairs * 2.2) rank = 'A (駅長クラス)';
  else if (turnCount <= selectedPairs * 3.0) rank = 'B (車掌クラス)';

  document.getElementById('result-rank').innerText = rank;
  document.getElementById('final-time').innerText = finalTime;
  document.getElementById('final-turns').innerText = turnCount;

  showScreen('result-screen');
}
}