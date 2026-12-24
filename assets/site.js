/* Language of the pages: the ES/EN button sets <html lang> and remembers it
   in localStorage['efl-lang']. A short script in the <head> of each page
   applies the stored choice before the first paint. */
const button = document.querySelector('[data-testid="lang"]');
const apply = (lang) => {
  document.documentElement.lang = lang;
  button.textContent = lang === 'es' ? 'EN' : 'ES';
  button.setAttribute('aria-label', lang === 'es' ? 'EN: switch to English' : 'ES: cambiar a español');
  document.querySelectorAll('[data-label-es]').forEach((e) => e.setAttribute('aria-label', e.getAttribute(`data-label-${lang}`)));
};
button.addEventListener('click', () => {
  const lang = document.documentElement.lang === 'es' ? 'en' : 'es';
  try { localStorage.setItem('efl-lang', lang); } catch { /* storage closed: only for this page */ }
  apply(lang);
});
apply(document.documentElement.lang === 'en' ? 'en' : 'es');
