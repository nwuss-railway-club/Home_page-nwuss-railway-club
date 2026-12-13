// ==========================================
// 🚃 駅名しりとりバトル（1/5公開・ひらがな限定＆現役駅辞書版）
// ==========================================

const IS_LOCKED_BEFORE_JAN5 = Date.now() < new Date("2027-01-05T00:00:00+09:00").getTime();

if (IS_LOCKED_BEFORE_JAN5) {
  const startScreen = document.getElementById("start-screen");
  if (startScreen) {
    startScreen.innerHTML = `
      <div class="welcome-note" style="text-align: center; padding: 30px 16px;">
        <h3 style="color: #004098; margin-bottom: 10px;">🎍 2027年1月5日 午前0時 公開予定！</h3>
        <p>新シリーズ「駅名しりとりバトル」は現在公開準備中です。<br>お正月5日目（1/5）をお楽しみに！</p>
      </div>
    `;
  }
}


// ★ 五十音（あ〜わ）現役駅辞書（AI車掌の返答＆漢字表示用）
const EXTRA_STATIONS = [
  // 【あ】7駅
  { kanji: "青森", kana: "あおもり" }, { kanji: "秋田", kana: "あきた" }, { kanji: "旭川", kana: "あさひかわ" },
  { kanji: "熱海", kana: "あたみ" }, { kanji: "尼崎", kana: "あまがさき" }, { kanji: "明石", kana: "あかし" },
  { kanji: "阿倍野橋", kana: "あべのはし" },
  // 【い】7駅
  { kanji: "生駒", kana: "いこま" }, { kanji: "池袋", kana: "いけぶくろ" }, { kanji: "伊勢市", kana: "いせし" },
  { kanji: "伊丹", kana: "いたみ" }, { kanji: "茨木", kana: "いばらき" }, { kanji: "岩国", kana: "いわくに" },
  { kanji: "飯田橋", kana: "いいだばし" },
  // 【う】7駅
  { kanji: "上野", kana: "うえの" }, { kanji: "宇都宮", kana: "うつのみや" }, { kanji: "宇治", kana: "うじ" },
  { kanji: "梅田", kana: "うめだ" }, { kanji: "浦和", kana: "うらわ" }, { kanji: "宇和島", kana: "うわじま" },
  { kanji: "宇部", kana: "うべ" },
  // 【え】7駅
  { kanji: "恵比寿", kana: "えびす" }, { kanji: "江ノ島", kana: "えのしま" }, { kanji: "越後湯沢", kana: "えちごゆざわ" },
  { kanji: "海老名", kana: "えびな" }, { kanji: "遠軽", kana: "えんがる" }, { kanji: "江別", kana: "えべつ" },
  { kanji: "恵那", kana: "えな" },
  // 【お】7駅
  { kanji: "大阪", kana: "おおさか" }, { kanji: "大宮", kana: "おおみや" }, { kanji: "大津", kana: "おおつ" },
  { kanji: "岡崎", kana: "おかざき" }, { kanji: "岡山", kana: "おかやま" }, { kanji: "小田原", kana: "おだわら" },
  { kanji: "王寺", kana: "おうじ" },
  // 【か】7駅
  { kanji: "柏", kana: "かしわ" }, { kanji: "春日部", kana: "かすかべ" }, { kanji: "金沢", kana: "かなざわ" },
  { kanji: "鎌倉", kana: "かまくら" }, { kanji: "川崎", kana: "かわさき" }, { kanji: "学園前", kana: "がくえんまえ" },
  { kanji: "橿原神宮前", kana: "かしはらじんぐうまえ" },
  // 【き】7駅
  { kanji: "京都", kana: "きょうと" }, { kanji: "岐阜", kana: "ぎふ" }, { kanji: "銀座", kana: "ぎんざ" },
  { kanji: "京橋", kana: "きょうばし" }, { kanji: "木更津", kana: "きさらづ" }, { kanji: "岸和田", kana: "きしわだ" },
  { kanji: "北千住", kana: "きたせんじゅ" },
  // 【く】7駅
  { kanji: "草津", kana: "くさつ" }, { kanji: "釧路", kana: "くしろ" }, { kanji: "熊谷", kana: "くまがや" },
  { kanji: "熊本", kana: "くまもと" }, { kanji: "倉敷", kana: "くらしき" }, { kanji: "久留米", kana: "くるめ" },
  { kanji: "桑名", kana: "くわな" },
  // 【け】7駅
  { kanji: "気仙沼", kana: "けせんぬま" }, { kanji: "京王八王子", kana: "けいおうはちおうじ" }, { kanji: "京成上野", kana: "けいせいうえの" },
  { kanji: "京急川崎", kana: "けいきゅうかわさき" }, { kanji: "京阪膳所", kana: "けいはんぜぜ" }, { kanji: "検見川", kana: "けみがわ" },
  { kanji: "蹴上", kana: "けあげ" },
  // 【こ】7駅
  { kanji: "郡山", kana: "こおりやま" }, { kanji: "小倉", kana: "こくら" }, { kanji: "五条", kana: "ごじょう" },
  { kanji: "高知", kana: "こうち" }, { kanji: "甲府", kana: "こうふ" }, { kanji: "神戸", kana: "こうべ" },
  { kanji: "国分寺", kana: "こくぶんじ" },
  // 【さ】7駅
  { kanji: "佐賀", kana: "さが" }, { kanji: "桜井", kana: "さくらい" }, { kanji: "札幌", kana: "さっぽろ" },
  { kanji: "佐世保", kana: "させぼ" }, { kanji: "三ノ宮", kana: "さんのみや" }, { kanji: "堺", kana: "さかい" },
  { kanji: "相模大野", kana: "さがみおおの" },
  // 【し】7駅
  { kanji: "品川", kana: "しながわ" }, { kanji: "渋谷", kana: "しぶや" }, { kanji: "下関", kana: "しものせき" },
  { kanji: "新大阪", kana: "しんおおさか" }, { kanji: "新宿", kana: "しんじゅく" }, { kanji: "新大宮", kana: "しんおおみや" },
  { kanji: "静岡", kana: "しずおか" },
  // 【す】7駅
  { kanji: "吹田", kana: "すいた" }, { kanji: "水道橋", kana: "すいどうばし" }, { kanji: "須磨", kana: "すま" },
  { kanji: "巣鴨", kana: "すがも" }, { kanji: "鈴鹿", kana: "すずか" }, { kanji: "住吉", kana: "すみよし" },
  { kanji: "逗子", kana: "ずし" },
  // 【せ】7駅
  { kanji: "仙台", kana: "せんだい" }, { kanji: "千里中央", kana: "せんりちゅうおう" }, { kanji: "関ヶ原", kana: "せきがはら" },
  { kanji: "瀬田", kana: "せた" }, { kanji: "千駄ヶ谷", kana: "せんだがや" }, { kanji: "千歳船橋", kana: "ちとせふなばし" },
  { kanji: "膳所", kana: "ぜぜ" },
  // 【そ】7駅
  { kanji: "蘇我", kana: "そが" }, { kanji: "園部", kana: "そのべ" }, { kanji: "曾根", kana: "そね" },
  { kanji: "草加", kana: "そうか" }, { kanji: "祖師ヶ谷大蔵", kana: "そしがやおおくら" }, { kanji: "袖ヶ浦", kana: "そでがうら" },
  { kanji: "外川", kana: "とかわ" },
  // 【た】7駅
  { kanji: "高崎", kana: "たかさき" }, { kanji: "高槻", kana: "たかつき" }, { kanji: "高松", kana: "たかまつ" },
  { kanji: "宝塚", kana: "たからづか" }, { kanji: "立川", kana: "たちかわ" }, { kanji: "多治見", kana: "たじみ" },
  { kanji: "高田馬場", kana: "たかだのばば" },
  // 【ち】7駅
  { kanji: "茅ヶ崎", kana: "ちがさき" }, { kanji: "千葉", kana: "ちば" }, { kanji: "千歳", kana: "ちとせ" },
  { kanji: "銚子", kana: "ちょうし" }, { kanji: "調布", kana: "ちょうふ" }, { kanji: "千早", kana: "ちはや" },
  { kanji: "茶屋町", kana: "ちゃやまち" },
  // 【つ】7駅
  { kanji: "津", kana: "つ" }, { kanji: "敦賀", kana: "つるが" }, { kanji: "鶴橋", kana: "つるはし" },
  { kanji: "土浦", kana: "つちうら" }, { kanji: "津田沼", kana: "つだぬま" }, { kanji: "鶴見", kana: "つるみ" },
  { kanji: "つくば", kana: "つくば" },
  // 【て】7駅
  { kanji: "天王寺", kana: "てんのうじ" }, { kanji: "天理", kana: "てんり" }, { kanji: "手稲", kana: "ていね" },
  { kanji: "天満", kana: "てんま" }, { kanji: "帝塚山", kana: "てづかやま" }, { kanji: "出町柳", kana: "でまちやなぎ" },
  { kanji: "天下茶屋", kana: "てんがちゃや" },
  // 【と】7駅
  { kanji: "東京", kana: "とうきょう" }, { kanji: "徳島", kana: "とくしま" }, { kanji: "所沢", kana: "ところざわ" },
  { kanji: "鳥栖", kana: "とす" }, { kanji: "鳥取", kana: "とっとり" }, { kanji: "富山", kana: "とやま" },
  { kanji: "豊橋", kana: "とよはし" },
  // 【な】7駅
  { kanji: "直江津", kana: "なおえつ" }, { kanji: "長崎", kana: "ながさき" }, { kanji: "長野", kana: "ながの" },
  { kanji: "名古屋", kana: "なごや" }, { kanji: "那覇", kana: "なは" }, { kanji: "奈良", kana: "なら" },
  { kanji: "難波", kana: "なんば" },
  // 【に】7駅
  { kanji: "新潟", kana: "にいがた" }, { kanji: "西明石", kana: "にしあかし" }, { kanji: "西船橋", kana: "にしふなばし" },
  { kanji: "日暮里", kana: "にっぽり" }, { kanji: "日光", kana: "にっこう" }, { kanji: "二条", kana: "にじょう" },
  { kanji: "西宮", kana: "にしのみや" },
  // 【ぬ】7駅
  { kanji: "沼津", kana: "ぬまづ" }, { kanji: "沼田", kana: "ぬまた" }, { kanji: "沼部", kana: "ぬまべ" },
  { kanji: "沼ノ端", kana: "ぬまのはた" }, { kanji: "沼久保", kana: "ぬまくぼ" }, { kanji: "糠沢", kana: "ぬかざわ" },
  { kanji: "額住宅前", kana: "ぬかじゅうたくまえ" },
  // 【ね】7駅
  { kanji: "根室", kana: "ねむろ" }, { kanji: "練馬", kana: "ねりま" }, { kanji: "寝屋川市", kana: "ねやがわし" },
  { kanji: "根府川", kana: "ねぶかわ" }, { kanji: "根岸", kana: "ねぎし" }, { kanji: "根雨", kana: "ねう" },
  { kanji: "鼠ヶ関", kana: "ねずがせき" },
  // 【の】7駅
  { kanji: "延岡", kana: "のべおか" }, { kanji: "登別", kana: "のぼりべつ" }, { kanji: "野田", kana: "のだ" },
  { kanji: "能登川", kana: "のとがわ" }, { kanji: "野洲", kana: "やす" }, { kanji: "野幌", kana: "のっぽろ" },
  { kanji: "直方", kana: "のおがた" },
  // 【は】7駅
  { kanji: "博多", kana: "はかた" }, { kanji: "函館", kana: "はこだて" }, { kanji: "八王子", kana: "はちおうじ" },
  { kanji: "浜松", kana: "はままつ" }, { kanji: "原宿", kana: "はらじゅく" }, { kanji: "長谷寺", kana: "はせでら" },
  { kanji: "八戸", kana: "はちのへ" },
  // 【ひ】7駅
  { kanji: "姫路", kana: "ひめじ" }, { kanji: "広島", kana: "ひろしま" }, { kanji: "弘前", kana: "ひろさき" },
  { kanji: "彦根", kana: "ひこね" }, { kanji: "枚方市", kana: "ひらかたし" }, { kanji: "平塚", kana: "ひらつか" },
  { kanji: "日向市", kana: "ひゅうがし" },
  // 【ふ】7駅
  { kanji: "福島", kana: "ふくしま" }, { kanji: "福山", kana: "ふくやま" }, { kanji: "藤沢", kana: "ふじさわ" },
  { kanji: "船橋", kana: "ふなばし" }, { kanji: "福井", kana: "ふくい" }, { kanji: "福知山", kana: "ふくちやま" },
  { kanji: "布施", kana: "ふせ" },
  // 【へ】7駅
  { kanji: "別府", kana: "べっぷ" }, { kanji: "弁天町", kana: "べんてんちょう" }, { kanji: "平和島", kana: "へいわじま" },
  { kanji: "平城", kana: "へいじょう" }, { kanji: "碧南", kana: "へきなん" }, { kanji: "別所", kana: "べっしょ" },
  { kanji: "平田町", kana: "ひらたちょう" },
  // 【ほ】7駅
  { kanji: "法隆寺", kana: "ほうりゅうじ" }, { kanji: "防府", kana: "ほうふ" }, { kanji: "本町", kana: "ほんまち" },
  { kanji: "保土ヶ谷", kana: "ほどがや" }, { kanji: "星ヶ丘", kana: "ほしがおか" }, { kanji: "本厚木", kana: "ほんあつぎ" },
  { kanji: "ほしみ", kana: "ほしみ" },
  // 【ま】7駅
  { kanji: "前橋", kana: "まえばし" }, { kanji: "町田", kana: "まちだ" }, { kanji: "松江", kana: "まつえ" },
  { kanji: "松阪", kana: "まつさか" }, { kanji: "松本", kana: "まつもと" }, { kanji: "松山", kana: "まつやま" },
  { kanji: "米原", kana: "まいばら" },
  // 【み】7駅
  { kanji: "三鷹", kana: "みたか" }, { kanji: "水戸", kana: "みと" }, { kanji: "宮崎", kana: "みやざき" },
  { kanji: "宮島口", kana: "みやじまぐち" }, { kanji: "三島", kana: "みしま" }, { kanji: "湊川", kana: "みなとがわ" },
  { kanji: "南千住", kana: "みなみせんじゅ" },
  // 【む】7駅
  { kanji: "武蔵小杉", kana: "むさしこすぎ" }, { kanji: "室蘭", kana: "むろらん" }, { kanji: "六日町", kana: "むいかまち" },
  { kanji: "向日町", kana: "むこうまち" }, { kanji: "武蔵浦和", kana: "むさしうらわ" }, { kanji: "村上", kana: "むらかみ" },
  { kanji: "向ヶ丘遊園", kana: "むこうがおかゆうえん" },
  // 【め】7駅
  { kanji: "目黒", kana: "めぐろ" }, { kanji: "名鉄名古屋", kana: "めいてつなごや" }, { kanji: "目白", kana: "めじろ" },
  { kanji: "女満別", kana: "めまんべつ" }, { kanji: "明大前", kana: "めいだいまえ" }, { kanji: "芽室", kana: "めむろ" },
  { kanji: "目出", kana: "めで" },
  // 【も】7駅
  { kanji: "盛岡", kana: "もりおか" }, { kanji: "守口市", kana: "もりぐちし" }, { kanji: "門司港", kana: "もじこう" },
  { kanji: "元町", kana: "もとまち" }, { kanji: "茂原", kana: "もばら" }, { kanji: "桃山", kana: "ももやま" },
  { kanji: "森ノ宮", kana: "もりのみや" },
  // 【や】7駅
  { kanji: "焼津", kana: "やいづ" }, { kanji: "山形", kana: "やまがた" }, { kanji: "山口", kana: "やまぐち" },
  { kanji: "大和西大寺", kana: "やまとさいだいじ" }, { kanji: "八尾", kana: "やお" }, { kanji: "大和八木", kana: "やまとやぎ" },
  { kanji: "山科", kana: "やましな" },
  // 【ゆ】7駅
  { kanji: "有楽町", kana: "ゆうらくちょう" }, { kanji: "湯布院", kana: "ゆふいん" }, { kanji: "湯河原", kana: "ゆがわら" },
  { kanji: "湯沢", kana: "ゆざわ" }, { kanji: "湯本", kana: "ゆもと" }, { kanji: "湯田温泉", kana: "ゆだおんせん" },
  { kanji: "ゆめが丘", kana: "ゆめがおか" },
  // 【よ】7駅
  { kanji: "横浜", kana: "よこはま" }, { kanji: "横須賀", kana: "よこすか" }, { kanji: "四日市", kana: "よっかいち" },
  { kanji: "米子", kana: "よなご" }, { kanji: "代々木", kana: "よよぎ" }, { kanji: "吉野", kana: "よしの" },
  { kanji: "四ツ谷", kana: "よつや" },
  // 【ら】7駅
  { kanji: "来迎寺", kana: "らいこうじ" }, { kanji: "嵐電天神川", kana: "らんでんてんじんがわ" }, { kanji: "嵐山（京福）", kana: "らんでんあらしやま" },
  { kanji: "楽園", kana: "らくえん" }, { kanji: "蘭島", kana: "らんしま" }, { kanji: "蘭越", kana: "らんこし" },
  { kanji: "嵐電嵯峨", kana: "らんでんさが" },
  // 【り】7駅
  { kanji: "陸前高田", kana: "りくぜんたかた" }, { kanji: "栗林", kana: "りつりん" }, { kanji: "龍安寺", kana: "りょうあんじ" },
  { kanji: "両国", kana: "りょうごく" }, { kanji: "陸中宮古", kana: "りくちゅうみやこ" }, { kanji: "利府", kana: "りふ" },
  { kanji: "りんくうタウン", kana: "りんくうたうん" },
  // 【る】現役1駅
  { kanji: "留辺蘂", kana: "るべしべ" },
  // 【れ】現役6駅
  { kanji: "蓮台寺", kana: "れんだいじ" }, { kanji: "蓮花寺", kana: "れんげじ" }, { kanji: "連坊", kana: "れんぼう" },
  { kanji: "令和コスタ行橋", kana: "れいわこすたゆくはし" }, { kanji: "霊丘公園体育館", kana: "れいきゅうこうえんたいいくかん" },
  { kanji: "礼文", kana: "れぶん" },
  // 【ろ】7駅
  { kanji: "六本木", kana: "ろっぽんぎ" }, { kanji: "六甲道", kana: "ろっこうみち" }, { kanji: "六地蔵", kana: "ろくじぞう" },
  { kanji: "鹿王院", kana: "ろくおういん" }, { kanji: "六合", kana: "ろくごう" }, { kanji: "六町", kana: "ろくちょう" },
  { kanji: "六万寺", kana: "ろくまんじ" },
  // 【わ】7駅
  { kanji: "和歌山", kana: "わかやま" }, { kanji: "稚内", kana: "わっかない" }, { kanji: "蕨", kana: "わらび" },
  { kanji: "和光市", kana: "わこうし" }, { kanji: "鷲宮", kana: "わしのみや" }, { kanji: "若松", kana: "わかまつ" },
  { kanji: "和田岬", kana: "わだみさき" }
];

