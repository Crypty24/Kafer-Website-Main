const i18nUrl = "i18n.json";
let dict = null;
let current = localStorage.getItem("lang") || "fr";

function applyLang(lang){
  current = lang;
  localStorage.setItem("lang", lang);
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-i18n]").forEach(el=>{
    const k = el.getAttribute("data-i18n");
    const v = dict?.[lang]?.[k];
    if(v) {
      if (Array.isArray(v)) {
        el.innerHTML = v.map(item => `<li>• ${item}</li>`).join("");
      } else {
        el.textContent = v;
      }
    }
  });
  const sw = document.getElementById("langSwitch");
  if(sw){
    sw.classList.toggle("fr", lang === "fr");
    sw.classList.toggle("en", lang === "en");
  }
}

fetch(i18nUrl).then(r=>r.json()).then(j=>{
  dict = j;
  applyLang(current);
});

const langSwitch = document.getElementById("langSwitch");
let langStartX = 0;

if (langSwitch) {
  langSwitch.addEventListener("click", () => {
    const newLang = current === "fr" ? "en" : "fr";
    applyLang(newLang);
  });

  // Touch swipe for language switch
  langSwitch.addEventListener("touchstart", (e) => {
    langStartX = e.touches[0].clientX;
  }, { passive: true });

  langSwitch.addEventListener("touchend", (e) => {
    const endX = e.changedTouches[0].clientX;
    const deltaX = endX - langStartX;
    if (Math.abs(deltaX) > 15) {
      const targetLang = deltaX > 0 ? "en" : "fr";
      if (targetLang !== current) applyLang(targetLang);
    }
  });

  // Mouse drag for language switch
  langSwitch.addEventListener("mousedown", (e) => {
    const startX = e.clientX;
    const onMouseUp = (upEvent) => {
      const deltaX = upEvent.clientX - startX;
      if (Math.abs(deltaX) > 15) {
        const targetLang = deltaX > 0 ? "en" : "fr";
        if (targetLang !== current) applyLang(targetLang);
      }
      document.removeEventListener("mouseup", onMouseUp);
    };
    document.addEventListener("mouseup", onMouseUp);
  });
}

// Mobile Menu Toggle
const hamburger = document.getElementById('hamburgerBtn');
const menu = document.getElementById('navMenu');

if (hamburger && menu) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    menu.classList.toggle('open');
    document.body.classList.toggle('menu-open');
  });

  // Close menu when clicking on a link (mobile)
  document.querySelectorAll('.menu a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      menu.classList.remove('open');
      document.body.classList.remove('menu-open');
    });
  });

  // Swipe to close mobile menu
  let menuStartX = 0;
  menu.addEventListener("touchstart", (e) => {
    menuStartX = e.touches[0].clientX;
  }, { passive: true });

  menu.addEventListener("touchend", (e) => {
    const endX = e.changedTouches[0].clientX;
    const deltaX = endX - menuStartX;
    // Swipe right (deltaX > 50) to close menu
    if (deltaX > 50 && menu.classList.contains("open")) {
      hamburger.classList.remove("open");
      menu.classList.remove("open");
      document.body.classList.remove('menu-open');
    }
  });
}

// Accordion Logic
document.querySelectorAll('.accordion-header').forEach(header => {
  header.addEventListener('click', () => {
    const accordionItem = header.parentElement;
    accordionItem.classList.toggle('active');
  });
});

// Scroll Reveal Header
const header = document.querySelector('header');
let lastScrollY = window.scrollY;

if (header) {
  window.addEventListener('scroll', () => {
    if (window.scrollY > lastScrollY && window.scrollY > 80) {
      // Scrolling down
      header.classList.add('nav-hidden');
      if (menu && menu.classList.contains('open')) {
        if (hamburger) hamburger.classList.remove('open');
        menu.classList.remove('open');
        document.body.classList.remove('menu-open');
      }
    } else {
      // Scrolling up
      header.classList.remove('nav-hidden');
    }
    lastScrollY = window.scrollY;
  });
}
