// ==========================================
// ⏱ 60秒タイムアタック 拡張プラグイン（タイピング版）
// ==========================================

// ★ 2027年1月1日 0:00 (日本時間) より前は一切読み込まずに終了する
if (Date.now() >= new Date("2027-01-01T00:00:00+09:00").getTime()) {

  // 1. コース一覧に「60秒タイムアタック」を追加
  COURSE_CONFIG.splice(4, 0, {
    id: "timeattack",
    group: "special",
    unlockDate: "2027-01-02T00:00:00+09:00",
    label: "⏱ 60秒タイムアタック",
    desc: "制限時間60秒で何駅打てるか挑戦！"
  });

  // 2. 特別コースが5つになるため3列レイアウト（上段3・下段2）に戻す
  const taTypingStyleFix = document.createElement("style");
  taTypingStyleFix.textContent = `
    @media (min-width: 601px) {
      .special-grid { grid-template-columns: repeat(3, 1fr) !important; }
    }
  `;
  document.head.appendChild(taTypingStyleFix);

  // 3. 全130駅をシャッフルして返す
  const _origTypingGetFilteredStations = getFilteredStations;
  getFilteredStations = function(courseId) {
    if (courseId === "timeattack") {
      return [...STATIONS_DATA].sort(() => Math.random() - 0.5);
    }
    return _origTypingGetFilteredStations(courseId);
  };

  // 4. ゲーム開始処理の上書き（60秒カウントダウン）
  const _origStartGame = startGame;
  startGame = function(hardMode) {
    if (selectedCourseId !== "timeattack") {
      _origStartGame(hardMode);
      return;
    }
    const checkCourse = COURSE_CONFIG.find(c => c.id === "timeattack");
    isHardMode = hardMode;

    gameQuestions = getFilteredStations("timeattack");
    sessionLogs = [];
    currentIndex = 0;
    missCount = 0;
    hintCount = 0;
    totalTypedChars = 0;
    isPlaying = true;

    document.getElementById('course-badge').innerText = checkCourse.label;
    document.getElementById('q-total').innerText = "∞";

    const modeBadge = document.getElementById('mode-badge');
    modeBadge.innerText = isHardMode ? '🔥 ローマ字なし' : '🔰 ローマ字あり';
    modeBadge.classList.toggle('hard', isHardMode);

    showOnlyScreen('play-screen');

    const limitSec = 60.0;
    startTime = Date.now();
    document.getElementById('timer').innerText = "残り 60.0";

    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      const remaining = Math.max(0, limitSec - elapsed);
      document.getElementById('timer').innerText = `残り ${remaining.toFixed(1)}`;

      if (remaining <= 0) {
        finishGame();
      }
    }, 100);

    loadQuestion();
  };

  // 5. リザルト計算の上書き
  const _origFinishGame = finishGame;
  finishGame = function() {
    if (selectedCourseId !== "timeattack") {
      _origFinishGame();
      return;
    }
    isPlaying = false;
    clearInterval(timerInterval);

    const clearedCount = sessionLogs.length;
    showOnlyScreen('result-screen');

    const courseName = "⏱ 60秒タイムアタック";
    const modeName = isHardMode ? '🔥 ローマ字なし' : '🔰 ローマ字あり';
    document.getElementById('result-mode').innerText = `【${courseName} / ${modeName} (${clearedCount}駅クリア)】`;

    document.getElementById('final-time').innerText = "60.0";
    document.getElementById('final-miss').innerText = missCount;
    document.getElementById('final-hint').innerText = hintCount;

    const actualKps = (totalTypedChars / 60.0);
    const modeMultiplier = isHardMode ? 1.4 : 1.0;
    const rawScore = (clearedCount * 100 * modeMultiplier) - (missCount * 2) - (hintCount * 15);
    const finalScore = Math.max(0, Math.round(rawScore));

    let rank = '🚉 各駅停車（0〜5駅）';
    if (clearedCount >= 25) rank = '👑 音速の鉄道王！（25駅以上）';
    else if (clearedCount >= 18) rank = '🚄 リニア・超特急（18〜24駅）';
    else if (clearedCount >= 13) rank = '🚅 新幹線（13〜17駅）';
    else if (clearedCount >= 9)  rank = '🚃 特急（9〜12駅）';
    else if (clearedCount >= 5)  rank = '🚋 急行（5〜8駅）';

    const scoreEl = document.getElementById('final-score');
    if (scoreEl) scoreEl.innerText = finalScore;

    const kpsEl = document.getElementById('final-kps');
    if (kpsEl) kpsEl.innerText = actualKps.toFixed(2);

    const rankEl = document.getElementById('rank-display');
    if (rankEl) rankEl.innerText = rank;

    document.getElementById('result-review-list').innerHTML = buildReviewHTML(sessionLogs);

    const bests = getBestRecords();
    const bestKey = `timeattack_${isHardMode ? 'hard' : 'normal'}`;
    const prevBest = bests[bestKey];
    const prevBestScore = prevBest && prevBest.score ? prevBest.score : -1;
    const isNewRecord = finalScore > prevBestScore;

    document.getElementById('new-record-badge').classList.toggle('hidden', !isNewRecord);
    if (isNewRecord) {
      bests[bestKey] = {
        score: finalScore,
        time: 60.0,
        rank: rank,
        date: new Date().toLocaleDateString('ja-JP')
      };
      localStorage.setItem(STORAGE_BEST_KEY, JSON.stringify(bests));
    }

    const history = getPlayHistory();
    const now = new Date();
    const dateStr = `${now.getMonth()+1}/${now.getDate()} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
    history.unshift({
      date: dateStr,
      courseName: `${courseName} (${clearedCount}駅)`,
      modeName: modeName,
      score: finalScore,
      time: "60.0",
      miss: missCount,
      hint: hintCount,
      rank: rank,
      logs: sessionLogs
    });
    if (history.length > 20) history.pop();
    localStorage.setItem(STORAGE_HIST_KEY, JSON.stringify(history));
  };

  // 6. コースボタンを再描画して反映
  initCourseButtons();
}