// 読み仮名付き辞書の統合（STATIONS_DATA + EXTRA_STATIONS + ALL_JAPAN_STATIONSの仮名駅）
const ALL_DICT = [];
const seenKanas = new Set();

if (typeof STATIONS_DATA !== "undefined") {
  STATIONS_DATA.forEach(s => {
    if (!seenKanas.has(s.kana)) {
      seenKanas.add(s.kana);
      ALL_DICT.push({ kanji: s.kanji, kana: s.kana, isRare: s.level >= 2 });
    }
  });
}
EXTRA_STATIONS.forEach(s => {
  if (!seenKanas.has(s.kana)) {
    seenKanas.add(s.kana);
    ALL_DICT.push({ kanji: s.kanji, kana: s.kana, isRare: false });
  }
});
if (typeof ALL_JAPAN_STATIONS !== "undefined") {
  ALL_JAPAN_STATIONS.forEach(s => {
    if (s.kana && !seenKanas.has(s.kana)) {
      seenKanas.add(s.kana);
      ALL_DICT.push({ kanji: s.kanji, kana: s.kana, isRare: false });
    }
  });
}

// 状態変数
let cpuLevel = "easy";
let usedWords = new Set();
let currentTargetChar = "";
let rallyCount = 0;
let turnTimeLeft = 15.0;
let turnTimerId = null;

