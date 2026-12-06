(() => {
  const english = new URL(location.href).searchParams.get('lang') === 'en';
  const config = window.$docsify;
  const root = document.documentElement;
  const language = document.querySelector('#language');
  const theme = document.querySelector('#theme');
  const status = document.querySelector('#translation-status');
  if (english) {
    root.lang = 'en';
    document.title = config.name = 'My Notes';
    config.basePath = new URL('./en/', location.href).pathname;
    config.search.placeholder = 'Search notes';
    config.search.noData = 'No matching notes';
    config.search.namespace += '-en';
    language.textContent = '简体中文';
    document.querySelector('#reading-tools').ariaLabel = 'Reading settings';
  }

  function showTheme(value) {
    root.dataset.theme = value;
    const dark = value === 'dark';
    theme.textContent = dark ? '☀' : '☾';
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
    language.onclick = async () => {
      const current = location.href;
      const target = new URL(current);
      if (english) target.searchParams.delete('lang');
      else target.searchParams.set('lang', 'en');
      const page = vm.route.path.replace(/^\//, '').replace(/\.md$/, '') || 'README';
      const file = (english ? './' : './en/') + page + '.md';
      try {
        const response = await fetch(file, { method: 'HEAD' });
        if (current !== location.href) return;
        if (response.ok) location.assign(target.href.split('#')[0] + '#' + vm.route.path);
        else status.textContent = english ? 'Chinese version unavailable' : '本篇暂无英文版';
      } catch {
        status.textContent = english ? 'Please try again' : '连接失败，请重试';
      }
    };

    hook.doneEach(() => {
      status.textContent = '';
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
