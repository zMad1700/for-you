(function () {
  const data = window.FOR_YOU_DATA;
  if (!data) return;

  // DOM References
  const landingScreen = document.getElementById("landing-screen");
  const mainScreen = document.getElementById("main-screen");
  const endingScreen = document.getElementById("ending-screen");
  const retroWindow = document.getElementById("retro-window");
  const retroCloseBtn = document.getElementById("retro-close-btn");
  const retroToast = document.getElementById("retro-toast");
  const openLetterBtn = document.getElementById("open-letter-btn");
  const finishReadingBtn = document.getElementById("finish-reading-btn");
  const replayIntroBtn = document.getElementById("replay-intro-btn");

  const endingTitle = document.getElementById("ending-title");
  const endingMessage = document.getElementById("ending-message");
  const endingSubmessage = document.getElementById("ending-submessage");
  const endingConfirmBtn = document.getElementById("ending-confirm-btn");
  const endingCloseBtn = document.getElementById("ending-close-btn");
  const endingBackBtn = document.getElementById("ending-back-btn");
  const endingReplayBtn = document.getElementById("ending-replay-btn");
  const tulipCanvas = document.getElementById("tulip-canvas");

  let tulipScene = null;

  const popupTitle = document.getElementById("popup-title");
  const popupMessage = document.getElementById("popup-message");
  const headerDate = document.getElementById("header-date");
  const headerTitle = document.getElementById("header-title");
  const headerHint = document.getElementById("header-hint");
  const letterSalutation = document.getElementById("letter-salutation");
  const letterBody = document.getElementById("letter-body");
  const letterClosing = document.getElementById("letter-closing");
  const letterSignature = document.getElementById("letter-signature");

  const leftFoldersCol = document.getElementById("left-folders");
  const rightFoldersCol = document.getElementById("right-folders");

  const folderModal = document.getElementById("folder-modal");
  const modalBackdrop = document.getElementById("modal-backdrop");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalBadge = document.getElementById("modal-folder-badge");
  const modalTitle = document.getElementById("modal-folder-title");
  const modalSubtitle = document.getElementById("modal-folder-subtitle");
  const modalNote = document.getElementById("modal-folder-note");
  const modalGrid = document.getElementById("modal-photos-grid");

  const lightbox = document.getElementById("photo-lightbox");
  const lightboxBackdrop = document.getElementById("lightbox-backdrop");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxVideo = document.getElementById("lightbox-video");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxDate = document.getElementById("lightbox-date");

  const MAX_ITEMS_PER_FOLDER = 10;
  const VIDEO_EXT_RE = /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i;
  let activeItems = [];
  let activeItemIndex = 0;
  let toastTimer = null;
  let folderObserver = null;

  function isVideoItem(item) {
    if (!item) return false;
    return item.type === "video" || VIDEO_EXT_RE.test(item.src || "");
  }

  function getFolderItems(folder) {
    return (folder.items || folder.photos || []).slice(0, MAX_ITEMS_PER_FOLDER);
  }

  function formatFolderCount(items) {
    let photoCount = 0;
    let videoCount = 0;
    items.forEach((item) => {
      if (isVideoItem(item)) videoCount++;
      else photoCount++;
    });

    if (photoCount > 0 && videoCount > 0) {
      return `📷 ${photoCount} · 🎬 ${videoCount}`;
    }
    if (videoCount > 0) {
      return videoCount === 1 ? "🎬 1 video" : `🎬 ${videoCount} videos`;
    }
    return photoCount === 1 ? "📷 1 photo" : `📷 ${photoCount} photos`;
  }

  // ---------------------------------------------------------
  // 1. POPULATE TEXT FROM data.js
  // ---------------------------------------------------------
  function populateContent() {
    popupTitle.textContent = data.popup.windowTitle;
    popupMessage.textContent = data.popup.message;
    replayIntroBtn.textContent = "↺ " + data.popup.replayLabel;

    if (data.ending) {
      finishReadingBtn.textContent = data.ending.triggerLabel;
      endingTitle.textContent = data.ending.windowTitle;
      endingMessage.textContent = data.ending.message;
      endingSubmessage.textContent = data.ending.submessage || "";
      endingBackBtn.textContent = data.ending.backToLetterLabel;
    }

    headerDate.textContent = data.letter.dateLabel;
    headerTitle.textContent = data.letter.heading;
    headerHint.textContent = data.letter.subtitleHint;
    letterSalutation.textContent = data.letter.salutation;
    letterClosing.textContent = data.letter.closing;
    letterSignature.textContent = data.letter.signature;

    letterBody.innerHTML = "";
    data.letter.paragraphs.forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      letterBody.appendChild(p);
    });
  }

  // ---------------------------------------------------------
  // 2. AMBIENT BACKGROUND ANIMATIONS
  // ---------------------------------------------------------
  function createParticles(containerId, mode) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = "";

    const floatCount = mode === "pink" ? 20 : 18;
    const starCount = mode === "pink" ? 18 : 28;

    const pinkGlyphs = ["♥", "♡", "✦", "•"];
    const crimsonGlyphs = ["✦", "·", "♥", "✧"];

    for (let i = 0; i < floatCount; i++) {
      const el = document.createElement("span");
      el.className = "float-particle";
      const glyphs = mode === "pink" ? pinkGlyphs : crimsonGlyphs;
      el.textContent = glyphs[i % glyphs.length];

      const left = Math.random() * 100;
      const duration = 9 + Math.random() * 10;
      const delay = -(Math.random() * 16);
      const size = mode === "pink" ? 12 + Math.random() * 14 : 8 + Math.random() * 10;
      const drift = (Math.random() - 0.5) * 65;
      const rot = (Math.random() - 0.5) * 40;
      const opacity = mode === "pink" ? 0.35 + Math.random() * 0.45 : 0.2 + Math.random() * 0.45;

      el.style.left = `${left}%`;
      el.style.fontSize = `${size}px`;
      el.style.color = mode === "pink"
        ? (i % 2 === 0 ? "#fff5f8" : "#f27e9b")
        : (i % 3 === 0 ? "#ffccd8" : "#ffe8b8");
      el.style.animationDuration = `${duration}s`;
      el.style.animationDelay = `${delay}s`;
      el.style.setProperty("--p-drift", `${drift}px`);
      el.style.setProperty("--p-rot", `${rot}deg`);
      el.style.setProperty("--p-opacity", opacity.toFixed(2));
      container.appendChild(el);
    }

    for (let i = 0; i < starCount; i++) {
      const star = document.createElement("span");
      star.className = "twinkle-star";
      star.textContent = i % 2 === 0 ? "✦" : "✧";
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.fontSize = `${8 + Math.random() * 11}px`;
      star.style.color = mode === "pink" ? "#fff6f8" : "#ffd6df";
      star.style.animationDuration = `${2.2 + Math.random() * 3.2}s`;
      star.style.animationDelay = `${Math.random() * 3}s`;
      container.appendChild(star);
    }
  }

  // ---------------------------------------------------------
  // 3. RENDER RED FOLDERS ON LEFT & RIGHT SIDES
  // ---------------------------------------------------------
  function createRedFolderButton(folder, indexOnSide) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "red-folder";
    btn.dataset.folderId = folder.id;

    const tiltDir = folder.side === "left" ? -1 : 1;
    const tiltDeg = (indexOnSide % 2 === 0 ? 2 : 1.2) * tiltDir;
    btn.style.setProperty("--tilt", `${tiltDeg}deg`);

    const items = getFolderItems(folder);
    const countText = formatFolderCount(items);

    btn.innerHTML = `
      <span class="red-folder-tab">FILE ${folder.number}</span>
      <div class="red-folder-body">
        <span class="red-folder-flap" aria-hidden="true"></span>
        <span class="folder-wax-seal" aria-hidden="true">♥</span>
        <span class="folder-click-hint" aria-hidden="true">Click here</span>
        <div class="folder-meta">
          <h3 class="folder-title"></h3>
          <p class="folder-subtitle"></p>
          <span class="folder-count-pill"></span>
        </div>
      </div>
    `;

    btn.querySelector(".folder-title").textContent = folder.title;
    btn.querySelector(".folder-subtitle").textContent = folder.subtitle;
    btn.querySelector(".folder-count-pill").textContent = countText;

    btn.addEventListener("click", () => {
      btn.classList.add("is-opened");
      openFolderModal(folder);
    });

    return btn;
  }

  function renderFolders() {
    leftFoldersCol.innerHTML = "";
    rightFoldersCol.innerHTML = "";

    let leftIdx = 0;
    let rightIdx = 0;

    data.folders.forEach((folder) => {
      if (folder.side === "right") {
        rightFoldersCol.appendChild(createRedFolderButton(folder, rightIdx++));
      } else {
        leftFoldersCol.appendChild(createRedFolderButton(folder, leftIdx++));
      }
    });

    observeFolders();
  }

  function observeFolders() {
    const cards = document.querySelectorAll(".red-folder");
    if (folderObserver) folderObserver.disconnect();

    if (!("IntersectionObserver" in window)) {
      cards.forEach((card) => card.classList.add("is-visible"));
      return;
    }

    folderObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.15 }
    );

    cards.forEach((card) => folderObserver.observe(card));
  }

  // ---------------------------------------------------------
  // 4. LANDING POPUP INTERACTIONS & TRANSITION
  // ---------------------------------------------------------
  function spawnHeartBurst(originEl) {
    const rect = originEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    for (let i = 0; i < 12; i++) {
      const h = document.createElement("span");
      h.className = "burst-heart";
      h.textContent = i % 3 === 0 ? "✦" : "♥";
      h.style.left = `${cx}px`;
      h.style.top = `${cy}px`;

      const angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.3;
      const dist = 55 + Math.random() * 70;
      h.style.setProperty("--bx", `${Math.cos(angle) * dist}px`);
      h.style.setProperty("--by", `${Math.sin(angle) * dist - 18}px`);
      h.style.setProperty("--br", `${(Math.random() - 0.5) * 50}deg`);
      document.body.appendChild(h);

      setTimeout(() => h.remove(), 800);
    }
  }

  retroCloseBtn.addEventListener("click", () => {
    retroWindow.classList.remove("is-wiggling");
    void retroWindow.offsetWidth;
    retroWindow.classList.add("is-wiggling");

    retroToast.textContent = "Click the ♥ button first!";
    retroToast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      retroToast.classList.remove("is-visible");
    }, 2000);
  });

  openLetterBtn.addEventListener("click", () => {
    spawnHeartBurst(openLetterBtn);
    landingScreen.classList.add("is-exiting");
    document.body.classList.remove("is-landing");
    document.body.classList.add("is-main");

    mainScreen.classList.add("is-mounted");
    mainScreen.setAttribute("aria-hidden", "false");

    setTimeout(() => {
      landingScreen.classList.remove("is-active", "is-exiting");
      mainScreen.classList.add("is-active");
      window.scrollTo({ top: 0, behavior: "auto" });
      observeFolders();
    }, 360);
  });

  replayIntroBtn.addEventListener("click", () => {
    mainScreen.classList.remove("is-active");
    mainScreen.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-main");
    document.body.classList.add("is-landing");
    landingScreen.classList.add("is-active");

    setTimeout(() => {
      if (!mainScreen.classList.contains("is-active")) {
        mainScreen.classList.remove("is-mounted");
      }
    }, 650);
  });

  function resetEndingState() {
    if (!data.ending) return;
    endingScreen.classList.remove("is-revealed");
    endingMessage.textContent = data.ending.message;
    endingSubmessage.textContent = data.ending.submessage || "";
    endingConfirmBtn.classList.remove("is-confirmed");
  }

  function startTulipEnding() {
    endingScreen.classList.remove("is-revealed");
    if (typeof window.TulipBouquet3D === "function" && tulipCanvas) {
      if (tulipScene) {
        tulipScene.dispose();
        tulipScene = null;
      }
      tulipScene = window.TulipBouquet3D(tulipCanvas, {
        onComplete: function () {
          endingScreen.classList.add("is-revealed");
          setTimeout(() => spawnHeartBurst(endingMessage), 250);
        }
      });
    } else {
      setTimeout(() => {
        endingScreen.classList.add("is-revealed");
      }, 600);
    }
  }

  finishReadingBtn.addEventListener("click", () => {
    spawnHeartBurst(finishReadingBtn);
    resetEndingState();
    mainScreen.classList.remove("is-active");
    mainScreen.setAttribute("aria-hidden", "true");
    document.body.classList.remove("is-main");
    document.body.classList.add("is-landing");
    endingScreen.classList.add("is-active");
    endingScreen.setAttribute("aria-hidden", "false");

    startTulipEnding();

    setTimeout(() => {
      if (endingScreen.classList.contains("is-active")) {
        mainScreen.classList.remove("is-mounted");
      }
    }, 650);
  });

  endingReplayBtn.addEventListener("click", () => {
    endingScreen.classList.remove("is-revealed");
    if (tulipScene) {
      tulipScene.restart();
    } else {
      startTulipEnding();
    }
  });

  endingConfirmBtn.addEventListener("click", () => {
    spawnHeartBurst(endingConfirmBtn);
    setTimeout(() => spawnHeartBurst(endingMessage), 160);
    if (data.ending) {
      endingMessage.textContent = data.ending.confirmedMessage;
      endingSubmessage.textContent = data.ending.confirmedSubmessage || "";
      endingConfirmBtn.classList.add("is-confirmed");
    }
  });

  function returnToLetterFromEnding() {
    endingScreen.classList.add("is-exiting");
    endingScreen.classList.remove("is-revealed");
    document.body.classList.remove("is-landing");
    document.body.classList.add("is-main");

    mainScreen.classList.add("is-mounted");
    mainScreen.setAttribute("aria-hidden", "false");

    setTimeout(() => {
      endingScreen.classList.remove("is-active", "is-exiting");
      endingScreen.setAttribute("aria-hidden", "true");
      if (tulipScene) {
        tulipScene.dispose();
        tulipScene = null;
      }
      mainScreen.classList.add("is-active");
      window.scrollTo({ top: 0, behavior: "auto" });
      observeFolders();
    }, 360);
  }

  endingCloseBtn.addEventListener("click", returnToLetterFromEnding);
  endingBackBtn.addEventListener("click", returnToLetterFromEnding);

  // ---------------------------------------------------------
  // 5. FOLDER MODAL (Open & Close Photos)
  // ---------------------------------------------------------
  function openFolderModal(folder) {
    modalBadge.textContent = folder.number;
    modalTitle.textContent = folder.title;
    modalSubtitle.textContent = folder.subtitle;
    modalNote.textContent = folder.note || "";

    modalGrid.innerHTML = "";
    activeItems = getFolderItems(folder);
    modalGrid.classList.toggle("is-dense", activeItems.length > 4);

    activeItems.forEach((item, idx) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "polaroid-card";
      const tilt = idx % 2 === 0 ? -1.4 : 1.5;
      card.style.setProperty("--p-tilt", `${tilt}deg`);
      card.style.setProperty("--p-delay", `${idx * 75}ms`);

      const isVideo = isVideoItem(item);

      if (isVideo) {
        card.innerHTML = `
          <div class="polaroid-img-wrap">
            <video muted playsinline preload="metadata"></video>
            <span class="polaroid-type-tag">VIDEO</span>
            <span class="polaroid-play-badge" aria-hidden="true">▶</span>
          </div>
          <p class="polaroid-caption"></p>
          <span class="polaroid-date"></span>
        `;
        const video = card.querySelector("video");
        video.src = item.poster ? item.src : `${item.src}#t=0.1`;
        if (item.poster) video.poster = item.poster;
        if (item.pos) video.style.objectPosition = item.pos;
        card.setAttribute("aria-label", `Play video: ${item.caption || folder.title}`);
      } else {
        card.innerHTML = `
          <div class="polaroid-img-wrap">
            <img src="" alt="" loading="lazy" />
          </div>
          <p class="polaroid-caption"></p>
          <span class="polaroid-date"></span>
        `;
        const img = card.querySelector("img");
        img.src = item.src;
        img.alt = item.caption || folder.title;
        if (item.pos) img.style.objectPosition = item.pos;
      }

      card.querySelector(".polaroid-caption").textContent = item.caption || "";
      card.querySelector(".polaroid-date").textContent = item.date || "";

      card.addEventListener("click", () => openLightbox(idx));
      modalGrid.appendChild(card);
    });

    folderModal.classList.add("is-open");
    folderModal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    modalCloseBtn.focus();
  }

  function closeFolderModal() {
    folderModal.classList.remove("is-open");
    folderModal.setAttribute("aria-hidden", "true");
    if (!lightbox.classList.contains("is-open")) {
      document.body.style.overflow = "";
    }
  }

  modalCloseBtn.addEventListener("click", closeFolderModal);
  modalBackdrop.addEventListener("click", closeFolderModal);

  // ---------------------------------------------------------
  // 6. LIGHTBOX (Zoomed single photo / video view)
  // ---------------------------------------------------------
  function resetLightboxVideo() {
    lightboxVideo.pause();
    lightboxVideo.removeAttribute("src");
    lightboxVideo.removeAttribute("poster");
    lightboxVideo.load();
    lightboxVideo.hidden = true;
  }

  function updateLightbox() {
    const item = activeItems[activeItemIndex];
    if (!item) return;

    if (isVideoItem(item)) {
      lightboxImg.hidden = true;
      lightboxImg.src = "";
      lightboxVideo.hidden = false;
      lightboxVideo.src = item.src;
      if (item.poster) {
        lightboxVideo.poster = item.poster;
      } else {
        lightboxVideo.removeAttribute("poster");
      }
      lightboxVideo.load();
      lightboxVideo.play().catch(() => {});
    } else {
      resetLightboxVideo();
      lightboxImg.hidden = false;
      lightboxImg.src = item.src;
      lightboxImg.alt = item.caption || "Memory photo";
    }

    lightboxCaption.textContent = item.caption || "";
    lightboxDate.textContent = item.date || "";

    const showNav = activeItems.length > 1;
    lightboxPrev.style.display = showNav ? "grid" : "none";
    lightboxNext.style.display = showNav ? "grid" : "none";
  }

  function openLightbox(index) {
    activeItemIndex = index;
    updateLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    lightboxClose.focus();
  }

  function closeLightbox() {
    resetLightboxVideo();
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    if (!folderModal.classList.contains("is-open")) {
      document.body.style.overflow = "";
    }
  }

  function stepLightbox(delta) {
    if (!activeItems.length) return;
    activeItemIndex = (activeItemIndex + delta + activeItems.length) % activeItems.length;
    updateLightbox();
  }

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxBackdrop.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  lightboxNext.addEventListener("click", () => stepLightbox(1));

  document.addEventListener("keydown", (e) => {
    if (lightbox.classList.contains("is-open")) {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") stepLightbox(-1);
      if (e.key === "ArrowRight") stepLightbox(1);
      return;
    }

    if (folderModal.classList.contains("is-open") && e.key === "Escape") {
      closeFolderModal();
    }
  });

  // ---------------------------------------------------------
  // INIT
  // ---------------------------------------------------------
  document.body.classList.add("is-landing");
  populateContent();
  createParticles("landing-particles", "pink");
  createParticles("main-particles", "crimson");
  createParticles("ending-particles", "pink");
  renderFolders();
})();