function selectCpuLevel(lv) {
  cpuLevel = lv;
  document.querySelectorAll('#cpu-level-options .course-card').forEach(el => {
    el.classList.toggle('active', el.dataset.level === lv);
  });
}

function showScreen(id) {
  ['start-screen', 'play-screen', 'result-screen'].forEach(s => {
    document.getElementById(s).classList.toggle('hidden', s !== id);
  });
}

function backToTitle() {
  clearInterval(turnTimerId);
  showScreen('start-screen');
}

function normalizeChar(ch) {
  const map = {
    'が':'か','ぎ':'き','ぐ':'く','げ':'け','ご':'こ',
    'ざ':'さ','じ':'し','ず':'す','ぜ':'せ','ぞ':'そ',
    'だ':'た','ぢ':'ち','づ':'つ','で':'て','ど':'と',
    'ば':'は','び':'ひ','ぶ':'ふ','べ':'へ','ぼ':'ほ',
    'ぱ':'は','ぴ':'ひ','ぷ':'ふ','ぺ':'へ','ぽ':'ほ',
    'ゃ':'や','ゅ':'ゆ','ょ':'よ','ぁ':'あ','ぃ':'い','ぅ':'う','ぇ':'え','ぉ':'お','っ':'つ'
  };
  return map[ch] || ch;
}

