function getCompanyList() {
  const companies = new Set();
  Object.values(TRAINS_MASTER).forEach(train => {
    if (train.id !== "none" && train.company) {
      companies.add(train.company);
    }
  });
  return ["すべて", ...Array.from(companies)];
}

function updateSpeedLabel(val) {
  const label = document.getElementById("speed-label");
  if (!label) return;
  const num = parseFloat(val);
  let text = "ふつう";
  if (num <= 0.12) text = "かなり速い";
  else if (num <= 0.16) text = "少し速い";
  else if (num >= 0.28) text = "かなりゆっくり";
  else if (num >= 0.22) text = "少しゆっくり";
  label.textContent = `${text}（${num.toFixed(2)}秒/文字）`;
}

function applyAdminThemeColor(color) {
  const header = document.querySelector(".admin-header");
  const preview = document.getElementById("color-preview-box");
  const input = document.getElementById("theme-color-picker");
  if (header) header.style.backgroundColor = color;
  if (preview) preview.style.backgroundColor = color;
  if (input && input.value !== color) input.value = color;
}

function saveRecentColor(color) {
  if (!/^#[0-9A-Fa-f]{6}$/.test(color)) return;
  const key = "train_monitor_recent_colors";
  let list = JSON.parse(localStorage.getItem(key) || "[]");
  list = [color, ...list.filter(c => c.toLowerCase() !== color.toLowerCase())].slice(0, 5);
  localStorage.setItem(key, JSON.stringify(list));
  renderRecentColors();
}

function renderRecentColors() {
  const wrap = document.getElementById("recent-colors-wrap");
  const listEl = document.getElementById("recent-colors-list");
  if (!wrap || !listEl) return;

  const list = JSON.parse(localStorage.getItem("train_monitor_recent_colors") || "[]");
  if (list.length === 0) {
    wrap.style.display = "none";
    return;
  }

  wrap.style.display = "block";
  listEl.innerHTML = "";
  list.forEach(color => {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className = "recent-color-chip";
    chip.style.backgroundColor = color;
    chip.title = color;
    chip.addEventListener("click", () => {
      applyAdminThemeColor(color);
      autoSaveAndSync();
    });
    listEl.appendChild(chip);
  });
}

function hslToHex(h, s, l) {
  l /= 100;
  const a = s * Math.min(l, 1 - l) / 100;
  const f = n => {
    const k = (n + h / 30) % 12;
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * color).toString(16).padStart(2, '0');
  };
  return `#${f(0)}${f(8)}${f(4)}`;
}

let currentHue = 14;
let currentSat = 65;

function setupColorWheel() {
  const canvas = document.getElementById("color-wheel");
  const brightnessRange = document.getElementById("brightness-range");
  if (!canvas || !brightnessRange) return;

  const ctx = canvas.getContext("2d");
  const radius = canvas.width / 2;

  function drawWheel() {
    const lightness = brightnessRange.value;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 1) * Math.PI / 180;
      const endAngle = (angle + 1) * Math.PI / 180;

      const grad = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius);
      grad.addColorStop(0, `hsl(${angle}, 0%, ${lightness}%)`);
      grad.addColorStop(1, `hsl(${angle}, 100%, ${lightness}%)`);

      ctx.beginPath();
      ctx.moveTo(radius, radius);
      ctx.arc(radius, radius, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }

  function pickColorFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;

    const x = clientX - rect.left - radius;
    const y = clientY - rect.top - radius;
    const dist = Math.min(Math.sqrt(x * x + y * y), radius);

    let angle = Math.atan2(y, x) * 180 / Math.PI;
    if (angle < 0) angle += 360;

    currentHue = Math.round(angle);
    currentSat = Math.round((dist / radius) * 100);

    const hex = hslToHex(currentHue, currentSat, parseInt(brightnessRange.value, 10));
    applyAdminThemeColor(hex);
  }

  let isDragging = false;

  canvas.onpointerdown = (e) => {
    isDragging = true;
    canvas.setPointerCapture(e.pointerId);
    pickColorFromEvent(e);
  };
  canvas.onpointermove = (e) => {
    if (isDragging) pickColorFromEvent(e);
  };
  canvas.onpointerup = (e) => {
    if (isDragging) {
      isDragging = false;
      canvas.releasePointerCapture(e.pointerId);
      autoSaveAndSync();
    }
  };

  brightnessRange.oninput = () => {
    drawWheel();
    const hex = hslToHex(currentHue, currentSat, parseInt(brightnessRange.value, 10));
    applyAdminThemeColor(hex);
  };
  brightnessRange.onchange = () => {
    autoSaveAndSync();
  };

  drawWheel();
}

