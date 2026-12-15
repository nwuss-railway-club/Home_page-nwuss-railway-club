(function () {
  const isAdminPage = Boolean(document.getElementById("tracks-form"));
  const isMonitorPage = Boolean(document.getElementById("grid-container"));

  // =========================================================
  // 共通処理：指定条件からランダムな編成データを生成する
  // =========================================================
  function pickRandomTracksData(config) {
    const filters = config?.filters || {};
    const lockFirstImg = Boolean(config?.lockFirstImg);
    const tracks = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
    const trackImgSeeds = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };

    for (let track = 1; track <= 6; track++) {
      const f = filters[track] || { company: "すべて", keyword: "" };
      const selectedCompany = f.company || "すべて";
      const keyword = (f.keyword || "").trim().toLowerCase();

      const candidates = Object.values(TRAINS_MASTER).filter((train) => {
        if (train.id === "none") return false;
        const isCompanyMatch = selectedCompany === "すべて" || train.company === selectedCompany;
        const fullText = `${train.company} ${train.name}`.toLowerCase();
        const isKeywordMatch = !keyword || fullText.includes(keyword);
        return isCompanyMatch && isKeywordMatch;
      });

      if (candidates.length === 0) continue;

      const maxCount = Math.min(5, candidates.length);
      const count = Math.floor(Math.random() * maxCount) + 1;
      const picked = [...candidates].sort(() => Math.random() - 0.5).slice(0, count);

      picked.forEach((train) => {
        tracks[track].push(train.id);
        let seed = 0;
        if (!lockFirstImg && Array.isArray(train.imgs) && train.imgs.length > 0) {
          seed = Math.floor(Math.random() * train.imgs.length);
        }
        trackImgSeeds[track].push(seed);
      });
    }

    return { tracks, trackImgSeeds };
  }

  // =========================================================
  // A. モニター画面側の自動切替タイマー処理
  // =========================================================
  if (isMonitorPage) {
    let monitorTimerId = null;
    let currentMonitorSec = 0;

    async function runMonitorAutoRandom() {
      try {
        const current = loadState();
        if (!current.autoRandom?.enabled) return;

        // 直近の更新から1.5秒未満なら操作パネル側が更新した直後なのでスキップ（二重更新防止）
        const now = Date.now();
        if (current.autoRandom.lastUpdatedAt && now - current.autoRandom.lastUpdatedAt < 1500) {
          return;
        }

        const { tracks, trackImgSeeds } = pickRandomTracksData(current.autoRandom);
        await saveState({
          ...current,
          tracks,
          trackImgSeeds,
          autoRandom: {
            ...current.autoRandom,
            lastUpdatedAt: now
          }
        });
      } catch (e) {
        console.error("モニター自動ランダム切替エラー:", e);
      }
    }

    subscribeState(() => {
      const state = loadState();
      const cfg = state.autoRandom;

      if (!cfg || !cfg.enabled) {
        if (monitorTimerId !== null) {
          clearInterval(monitorTimerId);
          monitorTimerId = null;
          currentMonitorSec = 0;
        }
        return;
      }

      const sec = Math.max(2, parseInt(cfg.intervalSec, 10) || 10);
      if (monitorTimerId === null || currentMonitorSec !== sec) {
        if (monitorTimerId !== null) clearInterval(monitorTimerId);
        currentMonitorSec = sec;
        monitorTimerId = setInterval(runMonitorAutoRandom, sec * 1000);
      }
    });
  }

  // =========================================================
  // B. 操作パネル側のUI・タイマー・設定同期処理
  // =========================================================
  if (!isAdminPage) return;

  const style = document.createElement("style");
  style.textContent = `
    .random-track-btn {
      background-color: #17a2b8;
      color: #fff;
      border: none;
      border-radius: 4px;
      padding: 6px 10px;
      font-size: 0.8rem;
      font-weight: bold;
      cursor: pointer;
      margin-right: 6px;
    }
    .random-track-btn:active { background-color: #138496; }
    .random-control-panel {
      background-color: #e8f4f8;
      border: 1px solid #bee5eb;
      border-radius: 8px;
      padding: 10px 12px;
      margin-bottom: 12px;
    }
    .random-all-tracks-btn {
      width: 100%;
      background-color: #17a2b8;
      color: #fff;
      border: none;
      border-radius: 6px;
      padding: 10px;
      font-size: 0.95rem;
      font-weight: bold;
      cursor: pointer;
      margin-bottom: 10px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.12);
    }
    .random-all-tracks-btn:active { background-color: #138496; }
    .auto-rotate-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      background-color: #fff;
      border: 1px solid #b8daff;
      border-radius: 6px;
      padding: 8px 10px;
      margin-bottom: 8px;
      font-size: 0.9rem;
      font-weight: bold;
      color: #004085;
    }
    .auto-rotate-sec-input {
      width: 64px;
      padding: 4px 6px;
      font-size: 0.95rem;
      font-weight: bold;
      text-align: center;
      border: 1px solid #80bdff;
      border-radius: 4px;
    }
    .auto-rotate-toggle-btn {
      background-color: #28a745;
      color: #fff;
      border: none;
      border-radius: 4px;
      padding: 6px 12px;
      font-size: 0.85rem;
      font-weight: bold;
      cursor: pointer;
      margin-left: auto;
    }
    .auto-rotate-toggle-btn.running { background-color: #dc3545; }
    .auto-rotate-hint {
      font-size: 0.78rem;
      color: #0c5460;
      margin-bottom: 8px;
    }
    .lock-first-img-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.9rem;
      font-weight: bold;
      color: #0c5460;
      cursor: pointer;
      user-select: none;
    }
    .lock-first-img-label input[type="checkbox"] {
      width: 18px;
      height: 18px;
      cursor: pointer;
      accent-color: #17a2b8;
    }
    .slot-select-row {
      display: flex;
      gap: 6px;
      align-items: stretch;
      margin-bottom: 8px;
    }
    .slot-select-row .train-select {
      margin-bottom: 0;
      flex: 1;
      min-width: 0;
    }
    .random-slot-btn {
      background-color: #17a2b8;
      color: #fff;
      border: none;
      border-radius: 6px;
      padding: 0 12px;
      font-size: 1.05rem;
      font-weight: bold;
      cursor: pointer;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .random-slot-btn:active { background-color: #138496; }
  `;
  document.head.appendChild(style);

  // ローカルでも確実にタイマー状態を保持する
  let localAutoEnabled = false;
  let localIntervalSec = 10;
  let adminTimerId = null;

  function collectCurrentFilters() {
    const filters = {};
    document.querySelectorAll("#tracks-form .card").forEach((card) => {
      const track = card.dataset.track;
      const activeBtn = card.querySelector(".filter-btn.active");
      filters[track] = {
        company: activeBtn ? activeBtn.dataset.company : "すべて",
        keyword: card.querySelector(".search-box")?.value || ""
      };
    });
    return filters;
  }

  // タイマーを確実に開始・停止する（すでに同じ秒数で動いていれば何もしない）
  function startAdminLoop(sec) {
    stopAdminLoop();
    localAutoEnabled = true;
    localIntervalSec = sec;
    adminTimerId = setInterval(() => {
      if (!localAutoEnabled) return;
      executeAutoTick();
    }, sec * 1000);
  }

  function stopAdminLoop() {
    localAutoEnabled = false;
    if (adminTimerId !== null) {
      clearInterval(adminTimerId);
      adminTimerId = null;
    }
  }

  // 1回分の自動抽選と保存を安全に実行する
  async function executeAutoTick() {
    try {
      const current = loadState();
      const cfg = {
        enabled: localAutoEnabled,
        intervalSec: localIntervalSec,
        lockFirstImg: Boolean(document.getElementById("lock-first-img-checkbox")?.checked),
        filters: collectCurrentFilters(),
        lastUpdatedAt: Date.now()
      };

      const { tracks, trackImgSeeds } = pickRandomTracksData(cfg);
      await saveState({
        ...current,
        tracks,
        trackImgSeeds,
        autoRandom: cfg
      });
    } catch (e) {
      console.error("自動切替実行エラー:", e);
    }
  }

  // autoSaveAndSync() が手動で呼ばれた際にも autoRandom 設定を引き継ぐ
  const originalAutoSave = window.autoSaveAndSync;
  if (typeof originalAutoSave === "function") {
    window.autoSaveAndSync = async function () {
      const savedCfg = loadState().autoRandom;
      await originalAutoSave.apply(this, arguments);
      if (savedCfg || localAutoEnabled) {
        const latest = loadState();
        latest.autoRandom = {
          ...(savedCfg || {}),
          enabled: localAutoEnabled,
          intervalSec: localIntervalSec,
          lockFirstImg: Boolean(document.getElementById("lock-first-img-checkbox")?.checked),
          filters: collectCurrentFilters()
        };
        await saveState(latest);
      }
    };
  }

  async function syncAutoRandomConfig(patch) {
    const current = loadState();
    const prevCfg = current.autoRandom || {
      enabled: false,
      intervalSec: 10,
      lockFirstImg: false,
      filters: {}
    };
    const nextCfg = {
      ...prevCfg,
      ...patch,
      filters: collectCurrentFilters(),
      lastUpdatedAt: Date.now()
    };
    current.autoRandom = nextCfg;
    await saveState(current);
    updateAutoRotateUI(nextCfg);
  }

  function updateAutoRotateUI(cfg) {
    const toggleBtn = document.getElementById("auto-rotate-toggle-btn");
    const secInput = document.getElementById("auto-rotate-sec-input");
    const enabled = Boolean(cfg?.enabled);
    const sec = Math.max(2, parseInt(cfg?.intervalSec, 10) || 10);

    if (secInput) {
      secInput.disabled = enabled;
      if (!enabled && document.activeElement !== secInput) {
        secInput.value = String(sec);
      }
    }
    if (toggleBtn) {
      toggleBtn.classList.toggle("running", enabled);
      toggleBtn.textContent = enabled
        ? `⏹ 自動稼働中（${sec}秒おき）`
        : "▶ 自動開始";
    }
  }

  function getCandidates(card) {
    const activeBtn = card.querySelector(".filter-btn.active");
    const selectedCompany = activeBtn ? activeBtn.dataset.company : "すべて";
    const keyword = (card.querySelector(".search-box")?.value || "").trim().toLowerCase();

    return Object.values(TRAINS_MASTER).filter((train) => {
      if (train.id === "none") return false;
      const isCompanyMatch = selectedCompany === "すべて" || train.company === selectedCompany;
      const fullText = `${train.company} ${train.name}`.toLowerCase();
      const isKeywordMatch = !keyword || fullText.includes(keyword);
      return isCompanyMatch && isKeywordMatch;
    });
  }

  function forceAllToFirstImage() {
    let changed = false;
    document.querySelectorAll("#tracks-form .card").forEach((card) => {
      const track = card.dataset.track;
      card.querySelectorAll(".train-select").forEach((select) => {
        if (select.value && select.value !== "none") {
          const slot = parseInt(select.dataset.slot, 10);
          const train = TRAINS_MASTER[select.value];
          if (train && Array.isArray(train.imgs) && train.imgs.length > 0) {
            if (typeof updateImgSelectOptions === "function") {
              updateImgSelectOptions(track, slot, train.id, 0);
            }
            const imgSelect = card.querySelector(`.img-select[data-slot="${slot}"]`);
            if (imgSelect && imgSelect.value !== "0") {
              imgSelect.value = "0";
              changed = true;
            }
          }
        }
      });
    });

    if (changed && typeof window.autoSaveAndSync === "function") {
      window.autoSaveAndSync();
    }
  }

  function setRandomSlot(card, track, slot, chosenTrain, triggerSync = true) {
    const select = card.querySelector(`.train-select[data-slot="${slot}"]`);
    if (!select) return;

    const isFirstImgLocked = Boolean(document.getElementById("lock-first-img-checkbox")?.checked);

    if (!chosenTrain) {
      select.value = "none";
      if (typeof updateImgSelectOptions === "function") {
        updateImgSelectOptions(track, slot, "none", null);
      }
    } else {
      select.value = chosenTrain.id;

      let targetImgIdx = null;
      if (Array.isArray(chosenTrain.imgs) && chosenTrain.imgs.length > 0) {
        targetImgIdx = isFirstImgLocked
          ? 0
          : Math.floor(Math.random() * chosenTrain.imgs.length);
      }

      if (typeof updateImgSelectOptions === "function") {
        updateImgSelectOptions(track, slot, chosenTrain.id, targetImgIdx);
      }

      const imgSelect = card.querySelector(`.img-select[data-slot="${slot}"]`);
      if (imgSelect && targetImgIdx !== null) {
        imgSelect.value = String(targetImgIdx);
      }
    }

    if (typeof filterTrackSelects === "function") filterTrackSelects(track);
    if (typeof updateTabIndicators === "function") updateTabIndicators();
    if (triggerSync && typeof window.autoSaveAndSync === "function") window.autoSaveAndSync();
  }

  function randomizeCard(card, triggerSync = true) {
    const candidates = getCandidates(card);
    if (candidates.length === 0) return false;

    const maxCount = Math.min(5, candidates.length);
    const count = Math.floor(Math.random() * maxCount) + 1;
    const picked = [...candidates].sort(() => Math.random() - 0.5).slice(0, count);

    const track = card.dataset.track;
    for (let slot = 0; slot < 5; slot++) {
      setRandomSlot(card, track, slot, picked[slot] || null, false);
    }

    if (triggerSync && typeof window.autoSaveAndSync === "function") window.autoSaveAndSync();
    return true;
  }

  async function randomizeAllTracks(showAlert = true) {
    const cards = document.querySelectorAll("#tracks-form .card");
    let emptyTracks = [];

    cards.forEach((card) => {
      if (!randomizeCard(card, false)) {
        emptyTracks.push(`${card.dataset.track}番線`);
      }
    });

    if (showAlert && emptyTracks.length > 0) {
      alert(`候補が見つからない番線がありました（スキップ）: ${emptyTracks.join("、")}`);
    }
    if (typeof window.autoSaveAndSync === "function") {
      await window.autoSaveAndSync();
    }
  }

  function injectRandomButtons() {
    const state = loadState();
    const cfg = state.autoRandom || { enabled: false, intervalSec: 10, lockFirstImg: false };

    if (cfg.enabled && !localAutoEnabled && adminTimerId === null) {
      const sec = Math.max(2, parseInt(cfg.intervalSec, 10) || 10);
      startAdminLoop(sec);
    }

    const trackTabs = document.getElementById("track-tabs");
    if (trackTabs && !document.getElementById("random-control-panel")) {
      const panel = document.createElement("div");
      panel.id = "random-control-panel";
      panel.className = "random-control-panel";

      const allBtn = document.createElement("button");
      allBtn.id = "random-all-tracks-btn";
      allBtn.type = "button";
      allBtn.className = "random-all-tracks-btn";
      allBtn.textContent = "🎲 1〜6番線を一括ランダム抽選して保存";
      allBtn.addEventListener("click", () => randomizeAllTracks(true));

      const autoRow = document.createElement("div");
      autoRow.className = "auto-rotate-row";

      const autoLabelPrefix = document.createElement("span");
      autoLabelPrefix.textContent = "⏱️ 全番線を";

      const secInput = document.createElement("input");
      secInput.type = "number";
      secInput.id = "auto-rotate-sec-input";
      secInput.className = "auto-rotate-sec-input";
      secInput.min = "2";
      secInput.max = "3600";
      secInput.value = String(cfg.intervalSec || 10);
      secInput.disabled = Boolean(cfg.enabled);
      secInput.addEventListener("change", async () => {
        const v = Math.max(2, parseInt(secInput.value, 10) || 10);
        secInput.value = String(v);
        localIntervalSec = v;
        await syncAutoRandomConfig({ intervalSec: v });
      });

      const autoLabelSuffix = document.createElement("span");
      autoLabelSuffix.textContent = "秒おきに自動切替";

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.id = "auto-rotate-toggle-btn";
      toggleBtn.className = "auto-rotate-toggle-btn" + (cfg.enabled ? " running" : "");
      toggleBtn.textContent = cfg.enabled
        ? `⏹ 自動稼働中（${cfg.intervalSec || 10}秒おき）`
        : "▶ 自動開始";

      toggleBtn.addEventListener("click", async () => {
        const nextEnabled = !localAutoEnabled;
        const sec = Math.max(2, parseInt(secInput.value, 10) || 10);
        secInput.value = String(sec);

        if (nextEnabled) {
          startAdminLoop(sec);
          updateAutoRotateUI({ enabled: true, intervalSec: sec });
          await executeAutoTick();
        } else {
          stopAdminLoop();
          updateAutoRotateUI({ enabled: false, intervalSec: sec });
          await syncAutoRandomConfig({ enabled: false, intervalSec: sec });
        }
      });

      autoRow.appendChild(autoLabelPrefix);
      autoRow.appendChild(secInput);
      autoRow.appendChild(autoLabelSuffix);
      autoRow.appendChild(toggleBtn);

      const hint = document.createElement("div");
      hint.className = "auto-rotate-hint";
      hint.textContent = "※「自動開始」中は、操作画面を閉じてもモニター画面が開いている限り自動で切り替わります。";

      const label = document.createElement("label");
      label.className = "lock-first-img-label";

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = "lock-first-img-checkbox";
      checkbox.checked = Boolean(cfg.lockFirstImg);

      checkbox.addEventListener("change", async () => {
        const locked = checkbox.checked;
        await syncAutoRandomConfig({ lockFirstImg: locked });
        if (locked) {
          forceAllToFirstImage();
        }
      });

      label.appendChild(checkbox);
      label.appendChild(document.createTextNode("🖼️ 写真を常に1枚目に固定する（チェック中はすべて1枚目になります）"));

      panel.appendChild(allBtn);
      panel.appendChild(autoRow);
      panel.appendChild(hint);
      panel.appendChild(label);
      trackTabs.parentNode.insertBefore(panel, trackTabs);
    }

    updateAutoRotateUI({ enabled: localAutoEnabled, intervalSec: localIntervalSec });

    document.querySelectorAll("#tracks-form .card").forEach((card) => {
      const track = card.dataset.track;

      const savedFilter = cfg.filters?.[track];
      if (savedFilter && !card.dataset.filterRestored) {
        card.dataset.filterRestored = "true";
        const searchBox = card.querySelector(".search-box");
        if (searchBox && savedFilter.keyword) {
          searchBox.value = savedFilter.keyword;
        }
        if (savedFilter.company) {
          card.querySelectorAll(".filter-btn").forEach((b) => {
            b.classList.toggle("active", b.dataset.company === savedFilter.company);
          });
        }
        if (typeof filterTrackSelects === "function") {
          filterTrackSelects(track);
        }
      }

      const searchBox = card.querySelector(".search-box");
      if (searchBox && !searchBox.dataset.filterHooked) {
        searchBox.dataset.filterHooked = "true";
        searchBox.addEventListener("change", () => syncAutoRandomConfig({}));
      }
      card.querySelectorAll(".filter-btn").forEach((btn) => {
        if (!btn.dataset.filterHooked) {
          btn.dataset.filterHooked = "true";
          btn.addEventListener("click", () => syncAutoRandomConfig({}));
        }
      });

      if (!card.querySelector(".random-track-btn")) {
        const clearBtn = card.querySelector(".clear-track-btn");
        if (clearBtn) {
          const randomBtn = document.createElement("button");
          randomBtn.type = "button";
          randomBtn.className = "random-track-btn";
          randomBtn.textContent = "🎲 番線ランダム";
          randomBtn.addEventListener("click", () => {
            if (!randomizeCard(card, true)) {
              alert("候補となる車両がありません。");
            }
          });
          clearBtn.parentNode.insertBefore(randomBtn, clearBtn);
        }
      }
      card.querySelectorAll(".train-select").forEach((select) => {
        const slot = parseInt(select.dataset.slot, 10);

        if (!select.dataset.firstImgHooked) {
          select.dataset.firstImgHooked = "true";
          select.addEventListener("change", () => {
            const locked = Boolean(document.getElementById("lock-first-img-checkbox")?.checked);
            if (locked && select.value && select.value !== "none") {
              const train = TRAINS_MASTER[select.value];
              if (train && Array.isArray(train.imgs) && train.imgs.length > 0) {
                if (typeof updateImgSelectOptions === "function") {
                  updateImgSelectOptions(track, slot, train.id, 0);
                }
                const imgSelect = card.querySelector(`.img-select[data-slot="${slot}"]`);
                if (imgSelect) imgSelect.value = "0";
                if (typeof window.autoSaveAndSync === "function") window.autoSaveAndSync();
              }
            }
          });
        }

        if (select.parentNode.classList.contains("slot-select-row")) return;

        const row = document.createElement("div");
        row.className = "slot-select-row";
        select.parentNode.insertBefore(row, select);
        row.appendChild(select);

        const slotBtn = document.createElement("button");
        slotBtn.type = "button";
        slotBtn.className = "random-slot-btn";
        slotBtn.title = `${slot + 1}編成目だけランダムに変更`;
        slotBtn.textContent = "🎲";

        slotBtn.addEventListener("click", () => {
          const candidates = getCandidates(card);
          if (candidates.length === 0) {
            alert("候補となる車両がありません。");
            return;
          }

          const otherIds = new Set();
          card.querySelectorAll(".train-select").forEach((s) => {
            if (parseInt(s.dataset.slot, 10) !== slot && s.value !== "none") {
              otherIds.add(s.value);
            }
          });
          const filtered = candidates.filter((t) => !otherIds.has(t.id));
          const pool = filtered.length > 0 ? filtered : candidates;

          const pickedTrain = pool[Math.floor(Math.random() * pool.length)];
          setRandomSlot(card, track, slot, pickedTrain, true);
        });

        row.appendChild(slotBtn);
      });
    });
  }

  const target = document.getElementById("tracks-form");
  if (target) {
    const observer = new MutationObserver(() => {
      injectRandomButtons();
    });
    observer.observe(target, { childList: true });
    injectRandomButtons();
  }
})();
