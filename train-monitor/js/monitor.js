function resolveTrainImage(train, seedIndex, isFourOrMore) {
  if (isFourOrMore && train.img4Plus) {
    return train.img4Plus;
  }
  if (Array.isArray(train.imgs) && train.imgs.length > 0) {
    const validImgs = train.imgs.filter(Boolean);
    if (validImgs.length > 0) {
      return validImgs[seedIndex % validImgs.length];
    }
  }
  return train.img || "";
}
function formatTrainNameHtml(rawName) {
  return rawName
    .split("|")
    .map(group => {
      const subParts = group
        .split("/")
        .map(sub => `<span class="name-chunk">${sub}</span>`)
        .join("");
      return `<span class="name-group">${subParts}</span>`;
    })
    .join("");
}

let isGridInitialized = false;
let previousTrackData = {};
let previousNotice = null;
let currentPlaybackRate = 1.0;
let targetPlaybackRate = 1.0;
let speedTransitionFrame = null;

// 基準速度（0.18秒/文字）での標準スクロール秒数を計算
function calcBaseDuration(text) {
  const charCount = text ? text.length : 0;
  return Math.max(8, Math.round(charCount * 0.18 + 6));
}

// 再生速度（playbackRate）を現在のスクロール位置を保ったまま滑らかに加減速させる
function updateMarqueeSpeedSmoothly(newSpeedPerChar) {
  const baseSpeed = 0.18;
  // 0.18を基準(1.0倍)とした目標再生倍率を計算
  targetPlaybackRate = baseSpeed / (newSpeedPerChar || baseSpeed);

  if (speedTransitionFrame) {
    cancelAnimationFrame(speedTransitionFrame);
  }

  function step() {
    const diff = targetPlaybackRate - currentPlaybackRate;
    if (Math.abs(diff) < 0.005) {
      currentPlaybackRate = targetPlaybackRate;
    } else {
      // 少しずつ目標速度へ近づける（滑らかな加減速）
      currentPlaybackRate += diff * 0.08;
      speedTransitionFrame = requestAnimationFrame(step);
    }

    // 画面上のすべてのスクロールアニメーションに現在の位置のまま速度倍率を適用
    document.querySelectorAll(".marquee-text").forEach(el => {
      el.getAnimations().forEach(anim => {
        anim.playbackRate = currentPlaybackRate;
      });
    });
  }

  speedTransitionFrame = requestAnimationFrame(step);
}

// 1〜6番線の土台（箱）を初回のみ生成する
function ensureGridStructure() {
  if (isGridInitialized) return;
  const container = document.getElementById("grid-container");
  container.innerHTML = "";

  for (let track = 1; track <= 6; track++) {
    const box = document.createElement("div");
    box.className = "track-box";
    box.id = `track-box-${track}`;
    box.innerHTML = `
      <div class="trains-area" id="trains-area-${track}" data-count="0"></div>
      <div class="info-bar">
        <div class="track-num">${track}</div>
        <div class="marquee-wrap" id="marquee-wrap-${track}"></div>
      </div>
    `;
    container.appendChild(box);
  }
  isGridInitialized = true;
}

