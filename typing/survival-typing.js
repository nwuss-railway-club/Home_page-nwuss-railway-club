// ==========================================
// 🎍 新春サバイバルモード 拡張プラグイン（タイピング版）
// ==========================================

// ★ 2027年1月1日 0:00 (日本時間) より前は一切読み込まずに終了する
if (Date.now() >= new Date("2027-01-01T00:00:00+09:00").getTime()) {

  // 1. コース一覧に「新春サバイバル」を追加
  COURSE_CONFIG.splice(3, 0, {
    id: "survival",
    group: "special",
    unlockDate: "2027-01-01T00:00:00+09:00",
    label: "🎍 新春サバイバル",
    desc: "1ミス・ヒント即終了！全130駅制覇を目指せ！"
  });

  // 2. 特別コースが4つになるため2×2のレイアウトに自動調整
  const typingStyleFix = document.createElement("style");
  typingStyleFix.textContent = `
    @media (min-width: 601px) {
      .special-grid { grid-template-columns: repeat(2, 1fr) !important; }
    }
  `;
  document.head.appendChild(typingStyleFix);

  // 3. 駅数カウント＆レベル順（1→2→3）シャッフルの対応
  const _origTypingGetFilteredStations = getFilteredStations;
  getFilteredStations = function(courseId) {
    if (courseId === "survival") {
      const lv1 = STATIONS_DATA.filter(s => s.level === 1).sort(() => Math.random() - 0.5);
      const lv2 = STATIONS_DATA.filter(s => s.level === 2).sort(() => Math.random() - 0.5);
      const lv3 = STATIONS_DATA.filter(s => s.level === 3).sort(() => Math.random() - 0.5);
      return [...lv1, ...lv2, ...lv3];
    }
    return _origTypingGetFilteredStations(courseId);
  };

  // 4. ゲーム開始処理の上書き（サバイバル時は10問制限を解除）
  const _origStartGame = startGame;
  startGame = function(hardMode) {
    if (selectedCourseId !== "survival") {
      _origStartGame(hardMode);
      return;
    }
    const checkCourse = COURSE_CONFIG.find(c => c.id === "survival");
    isHardMode = hardMode;

    gameQuestions = getFilteredStations("survival");
    sessionLogs = [];
    currentIndex = 0;
    missCount = 0;
    hintCount = 0;
    totalTypedChars = 0;
    isPlaying = true;

    document.getElementById('course-badge').innerText = checkCourse.label;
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
  };

  // 5. ミスまたはヒント使用を検知して即終了させる監視処理
  const _origShowHint = showHint;
  showHint = function() {
    _origShowHint();
    if (selectedCourseId === "survival" && isPlaying) {
      triggerSurvivalGameOver("💡 ヒント使用で記録ストップ！");
    }
  };

  window.addEventListener('keydown', () => {
    if (selectedCourseId === "survival" && isPlaying && missCount > 0) {
      triggerSurvivalGameOver("❌ タイプミスで記録ストップ！");
    }
  });

  function triggerSurvivalGameOver(reasonText) {
    isPlaying = false;
    clearInterval(timerInterval);

    const q = gameQuestions[currentIndex];
    document.getElementById('station-kana').innerText = q.kana;
    document.getElementById('station-note').innerText = `${reasonText}（正解：${q.kana}）`;

    sessionLogs.push({
      kanji: q.kanji,
      kana: q.kana,
      pref: q.pref,
      note: q.note || "",
      miss: currentQMiss,
      hint: hintUsedInCurrentQ
    });

    setTimeout(() => {
      finishGame();
    }, 1200);
  }

  // 6. リザルト計算の上書き（サバイバル専用スコア＆鉄道種別ランク）
  const _origFinishGame = finishGame;
  finishGame = function() {
    if (selectedCourseId !== "survival") {
      _origFinishGame();
      return;
    }
    isPlaying = false;
    clearInterval(timerInterval);

    const clearedCount = sessionLogs.filter(log => log.miss === 0 && !log.hint).length;
    const rawTime = (Date.now() - startTime) / 1000;
    const finalTime = rawTime.toFixed(1);

    showOnlyScreen('result-screen');

    const courseName = "🎍 新春サバイバル";
    const modeName = isHardMode ? '🔥 ローマ字なし' : '🔰 ローマ字あり';
    document.getElementById('result-mode').innerText = `【${courseName} / ${modeName} (${clearedCount}駅連続)】`;

    document.getElementById('final-time').innerText = finalTime;
    document.getElementById('final-miss').innerText = missCount;
    document.getElementById('final-hint').innerText = hintCount;

    const waitPenaltySec = Math.max(0, clearedCount * 0.65);
    const pureTypingTime = Math.max(rawTime - waitPenaltySec, 1.0);
    const actualKps = (completedRomaji.length / pureTypingTime);

    const modeBonus = isHardMode ? 1.5 : 1.0;
    const finalScore = Math.round((clearedCount * 100 * modeBonus) + (clearedCount === 130 ? 2027 : 0));

    let rank = '🚉 各駅停車（0〜5駅）';
    if (clearedCount >= 130) rank = '👑 日本一周達成！（全130駅制覇！）';
    else if (clearedCount >= 51) rank = '🚄 リニア・超特急（51駅以上）';
    else if (clearedCount >= 31) rank = '🚅 新幹線（31〜50駅）';
    else if (clearedCount >= 16) rank = '🚃 特急（16〜30駅）';
    else if (clearedCount >= 6)  rank = '🚋 急行（6〜15駅）';

    const scoreEl = document.getElementById('final-score');
    if (scoreEl) scoreEl.innerText = finalScore;

    const kpsEl = document.getElementById('final-kps');
    if (kpsEl) kpsEl.innerText = actualKps.toFixed(2);

    const rankEl = document.getElementById('rank-display');
    if (rankEl) rankEl.innerText = rank;

    document.getElementById('result-review-list').innerHTML = buildReviewHTML(sessionLogs);

    const bests = getBestRecords();
    const bestKey = `survival_${isHardMode ? 'hard' : 'normal'}`;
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
      date: dateStr,
      courseName: `${courseName} (${clearedCount}駅)`,
      modeName: modeName,
      score: finalScore,
      time: finalTime,
      miss: missCount,
      hint: hintCount,
      rank: rank,
      logs: sessionLogs
    });
    if (history.length > 20) history.pop();
    localStorage.setItem(STORAGE_HIST_KEY, JSON.stringify(history));
  };

  // 7. コースボタンを再描画して反映
  initCourseButtons();
}
