document.addEventListener("DOMContentLoaded", () => {
  if (!document.getElementById("disclaimer-style")) {
    const tag = document.createElement("style");
    tag.id = "disclaimer-style";
    tag.textContent = `.big-disclaimer-wrapper{position:fixed;top:15px;right:15px;z-index:9998}`; // ← style.cssの免責事項CSS全体をここに入れる
    document.head.appendChild(tag);
  }
  const area = document.getElementById("disclaimer-mount");
  if (!area) return;
  area.innerHTML = `<div class="big-disclaimer-wrapper">
                    <!-- 開閉用の隠しチェックボックス -->
                    <input type="checkbox" id="popup-disclaimer-toggle" class="popup-check">
                    
                    <!-- ヘッダー右上に配置する起動ボタン -->
                    <label for="popup-disclaimer-toggle" class="popup-open-btn">
                        免責事項を確認する / Disclaimers
                    </label>
  const area = document.getElementById("disclaimer-mount");
  if (!area) return;
  area.innerHTML = `<div class="big-disclaimer-wrapper">
                    <!-- 開閉用の隠しチェックボックス -->
                    <input type="checkbox" id="popup-disclaimer-toggle" class="popup-check">
                    
                    <!-- ヘッダー右上に配置する起動ボタン -->
                    <label for="popup-disclaimer-toggle" class="popup-open-btn">
                        免責事項を確認する / Disclaimers
                    </label>
                    
                    <!-- ボタンを押したら画面全体を覆う黒い背景 -->
                    <div class="popup-overlay-bg">
                        <!-- 大きく表示される免責事項の本体ボックス -->
                        <div class="popup-content-window">
                            <div class="popup-header">
                                <h2>免責事項 / Disclaimers</h2>
                                <label for="popup-disclaimer-toggle" class="popup-close-x">✕</label>
                            </div>
                            
                            <div class="popup-body">
                                <section class="popup-section-item">
                                    <h3>情報の正確性について / Accuracy of Information</h3>
                                    <p>当ホームページに掲載されている情報や活動内容は、可能な限り正確を期すよう努めておりますが、その完全性・正確性を保証するものではありません。予告なしに内容の変更や削除を行うことがあります。</p>
                                    <p class="eng-text">While we strive to ensure that the information on this website is as accurate as possible, we do not guarantee its completeness or accuracy. Content may be changed or deleted without prior notice.</p>
                                </section>
                                
                                <section class="popup-section-item">
                                    <h3>損害等の責任について / Limitation of Liability</h3>
                                    <p>当ホームページの利用、または掲載された情報によって生じたトラブル・損失・損害について、当同好会および学校側は<strong>一切</strong>の責任を負いかねますのであらかじめご了承ください。</p>
                                    <p class="eng-text">The Railway Club and the school shall not be held liable for any trouble, loss, or damage arising from the use of this website or the information contained herein.</p>
                                </section>
                                
                                <section class="popup-section-item">
                                    <h3>外部リンクについて / External Links</h3>
                                    <p>当ホームページからリンクやバナーなどによって他のサイトに移動された場合、<strong>その</strong>移動先サイトで提供される情報やサービス等について、<strong>当同好会および学校側は一切の責任を負いかねます。</strong></p>
                                    <p class="eng-text">We assume no responsibility or liability for any information, services, or content provided on external websites linked from this site.</p>
                                </section>
                                <section class="popup-section-item">
                                    <h3>著作権について / Copyright</h3>
                                    <p>当ホームページに掲載されているすべてのコンテンツ（文章、写真、画像、動画等）の著作権は、当同好会または各権利者に帰属します。これらを無断で転載、複製、改変、販売、または直リンクする行為は固く禁じます。</p>
                                    <p class="eng-text">All content on this website, including text, photographs, images, and videos, is protected by copyright owned by the Railway Club or their respective owners. Unauthorized reproduction, duplication, modification, distribution, or hotlinking of any content is strictly prohibited.</p>
                                </section>
                                
                                <section class="popup-section-item">
                                <h3>アクセス解析ツールについて / Access Analytics Tools</h3>
                                <p>当ホームページでは、サイトの利用状況の把握や検索パフォーマンスの改善のために、Googleによるアクセス解析ツール「Googleアナリティクス」および「Google Search Console」を利用しています。Googleアナリティクスはトラフィックデータの収集のためにCookie（クッキー）を使用しておりますが、データは匿名で収集されており、個人を特定するものではありません。この機能はCookieを無効にすることで収集を拒否することができますので、お使いのブラウザの設定をご確認ください。</p>
                                <p class="eng-text">This website uses Google Analytics and Google Search Console, tools provided by Google, to understand site usage and improve search performance. Google Analytics uses cookies to collect traffic data. This data is collected anonymously and does not identify individuals. You can refuse data collection by disabling cookies in your browser settings.</p>
                                </section>
                                
                                <section class="popup-section-item">
                                    <h3>鉄道会社・関連団体との関係について / Relationship with Railway Companies</h3>
                                    <p>当ホームページおよび公開しているゲーム内に登場する駅名、路線名、鉄道会社名等は、クイズや学習・娯楽を目的として使用しているものであり、実在の鉄道会社および関連団体とは一切関係ありません（非公式のファンサイト・コンテンツです）。また、記載されている名称等は各社の商標または登録商標です。</p>
                                    <p class="eng-text">Station names, line names, and railway company names appearing on this website and in our games are used solely for educational, quiz, and entertainment purposes. This website is unofficial and is not affiliated with, endorsed, or sponsored by any railway companies or related organizations. All such names are trademarks or registered trademarks of their respective owners.</p>
                                </section>
                                
                                <section class="popup-section-item">
                                    <h3>ゲームデータの保存について / Game Data Storage</h3>
                                    <p>当ホームページで公開しているゲームのプレイ履歴やスコア等のデータは、ご利用のブラウザ内（ローカルストレージ等）にのみ保存され、当同好会や外部サーバーへ送信・収集されることはありません。なお、ブラウザのキャッシュ削除や端末の変更・不具合等によりデータが消失した場合でも、当同好会および学校側は一切の責任を負いかねますので、あらかじめご了承ください。</p>
                                    <p class="eng-text">Play history, scores, and other data from the games on this website are stored solely within your web browser (e.g., Local Storage) and are never transmitted to or collected by the Railway Club or external servers. Please note that the Railway Club and the school are not responsible for any data loss caused by clearing browser cache, changing devices, or other issues.</p>
                                </section>
                                
                                <section class="popup-section-item">
                                    <h3>カスタム時計・各種ツールの利用について / Use of Custom Clock and Tools</h3>
                                    <p>当ホームページで提供しているカスタム時計（倍速機能等を含む）や各種ツールの表示・動作について、時刻の正確性や同期の完全性を保証するものではありません。これらの利用によって生じた、いかなるスケジュール上のトラブルや損失・損害についても、当同好会および学校側は<strong>一切の責任を負いかねます</strong>のであらかじめご了承ください。</p>
                                    <p class="eng-text">We do not guarantee the absolute accuracy or synchronization of the custom clock (including speed-multiplier features) and other tools provided on this website. Please note that the Railway Club and the school shall not be held liable for any scheduling issues, losses, or damages arising from the use of these tools.</p>
                                </section>
                                
                                <section class="popup-section-item">
                                    <h3>リアルタイム展示案内・オンライン機能について / Real-Time Exhibition & Online Features</h3>
                                    <p>学園祭などの特別企画（走行中の列車一覧のリアルタイム表示等）や一部のオンライン機能では、Googleが提供するクラウドサービス「Firebase」を利用して情報を配信・同期しています。通信環境やサーバーの混雑状況等により、実際の展示状況と画面の表示にタイムラグや誤差が生じる場合がありますのであらかじめご了承ください。</p>
                                    <p class="eng-text">For special school festival projects (such as real-time displays of running model trains) and certain online features, this website uses Firebase, a cloud service provided by Google, to deliver and synchronize information. Please note that due to network conditions or server traffic, there may be a slight delay or discrepancy between the actual exhibition status and what is displayed on your screen.</p>
                                </section>                                
                            </div>
                            
                            <div class="popup-footer">
                                <label for="popup-disclaimer-toggle" class="popup-close-btn">確認して閉じる / Close</label>
                            </div>
                        </div>
                    </div>
                    </div>`;
});