function getFirstChar(word) {
  return normalizeChar(word.charAt(0));
}

function getLastChar(word) {
  let idx = word.length - 1;
  if (word.charAt(idx) === 'ー' && idx > 0) idx--;
  return normalizeChar(word.charAt(idx));
}

function appendLog(senderType, senderName, kana, kanji = "") {
  const logBox = document.getElementById('battle-log');
  const row = document.createElement('div');
  row.className = `log-row ${senderType}`;
  const kanjiHtml = kanji ? `<span class="log-kanji-sub">（${kanji}）</span>` : "";
  row.innerHTML = senderType === 'cpu'
    ? `<span class="log-sender">${senderName}</span><span class="log-station-name">${kana}${kanjiHtml}</span>`
    : `<span class="log-station-name">${kana}${kanjiHtml}</span><span class="log-sender">${senderName}</span>`;
  logBox.appendChild(row);
  logBox.scrollTop = logBox.scrollHeight;
}

function startShiritori() {
  usedWords.clear();
  rallyCount = 1;
  document.getElementById('battle-log').innerHTML = "";
  document.getElementById('input-error-msg').innerText = "";
  document.getElementById('station-input').value = "";

  const levelLabels = { easy: "🔰 見習い車掌", normal: "🚃 ベテラン車掌", hard: "🔥 鉄道王（鬼）" };
  document.getElementById('cpu-badge').innerText = levelLabels[cpuLevel];

  const starters = [
    { kanji: "奈良", kana: "なら" },
    { kanji: "京都", kana: "きょうと" },
    { kanji: "大阪", kana: "おおさか" },
    { kanji: "東京", kana: "とうきょう" }
  ];
  const first = starters[Math.floor(Math.random() * starters.length)];
  usedWords.add(first.kana);
  appendLog('cpu', 'AI車掌', first.kana, first.kanji);

  currentTargetChar = getLastChar(first.kana);
  updateTurnUI();
  showScreen('play-screen');
  document.getElementById('station-input').focus();
}

