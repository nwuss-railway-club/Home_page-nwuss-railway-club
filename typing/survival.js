// ==========================================
// 🎍 新春サバイバルモード 拡張プラグイン（4択クイズ版）
// ==========================================

// ★ 2027年1月1日 0:00 (日本時間) より前は一切読み込まずに終了する
if (Date.now() >= new Date("2027-01-01T00:00:00+09:00").getTime()) {

  // 1. コース一覧に「新春サバイバル」を追加
  COURSE_CONFIG.splice(3, 0, {
    id: "survival",
    group: "special",
    unlockDate: "2027-01-01T00:00:00+09:00",
    label: "🎍 新春サバイバル",
    desc: "1問ミスで即終了！全130駅制覇を目指せ！"
  });

  QUIZ_UNLOCK_DATES.survival = "2027-01-01T00:00:00+09:00";

  // 2. 特別コースが4つになるため2×2のレイアウトに自動調整
  const styleFix = document.createElement("style");
  styleFix.textContent = `
    @media (min-width: 601px) {
      .special-grid { grid-template-columns: repeat(2, 1fr) !important; }
    }
  `;
  document.head.appendChild(styleFix);

  // 3. 駅数カウントの対応（サバイバルは全130駅）
  const _origGetFilteredStations = getFilteredStations;
  getFilteredStations = function(courseId) {
    if (courseId === "survival") {
      const lv1 = STATIONS_DATA.filter(s => s.level === 1).sort(() => Math.random() - 0.5);
      const lv2 = STATIONS_DATA.filter(s => s.level === 2).sort(() => Math.random() - 0.5);
      const lv3 = STATIONS_DATA.filter(s => s.level === 3).sort(() => Math.random() - 0.5);
      return [...lv1, ...lv2, ...lv3];
    }
    return _origGetFilteredStations(courseId);
  };

  // 4. クイズ開始処理の上書き（サバイバル時は10問制限を解除）
  const _origStartQuiz = startQuiz;
  startQuiz = function() {
    if (selectedCourseId !== "survival") {
      _origStartQuiz();
      return;
    }
    const checkCourse = COURSE_CONFIG.find(c => c.id === "survival");
    gameQuestions = getFilteredStations("survival");
    sessionLogs = [];
    currentIndex = 0;
    correctCount = 0;

    document.getElementById('course-badge').innerText = checkCourse.label;
    document.getElementById('q-total').innerText = gameQuestions.length;
    showOnlyScreen('play-screen');

    startTime = Date.now();
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
      document.getElementById('timer').innerText = ((Date.now() - startTime) / 1000).toFixed(1);
    }, 100);

    loadQuestion();
  };

  // 5. 回答チェックの上書き（サバイバル時は不正解で即終了）
  const _origCheckAnswer = checkAnswer;
  checkAnswer = function(selectedStation, clickedBtn) {
    if (selectedCourseId !== "survival") {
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
      judgeEl.innerText = `❌ 不正解… 記録ストップ！（正解：${q.kanji}）`;
      judgeEl.style.color = '#dc3545';
    }

    if (q.note) document.getElementById('station-note').innerText = '💡 ' + q.note;

    sessionLogs.push({
      kanji: q.kanji, kana: q.kana, pref: q.pref,
      note: q.note || "", isCorrect: isCorrect, userChoice: selectedStation.kanji
    });

    setTimeout(() => {
      currentIndex++;
      if (!isCorrect || currentIndex >= gameQuestions.length) {
        finishQuiz();
      } else {
        loadQuestion();
      }
    }, 1200);
  };

  // 6. リザルト計算の上書き（サバイバル専用スコア＆鉄道種別ランク）
  const _origFinishQuiz = finishQuiz;
  finishQuiz = function() {
    if (selectedCourseId !== "survival") {
      _origFinishQuiz();
      return;
    }
    clearInterval(timerInterval);
    const rawTime = (Date.now() - startTime) / 1000;
    const finalTime = rawTime.toFixed(1);
    const rate = sessionLogs.length > 0 ? Math.round((correctCount / sessionLogs.length) * 100) : 0;

    showOnlyScreen('result-screen');

    const courseName = "🎍 新春サバイバル";
    document.getElementById('result-mode').innerText = `【${courseName} / 連続正解チャレンジ】`;
    document.getElementById('final-correct').innerText = correctCount;
    document.getElementById('final-time').innerText = finalTime;
    document.getElementById('final-rate').innerText = rate;

    const finalScore = correctCount * 100 + (correctCount === 130 ? 2027 : 0);
    let rank = '🚉 各駅停車（0〜5駅）';
    if (correctCount >= 130) rank = '👑 日本一周達成！（全130駅制覇！）';
    else if (correctCount >= 51) rank = '🚄 リニア・超特急（51駅以上）';
    else if (correctCount >= 31) rank = '🚅 新幹線（31〜50駅）';
    else if (correctCount >= 16) rank = '🚃 特急（16〜30駅）';
    else if (correctCount >= 6)  rank = '🚋 急行（6〜15駅）';

    document.getElementById('final-score').innerText = finalScore;
    document.getElementById('rank-display').innerText = rank;
    document.getElementById('result-review-list').innerHTML = buildReviewHTML(sessionLogs);

    const bests = getBestRecords();
    const prevBestScore = (bests.survival && bests.survival.score) ? bests.survival.score : -1;
    const isNewRecord = finalScore > prevBestScore;

    document.getElementById('new-record-badge').classList.toggle('hidden', !isNewRecord);
    if (isNewRecord) {
      bests.survival = {
        score: finalScore, correct: correctCount,
        time: parseFloat(finalTime), rank: rank,
        date: new Date().toLocaleDateString('ja-JP')
      };
      localStorage.setItem(STORAGE_QUIZ_BEST_KEY, JSON.stringify(bests));
    }

    const history = getPlayHistory();
    const now = new Date();
    const dateStr = `${now.getMonth() + 1}/${now.getDate()} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    history.unshift({
      date: dateStr, courseName: courseName, score: finalScore,
      correct: correctCount, time: finalTime, rank: rank, logs: sessionLogs
    });
    if (history.length > 20) history.pop();
    localStorage.setItem(STORAGE_QUIZ_HIST_KEY, JSON.stringify(history));
  };

  // 7. コースボタンを再描画して反映
  initCourseButtons();
}
