// Language: the visitor's own choice (#de, #en), else the first German or English browser language, else English. Nothing is stored.
{
  const root = document.documentElement, T = { de: root.dataset.titleDe, en: root.dataset.titleEn };
  const chosen = () => /^#(de|en)$/.test(location.hash) ? location.hash.slice(1) : '';
  const browser = () => (navigator.languages || [navigator.language || '']).map(l => l.slice(0, 2).toLowerCase()).find(l => l === 'de' || l === 'en') || 'en';
  const set = () => {
    const l = chosen() || browser(); root.lang = l; document.title = T[l];
    // Keep a manual choice when moving between the pages.
    document.querySelectorAll('a[data-page]').forEach(a => { a.href = a.dataset.page + (chosen() ? '#' + l : ''); });
    document.querySelectorAll('a[data-href-de]').forEach(a => { a.href = l === 'de' ? a.dataset.hrefDe : a.dataset.hrefEn; });
  };
  set(); addEventListener('hashchange', set); addEventListener('DOMContentLoaded', set);
}