function startTurnTimer() {
  clearInterval(turnTimerId);
  const timerEl = document.getElementById('turn-timer');
  timerEl.innerText = turnTimeLeft.toFixed(1);

  turnTimerId = setInterval(() => {
    turnTimeLeft -= 0.1;
    if (turnTimeLeft <= 0) {
      clearInterval(turnTimerId);
      timerEl.innerText = "0.0";
      finishShiritori(false, "⏰ 制限時間オーバー！発車時刻に間に合いませんでした…");
    } else {
      timerEl.innerText = turnTimeLeft.toFixed(1);
    }
  }, 100);
}

function updateTurnUI() {
  document.getElementById('rally-count').innerText = rallyCount;
  document.getElementById('target-char').innerText = currentTargetChar;
  turnTimeLeft = 15.0;
  startTurnTimer();
}

function submitPlayerWord(e) {
  if (e) e.preventDefault();

  const inputEl = document.getElementById('station-input');
  const errEl = document.getElementById('input-error-msg');
  const word = inputEl.value.trim().replace(/えき$/, "");

  if (!/^[ぁ-んー]+$/.test(word) || word.length < 2) {
    errEl.style.color = "#e63946";
    errEl.innerText = "※2文字以上の「ひらがな」で入力してください！";
    return;
  }

  if (getFirstChar(word) !== currentTargetChar) {
    errEl.style.color = "#e63946";
    errEl.innerText = `※「${currentTargetChar}」から始まる駅名を入力してください！`;
    return;
  }

  if (usedWords.has(word)) {
    errEl.style.color = "#e63946";
    errEl.innerText = `※「${word}」はすでに出ています！別の駅名をどうぞ。`;
    return;
  }
  const dictMatch = ALL_DICT.find(s => s.kana === word);
  if (!dictMatch) {
    errEl.style.color = "#e63946";
    errEl.innerText = `※「${word}」という駅は辞書に見つかりませんでした！`;
    return;
  }
  const verifiedKanji = dictMatch.kanji;


  errEl.innerText = "";
  inputEl.value = "";
  usedWords.add(word);

  appendLog('player', 'あなた', word, verifiedKanji);
  rallyCount++;

  if (word.endsWith("ん")) {
    finishShiritori(false, `❌ 「${word}」の最後に「ん」がつきました！`);
    return;
  }

  const nextChar = getLastChar(word);

  let candidates = ALL_DICT.filter(s =>
    !usedWords.has(s.kana) &&
    !s.kana.endsWith("ん") &&
    getFirstChar(s.kana) === nextChar
  );

  if (candidates.length === 0) {
    finishShiritori(true, `🎉 AI車掌が「${nextChar}」から始まる駅を返せませんでした！（あなたの勝利！）`);
    return;
  }

  if (cpuLevel === "easy") {
    const common = candidates.filter(c => !c.isRare);
    if (common.length > 0) candidates = common;
  } else if (cpuLevel === "hard") {
    const toughEnds = new Set(['る', 'れ', 'ろ', 'ぬ', 'む', 'め', 'ゆ']);
    const tough = candidates.filter(c => toughEnds.has(getLastChar(c.kana)));
    if (tough.length > 0) candidates = tough;
  }

  const cpuChoice = candidates[Math.floor(Math.random() * candidates.length)];
  usedWords.add(cpuChoice.kana);
  appendLog('cpu', 'AI車掌', cpuChoice.kana, cpuChoice.kanji);
  rallyCount++;

  currentTargetChar = getLastChar(cpuChoice.kana);
  updateTurnUI();
}

