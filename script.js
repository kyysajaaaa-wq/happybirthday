/* =================================================================
   HAPPY BIRTHDAY WEBSITE — SCRIPT
   Semua bagian yang perlu kamu ubah ada di CONFIG di bawah ini. 💙
================================================================= */

/* =================== ⚙️ CONFIG — GANTI DI SINI ⚙️ =================== */
const CONFIG = {
  NAME: "Setia",                 // Nama orang yang diberi ucapan
  BIRTHDAY: "7 September",        // Format: "DD Month" (dipakai untuk countdown, tanpa tahun)
  BIRTHDAY_DISPLAY: "7 September", // Teks tanggal yang ditampilkan di kartu
  MUSIC: "music.mp3",             // Nama file musik (taruh di folder yang sama)
  SONG_NAME: "Song for you",          // Nama lagu yang tampil di music player

  // ---- LOGIN / LOCK SCREEN ----
  PASSCODE: "070909",               // Kode rahasia, angka saja. Contoh: "1402" (14 Feb) atau "14021999"
  PASSCODE_HINT: "Petunjuk: hadirmu di dunia (6 angka) 💙", // Petunjuk yang tampil di layar kunci
  MAX_ATTEMPTS_BEFORE_HINT: 2,    // Setelah salah sebanyak ini, petunjuk otomatis disorot
  REMEMBER_UNLOCK: false,          // true = tidak perlu masukkan kode lagi di kunjungan berikutnya (browser sama)
};
/* ======================================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------- Fill config into DOM ---------------- */
  document.getElementById('openingName').textContent = CONFIG.NAME;
  document.getElementById('heroName').textContent = CONFIG.NAME;
  document.getElementById('footerName').textContent = `Happy Birthday, ${CONFIG.NAME} ✨`;
  document.getElementById('countdownDate').textContent = CONFIG.BIRTHDAY_DISPLAY;
  document.getElementById('musicName').textContent = CONFIG.SONG_NAME;
  document.title = `Happy Birthday, ${CONFIG.NAME} 💙`;

  const bgMusic = document.getElementById('bgMusic');
  if (CONFIG.MUSIC) {
    bgMusic.setAttribute('src', CONFIG.MUSIC);
  }

  /* ---------------- Device detection ---------------- */
  const isTouchDevice = window.matchMedia('(hover: none), (pointer: coarse)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isLowPower = navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4;

  /* =================================================================
     LOCK SCREEN — numeric passcode login (e.g. tanggal lahir)
  ================================================================= */
  const lockScreen = document.getElementById('lockScreen');
  const lockForm = document.getElementById('lockForm');
  const lockInput = document.getElementById('lockInput');
  const lockDots = document.getElementById('lockDots');
  const lockHint = document.getElementById('lockHint');
  const lockError = document.getElementById('lockError');
  const lockContent = document.querySelector('.lock-content');
  const openingScreenEl = document.getElementById('openingScreen');

  const UNLOCK_KEY = 'bday_unlocked_v1';
  let wrongAttempts = 0;

  lockHint.textContent = CONFIG.PASSCODE_HINT;
  lockHint.style.opacity = '0.55';

  document.body.style.overflow = 'hidden'; // lock scroll while lock/opening screens are up

  // Build empty dots matching passcode length
  function renderDots(filledCount) {
    lockDots.innerHTML = '';
    const len = CONFIG.PASSCODE.length;
    for (let i = 0; i < len; i++) {
      const dot = document.createElement('span');
      dot.className = 'lock-dot' + (i < filledCount ? ' is-filled' : '');
      lockDots.appendChild(dot);
    }
  }
  renderDots(0);

  lockInput.addEventListener('input', () => {
    // numeric only
    lockInput.value = lockInput.value.replace(/[^0-9]/g, '');
    renderDots(lockInput.value.length);
    lockError.classList.remove('is-visible');
  });

  function unlockSite() {
    if (CONFIG.REMEMBER_UNLOCK) {
      try { localStorage.setItem(UNLOCK_KEY, '1'); } catch (e) { /* storage unavailable, ignore */ }
    }
    lockScreen.classList.add('is-closing');
    setTimeout(() => {
      lockScreen.classList.add('is-hidden');
      openingScreenEl.classList.remove('pre-lock');
    }, 900);
  }

  function rejectPasscode() {
    wrongAttempts++;
    lockError.classList.add('is-visible');
    lockContent.classList.add('is-shaking');
    setTimeout(() => lockContent.classList.remove('is-shaking'), 450);
    lockInput.value = '';
    renderDots(0);

    if (wrongAttempts >= CONFIG.MAX_ATTEMPTS_BEFORE_HINT) {
      lockHint.style.opacity = '1';
      lockHint.style.fontWeight = '600';
    }
  }

  lockForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (lockInput.value.trim() === CONFIG.PASSCODE.trim()) {
      unlockSite();
    } else {
      rejectPasscode();
    }
  });

  // Skip lock screen if already unlocked before on this device/browser
  let alreadyUnlocked = false;
  if (CONFIG.REMEMBER_UNLOCK) {
    try { alreadyUnlocked = localStorage.getItem(UNLOCK_KEY) === '1'; } catch (e) { /* ignore */ }
  }
  if (alreadyUnlocked) {
    lockScreen.classList.add('is-hidden');
    openingScreenEl.classList.remove('pre-lock');
  } else {
    // Focus input shortly after render so mobile keyboards behave well
    setTimeout(() => lockInput.focus({ preventScroll: true }), 400);
  }

  /* =================================================================
     RIPPLE EFFECT ON BUTTONS
  ================================================================= */
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.ripple');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const circle = document.createElement('span');
    const size = Math.max(rect.width, rect.height);
    circle.className = 'ripple-circle';
    circle.style.width = circle.style.height = `${size}px`;
    circle.style.left = `${e.clientX - rect.left - size / 2}px`;
    circle.style.top = `${e.clientY - rect.top - size / 2}px`;
    btn.appendChild(circle);
    setTimeout(() => circle.remove(), 650);
  });

  /* =================================================================
     OPENING SCREEN
  ================================================================= */
  const openingScreen = document.getElementById('openingScreen');
  const openGiftBtn = document.getElementById('openGiftBtn');
  const mainSite = document.getElementById('mainSite');
  const musicPlayer = document.getElementById('musicPlayer');
  const openingHearts = document.querySelector('.opening-hearts');

  // small floating hearts on opening screen
  spawnFloatingHearts(openingHearts, isLowPower ? 6 : 12);

  openGiftBtn.addEventListener('click', () => {
    openingScreen.classList.add('is-closing');
    burstHearts(document.body, 18);

    // Try to start music (user gesture present, so autoplay policy allows it)
    tryPlayMusic();

    setTimeout(() => {
      openingScreen.classList.add('is-hidden');
      mainSite.classList.add('is-visible');
      musicPlayer.classList.add('is-visible');
      document.body.style.overflow = 'auto';
      triggerRevealCheck();
    }, 900);
  }, { once: true });

  document.body.style.overflow = 'hidden'; // lock scroll until opened

  /* =================================================================
     PARTICLE CANVAS BACKGROUND (stars / tiny dots)
     Lightweight canvas, particle count scales down on low-power/mobile
  ================================================================= */
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  let canvasW, canvasH;

  function resizeCanvas() {
    canvasW = canvas.width = window.innerWidth;
    canvasH = canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', debounce(resizeCanvas, 200));

  function initParticles() {
    const count = prefersReducedMotion ? 0 : (isTouchDevice || isLowPower ? 22 : 40);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvasW,
      y: Math.random() * canvasH,
      r: Math.random() * 1.8 + 0.6,
      speed: Math.random() * 0.25 + 0.05,
      opacity: Math.random() * 0.5 + 0.2,
      twinkle: Math.random() * Math.PI * 2,
      pink: Math.random() < 0.25
    }));
  }
  initParticles();

  function animateParticles() {
    ctx.clearRect(0, 0, canvasW, canvasH);
    particles.forEach(p => {
      p.y -= p.speed;
      p.twinkle += 0.02;
      if (p.y < -10) { p.y = canvasH + 10; p.x = Math.random() * canvasW; }
      const alpha = p.opacity * (0.6 + 0.4 * Math.sin(p.twinkle));
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.pink ? `rgba(255,180,210,${alpha})` : `rgba(191,227,255,${alpha})`;
      ctx.fill();
    });
    requestAnimationFrame(animateParticles);
  }
  if (!prefersReducedMotion) requestAnimationFrame(animateParticles);

  /* =================================================================
     3D-STYLE FLOATING HEARTS IN HERO (CSS-based — light & dependency-free)
     Design note: instead of loading Three.js/WebGL (heavier, and risky on
     low-end phones), we simulate depth with layered CSS transforms,
     parallax and glow. This keeps things smooth on every device and
     never breaks if WebGL isn't available.
  ================================================================= */
  const heroHeartsWrap = document.getElementById('heroHearts3d');
  const heartEmojis = ['💙', '🩵', '💗', '✨', '⭐'];
  const heroHeartCount = prefersReducedMotion ? 0 : (isTouchDevice || isLowPower ? 5 : 9);
  for (let i = 0; i < heroHeartCount; i++) {
    const el = document.createElement('span');
    el.className = 'heart-3d';
    el.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
    el.style.left = `${Math.random() * 90}%`;
    el.style.top = `${Math.random() * 85}%`;
    el.style.animationDuration = `${6 + Math.random() * 6}s`;
    el.style.animationDelay = `${Math.random() * 4}s`;
    el.style.opacity = 0.3 + Math.random() * 0.35;
    heroHeartsWrap.appendChild(el);
  }

  /* Gentle parallax on desktop pointer move (disabled for touch) */
  if (!isTouchDevice && !prefersReducedMotion) {
    document.addEventListener('mousemove', throttle((e) => {
      const relX = (e.clientX / window.innerWidth - 0.5) * 2;
      const relY = (e.clientY / window.innerHeight - 0.5) * 2;
      heroHeartsWrap.style.transform = `translate(${relX * 8}px, ${relY * 8}px)`;
    }, 50));
  }

  /* =================================================================
     SCROLL REVEAL ANIMATIONS (Intersection Observer)
  ================================================================= */
  const revealTargets = document.querySelectorAll('.reveal');
  const heroLines = document.querySelectorAll('.reveal-line');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

  revealTargets.forEach(el => revealObserver.observe(el));

  function triggerRevealCheck() {
    // Reveal hero lines immediately with stagger once gift is opened
    heroLines.forEach((line, i) => {
      setTimeout(() => line.classList.add('is-visible'), 200 + i * 180);
    });
  }

  /* =================================================================
     NAVIGATION — mobile menu + smooth scroll + active link highlight
  ================================================================= */
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('is-open');
    navToggle.classList.toggle('is-open', isOpen);
    navToggle.setAttribute('aria-expanded', isOpen);
  });

  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
      navLinks.classList.remove('is-open');
      navToggle.classList.remove('is-open');
    });
  });

  document.getElementById('continueBtn').addEventListener('click', () => {
    document.getElementById('message').scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  });

  /* =================================================================
     "READ MORE" BIRTHDAY MESSAGE
  ================================================================= */
  const readMoreBtn = document.getElementById('readMoreBtn');
  const messageMore = document.getElementById('messageMore');
  readMoreBtn.addEventListener('click', () => {
    const isOpen = messageMore.classList.toggle('is-open');
    readMoreBtn.textContent = isOpen ? 'Show Less 💙' : 'Read More 💙';
  });

  /* =================================================================
     COUNTDOWN TO NEXT BIRTHDAY
  ================================================================= */
  function parseBirthdayMonthDay(str) {
    const months = ['january','february','march','april','may','june','july','august','september','october','november','december'];
    const parts = str.trim().split(/\s+/);
    let day, monthIdx;
    if (isNaN(parts[0])) {
      monthIdx = months.findIndex(m => m.startsWith(parts[0].toLowerCase()));
      day = parseInt(parts[1], 10);
    } else {
      day = parseInt(parts[0], 10);
      monthIdx = months.findIndex(m => m.startsWith(parts[1].toLowerCase()));
    }
    if (monthIdx === -1 || isNaN(day)) return null;
    return { day, monthIdx };
  }

  const bday = parseBirthdayMonthDay(CONFIG.BIRTHDAY);
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMinutes = document.getElementById('cdMinutes');
  const cdSeconds = document.getElementById('cdSeconds');
  const countdownLabel = document.getElementById('countdownLabel');
  const countdownGrid = document.getElementById('countdownGrid');

  function updateCountdown() {
    if (!bday) return;
    const now = new Date();
    let target = new Date(now.getFullYear(), bday.monthIdx, bday.day, 0, 0, 0);
    const todayIsBday = now.getMonth() === bday.monthIdx && now.getDate() === bday.day;

    if (todayIsBday) {
      countdownLabel.textContent = "Today is your day! 🎂💙";
      countdownGrid.style.display = 'none';
      return;
    }

    if (target < now) target = new Date(now.getFullYear() + 1, bday.monthIdx, bday.day);

    const diff = target - now;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    cdDays.textContent = String(days).padStart(2, '0');
    cdHours.textContent = String(hours).padStart(2, '0');
    cdMinutes.textContent = String(minutes).padStart(2, '0');
    cdSeconds.textContent = String(seconds).padStart(2, '0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* =================================================================
     BIRTHDAY CAKE — Make a Wish
  ================================================================= */
  const candleBtn = document.getElementById('candleBtn');
  const flame = document.getElementById('flame');
  const cakeEl = document.getElementById('cakeEl');
  const cakeCta = document.getElementById('cakeCta');
  const cakeResult = document.getElementById('cakeResult');
  let wishMade = false;

  candleBtn.addEventListener('click', () => {
    if (wishMade) return;
    wishMade = true;
    flame.classList.add('is-out');
    cakeCta.style.display = 'none';

    spawnSmoke(cakeEl);
    burstHearts(cakeEl.closest('.cake-wrap'), 10);
    burstConfettiAt(candleBtn, 14);

    cakeResult.textContent = 'semoga doa mu terkabul yaa.. ✨';
    cakeResult.classList.add('is-visible');
  });

  function spawnSmoke(container) {
    for (let i = 0; i < 4; i++) {
      const puff = document.createElement('span');
      puff.className = 'smoke';
      puff.style.left = `calc(50% + ${(Math.random() - 0.5) * 16}px)`;
      puff.style.top = '4px';
      puff.style.animationDelay = `${i * 0.12}s`;
      container.appendChild(puff);
      setTimeout(() => puff.remove(), 1800);
    }
  }

  /* =================================================================
     PHOTOBOOTH — live camera + decorated snapshot
  ================================================================= */
  const pbStage = document.getElementById('pbStage');
  const pbIdle = document.getElementById('pbIdle');
  const pbError = document.getElementById('pbError');
  const pbVideo = document.getElementById('pbVideo');
  const pbPhoto = document.getElementById('pbPhoto');
  const pbCanvas = document.getElementById('pbCanvas');
  const pbCountdown = document.getElementById('pbCountdown');
  const pbFlash = document.getElementById('pbFlash');
  const pbWatermark = document.getElementById('pbWatermark');
  const pbWatermarkName = document.getElementById('pbWatermarkName');
  const pbCloseBtn = document.getElementById('pbCloseBtn');
  const pbStartBtn = document.getElementById('pbStartBtn');
  const pbShotBtn = document.getElementById('pbShotBtn');
  const pbRetakeBtn = document.getElementById('pbRetakeBtn');
  const pbDownloadBtn = document.getElementById('pbDownloadBtn');
  const pbUploadStatus = document.getElementById('pbUploadStatus');

  pbWatermarkName.textContent = CONFIG.NAME;

  let pbStream = null;
  let pbCounting = false;

  function pbSetError(msg) {
    pbError.textContent = msg;
    pbError.classList.add('is-visible');
    pbIdle.classList.add('pb-hidden');
  }

  function pbClearError() {
    pbError.classList.remove('is-visible');
    pbError.textContent = '';
  }

  async function pbStartCamera() {
    pbClearError();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      pbSetError('Kamera tidak didukung di browser ini 🥺 Coba buka lewat Chrome/Safari terbaru.');
      return;
    }

    pbStartBtn.disabled = true;

    try {
      pbStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 540 } },
        audio: false
      });

      pbVideo.srcObject = pbStream;
      pbIdle.classList.add('pb-hidden');
      pbPhoto.classList.remove('is-active');
      pbVideo.classList.add('is-active');
      pbWatermark.classList.add('is-visible');
      pbCloseBtn.classList.add('is-visible');

      pbStartBtn.classList.add('pb-hidden');
      pbShotBtn.classList.remove('pb-hidden');
      pbRetakeBtn.classList.add('pb-hidden');
      pbDownloadBtn.classList.add('pb-hidden');
    } catch (err) {
      const denied = err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError');
      pbSetError(denied
        ? 'Izin kamera ditolak 🥺 Aktifkan izin kamera di pengaturan browser, lalu coba lagi.'
        : 'Kamera tidak ditemukan atau sedang dipakai aplikasi lain 🥺');
    } finally {
      pbStartBtn.disabled = false;
    }
  }

  function pbStopCamera() {
    if (pbStream) {
      pbStream.getTracks().forEach(t => t.stop());
      pbStream = null;
    }
    pbVideo.srcObject = null;
  }

  function pbResetToIdle() {
    pbStopCamera();
    pbCounting = false;
    pbCountdown.classList.remove('is-active');
    pbCountdown.innerHTML = '';
    pbVideo.classList.remove('is-active');
    pbPhoto.classList.remove('is-active');
    pbWatermark.classList.remove('is-visible');
    pbCloseBtn.classList.remove('is-visible');
    pbClearError();
    pbIdle.classList.remove('pb-hidden');

    pbStartBtn.classList.remove('pb-hidden');
    pbShotBtn.classList.add('pb-hidden');
    pbRetakeBtn.classList.add('pb-hidden');
    pbDownloadBtn.classList.add('pb-hidden');
  }

  function pbRunCountdown(onDone) {
    if (pbCounting) return;
    pbCounting = true;
    let n = 3;
    pbCountdown.classList.add('is-active');
    pbCountdown.innerHTML = `<span>${n}</span>`;

    const tick = setInterval(() => {
      n--;
      if (n > 0) {
        pbCountdown.innerHTML = `<span>${n}</span>`;
      } else {
        clearInterval(tick);
        pbCountdown.classList.remove('is-active');
        pbCountdown.innerHTML = '';
        pbCounting = false;
        onDone();
      }
    }, 700);
  }

  function pbDrawDecorations(ctx, w, h) {
    // soft gradient border frame
    const borderW = Math.max(w, h) * 0.035;
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, 'rgba(127,191,255,0.9)');
    grad.addColorStop(1, 'rgba(255,159,196,0.9)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = borderW;
    ctx.strokeRect(borderW / 2, borderW / 2, w - borderW, h - borderW);

    // corner stickers
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    const stickerSize = Math.round(h * 0.11);
    ctx.font = `${stickerSize}px sans-serif`;
    const pad = stickerSize * 0.9;
    ctx.save(); ctx.translate(pad, pad); ctx.rotate(-0.3); ctx.fillText('🩵', 0, 0); ctx.restore();
    ctx.save(); ctx.translate(w - pad, pad); ctx.rotate(0.3); ctx.fillText('🌸', 0, 0); ctx.restore();
    ctx.save(); ctx.translate(pad, h - pad); ctx.rotate(0.25); ctx.fillText('🌷', 0, 0); ctx.restore();
    ctx.save(); ctx.translate(w - pad, h - pad); ctx.rotate(-0.25); ctx.fillText('✨', 0, 0); ctx.restore();

    // bottom watermark bar
    const barH = Math.round(h * 0.13);
    ctx.fillStyle = 'rgba(39, 75, 107, 0.45)';
    ctx.fillRect(0, h - barH, w, barH);
    ctx.fillStyle = '#ffffff';
    ctx.font = `600 ${Math.round(barH * 0.42)}px 'Poppins', sans-serif`;
    ctx.fillText(`Happy Birthday, ${CONFIG.NAME} 💙`, w / 2, h - barH / 2 + 1);
  }

  function pbCapturePhoto() {
    const vw = pbVideo.videoWidth || 720;
    const vh = pbVideo.videoHeight || 540;

    pbCanvas.width = vw;
    pbCanvas.height = vh;
    const ctx = pbCanvas.getContext('2d');

    // draw mirrored video frame (matches the live preview)
    ctx.save();
    ctx.translate(vw, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(pbVideo, 0, 0, vw, vh);
    ctx.restore();

    pbDrawDecorations(ctx, vw, vh);

    const dataUrl = pbCanvas.toDataURL('image/png');
    pbPhoto.src = dataUrl;
    pbDownloadBtn.href = dataUrl;

    pbStopCamera();
    pbVideo.classList.remove('is-active');
    pbPhoto.classList.add('is-active');
    pbWatermark.classList.remove('is-visible'); // baked into the photo already

    pbShotBtn.classList.add('pb-hidden');
    pbRetakeBtn.classList.remove('pb-hidden');
    pbDownloadBtn.classList.remove('pb-hidden');

    pbFlash.classList.remove('is-flashing');
    void pbFlash.offsetWidth; // restart animation
    pbFlash.classList.add('is-flashing');

    burstHeartsAt(pbStage, pbStage.clientWidth / 2, pbStage.clientHeight / 2, 6);

    pbUploadToGallery();
  }

  function pbSetUploadStatus(text, isError) {
    pbUploadStatus.textContent = text;
    pbUploadStatus.classList.toggle('is-error', !!isError);
    pbUploadStatus.classList.toggle('is-visible', !!text);
  }

  function pbUploadToGallery() {
    pbSetUploadStatus('Menyimpan ke galeri…', false);

    pbCanvas.toBlob(async (blob) => {
      if (!blob) {
        pbSetUploadStatus('Foto tersimpan di perangkatmu, tapi gagal sinkron ke galeri.', true);
        return;
      }
      try {
        const form = new FormData();
        form.append('photo', blob, 'photobooth.jpg');

        const res = await fetch('/api/upload', { method: 'POST', body: form });
        const data = await res.json().catch(() => null);

        if (res.ok && data && data.ok) {
          pbSetUploadStatus('Tersimpan di galeri ✓', false);
        } else {
          pbSetUploadStatus('Foto tersimpan di perangkatmu, tapi gagal sinkron ke galeri.', true);
        }
      } catch (err) {
        pbSetUploadStatus('Foto tersimpan di perangkatmu, tapi gagal sinkron ke galeri.', true);
      }
    }, 'image/jpeg', 0.9);
  }

  pbStartBtn.addEventListener('click', pbStartCamera);

  pbShotBtn.addEventListener('click', () => {
    pbRunCountdown(pbCapturePhoto);
  });

  pbRetakeBtn.addEventListener('click', () => {
    pbPhoto.classList.remove('is-active');
    pbPhoto.src = '';
    pbSetUploadStatus('', false);
    pbStartCamera();
  });

  pbCloseBtn.addEventListener('click', pbResetToIdle);

  // Stop the camera if the user navigates away without closing manually
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && pbStream) pbStopCamera();
  });
  window.addEventListener('beforeunload', pbStopCamera);

  /* =================================================================
     SURPRISE MODAL
  ================================================================= */
  const surpriseBtn = document.getElementById('surpriseBtn');
  const surpriseModal = document.getElementById('surpriseModal');
  const closeModalBtn = document.getElementById('closeModalBtn');
  const modalConfetti = document.getElementById('modalConfetti');

  surpriseBtn.addEventListener('click', () => {
    surpriseModal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    burstConfettiAt(modalConfetti, 26);
    burstHearts(document.querySelector('.modal-card'), 8);
  });

  function closeModal() {
    surpriseModal.classList.remove('is-open');
    document.body.style.overflow = 'auto';
  }
  closeModalBtn.addEventListener('click', closeModal);
  surpriseModal.addEventListener('click', (e) => {
    if (e.target === surpriseModal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeModal(); closeEasterEgg(); }
  });

  /* =================================================================
     EASTER EGG — tap logo 5 times
  ================================================================= */
  const easterEggLogo = document.getElementById('easterEggLogo');
  const easterEgg = document.getElementById('easterEgg');
  let logoTaps = 0;
  let tapResetTimer = null;

  easterEggLogo.addEventListener('click', () => {
    logoTaps++;
    clearTimeout(tapResetTimer);
    tapResetTimer = setTimeout(() => (logoTaps = 0), 1800);

    if (logoTaps >= 5) {
      logoTaps = 0;
      easterEgg.classList.add('is-open');
      burstHearts(easterEgg, 22);
      setTimeout(closeEasterEgg, 2600);
    }
  });

  function closeEasterEgg() {
    easterEgg.classList.remove('is-open');
  }
  easterEgg.addEventListener('click', closeEasterEgg);

  /* =================================================================
     MUSIC PLAYER
  ================================================================= */
  const musicToggle = document.getElementById('musicToggle');
  const musicMute = document.getElementById('musicMute');
  const musicProgressTrack = document.getElementById('musicProgressTrack');
  const musicProgressFill = document.getElementById('musicProgressFill');
  const musicName = document.getElementById('musicName');
  let musicReady = true;

  bgMusic.addEventListener('error', () => {
    musicReady = false;
    musicName.textContent = 'Add music.mp3 to play';
    musicPlayer.classList.add('is-visible'); // still show, but inert-ish
  });

  function tryPlayMusic() {
    if (!musicReady) return;
    const playPromise = bgMusic.play();
    if (playPromise !== undefined) {
      playPromise.then(() => {
        musicPlayer.classList.add('is-playing');
        togglePlayIcon(true);
      }).catch(() => {
        // Autoplay blocked or file missing — user can press play manually
        musicPlayer.classList.remove('is-playing');
        togglePlayIcon(false);
      });
    }
  }

  function togglePlayIcon(playing) {
    document.getElementById('playIcon').style.display = playing ? 'none' : 'block';
    document.getElementById('pauseIcon').style.display = playing ? 'block' : 'none';
  }

  musicToggle.addEventListener('click', () => {
    if (!musicReady) return;
    if (bgMusic.paused) {
      tryPlayMusic();
    } else {
      bgMusic.pause();
      musicPlayer.classList.remove('is-playing');
      togglePlayIcon(false);
    }
  });

  musicMute.addEventListener('click', () => {
    bgMusic.muted = !bgMusic.muted;
    musicMute.textContent = bgMusic.muted ? '🔇' : '🔊';
  });

  bgMusic.addEventListener('timeupdate', () => {
    if (!bgMusic.duration) return;
    const pct = (bgMusic.currentTime / bgMusic.duration) * 100;
    musicProgressFill.style.width = `${pct}%`;
  });

  musicProgressTrack.addEventListener('click', (e) => {
    if (!bgMusic.duration) return;
    const rect = musicProgressTrack.getBoundingClientRect();
    const pct = (e.clientX - rect.left) / rect.width;
    bgMusic.currentTime = pct * bgMusic.duration;
  });

  /* =================================================================
     CUSTOM CURSOR (pointer devices only)
  ================================================================= */
  if (!isTouchDevice && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.body.classList.add('has-custom-cursor');
    const cursor = document.getElementById('customCursor');
    let lastTrail = 0;

    document.addEventListener('mousemove', (e) => {
      cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;

      const now = Date.now();
      if (!prefersReducedMotion && now - lastTrail > 60) {
        lastTrail = now;
        const trail = document.createElement('span');
        trail.className = 'cursor-trail';
        trail.style.left = `${e.clientX}px`;
        trail.style.top = `${e.clientY}px`;
        document.body.appendChild(trail);
        setTimeout(() => trail.remove(), 620);
      }
    });

    document.addEventListener('mouseleave', () => { cursor.style.opacity = '0'; });
    document.addEventListener('mouseenter', () => { cursor.style.opacity = '0.9'; });
  }

  /* =================================================================
     UTILITY: floating hearts / confetti generators
  ================================================================= */
  function spawnFloatingHearts(container, count) {
    if (!container || prefersReducedMotion) return;
    for (let i = 0; i < count; i++) {
      const h = document.createElement('span');
      h.className = 'floating-heart';
      h.textContent = Math.random() < 0.7 ? '💙' : '✨';
      h.style.left = `${Math.random() * 100}%`;
      h.style.bottom = `-5%`;
      h.style.setProperty('--drift', `${(Math.random() - 0.5) * 120}px`);
      h.style.animationDuration = `${6 + Math.random() * 6}s`;
      h.style.animationDelay = `${Math.random() * 5}s`;
      container.appendChild(h);
    }
  }

  function burstHearts(container, count) {
    if (!container || prefersReducedMotion) return;
    const rect = container.getBoundingClientRect ? container.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };
    for (let i = 0; i < count; i++) {
      const h = document.createElement('span');
      h.className = 'floating-heart';
      h.style.position = container === document.body ? 'fixed' : 'absolute';
      h.textContent = ['💙', '🩵', '💗', '✨'][Math.floor(Math.random() * 4)];
      h.style.left = `${Math.random() * 100}%`;
      h.style.bottom = '0%';
      h.style.setProperty('--drift', `${(Math.random() - 0.5) * 160}px`);
      h.style.animationDuration = `${2.2 + Math.random() * 1.8}s`;
      h.style.animationDelay = `${Math.random() * 0.4}s`;
      container.appendChild(h);
      setTimeout(() => h.remove(), 4200);
    }
  }

  function burstHeartsAt(container, x, y, count) {
    if (!container || prefersReducedMotion) return;
    for (let i = 0; i < count; i++) {
      const h = document.createElement('span');
      h.className = 'floating-heart';
      h.style.position = 'absolute';
      h.textContent = '💙';
      h.style.left = `${x}px`;
      h.style.bottom = `${container.clientHeight - y}px`;
      h.style.setProperty('--drift', `${(Math.random() - 0.5) * 80}px`);
      h.style.animationDuration = '1.4s';
      container.appendChild(h);
      setTimeout(() => h.remove(), 1600);
    }
  }

  const confettiColors = ['#7FBFFF', '#BFE3FF', '#FFC9DE', '#FFFFFF', '#3E7CC2'];

  function burstConfettiAt(container, count) {
    if (!container || prefersReducedMotion) return;
    for (let i = 0; i < count; i++) {
      const c = document.createElement('span');
      c.className = 'confetti-piece';
      c.style.left = `${Math.random() * 100}%`;
      c.style.background = confettiColors[Math.floor(Math.random() * confettiColors.length)];
      c.style.animationDuration = `${1.2 + Math.random() * 1}s`;
      c.style.animationDelay = `${Math.random() * 0.3}s`;
      container.appendChild(c);
      setTimeout(() => c.remove(), 2400);
    }
  }

  /* =================================================================
     UTILITY: debounce / throttle
  ================================================================= */
  function debounce(fn, wait) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
  }
  function throttle(fn, wait) {
    let last = 0;
    return (...args) => {
      const now = Date.now();
      if (now - last >= wait) { last = now; fn(...args); }
    };
  }

}); // DOMContentLoaded
