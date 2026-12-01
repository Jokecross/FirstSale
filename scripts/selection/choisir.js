// À coller dans la console d'une page de recherche AliExpress triée par ventes
// (https://fr.aliexpress.com/w/wholesale-<terme>.html?SortType=total_tranpro_desc).
// Renvoie le meilleur produit de la page : sans marque déposée, note >= 4,6 et au moins 300 ventes
// (sinon note >= 4,4 et au moins 100 ventes). Format : [id, titre, ventes, note, prix, image].
(() => {
  const MARQUES = /lenovo|xiaomi|apple|samsung|baseus|ugreen|anker|huawei|jbl|sony|philips|dyson|nike|adidas|disney|kitty|sanrio|pokemon|marvel|lego|airpods|garmin|logitech|anime|kpop/i;
  const vus = new Set();
  const c = [];
  for (const a of document.querySelectorAll('a[href*="/item/"]')) {
    const m = a.href.match(/item\/(\d+)\.html/);
    if (!m || vus.has(m[1])) continue;
    vus.add(m[1]);
    const t = a.innerText.replace(/\s+/g, " ");
    if (MARQUES.test(t)) continue;
    const s = t.match(/([\d ,.]+)\s*(K?)\s*vendus/);
    const note = +((t.match(/vendus\s+(\d[.,]\d)/) || [])[1] || "0").replace(",", ".");
    const prix = (t.match(/(\d+,\d+)€/) || [])[1];
    const img = ((a.querySelector("img") || {}).src || "").replace(/_\d+x\d+.*$/, "").split("/kf/")[1];
    if (!prix || !img) continue;
    const ventes = s ? parseFloat(s[1].replace(/\s/g, "").replace(",", ".")) * (s[2] ? 1000 : 1) : 0;
    c.push([m[1], t.slice(0, 90), ventes, note, prix, img]);
    if (c.length > 11) break;
  }
  const bons = c.filter((x) => x[3] >= 4.6 && x[2] >= 300);
  return (bons.length ? bons : c.filter((x) => x[3] >= 4.4 && x[2] >= 100)).sort((a, b) => b[2] - a[2])[0] ?? null;
})();