function giveUpShiritori() {
  if (confirm("降参して結果を見ますか？")) {
    finishShiritori(false, "🏳 降参しました。");
  }
}

function finishShiritori(isWin, reasonText) {
  clearInterval(turnTimerId);
  const levelLabels = { easy: "🔰 見習い車掌", normal: "🚃 ベテラン車掌", hard: "🔥 鉄道王（鬼）" };

  document.getElementById('result-headline').innerText = isWin ? "🎉 AI車掌に勝利しました！" : "🚃 試合終了！お疲れ様でした！";
  document.getElementById('result-reason').innerText = reasonText;
  document.getElementById('final-rally').innerText = rallyCount;
  document.getElementById('final-cpu').innerText = levelLabels[cpuLevel];

  let rank = 'C (見習い駅員)';
  if (isWin || rallyCount >= 30) rank = 'SS (伝説の鉄道王！)';
  else if (rallyCount >= 20) rank = 'S (鉄道マスター！)';
  else if (rallyCount >= 12) rank = 'A (駅長クラス)';
  else if (rallyCount >= 6)  rank = 'B (車掌クラス)';

  document.getElementById('result-rank').innerText = rank;
  showScreen('result-screen');
}
// ★追加：ひらがな入力中に、辞書に一致する駅があればリアルタイムで漢字候補を表示する
document.getElementById('station-input')?.addEventListener('input', function() {
  const errEl = document.getElementById('input-error-msg');
  const val = this.value.trim().replace(/えき$/, "");
  if (!val) {
    errEl.innerText = "";
    return;
  }
  const hit = ALL_DICT.find(s => s.kana === val);
  if (hit) {
    errEl.style.color = "#198754";
    errEl.innerText = `🚃 駅データ一致：${hit.kana}（${hit.kanji}）`;
  } else {
    errEl.innerText = "";
  }
});
// ==========================================
// 📊 自己ベスト＆過去の戦績（localStorage保存・アコーディオン展開）
// ==========================================
const SHIRITORI_HIST_KEY = "nara_rail_shiritori_logs_v1";

