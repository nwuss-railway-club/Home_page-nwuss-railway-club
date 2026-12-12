// ==========================================
// ⏱ 60秒タイムアタック 拡張プラグイン（4択クイズ版）
// ==========================================

// ★ 2027年1月1日 0:00 (日本時間) より前は一切読み込まずに終了する
if (Date.now() >= new Date("2027-01-01T00:00:00+09:00").getTime()) {

  // 1. コース一覧に「60秒タイムアタック」を追加
  COURSE_CONFIG.splice(4, 0, {
    id: "timeattack",
    group: "special",
    unlockDate: "2027-01-02T00:00:00+09:00",
    label: "⏱ 60秒タイムアタック",
    desc: "制限時間60秒で何駅正解できるか挑戦！"
  });

  QUIZ_UNLOCK_DATES.timeattack = "2027-01-02T00:00:00+09:00";

  // 2. 特別コースが5つになるため3列レイアウト（上段3・下段2）に戻す
  const taStyleFix = document.createElement("style");
  taStyleFix.textContent = `
    @media (min-width: 601px) {
      .special-grid { grid-template-columns: repeat(3, 1fr) !important; }
    }
  `;
  document.head.appendChild(taStyleFix);

  // 3. 全130駅をシャッフルして返す
  const _origGetFilteredStations = getFilteredStations;
  getFilteredStations = function(courseId) {
    if (courseId === "timeattack") {
      return [...STATIONS_DATA].sort(() => Math.random() - 0.5);
    }
    return _origGetFilteredStations(courseId);
  };

  // 4. クイズ開始処理の上書き（60秒カウントダウン）
  const _origStartQuiz = startQuiz;
  startQuiz = function() {
    if (selectedCourseId !== "timeattack") {
      _origStartQuiz();
      return;
    }
    const checkCourse = COURSE_CONFIG.find(c => c.id === "timeattack");
    gameQuestions = getFilteredStations("timeattack");
    sessionLogs = [];
    currentIndex = 0;
    correctCount = 0;

    document.getElementById('course-badge').innerText = checkCourse.label;
    document.getElementById('q-total').innerText = "∞";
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
        isAnswering = false;
        finishQuiz();
      }
    }, 100);

    loadQuestion();
  };

  // 5. 回答チェックの上書き（待ち時間0.5秒でテンポよく次の問題へ）
  const _origCheckAnswer = checkAnswer;
  checkAnswer = function(selectedStation, clickedBtn) {
    if (selectedCourseId !== "timeattack") {
      _origCheckAnswer(selectedStation, clickedBtn);
      return;
    }
    if (!isAnswering) return;
    isAnswering = false;

    const q = gameQuestions[currentIndex];
    const isCorrect = selectedStation.kanji === q.kanji;

    document.querySelectorAll('.choice-btn').forEach(btn => {
      btn.disabled = true;
      if (btn.dataset.kanji === q.kanji) btn.classList.add('correct');
    });

    const judgeEl = document.getElementById('judge-text');
    if (isCorrect) {
      correctCount++;
      document.getElementById('correct-count').innerText = correctCount;
      judgeEl.innerText = '⭕ 正解！';
      judgeEl.style.color = '#198754';
    } else {
      clickedBtn.classList.add('wrong');
      judgeEl.innerText = `❌ 不正解（正解：${q.kanji}）`;
      judgeEl.style.color = '#dc3545';
    }

    if (q.note) document.getElementById('station-note').innerText = '💡 ' + q.note;

    sessionLogs.push({
      kanji: q.kanji, kana: q.kana, pref: q.pref,
      note: q.note || "", isCorrect: isCorrect, userChoice: selectedStation.kanji
    });

    setTimeout(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      if (elapsed >= 60.0) return;

      currentIndex++;
      if (currentIndex >= gameQuestions.length) {
        gameQuestions = getFilteredStations("timeattack");
        currentIndex = 0;
      }
      loadQuestion();
    }, 500);
  };

  // 6. リザルト計算の上書き
  const _origFinishQuiz = finishQuiz;
  finishQuiz = function() {
    if (selectedCourseId !== "timeattack") {
      _origFinishQuiz();
      return;
    }
    clearInterval(timerInterval);
    const rate = sessionLogs.length > 0 ? Math.round((correctCount / sessionLogs.length) * 100) : 0;

    showOnlyScreen('result-screen');

    const courseName = "⏱ 60秒タイムアタック";
    document.getElementById('result-mode').innerText = `【${courseName} / 60秒制限】`;
    document.getElementById('final-correct').innerText = correctCount;
    document.getElementById('final-time').innerText = "60.0";
    document.getElementById('final-rate').innerText = rate;

    const finalScore = correctCount * 100;
    let rank = '🚉 各駅停車（0〜5駅）';
    if (correctCount >= 30) rank = '👑 音速の鉄道王！（30駅以上）';
    else if (correctCount >= 22) rank = '🚄 リニア・超特急（22〜29駅）';
    else if (correctCount >= 16) rank = '🚅 新幹線（16〜21駅）';
    else if (correctCount >= 11) rank = '🚃 特急（11〜15駅）';
    else if (correctCount >= 6)  rank = '🚋 急行（6〜10駅）';

    document.getElementById('final-score').innerText = finalScore;
    document.getElementById('rank-display').innerText = rank;
    document.getElementById('result-review-list').innerHTML = buildReviewHTML(sessionLogs);

    const bests = getBestRecords();
    const prevBestScore = (bests.timeattack && bests.timeattack.score) ? bests.timeattack.score : -1;
    const isNewRecord = finalScore > prevBestScore;

    document.getElementById('new-record-badge').classList.toggle('hidden', !isNewRecord);
    if (isNewRecord) {
      bests.timeattack = {
        score: finalScore, correct: correctCount,
        time: 60.0, rank: rank,
        date: new Date().toLocaleDateString('ja-JP')
      };
      localStorage.setItem(STORAGE_QUIZ_BEST_KEY, JSON.stringify(bests));
    }

    const history = getPlayHistory();
    const now = new Date();
    const dateStr = `${now.getMonth() + 1}/${now.getDate()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    history.unshift({
      date: dateStr, courseName: courseName, score: finalScore,
      correct: correctCount, time: "60.0", rank: rank, logs: sessionLogs
    });
    if (history.length > 20) history.pop();
    localStorage.setItem(STORAGE_QUIZ_HIST_KEY, JSON.stringify(history));
  };

  // 7. コースボタンを再描画して反映
  initCourseButtons();
}
