window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
const analyticsPaths = new Set(['/','/ankieta','/raport','/przyklad','/kontakt','/przyklad/kontakt']);
const analyticsEvents = new Set(['pdf_pobrany','ai_wskazowki','pakiet_startowy','rozmowa_wyslana','raport_na_email']);
function analyticsPath(address) {
  const url = new URL(address, location.origin);
  const query = url.searchParams;
  if (query.has('przyklad')) return query.has('kontakt') ? '/przyklad/kontakt' : '/przyklad';
  if (query.has('kontakt')) return '/kontakt';
  if (query.has('raport')) return '/raport';
  if (query.has('krok')) return '/ankieta';
  return analyticsPaths.has(url.pathname) ? url.pathname : '/';
}
window.va('beforeSend', event => {
  const url = location.origin + analyticsPath(event.url);
  if (event.type === 'pageview') return {type:'pageview', url};
  if (event.type === 'event' && analyticsEvents.has(event.payload?.name) && customAnalyticsEnabled())
    return {type:'event', url, payload:{name:event.payload.name}};
  return null;
});
function trackPage() {
  window.va?.('pageview', {path:analyticsPath(location.href)});
}
function customAnalyticsEnabled() {
  return document.getElementById('web-analytics')?.dataset.customEvents === 'true';
}
function track(nazwa) {
  if (customAnalyticsEnabled() && analyticsEvents.has(nazwa) && typeof window.va === 'function')
    window.va('event', {name:nazwa});
}