async function autoSaveAndSync() {
  const statusEl = document.getElementById("sync-status");
  const errorBanner = document.getElementById("error-banner");

  statusEl.textContent = "送信中...";

  try {
    const current = loadState();
    const speedVal = parseFloat(document.getElementById("speed-range")?.value || "0.18");
    const colorVal = document.getElementById("theme-color-picker")?.value || "#b84a27";

    const newState = {
      notice: document.getElementById("notice-input").value,
      scrollSpeed: speedVal,
      themeColor: colorVal,
      trackScales: { 1: 1.0, 2: 1.0, 3: 1.0, 4: 1.0, 5: 1.0, 6: 1.0 },
      tracks: { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] },
      trackImgSeeds: { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] },
      customTrains: current.customTrains || {}
    };

    document.querySelectorAll(".track-scale-range").forEach(range => {
      const t = range.dataset.track;
      newState.trackScales[t] = parseFloat(range.value || "1.0");
    });

    document.querySelectorAll(".train-select").forEach(select => {
      const track = select.dataset.track;
      const slot = select.dataset.slot;
      const val = select.value;
      if (val && val !== "none") {
        const nextIdx = newState.tracks[track].length;
        const prevTrainId = current.tracks?.[track]?.[nextIdx];
        const prevSeed = current.trackImgSeeds?.[track]?.[nextIdx];

        const imgSelect = document.querySelector(`.img-select[data-track="${track}"][data-slot="${slot}"]`);
        const imgChoice = imgSelect ? imgSelect.value : "random";

        const parsed = parseInt(imgChoice, 10);
        let seed;
        if (!Number.isNaN(parsed)) {
          seed = parsed;
        } else if (prevTrainId === val && typeof prevSeed === "number" && !Number.isNaN(prevSeed)) {
          seed = prevSeed;
        } else {
          seed = Math.floor(Math.random() * 3);
        }
        newState.tracks[track].push(val);
        newState.trackImgSeeds[track].push(seed);
      }
    });

    await saveState(newState);
    saveRecentColor(colorVal);

    errorBanner.classList.add("hidden");
    statusEl.textContent = "反映完了 ✓";
    statusEl.className = "sync-status saved";
    setTimeout(() => {
      statusEl.textContent = "自動反映中";
      statusEl.className = "sync-status ok";
    }, 1500);

  } catch (err) {
    console.error("Firebase送信エラー:", err);
    statusEl.textContent = "通信エラー";
    statusEl.className = "sync-status error";
    errorBanner.textContent = `【反映失敗】サーバーへ送信できませんでした（理由: ${err.message}）。`;
    errorBanner.classList.remove("hidden");
  }
}

function updateImgSelectOptions(track, slot, trainId, currentSeed) {
  const imgSelect = document.querySelector(`.img-select[data-track="${track}"][data-slot="${slot}"]`);
  if (!imgSelect) return;

  const train = TRAINS_MASTER[trainId];
  if (!train || train.id === "none" || !Array.isArray(train.imgs) || train.imgs.length === 0) {
    imgSelect.classList.add("hidden");
    imgSelect.innerHTML = `<option value="random" selected>ランダム</option>`;
    return;
  }

  imgSelect.classList.remove("hidden");
  imgSelect.innerHTML = "";

  const randomOpt = document.createElement("option");
  randomOpt.value = "random";
  randomOpt.textContent = "🎲 行き先：ランダム抽選";
  imgSelect.appendChild(randomOpt);

  train.imgs.forEach((_, idx) => {
    const labelName = (Array.isArray(train.imgNames) && train.imgNames[idx])
      ? train.imgNames[idx]
      : `行き先 ${idx + 1}`;
    const opt = document.createElement("option");
    opt.value = String(idx);
    opt.textContent = `🚃 ${labelName}`;
    if (typeof currentSeed === "number" && currentSeed === idx) {
      opt.selected = true;
    }
    imgSelect.appendChild(opt);
  });
}

