if (typeof tailwind !== 'undefined') {
  tailwind.config = {
    darkMode: 'class',
    theme: {
      extend: {
        fontFamily: {
          sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        },
      },
    },
  };
}

(function () {
  document.documentElement.classList.add('reveal-ready');
  try {
    var savedTheme = localStorage.getItem('memarsx_theme');
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    var savedLang = localStorage.getItem('memarsx_lang');
    if (savedLang === 'id' || savedLang === 'en') {
      document.documentElement.lang = savedLang;
    }
  } catch (e) {
    /* Ignore storage access errors in restricted contexts */
  }
})();