(function () {
  "use strict";

  const LANG_KEY = "ucom-keygen-lang";
  const THEME_KEY = "ucom-keygen-theme";
  const SUPPORTED_LANGS = ["en", "ru", "hy"];

  const TRANSLATIONS = {
    en: {
      metaDescription: "Generate the admin password for your Ucom ONT terminal from its serial number, entirely in your browser.",
      tagline: "Generate the administrator password for your Ucom ONT terminal from its serial number.",
      serialLabel: "Serial number",
      placeholder: "CIGG123456ab",
      generate: "Generate password",
      hint: "The serial number must start with CIGG.",
      errorInvalid: "Invalid serial number",
      resultTitle: "Admin credentials",
      resultNote: "Sign in to your ONT admin panel with these credentials.",
      username: "Username",
      password: "Password",
      copy: "Copy",
      copied: "Copied",
      copyAria: "Copy {field}",
      language: "Language",
      themeDark: "Switch to dark theme",
      themeLight: "Switch to light theme",
      playMusic: "Play music",
      pauseMusic: "Pause music",
      privacy: "All calculations run locally in your browser. Your serial number never leaves this device.",
      toastCopied: "Copied to clipboard",
      toastCopyFailed: "Could not copy",
    },
    ru: {
      metaDescription: "Сгенерируйте пароль администратора для терминала Ucom ONT по серийному номеру — прямо в браузере.",
      tagline: "Сгенерируйте пароль администратора для вашего терминала Ucom ONT по серийному номеру.",
      serialLabel: "Серийный номер",
      placeholder: "CIGG123456ab",
      generate: "Сгенерировать пароль",
      hint: "Серийный номер должен начинаться с CIGG.",
      errorInvalid: "Неверный серийный номер",
      resultTitle: "Данные администратора",
      resultNote: "Войдите в панель администратора ONT с этими данными.",
      username: "Имя пользователя",
      password: "Пароль",
      copy: "Копировать",
      copied: "Скопировано",
      copyAria: "Копировать: {field}",
      language: "Язык",
      themeDark: "Включить тёмную тему",
      themeLight: "Включить светлую тему",
      playMusic: "Включить музыку",
      pauseMusic: "Поставить на паузу",
      privacy: "Все вычисления выполняются локально в вашем браузере. Серийный номер никуда не отправляется.",
      toastCopied: "Скопировано в буфер обмена",
      toastCopyFailed: "Не удалось скопировать",
    },
    hy: {
      metaDescription: "Ստեղծեք Ucom ONT տերմինալի ադմինիստրատորի գաղտնաբառը սերիական համարից՝ ուղղակիորեն ձեր զննարկիչում։",
      tagline: "Ստեղծեք ադմինիստրատորի գաղտնաբառը ձեր Ucom ONT տերմինալի սերիական համարից։",
      serialLabel: "Սերիական համար",
      placeholder: "CIGG123456ab",
      generate: "Ստեղծել գաղտնաբառ",
      hint: "Սերիական համարը պետք է սկսվի CIGG-ով։",
      errorInvalid: "Անվավեր սերիական համար",
      resultTitle: "Ադմինիստրատորի մուտքի տվյալներ",
      resultNote: "Մուտք գործեք ձեր ONT-ի ադմինիստրատորի վահանակ՝ օգտագործելով այս տվյալները։",
      username: "Օգտանուն",
      password: "Գաղտնաբառ",
      copy: "Պատճենել",
      copied: "Պատճենվեց",
      copyAria: "Պատճենել՝ {field}",
      language: "Լեզու",
      themeDark: "Միացնել մուգ թեման",
      themeLight: "Միացնել բաց թեման",
      playMusic: "Միացնել երաժշտությունը",
      pauseMusic: "Դադարեցնել երաժշտությունը",
      privacy: "Բոլոր հաշվարկները կատարվում են ձեր զննարկիչում։ Սերիական համարը ոչ մի տեղ չի ուղարկվում։",
      toastCopied: "Պատճենվեց",
      toastCopyFailed: "Չհաջողվեց պատճենել",
    },
  };

  const form = document.getElementById("keygen-form");
  const serialInput = document.getElementById("serial");
  const errorElement = document.getElementById("serial-error");
  const resultElement = document.getElementById("result");
  const usernameOutput = document.getElementById("username-output");
  const passwordOutput = document.getElementById("password-output");
  const toastElement = document.getElementById("toast");
  const themeToggle = document.getElementById("theme-toggle");
  const keygenAudio = document.getElementById("keygen-audio");
  const audioToggle = document.getElementById("audio-toggle");
  const metaDescription = document.querySelector('meta[name="description"]');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  const languageButtons = Array.from(document.querySelectorAll("[data-lang]"));
  const copyButtons = Array.from(document.querySelectorAll("[data-copy-target]"));

  const copyTimers = new Map();
  let currentLang = "en";
  let toastTimer = 0;
  let audioEasterEggArmed = true;

  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      // Storage can be unavailable when the page is opened from a file.
    }
  }

  function t(key) {
    const dictionary = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
    return dictionary[key] || TRANSLATIONS.en[key] || key;
  }

  function detectLanguage() {
    const stored = readStorage(LANG_KEY);
    if (SUPPORTED_LANGS.includes(stored)) {
      return stored;
    }

    const candidates = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : [navigator.language];

    for (const candidate of candidates) {
      const base = String(candidate || "").toLowerCase().split("-")[0];
      if (SUPPORTED_LANGS.includes(base)) {
        return base;
      }
    }

    return "en";
  }

  function currentTheme() {
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  }

  function syncThemeColor() {
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", currentTheme() === "dark" ? "#080d18" : "#f4f7fb");
    }
  }

  function updateThemeButton() {
    const nextThemeKey = currentTheme() === "dark" ? "themeLight" : "themeDark";
    themeToggle.setAttribute("aria-label", t(nextThemeKey));
    themeToggle.setAttribute("title", t(nextThemeKey));
  }

  function updateAudioButton() {
    const isPlaying = !keygenAudio.paused && !keygenAudio.ended;
    audioToggle.classList.toggle("is-playing", isPlaying);
    const label = t(isPlaying ? "pauseMusic" : "playMusic");
    audioToggle.setAttribute("aria-label", label);
    audioToggle.setAttribute("title", label);
  }

  function playKeygenAudio() {
    if (keygenAudio.ended) {
      keygenAudio.currentTime = 0;
    }
    const playback = keygenAudio.play();
    if (playback && typeof playback.catch === "function") {
      playback.catch(() => updateAudioButton());
    }
  }

  function setTheme(theme, persist) {
    document.documentElement.dataset.theme = theme === "dark" ? "dark" : "light";
    if (persist) {
      writeStorage(THEME_KEY, theme);
    }
    syncThemeColor();
    updateThemeButton();
  }

  function updateCopyLabels() {
    copyButtons.forEach((button) => {
      const fieldKey = button.dataset.copyTarget === "password-output" ? "password" : "username";
      const label = `${t("copy")} — ${t(fieldKey)}`;
      button.setAttribute("aria-label", label);
      button.setAttribute("title", label);
    });
  }

  function applyLanguage(lang, persist) {
    currentLang = SUPPORTED_LANGS.includes(lang) ? lang : "en";
    document.documentElement.lang = currentLang;

    if (persist) {
      writeStorage(LANG_KEY, currentLang);
    }

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      element.textContent = t(element.dataset.i18n);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      element.setAttribute("placeholder", t(element.dataset.i18nPlaceholder));
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
      element.setAttribute("aria-label", t(element.dataset.i18nAria));
    });

    languageButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.lang === currentLang));
    });

    if (metaDescription) {
      metaDescription.setAttribute("content", t("metaDescription"));
    }

    copyButtons.forEach((button) => {
      const timer = copyTimers.get(button);
      if (timer) {
        clearTimeout(timer);
        copyTimers.delete(button);
      }
      button.classList.remove("copied");
      const label = button.querySelector("[data-i18n]");
      if (label) {
        label.textContent = t("copy");
      }
    });

    updateCopyLabels();
    updateThemeButton();
    updateAudioButton();
    syncThemeColor();
  }

  function showToast(message) {
    toastElement.textContent = message;
    toastElement.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastElement.classList.remove("show");
    }, 1800);
  }

  async function copyText(text) {
    if (!text) {
      return false;
    }

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (error) {
      // Fall through to the selection-based fallback.
    }

    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-1000px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      area.setSelectionRange(0, area.value.length);
      const copied = document.execCommand("copy");
      area.remove();
      return copied;
    } catch (error) {
      return false;
    }
  }

  languageButtons.forEach((button) => {
    button.addEventListener("click", () => {
      applyLanguage(button.dataset.lang, true);
    });
  });

  themeToggle.addEventListener("click", () => {
    setTheme(currentTheme() === "dark" ? "light" : "dark", true);
  });

  audioToggle.addEventListener("click", () => {
    if (keygenAudio.paused) {
      playKeygenAudio();
    } else {
      keygenAudio.pause();
    }
  });

  keygenAudio.addEventListener("play", updateAudioButton);
  keygenAudio.addEventListener("pause", updateAudioButton);
  keygenAudio.addEventListener("ended", updateAudioButton);

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const serial = serialInput.value.trim();
    serialInput.value = serial;

    if (!UcomKeygen.isValidSerial(serial)) {
      resultElement.hidden = true;
      passwordOutput.textContent = "";
      serialInput.setAttribute("aria-invalid", "true");
      errorElement.hidden = false;
      serialInput.focus();
      return;
    }

    serialInput.removeAttribute("aria-invalid");
    errorElement.hidden = true;

    usernameOutput.textContent = "admin";
    passwordOutput.textContent = UcomKeygen.generatePassword(serial);
    resultElement.hidden = false;
  });

  serialInput.addEventListener("input", () => {
    if (serialInput.hasAttribute("aria-invalid")) {
      serialInput.removeAttribute("aria-invalid");
    }
    errorElement.hidden = true;
    if (!resultElement.hidden) {
      resultElement.hidden = true;
      passwordOutput.textContent = "";
    }

    if (serialInput.value.trim() === "1337") {
      if (audioEasterEggArmed) {
        audioEasterEggArmed = false;
        audioToggle.hidden = false;
        updateAudioButton();
        playKeygenAudio();
      }
    } else {
      audioEasterEggArmed = true;
    }
  });

  copyButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      const target = document.getElementById(button.dataset.copyTarget);
      if (!target) {
        return;
      }

      const copied = await copyText(target.textContent);
      showToast(copied ? t("toastCopied") : t("toastCopyFailed"));

      if (!copied) {
        return;
      }

      const label = button.querySelector("[data-i18n]");
      button.classList.add("copied");
      if (label) {
        label.textContent = t("copied");
      }

      const existingTimer = copyTimers.get(button);
      if (existingTimer) {
        clearTimeout(existingTimer);
      }

      const timer = window.setTimeout(() => {
        button.classList.remove("copied");
        if (label) {
          label.textContent = t("copy");
        }
        copyTimers.delete(button);
      }, 1600);
      copyTimers.set(button, timer);
    });
  });

  if (window.matchMedia) {
    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSchemeChange = (event) => {
      if (!readStorage(THEME_KEY)) {
        setTheme(event.matches ? "dark" : "light", false);
      }
    };

    if (typeof colorScheme.addEventListener === "function") {
      colorScheme.addEventListener("change", handleSchemeChange);
    } else if (typeof colorScheme.addListener === "function") {
      colorScheme.addListener(handleSchemeChange);
    }
  }

  applyLanguage(detectLanguage(), false);
})();
