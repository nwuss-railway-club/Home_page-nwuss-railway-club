const openKeys = new Set();

function resolveGuestImage(train, seedIndex, isFourOrMore) {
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

function renderGuestPage() {
  const state = loadState();
  const themeColor = state.themeColor || "#b84a27";

  const headerEl = document.getElementById("guest-header");
  if (headerEl) headerEl.style.backgroundColor = themeColor;

  const noticeEl = document.getElementById("guest-notice");
  if (noticeEl) {
    noticeEl.textContent = state.notice || "";
    noticeEl.style.display = state.notice ? "block" : "none";
  }

  const container = document.getElementById("guest-tracks-list");
  if (!container) return;
  container.innerHTML = "";

  for (let track = 1; track <= 6; track++) {
    const trainIds = state.tracks[track] || [];
    const imgSeeds = state.trackImgSeeds?.[track] || [];
    const isFourOrMore = trainIds.length >= 4;

    const section = document.createElement("section");
    section.className = "track-section";

    const header = document.createElement("div");
    header.className = "track-section-header";
    header.innerHTML = `
      <span class="track-badge" style="background-color: ${themeColor};">${track}番線</span>
      <span>${trainIds.length > 0 ? `${trainIds.length}編成 走行中` : "回送・調整中"}</span>
    `;
    section.appendChild(header);

    if (trainIds.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty-track-msg";
      empty.textContent = "現在走行している列車はありません";
      section.appendChild(empty);
    } else {
      trainIds.forEach((id, idx) => {
        const train = TRAINS_MASTER[id];
        if (!train) return;

        const key = `${track}-${idx}-${id}`;
        const seed = imgSeeds[idx] || 0;
        const cleanName = train.name.replace(/[\|\/]/g, "");
        const bgImg = resolveGuestImage(train, seed, isFourOrMore);

        const destName = (Array.isArray(train.imgNames) && train.imgNames[seed] && train.imgNames[seed] !== `名前${seed + 1}` && train.imgNames[seed] !== `名前１` && train.imgNames[seed] !== `名前２` && train.imgNames[seed] !== `名前３`)
          ? train.imgNames[seed]
          : "";

        const item = document.createElement("div");
        item.className = "guest-train-item" + (openKeys.has(key) ? " open" : "");

        const row = document.createElement("div");
        row.className = "guest-train-row";

        const thumb = document.createElement("div");
        thumb.className = "train-thumb";
        if (bgImg) {
          const tester = new Image();
          tester.onload = () => {
            thumb.style.backgroundImage = `url("${bgImg}")`;
            thumb.textContent = "";
          };
          tester.onerror = () => {
            thumb.textContent = "NO IMAGE";
          };
          tester.src = bgImg;
        } else {
          thumb.textContent = "NO IMAGE";
        }

        const info = document.createElement("div");
        info.className = "train-main-info";
        info.innerHTML = `
          <div class="guest-company">${train.company || "展示車両"}</div>
          <div class="guest-name">${cleanName}</div>
          ${destName ? `<span class="dest-tag">${destName}</span>` : ""}
        `;

        const arrow = document.createElement("div");
        arrow.className = "toggle-arrow";
        arrow.textContent = "▼";

        row.appendChild(thumb);
        row.appendChild(info);
        row.appendChild(arrow);

        const drawer = document.createElement("div");
        drawer.className = "guest-desc-drawer";
        drawer.innerHTML = `<div class="guest-desc-inner">${train.desc}</div>`;

        row.addEventListener("click", () => {
          const isOpen = item.classList.toggle("open");
          if (isOpen) {
            openKeys.add(key);
          } else {
            openKeys.delete(key);
          }
        });

        item.appendChild(row);
        item.appendChild(drawer);
        section.appendChild(item);
      });
    }

    container.appendChild(section);
  }
}

subscribeState(renderGuestPage);
