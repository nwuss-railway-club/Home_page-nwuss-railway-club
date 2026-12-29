// 📸 写真データ一覧（新しく追加するときは、一番下に { ... }, を1ブロック足すだけ！）
const galleryPhotos = [
  {
    src: "images/header-autumn.jpg.jpg",
    date: "2026/09/24",
    title: "Nゲージ走行の様子",
    desc: "ホームページ開設記念の試作段階で掲載された、お気に入りのNゲージ走行カットです。"
  },
  {
    src: "images/header20260929-.JPG",
    date: "2026/9/29",
    title: "ヘッダー用写真",
    desc: ""
  },
  {
    src: "images/blog20261001.jpg",
    date: "2026/10/01",
    title: "卒業された先輩の連絡白板イラスト",
    desc: "2代前の会長先輩による超ハイクオリティなホワイトボードイラスト。"
  },
  {
    src: "images/blog20261012(6).jpg",
    date: "2026/10/12",
    title: "2026年度の立て看板",
    desc: "本年度の学園祭のためにみんなで製作した立て看板。仕上がりが例年より1週間も早かったです。"
  },
  {
    src: "images/blog20261012(2).jpg",
    date: "2026/10/12",
    title: "大量に請求した机（設営中）",
    desc: "調子に乗って線路をほぼ全部使う設計図を描いた結果、一般学級2クラス分に相当する80個もの机を並べることに！"
  },
  {
    src: "images/blog20261012(4).jpg",
    date: "2026/10/12",
    title: "学園祭当日の連絡白板",
    desc: "学園祭当日のブースに設置された案内板。"
  },
  {
    src: "images/blog20261012(1).jpg",
    date: "2026/10/12",
    title: "学園祭当日の様子",
    desc: ""
  },
  {
    src: "images/blog20261012(3).jpg",
    date: "2026/10/12",
    title: "学園祭当日の様子",
    desc: ""
  },
  {
    src: "images/logo.png",
    date: "2026/10/15",
    title: "ホームページ用ロゴ",
    desc: ""
  },
  {
    src: "images/header20261017-.JPG",
    date: "2026/10/17",
    title: "ヘッダー用写真",
    desc: ""
  },
  {
    src: "images/touch-icon.png",
    date: "2026/10/21",
    title: "ホームページ用ロゴ",
    desc: ""
  }
];

// 🔄 画面に自動生成する仕組み
document.addEventListener("DOMContentLoaded", () => {
  const grid = document.getElementById("gallery-mount");
  if (!grid) return;

  grid.innerHTML = galleryPhotos.map((photo, index) => `
    <input type="checkbox" id="item-photo-${index}" class="gallery-check">
    <div class="gallery-lightbox">
      <label for="item-photo-${index}" class="lightbox-overlay">
        <img src="${photo.src}" alt="${photo.title}（拡大）">
        <span class="lightbox-close">✕ 閉じる</span>
      </label>
    </div>
    <div class="gallery-item">
      <label for="item-photo-${index}" class="gallery-img-wrapper">
        <img src="${photo.src}" alt="${photo.title}">
      </label>
      <div class="gallery-caption">
        <span class="photo-date">${photo.date}</span>
        <div class="photo-title">${photo.title}</div>
        <p class="photo-desc">${photo.desc}</p>
      </div>
    </div>
  `).join("");
});