function renderMonitor() {
  const state = loadState();
  ensureGridStructure();

  // 1. テーマカラーの反映（DOMを再生成しないのでスクロール位置は維持される）
  const themeColor = state.themeColor || "#b84a27";
  const headerEl = document.querySelector("header");
  if (headerEl) headerEl.style.backgroundColor = themeColor;

  // 2. 最下部の注意書き（文章が変わったときだけDOMを更新）
  const footerNoticeEl = document.getElementById("footer-notice");
  if (footerNoticeEl && previousNotice !== state.notice) {
    previousNotice = state.notice;
    footerNoticeEl.textContent = state.notice;
    footerNoticeEl.style.animationDuration = `${calcBaseDuration(state.notice)}s`;
    footerNoticeEl.getAnimations().forEach(anim => {
      anim.playbackRate = currentPlaybackRate;
    });
  }

  // 3. 1〜6番線の差分更新（内容が変わった番線だけ書き換える）
  for (let track = 1; track <= 6; track++) {
    const trainIds = state.tracks[track] || [];
    const imgSeeds = state.trackImgSeeds?.[track] || [];
    const isFourOrMore = trainIds.length >= 4;
    const scale = state.trackScales?.[track] || 1.0;

    // 文字サイズ倍率だけを即時反映（スクロール位置はリセットしない）
    const existingTrainsArea = document.getElementById(`trains-area-${track}`);
    if (existingTrainsArea) {
      existingTrainsArea.style.setProperty("--track-scale", scale);
    }

    // 自由車両の内容変更も含めて変化を検知するため、表示用オブジェクトを生成
    const trackSnapshot = trainIds.map((id, idx) => {
      const t = TRAINS_MASTER[id];
      if (!t) return { id };
      const chosenImg = resolveTrainImage(t, imgSeeds[idx] || 0, isFourOrMore);
      return { id: t.id, company: t.company, name: t.name, img: chosenImg, desc: t.desc };
    });
    const currentTrackStr = JSON.stringify(trackSnapshot);

    // 前回とまったく同じ内容ならこの番線は一切触らない（スクロール位置そのまま！）
    if (previousTrackData[track] === currentTrackStr) {
      continue;
    }

    const isInitial = previousTrackData[track] === undefined;
    previousTrackData[track] = currentTrackStr;

    const box = document.getElementById(`track-box-${track}`);
    const trainsArea = document.getElementById(`trains-area-${track}`);
    const marqueeWrap = document.getElementById(`marquee-wrap-${track}`);

    // 変更があった番線だけアニメーションクラスを付け直す
    box.classList.remove("animate-change");
    if (!isInitial) {
      void box.offsetWidth; // リフローを発生させてアニメーションを再発火
      box.classList.add("animate-change");
    }

    trainsArea.innerHTML = "";
    trainsArea.setAttribute("data-count", trainIds.length);

    let descriptions = [];
    const explainedIds = new Set();

    if (trainIds.length === 0) {
      trainsArea.innerHTML = `<div class="no-train-text">走行なし（回送・調整中）</div>`;
      descriptions.push(TRAINS_MASTER["none"].desc);
    } else {
      trainIds.forEach((id, idx) => {
        const train = TRAINS_MASTER[id];
        if (!train) return;

        const unit = document.createElement("div");
        unit.className = "train-unit";

        const bgImg = resolveTrainImage(train, imgSeeds[idx] || 0, isFourOrMore);
        if (bgImg) {
          const tester = new Image();
          tester.onload = () => {
            unit.classList.add("has-bg");
            unit.style.backgroundImage = `url("${bgImg}")`;
          };
          tester.src = bgImg;
        }
        unit.innerHTML = `
          <div class="train-text-wrap">
            <div class="train-company">${train.company}</div>
            <div class="train-name">${formatTrainNameHtml(train.name)}</div>
          </div>
        `;

        trainsArea.appendChild(unit);


        if (!explainedIds.has(id)) {
          explainedIds.add(id);
          const cleanName = train.name.replace(/[\|\/]/g, "");
          descriptions.push(`${cleanName}：${train.desc}`);
        }
      });
    }

    const fullText = descriptions.join("　／　");
    const baseDuration = calcBaseDuration(fullText);

    marqueeWrap.innerHTML = `<div class="marquee-text" style="animation-duration: ${baseDuration}s;">${fullText}</div>`;
    const newMarquee = marqueeWrap.querySelector(".marquee-text");
    newMarquee.getAnimations().forEach(anim => {
      anim.playbackRate = currentPlaybackRate;
    });
  }

  // 4. スクロール速度の滑らかな加減速を適用
  updateMarqueeSpeedSmoothly(state.scrollSpeed || 0.18);
}

subscribeState(renderMonitor);
// Firebase Authentication ログイン制御
(function setupMonitorAuth() {
  const loginScreen = document.getElementById("monitor-login-screen");
  const emailInput = document.getElementById("login-email");
  const passInput = document.getElementById("login-password");
  const submitBtn = document.getElementById("login-submit-btn");
  const errorMsg = document.getElementById("login-error-msg");

  if (!loginScreen || !firebase.auth) return;

  firebase.auth().onAuthStateChanged((user) => {
    if (user) {
      loginScreen.style.display = "none";
    } else {
      loginScreen.style.display = "flex";
    }
  });

  async function handleLogin() {
    errorMsg.style.display = "none";
    submitBtn.disabled = true;
    submitBtn.textContent = "確認中...";

    try {
      await firebase.auth().signInWithEmailAndPassword(
        emailInput.value.trim(),
        passInput.value
      );
      passInput.value = "";
    } catch (err) {
      errorMsg.textContent = "メールアドレスまたはパスワードが違います";
      errorMsg.style.display = "block";
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "ログイン";
    }
  }

  submitBtn.addEventListener("click", handleLogin);
  passInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleLogin();
  });
})();
