(() => {
  const english = new URL(location.href).searchParams.get('lang') === 'en';
  const config = window.$docsify;
  const root = document.documentElement;
  const language = document.querySelector('#language');
  const theme = document.querySelector('#docsify-darklight-theme');
  const status = document.querySelector('#translation-status');
  if (english) {
    root.lang = 'en';
    document.title = config.name = 'My Notes';
    config.basePath = new URL('./en/', location.href).pathname;
    config.search.placeholder = 'Search notes';
    config.search.noData = 'No matching notes';
    config.search.namespace += '-en';
    language.title = 'Choose language';
    language.setAttribute('aria-label', language.title);
    document.querySelector('#reading-tools').ariaLabel = 'Reading settings';
  }

  const options = document.querySelector('#language-options');
  const picker = document.querySelector('#language-picker');
  const activeOption = options.querySelector(english ? '[lang="en"]' : '[lang="zh-CN"]');
  activeOption.setAttribute('aria-current', 'page');

  function setMenu(open) {
    options.hidden = !open;
    language.setAttribute('aria-expanded', String(open));
    status.textContent = '';
    if (open) activeOption.focus();
  }
  language.onclick = () => setMenu(options.hidden);
  document.addEventListener('click', event => {
    if (!picker.contains(event.target)) setMenu(false);
  });
  picker.addEventListener('focusout', event => {
    if (event.relatedTarget && !picker.contains(event.relatedTarget)) setMenu(false);
  });
  picker.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      setMenu(false);
      language.focus();
    }
  });

  function showTheme(value) {
    root.dataset.theme = value;
    const dark = value === 'dark';
    theme.title = english ? 'Dark mode' : '深色模式';
    theme.setAttribute('aria-label', theme.title);
    theme.setAttribute('aria-pressed', String(dark));
  }
  showTheme(localStorage.getItem('notes-theme') || 'light');
  theme.onclick = () => {
    showTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    localStorage.setItem('notes-theme', root.dataset.theme);
  };

  config.plugins = [function (hook, vm) {
    options.onclick = async event => {
      const option = event.target.closest('a[lang]');
      if (!option) return;
      event.preventDefault();
      if (option === activeOption) {
        setMenu(false);
        language.focus();
        return;
      }
      const current = location.href;
      const target = new URL(current);
      if (english) target.searchParams.delete('lang');
      else target.searchParams.set('lang', 'en');
      const page = vm.route.path.replace(/^\//, '').replace(/\.md$/, '') || 'README';
      const file = (english ? './' : './en/') + page + '.md';
      try {
        const response = await fetch(file, { method: 'HEAD' });
        if (current !== location.href || options.hidden) return;
        if (response.ok) location.assign(target.href.split('#')[0] + '#' + vm.route.path);
        else status.textContent = english ? 'Chinese version unavailable' : '本篇暂无英文版';
      } catch {
        status.textContent = english ? 'Please try again' : '连接失败，请重试';
      }
    };

    hook.doneEach(() => {
      setMenu(false);
      const article = document.querySelector('.markdown-section');
      if (!article) return;
      article.querySelector('.reading-time')?.remove();
      const text = article.innerText;
      const han = text.match(/\p{Script=Han}/gu) || [];
      const words = text.replace(/\p{Script=Han}/gu, ' ').match(/[\p{L}\p{N}]+/gu) || [];
      const count = han.length + words.length;
      const minutes = Math.max(1, Math.ceil(han.length / 400 + words.length / 220));
      const info = document.createElement('div');
      info.className = 'reading-time';
      info.textContent = english ? count + ' words · ' + minutes + ' min read' : count + ' 字 · 约 ' + minutes + ' 分钟';
      article.prepend(info);
    });
  }];
})();