function getShiritoriStorage() {
  try {
    return JSON.parse(localStorage.getItem(SHIRITORI_HIST_KEY)) || { bestRally: 0, wins: 0, logs: [] };
  } catch (e) {
    return { bestRally: 0, wins: 0, logs: [] };
  }
}

function updateShiritoriBestDisplay() {
  const data = getShiritoriStorage();
  const rallyEl = document.getElementById("best-rally-val");
  const winEl = document.getElementById("best-win-val");
  if (rallyEl) rallyEl.innerText = data.bestRally > 0 ? data.bestRally : "--";
  if (winEl) winEl.innerText = data.wins;
}

// 画面切り替え（history-screen も隠せるように拡張）
const _prevShowScreen = showScreen;
showScreen = function(id) {
  _prevShowScreen(id);
  const histEl = document.getElementById("history-screen");
  if (histEl) histEl.classList.toggle("hidden", id !== "history-screen");
  if (id === "start-screen") updateShiritoriBestDisplay();
};

function openShiritoriHistory() {
  const listEl = document.getElementById("shiritori-history-list");
  const data = getShiritoriStorage();

  if (!data.logs || data.logs.length === 0) {
    listEl.innerHTML = `<div class="empty-msg">まだ対戦記録がありません。<br>AI車掌と対決すると自動で記録されます！</div>`;
  } else {
    listEl.innerHTML = data.logs.map((log, i) => `
      <div class="history-card">
        <div class="history-header" onclick="toggleShiritoriDetail(${i})">
          <div>
            <span class="hist-date">${log.date}</span>
            <strong>${log.rally}駅連続</strong>
            <span class="hist-mode">${log.mode}</span>
          </div>
          <div class="hist-summary">
            <span>${log.resultTag}</span>
            <span class="hist-rank">${log.rank}</span>
          </div>
        </div>
        <div id="sh-detail-${i}" class="history-detail hidden">
          <div class="hist-sub-stats">🚃 繋がった駅ルート：</div>
          <div style="font-size: 0.85rem; color: #333; line-height: 1.6;">
            ${log.stations.join(" ➡ ")}
          </div>
        </div>
      </div>
    `).join("");
  }
  showScreen("history-screen");
}

