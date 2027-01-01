// 📢 お知らせデータ一覧（新しいお知らせは一番上に1行足すだけ！）
const clubNews = [
        {
    date: "2027/1/1",
    tag: "更新",
    color: "#2a9d8f",
    html: "ブログを更新いたしました。<a href="blog.html">こちらよりご覧ください。</a>"
  },
    {
    date: "2026/12/30",
    tag: "更新",
    color: "#2a9d8f",
    html: "免責事項の拡充およびホームページの掲載内容を一部更新いたしました。2027年1月1日(金)よりお正月特別企画も公開予定ですのでお楽しみに！"
  },
  {
    date: "2026/12/12",
    tag: "更新",
    color: "#2a9d8f",
    html: 'ブログを更新いたしました。<a href="blog.html">こちらよりご覧ください。</a>'
  },
  {
    date: "2026/12/07",
    tag: "更新",
    color: "#2a9d8f",
    html: 'ブログを更新いたしました。<a href="blog.html">こちらよりご覧ください。</a>'
  },
  {
    date: "2026/12/01",
    tag: "更新",
    color: "#2a9d8f",
    html: 'ブログを更新いたしました。<a href="blog.html">こちらよりご覧ください。</a>'
  },
  {
    date: "2026/11/26~2026/11/28",
    tag: "更新",
    color: "#2a9d8f",
    html: "ホームページのレイアウトおよび掲載内容を一部更新いたしました。"
  },
  {
    date: "2026/10/26",
    tag: "追加",
    color: "#5c677d",
    important: true,
    html: '当ホームページの写真を集めたページを追加しました<a href="gallery.html">こちらよりご覧ください。</a>'
  },
  {
    date: "2026/10/07",
    tag: "追加",
    color: "#5c677d",
    html: '同好会、会員さんへ、<a href="clock.html">時計</a>を追加しました。'
  },
  {
    date: "2026/09/25",
    tag: "重要",
    color: "#e63946",
    important: true,
    marquee: true,
    html: 'この度、今後の共同開発や運用の効率化を目的として、URLが下記の通り変更となりましたのでご案内申し上げます。事前の周知ができず、急なリンク先の変更となりましたことを深くお詫び申し上げます。新URL: <a href="https://nwuss-railway-club.github.io/Home_page-nwuss-railway-club/">https://nwuss-railway-club.github.io/Home_page-nwuss-railway-club/</a>'
  },
  {
    date: "2026/09/25",
    tag: "追加",
    color: "#5c677d",
    important: true,
    html: "過去のブログ記事一覧のボタンを追加しました"
  },
  {
    date: "2026/09/25",
    tag: "追加",
    color: "#5c677d",
    important: true,
    marquee: true,
    html: "過去のお知らせを一覧でご覧いただける当ページを別作成し、トップページより当ページへ飛べるボタンを追加しました。"
  },
  {
    date: "2026/09/24",
    tag: "修正",
    color: "#2a9d8f",
    html: "当ホームページの下にあるGoogleマップのリンクが誤っていた問題を修正しました。"
  },
  {
    date: "2026/09/24",
    tag: "重要",
    color: "#e63946",
    important: true,
    html: "ホームページを開設しました！これから情報を充実させていきます。"
  },
  {
    date: "2026/09/22",
    tag: "作成",
    color: "#5c677d",
    html: "ホームページの作成を始めました。これからどんどん過去のお知らせがここに蓄積されます！"
  }
];

// 🔄 index.html と news.html に自動表示する仕組み
document.addEventListener("DOMContentLoaded", () => {
  // トップページ（最新3件）
  const topBox = document.getElementById("index-news-mount");
  if (topBox) {
    topBox.innerHTML = clubNews.slice(0, 3).map(n => `
      <li><span class="date">${n.date}</span> <span class="badge" style="background: ${n.color};">${n.tag}</span> ${n.html}</li>
    `).join("");
  }

  // 過去のお知らせ一覧ページ（全件）
  const allBox = document.getElementById("archive-news-mount");
  if (allBox) {
    allBox.innerHTML = clubNews.map(n => {
      const content = `<div class="news-text">${n.html}</div>`;
      const body = n.marquee ? `<marquee scrolldelay="70" scrollamount="8" truespeed hspace="100">${content}</marquee>` : content;
      return `
        <li class="timeline-item${n.important ? " important-news" : ""}">
          <div class="timeline-dot"></div>
          <div class="news-meta">
            <span class="news-date-box">${n.date}</span>
            <span class="badge" style="background: ${n.color};">${n.tag}</span>
          </div>
          ${body}
        </li>
      `;
    }).join("");
  }
});
