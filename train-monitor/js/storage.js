const firebaseConfig = {
  apiKey: "AIzaSyAittBoZeIov69aCEDRXsgXeQsKUxmWkQ8",
  authDomain: "train-monitor-8fd4d.firebaseapp.com",
  databaseURL: "https://train-monitor-8fd4d-default-rtdb.asia-southeast1.firebasedatabase.app"
};

firebase.initializeApp(firebaseConfig);
const dbRef = firebase.database().ref("train_monitor_state");

const BASE_TRAINS_MASTER = Object.assign({}, TRAINS_MASTER);

const DEFAULT_STATE = {
  notice: "【ご案内】展示車両にはお手を触れないようお願いいたします。走行中の列車は予告なく変更・回送となる場合があります。",
  scrollSpeed: 0.18,
  themeColor: "#b84a27",
  trackScales: { 1: 1.0, 2: 1.0, 3: 1.0, 4: 1.0, 5: 1.0, 6: 1.0 }, // 番線ごとの文字サイズ倍率
  tracks: {
    1: ["tobu_50050"],
    2: ["jre_e233_3000", "jre_e231"],
    3: ["jrw_221", "jrw_223_2000", "jrw_225_100"],
    4: [],
    5: [],
    6: []
  },
  trackImgSeeds: {
    1: new Array(5).fill(0),
    2: new Array(5).fill(0),
    3: new Array(5).fill(0),
    4: new Array(5).fill(0),
    5: new Array(5).fill(0),
    6: new Array(5).fill(0)
  },
  customTrains: {}
};

function normalizeState(raw) {
  if (!raw) {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
  const normalizedTracks = {};
  const normalizedScales = {};
  const normalizedSeeds = {};
  for (let i = 1; i <= 6; i++) {
    normalizedTracks[i] = Array.isArray(raw.tracks?.[i]) ? raw.tracks[i] : [];
    const s = raw.trackScales?.[i];
    normalizedScales[i] = (typeof s === "number" && s >= 0.5 && s <= 2.0) ? s : 1.0;
    normalizedSeeds[i] = Array.isArray(raw.trackImgSeeds?.[i])
      ? raw.trackImgSeeds[i].map(v => (typeof v === "number" && !Number.isNaN(v) ? v : 0))
      : new Array(5).fill(0);
  }
  const customTrains = (raw.customTrains && typeof raw.customTrains === "object") ? raw.customTrains : {};

  Object.keys(TRAINS_MASTER).forEach(k => delete TRAINS_MASTER[k]);
  Object.assign(TRAINS_MASTER, BASE_TRAINS_MASTER, customTrains);

  return {
    notice: typeof raw.notice === "string" ? raw.notice : DEFAULT_STATE.notice,
    scrollSpeed: typeof raw.scrollSpeed === "number" ? raw.scrollSpeed : DEFAULT_STATE.scrollSpeed,
    themeColor: typeof raw.themeColor === "string" ? raw.themeColor : DEFAULT_STATE.themeColor,
    trackScales: normalizedScales,
    tracks: normalizedTracks,
    trackImgSeeds: normalizedSeeds,
    customTrains: customTrains
  };
}

let currentStateCache = JSON.parse(JSON.stringify(DEFAULT_STATE));

function loadState() {
  return currentStateCache;
}

async function saveState(state) {
  currentStateCache = normalizeState(state);
  await dbRef.set(currentStateCache);
}

function subscribeState(onUpdateCallback) {
  onUpdateCallback(currentStateCache);

  dbRef.on("value", (snapshot) => {
    const data = snapshot.val();
    if (!data) {
      dbRef.set(DEFAULT_STATE).catch(err => console.error("初期書き込み失敗:", err));
      currentStateCache = normalizeState(DEFAULT_STATE);
    } else {
      currentStateCache = normalizeState(data);
    }
    onUpdateCallback(currentStateCache);
  }, (error) => {
    console.error("Firebase読み込みエラー:", error);
    const errorBanner = document.getElementById("error-banner");
    if (errorBanner) {
      errorBanner.textContent = `【接続エラー】Firebaseと通信できません（${error.message}）。storage.jsのdatabaseURLを確認してください。`;
      errorBanner.classList.remove("hidden");
    }
  });
}