function toggleShiritoriDetail(idx) {
  const el = document.getElementById(`sh-detail-${idx}`);
  if (el) el.classList.toggle("hidden");
}

function clearShiritoriHistory() {
  if (confirm("駅名しりとりの戦績と自己ベストをすべて消去しますか？")) {
    localStorage.removeItem(SHIRITORI_HIST_KEY);
    updateShiritoriBestDisplay();
    openShiritoriHistory();
  }
}

// 試合終了時に自動で戦績を保存する
const _prevFinishShiritori = finishShiritori;
finishShiritori = function(isWin, reasonText) {
  _prevFinishShiritori(isWin, reasonText);

  const data = getShiritoriStorage();
  if (rallyCount > data.bestRally) data.bestRally = rallyCount;
  if (isWin) data.wins += 1;

  // ログ画面から繋がった駅一覧を抽出
  const stationNodes = Array.from(document.querySelectorAll("#battle-log .log-station-name"))
    .map(el => el.innerText.trim());

  const now = new Date();
  const dateStr = `${now.getMonth() + 1}/${now.getDate()} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const modeText = document.getElementById("final-cpu")?.innerText || "通常対決";
  const rankText = (document.getElementById("result-rank")?.innerText || "C").split(" ")[0];

  data.logs.unshift({
    date: dateStr,
    rally: rallyCount,
    mode: modeText,
    resultTag: isWin ? "🏆 勝利" : "🚃 終了",
    rank: rankText,
    stations: stationNodes
  });
  data.logs = data.logs.slice(0, 20); // 最新20件まで保存

  try {
    localStorage.setItem(SHIRITORI_HIST_KEY, JSON.stringify(data));
  } catch (e) {
    console.warn("履歴保存エラー", e);
  }
  updateShiritoriBestDisplay();
};

// 初期表示時にベストスコアを反映
updateShiritoriBestDisplay();
