const SS_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRVPEOB6hYheFOpY542K8yXu_5AVdZMV5nO-v5Gph-I4wJZJHDgmEi7uNJhN2DI0g/pub?gid=546730745&single=true&output=csv";
const KHOTBAH_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRVPEOB6hYheFOpY542K8yXu_5AVdZMV5nO-v5Gph-I4wJZJHDgmEi7uNJhN2DI0g/pub?gid=382933480&single=true&output=csv";

function escapeHTML(str) {
  return String(str).replace(/[&<>"']/g, m => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[m]));
}

function parseCSV(text) {
  let rows = [], row = [], cell = '', inQ = false;
  for (let i = 0; i < text.length; i++) {
    let c = text[i], n = text[i + 1];
    if (c === '"') {
      if (inQ && n === '"') { cell += '"'; i++; }
      else { inQ = !inQ; }
    } else if (c === ',' && !inQ) {
      row.push(cell.trim());
      cell = '';
    } else if ((c === '\n' || c === '\r') && !inQ) {
      if (c === '\r' && n === '\n') i++;
      row.push(cell.trim());
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += c;
    }
  }
  if (cell || row.length) {
    row.push(cell.trim());
    rows.push(row);
  }
  return rows;
}

function parseSmartDate(dayStr, monthStr, fallbackYear) {
  const dayMatch = (dayStr || "").match(/\d+/);
  const cleanDay = dayMatch ? parseInt(dayMatch[0], 10) : 1;
  const yearMatch = ((monthStr || "") + " " + (dayStr || "")).match(/\b(20\d{2})\b/);
  const year = yearMatch ? parseInt(yearMatch[1], 10) : (fallbackYear || new Date().getFullYear());

  let month = 6;
  const mText = (monthStr || "").toUpperCase();
  if (mText.includes('JAN')) month = 0;
  else if (mText.includes('FEB')) month = 1;
  else if (mText.includes('MAC') || mText.includes('MAR')) month = 2;
  else if (mText.includes('APR')) month = 3;
  else if (mText.includes('MEI') || mText.includes('MAY')) month = 4;
  else if (mText.includes('JUN')) month = 5;
  else if (mText.includes('JUL')) month = 6;
  else if (mText.includes('OGO') || mText.includes('AUG')) month = 7;
  else if (mText.includes('SEP')) month = 8;
  else if (mText.includes('OKT') || mText.includes('OCT')) month = 9;
  else if (mText.includes('NOV')) month = 10;
  else if (mText.includes('DIS') || mText.includes('DEC')) month = 11;

  return new Date(year, month, cleanDay);
}

/* Mobile Navigation & Active Link */
(function initNav() {
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => navLinks.classList.toggle("active"));
    navLinks.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => navLinks.classList.remove("active"));
    });

    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    navLinks.querySelectorAll("a").forEach(link => {
      const href = link.getAttribute("href");
      if (href === currentPage) link.classList.add("active");
    });
  }
})();

/* Scroll Fade Animation */
function checkFade() {
  const triggerBottom = window.innerHeight * 0.85;
  document.querySelectorAll('.fade:not(.show)').forEach(el => {
    if (el.getBoundingClientRect().top < triggerBottom) el.classList.add('show');
  });
}
window.addEventListener('scroll', checkFade);
window.addEventListener('load', checkFade);

/* Background Music with Floating Toggle */
(function initAudio() {
  const bgMusic = document.getElementById('bg-music');
  if (!bgMusic) return;

  let userMuted = sessionStorage.getItem('musicMuted') === 'true';
  const savedTime = sessionStorage.getItem('musicTime');
  const parsedTime = savedTime !== null ? parseFloat(savedTime) : NaN;
  if (!isNaN(parsedTime)) {
    const restoreTime = () => { bgMusic.currentTime = parsedTime; };
    if (bgMusic.readyState >= 1) restoreTime();
    else bgMusic.addEventListener('loadedmetadata', restoreTime, { once: true });
  }

  bgMusic.addEventListener('timeupdate', () => {
    sessionStorage.setItem('musicTime', bgMusic.currentTime);
  });

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'music-toggle-btn';
  btn.setAttribute('aria-label', 'Kawal Muzik Latar');
  document.body.appendChild(btn);

  function updateBtn() {
    const isOff = userMuted || bgMusic.paused;
    btn.classList.toggle('muted', isOff);
    btn.innerHTML = isOff
      ? '<i class="fas fa-volume-mute"></i>'
      : '<i class="fas fa-volume-up"></i>';
    btn.title = isOff ? 'Mainkan Muzik Latar' : 'Hentikan Muzik Latar';
  }

  if (!userMuted) {
    const pp = bgMusic.play();
    if (pp !== undefined) pp.then(updateBtn).catch(updateBtn);
  } else {
    bgMusic.pause();
    updateBtn();
  }

  bgMusic.addEventListener('play', updateBtn);
  bgMusic.addEventListener('pause', updateBtn);

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (bgMusic.paused || userMuted) {
      userMuted = false;
      sessionStorage.setItem('musicMuted', 'false');
      bgMusic.play().catch(() => {});
    } else {
      userMuted = true;
      sessionStorage.setItem('musicMuted', 'true');
      bgMusic.pause();
    }
    updateBtn();
  });

  document.addEventListener('click', () => {
    if (!userMuted && bgMusic.paused) {
      bgMusic.play().catch(() => {});
    }
  });
})();