function filterTrackSelects(track) {
  const card = document.querySelector(`.card[data-track="${track}"]`);
  if (!card) return;
  const activeBtn = card.querySelector(".filter-btn.active");
  const selectedCompany = activeBtn ? activeBtn.dataset.company : "すべて";
  const keyword = card.querySelector(".search-box").value.trim().toLowerCase();

  const selects = card.querySelectorAll(".train-select");

  selects.forEach(select => {
    const currentSelectedId = select.value;
    select.innerHTML = "";

    let matchCount = 0;

    Object.values(TRAINS_MASTER).forEach(train => {
      const isNone = train.id === "none";
      const isCurrentlySelected = train.id === currentSelectedId;
      const isCompanyMatch = selectedCompany === "すべて" || train.company === selectedCompany;
      const fullText = `${train.company} ${train.name}`.toLowerCase();
      const isKeywordMatch = !keyword || fullText.includes(keyword);

      if (isNone || isCurrentlySelected || (isCompanyMatch && isKeywordMatch)) {
        const option = document.createElement("option");
        option.value = train.id;
        option.textContent = isNone ? "（選択なし）" : `${train.company} ${train.name.replace(/[\|\/]/g, "")}`;
        if (isCurrentlySelected) {
          option.selected = true;
        }
        select.appendChild(option);
        if (!isNone) matchCount++;
      }
    });

    if (select.dataset.slot === "0") {
      const firstLabel = card.querySelector(".slot-label");
      firstLabel.textContent = `1編成目（候補: ${matchCount}車種）`;
    }
  });
}

function updateTabIndicators() {
  for (let track = 1; track <= 6; track++) {
    const tabBtn = document.querySelector(`.track-tab-btn[data-track="${track}"]`);
    const selects = document.querySelectorAll(`.train-select[data-track="${track}"]`);
    const hasTrain = Array.from(selects).some(s => s.value && s.value !== "none");
    if (tabBtn) tabBtn.classList.toggle("has-train", hasTrain);
  }
}

function renderCustomTrainsList() {
  const listEl = document.getElementById("custom-trains-list");
  if (!listEl) return;
  listEl.innerHTML = "";

  const state = loadState();
  const customTrains = Object.values(state.customTrains || {});

  customTrains.forEach(train => {
    const item = document.createElement("div");
    item.className = "custom-train-item";
    item.innerHTML = `
      <div>
        <strong>${train.company} ${train.name}</strong><br>
        <span style="font-size: 0.8rem; color: #555;">${train.desc}</span>
      </div>
    `;

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "delete-custom-btn";
    delBtn.textContent = "削除";
    delBtn.addEventListener("click", async () => {
      if (!confirm(`「${train.company} ${train.name}」をリストから削除しますか？`)) return;
      const latest = loadState();
      delete latest.customTrains[train.id];
      for (let t = 1; t <= 6; t++) {
        latest.tracks[t] = (latest.tracks[t] || []).filter(id => id !== train.id);
      }
      await saveState(latest);
      initAdmin();
    });

    item.appendChild(delBtn);
    listEl.appendChild(item);
  });
}

