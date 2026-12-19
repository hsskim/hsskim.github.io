const root = document.documentElement;
const theme = document.querySelector("#theme");
const system = matchMedia("(prefers-color-scheme: dark)");
const languages = document.querySelectorAll(".langs button");
const description = document.querySelector("meta[name=description]");
const koreanDescription = description.content;
const originalTitle = document.title;
const copy = [...document.querySelectorAll("[data-en], [data-alt]")].map(
  (node) => ({
    node,
    key: node.dataset.alt ? "alt" : "textContent",
    ko: node.dataset.alt ? node.alt : node.textContent,
    en: node.dataset.alt || node.dataset.en,
  }),
);

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function save(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* Keep session controls usable */
  }
}

let preference = read("theme");
function renderTheme() {
  const dark = preference ? preference === "dark" : system.matches;
  root.dataset.theme = dark ? "dark" : "light";
  theme.ariaLabel =
    root.lang === "ko"
      ? dark
        ? "라이트 모드"
        : "다크 모드"
      : dark
        ? "Light mode"
        : "Dark mode";
}

function renderLanguage(lang) {
  root.lang = lang;
  for (const item of copy) item.node[item.key] = item[lang];
  for (const button of languages)
    button.setAttribute("aria-pressed", button.lang === lang);
  document.title = lang === "ko" ? originalTitle : "Heesung Kim · hsskim";
  description.content =
    lang === "ko"
      ? koreanDescription
      : "Apps and games I built with AI and what I learned along the way. By Heesung Kim.";
  renderTheme();
}

theme.onclick = () => {
  preference = root.dataset.theme === "dark" ? "light" : "dark";
  save("theme", preference);
  renderTheme();
};
system.addEventListener("change", renderTheme);
for (const button of languages)
  button.onclick = () => {
    save("language", button.lang);
    renderLanguage(button.lang);
  };
renderLanguage(read("language") === "en" ? "en" : "ko");

const dueySignup = document.querySelector("#duey-signup");
const dueySignupOpen = document.querySelector("#duey-signup-open");
const dueySignupEmail = document.querySelector("#duey-signup-email");

dueySignupOpen.onclick = () => {
  dueySignup.showModal();
  dueySignupEmail.focus();
};
dueySignup.querySelector(".duey-signup-close").onclick = () => dueySignup.close();
dueySignup.addEventListener("close", () => dueySignupOpen.focus({ preventScroll: true }));

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function playPromo(video) {
  video.play().catch(() => {
    // The play button remains available if the browser blocks autoplay.
  });
}

const enteredPromos = new WeakSet();
const promoObserver = new IntersectionObserver(
  (entries) => {
    for (const { target: video, intersectionRatio } of entries) {
      if (intersectionRatio === 0) {
        video.pause();
        enteredPromos.delete(video);
      } else if (intersectionRatio >= 0.5 && !enteredPromos.has(video)) {
        enteredPromos.add(video);
        if (!reducedMotion.matches && video.paused) {
          video.muted = true;
          playPromo(video);
        }
      }
    }
  },
  { threshold: [0, 0.5] },
);
for (const player of document.querySelectorAll(".promo-player")) {
  const video = player.querySelector("video");
  const actions = player.querySelector(".promo-actions");
  const playButton = player.querySelector(".promo-play");
  const [playIcon, pauseIcon] = playButton.children;
  const progress = player.querySelector(".promo-progress");

  function syncPlayback() {
    const playing = !video.paused && !video.ended;
    playIcon.hidden = playing;
    pauseIcon.hidden = !playing;
  }

  function syncProgress() {
    const ready = Number.isFinite(video.duration) && video.duration > 0;
    progress.disabled = !ready || !video.seekable.length ||
      video.seekable.end(video.seekable.length - 1) === video.seekable.start(0);
    progress.value = ready ? (video.currentTime / video.duration) * 100 : 0;
    progress.style.setProperty("--played", `${progress.value}%`);
  }

  playButton.onclick = () => {
    if (video.paused || video.ended) {
      playPromo(video);
    } else {
      video.pause();
    }
  };
  progress.oninput = () => {
    video.currentTime = (progress.valueAsNumber / 100) * video.duration;
    syncProgress();
  };

  for (const event of ["play", "pause", "ended"]) {
    video.addEventListener(event, syncPlayback);
  }
  for (const event of ["durationchange", "progress", "timeupdate"]) {
    video.addEventListener(event, syncProgress);
  }

  syncPlayback();
  syncProgress();
  actions.hidden = false;
  progress.hidden = false;
  video.controls = false;
  promoObserver.observe(video);
}

const burgerPromo = document.querySelector("#burger-promo");
const soundToggle = document.querySelector(".promo-sound");
const [enableSound, disableSound] = soundToggle.children;

function syncPromoSound() {
  const silent = burgerPromo.muted || burgerPromo.volume === 0;
  enableSound.hidden = !silent;
  disableSound.hidden = silent;
}

soundToggle.onclick = () => {
  const silent = burgerPromo.muted || burgerPromo.volume === 0;
  if (burgerPromo.volume === 0) burgerPromo.volume = 1;
  burgerPromo.muted = !silent;
  syncPromoSound();
};
burgerPromo.addEventListener("volumechange", syncPromoSound);
syncPromoSound();

const meals = [
  ["김밥", "Gimbap"],
  ["피자", "Pizza"],
  ["쌀국수", "Pho"],
  ["초밥", "Sushi"],
  ["파스타", "Pasta"],
  ["타코", "Tacos"],
];
const result = document.querySelector(".example strong span");
const resultCopy = copy.find(({ node }) => node === result);
const die = document.querySelector(".example img");
document.querySelector("#roll").onclick = () => {
  const [ko, en] = meals[Math.floor(Math.random() * meals.length)];
  resultCopy.ko = ko;
  resultCopy.en = en;
  result.textContent = resultCopy[root.lang];
  if (!reducedMotion.matches)
    die.animate(
      [
        { transform: "rotate(10deg)" },
        { transform: "translateY(-14px) rotate(-18deg)" },
        { transform: "rotate(10deg)" },
      ],
      { duration: 360, easing: "ease-in-out" },
    );
};