function initAdmin() {
  const activeTabTrack = document.querySelector(".track-tab-btn.active")?.dataset.track || "1";
  const state = loadState();

  const noticeInput = document.getElementById("notice-input");
  noticeInput.value = state.notice;
  const newNoticeInput = noticeInput.cloneNode(true);
  noticeInput.parentNode.replaceChild(newNoticeInput, noticeInput);
  newNoticeInput.addEventListener("input", autoSaveAndSync);

  const speedRange = document.getElementById("speed-range");
  if (speedRange) {
    speedRange.value = state.scrollSpeed || 0.18;
    updateSpeedLabel(speedRange.value);
    const newSpeedRange = speedRange.cloneNode(true);
    speedRange.parentNode.replaceChild(newSpeedRange, speedRange);
    newSpeedRange.addEventListener("input", () => updateSpeedLabel(newSpeedRange.value));
    newSpeedRange.addEventListener("change", autoSaveAndSync);
  }

  const colorPicker = document.getElementById("theme-color-picker");
  if (colorPicker) {
    colorPicker.value = state.themeColor || "#b84a27";
    applyAdminThemeColor(colorPicker.value);
    const newColorPicker = colorPicker.cloneNode(true);
    colorPicker.parentNode.replaceChild(newColorPicker, colorPicker);
    newColorPicker.addEventListener("change", () => {
      if (/^#[0-9A-Fa-f]{6}$/.test(newColorPicker.value)) {
        applyAdminThemeColor(newColorPicker.value);
        autoSaveAndSync();
      }
    });
  }

  setupColorWheel();
  renderRecentColors();

  document.querySelectorAll(".preset-color-dot").forEach(btn => {
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    newBtn.addEventListener("click", () => {
      const picked = newBtn.dataset.color;
      applyAdminThemeColor(picked);
      autoSaveAndSync();
    });
  });

  const tabsContainer = document.getElementById("track-tabs");
  const formContainer = document.getElementById("tracks-form");
  tabsContainer.innerHTML = "";
  formContainer.innerHTML = "";

  const companies = getCompanyList();

  for (let track = 1; track <= 6; track++) {
    const isCurrentTab = String(track) === activeTabTrack;

    const tabBtn = document.createElement("button");
    tabBtn.type = "button";
    tabBtn.className = "track-tab-btn" + (isCurrentTab ? " active" : "");
    tabBtn.dataset.track = track;
    tabBtn.textContent = `${track}番線`;
    tabBtn.addEventListener("click", () => {
      document.querySelectorAll(".track-tab-btn").forEach(b => b.classList.remove("active"));
      tabBtn.classList.add("active");
      document.querySelectorAll("#tracks-form .card").forEach(c => {
        c.classList.toggle("hidden", c.dataset.track !== String(track));
      });
    });
    tabsContainer.appendChild(tabBtn);

    const card = document.createElement("section");
    card.className = "card" + (!isCurrentTab ? " hidden" : "");
    card.dataset.track = track;

    const cardHeader = document.createElement("div");
    cardHeader.className = "card-header";
    cardHeader.innerHTML = `<h2>${track}番線（最大5編成）</h2>`;

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "clear-track-btn";
    clearBtn.textContent = "すべて回送にする";
    clearBtn.addEventListener("click", () => {
      card.querySelectorAll(".train-select").forEach((s, idx) => {
        s.value = "none";
        updateImgSelectOptions(track, idx, "none", null);
      });
      filterTrackSelects(track);
      updateTabIndicators();
      autoSaveAndSync();
    });
    cardHeader.appendChild(clearBtn);
    card.appendChild(cardHeader);

    // 番線ごとの文字サイズ調整スライダー
    const scaleWrap = document.createElement("div");
    scaleWrap.style.cssText = "background: #f8f9fa; padding: 8px 10px; border-radius: 6px; margin-bottom: 10px; border: 1px solid #e0e0e0;";

    const currentScale = state.trackScales?.[track] || 1.0;
    const scaleLabel = document.createElement("div");
    scaleLabel.style.cssText = "display: flex; justify-content: space-between; align-items: center; font-size: 0.85rem; color: #444; margin-bottom: 4px;";
    scaleLabel.innerHTML = `
      <span>文字サイズ：<strong id="scale-val-${track}">${Math.round(currentScale * 100)}%</strong></span>
      <button type="button" class="reset-scale-btn" style="font-size: 0.75rem; padding: 2px 8px; border: 1px solid #ccc; border-radius: 4px; background: #fff; cursor: pointer;">標準(100%)に戻す</button>
    `;

    const scaleRange = document.createElement("input");
    scaleRange.type = "range";
    scaleRange.className = "track-scale-range";
    scaleRange.dataset.track = track;
    scaleRange.min = "0.5";
    scaleRange.max = "2.0";
    scaleRange.step = "0.05";
    scaleRange.value = currentScale;
    scaleRange.style.width = "100%";

    scaleRange.addEventListener("input", () => {
      document.getElementById(`scale-val-${track}`).textContent = `${Math.round(scaleRange.value * 100)}%`;
    });
    scaleRange.addEventListener("change", autoSaveAndSync);

    scaleLabel.querySelector(".reset-scale-btn").addEventListener("click", () => {
      scaleRange.value = "1.0";
      document.getElementById(`scale-val-${track}`).textContent = "100%";
      autoSaveAndSync();
    });

    scaleWrap.appendChild(scaleLabel);
    scaleWrap.appendChild(scaleRange);
    card.appendChild(scaleWrap);

    const searchBox = document.createElement("input");

    searchBox.type = "search";
    searchBox.className = "search-box";
    searchBox.placeholder = "形式名・愛称で絞り込み（例：201、新幹線、しまかぜ）";
    searchBox.addEventListener("input", () => filterTrackSelects(track));
    card.appendChild(searchBox);

    const filterGroup = document.createElement("div");
    filterGroup.className = "filter-group";

    companies.forEach(company => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-btn" + (company === "すべて" ? " active" : "");
      btn.dataset.company = company;
      btn.textContent = company;

      btn.addEventListener("click", () => {
        filterGroup.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        filterTrackSelects(track);
      });

      filterGroup.appendChild(btn);
    });
    card.appendChild(filterGroup);

    const currentTrains = state.tracks[track] || [];
    const currentSeeds = state.trackImgSeeds?.[track] || [];
    for (let slot = 0; slot < 5; slot++) {
      const label = document.createElement("label");
      label.className = "slot-label";
      label.textContent = `${slot + 1}編成目`;

      const select = document.createElement("select");
      select.className = "train-select";
      select.dataset.track = track;
      select.dataset.slot = slot;

      const imgSelect = document.createElement("select");
      imgSelect.className = "img-select hidden";
      imgSelect.dataset.track = track;
      imgSelect.dataset.slot = slot;

      select.addEventListener("change", () => {
        updateImgSelectOptions(track, slot, select.value, null);
        updateTabIndicators();
        autoSaveAndSync();
      });

      imgSelect.addEventListener("change", () => {
        autoSaveAndSync();
      });

      Object.values(TRAINS_MASTER).forEach(train => {
        const option = document.createElement("option");
        option.value = train.id;
        option.textContent = train.id === "none" ? "（選択なし）" : `${train.company} ${train.name.replace(/[\|\/]/g, "")}`;
        if (currentTrains[slot] === train.id || (!currentTrains[slot] && train.id === "none")) {
          option.selected = true;
        }
        select.appendChild(option);
      });

      card.appendChild(label);
      card.appendChild(select);
      card.appendChild(imgSelect);
    }

    formContainer.appendChild(card);
    for (let slot = 0; slot < 5; slot++) {
      updateImgSelectOptions(track, slot, currentTrains[slot] || "none", currentSeeds[slot]);
    }
    filterTrackSelects(track);
  }

  updateTabIndicators();
  renderCustomTrainsList();
}

document.getElementById("add-custom-btn")?.addEventListener("click", async () => {
  const company = document.getElementById("custom-company").value.trim() || "その他";
  const name = document.getElementById("custom-name").value.trim();
  const desc = document.getElementById("custom-desc").value.trim() || "展示走行中の車両です。";

  if (!name) {
    alert("形式名・列車名を入力してください。");
    return;
  }

  const newId = "custom_" + Date.now();
  const current = loadState();
  current.customTrains = current.customTrains || {};
  current.customTrains[newId] = {
    id: newId,
    company: company,
    name: name,
    img: "",
    desc: desc
  };

  await saveState(current);

  document.getElementById("custom-company").value = "";
  document.getElementById("custom-name").value = "";
  document.getElementById("custom-desc").value = "";

  initAdmin();
  alert(`「${company} ${name}」をプルダウンに追加しました！`);
});

let isAdminInitialized = false;
subscribeState(() => {
  if (!isAdminInitialized) {
    isAdminInitialized = true;
    initAdmin();
  } else {
    initAdmin();
  }
});
// Firebase Authentication ログイン制御
(function setupFirebaseAuth() {
  const loginScreen = document.getElementById("admin-login-screen");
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
      errorMsg.textContent = "パスワードが違います";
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
