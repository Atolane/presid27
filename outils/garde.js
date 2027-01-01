/* Garde-fou de La Prez 27. Lancé tout seul à la fin de  node outils/pages.js  (donc à chaque mise à jour), ou à la main :
   node outils/garde.js                 contrôle tout
   node outils/garde.js --mise-en-page  idem, quand un changement de mise en page est voulu

   1. Mise en page : app.css, sw.js, polices, icônes… et tout index.html en dehors du bloc DONNÉES doivent être identiques à
      la dernière version enregistrée (git HEAD). Une mise à jour de contenu ne peut donc pas abîmer le design par accident.
   2. Données : rien de vide, de cassé ou en double, sondages avec leur fiche technique, aucune actu disparue.
   3. Dates : le masquage légal des sondages, les soirées électorales, les rappels d'agenda et les textes suivent bien
      ELECTION et ELECTION2.
   Une erreur (✗) arrête tout avec un message qui dit quoi faire. Un avertissement (!) n'arrête rien. */
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const DEB = '/* ======================= DONNÉES', FIN = '/* ======================= UTILITAIRES';
/* Fichiers qu'une mise à jour de contenu ne modifie jamais */
const FIXES = ['app.css', 'sw.js', 'manifest.webmanifest', 'CNAME', 'og.png', 'og.jpg', 'favicon.ico', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'robots.txt', 'fonts', 'outils/pages.js', 'outils/garde.js', 'outils/donnees.js', 'outils/partage.py'];
const git = a => execFileSync('git', a, { cwd: ROOT, encoding: 'utf8', maxBuffer: 64e6, stdio: ['ignore', 'pipe', 'ignore'] });
const sansDonnees = h => { const a = h.indexOf(DEB), b = h.indexOf(FIN); return a < 0 || b < 0 ? null : h.slice(0, a) + h.slice(b) };
const nu = h => String(h || '').replace(/<[^>]+>/g, '');

module.exports = ({ miseEnPage = false } = {}) => {
  const err = [], avert = [], E = (o, t) => err.push(`${o} : ${t}`), A = (o, t) => avert.push(`${o} : ${t}`);
  const D = require('./donnees')(), html = D.html;

  /* ---------- 1. Mise en page intacte ---------- */
  let avant = null;
  try { avant = git(['show', 'HEAD:index.html']) } catch (e) { A('git', 'pas de version précédente à comparer') }
  if (avant && !miseEnPage) {
    const x = sansDonnees(avant), y = sansDonnees(html);
    if (x === null || y === null) E('index.html', 'bloc DONNÉES introuvable (les deux grands commentaires qui l\'encadrent doivent rester en place)');
    else if (x !== y) {
      const a = x.split('\n'), b = y.split('\n'), dif = [];
      for (let i = 0; i < Math.max(a.length, b.length) && dif.length < 4; i++) if (a[i] !== b[i]) dif.push(`      ligne ${i + 1} (hors données) : « ${(b[i] || '(supprimée)').trim().slice(0, 150)} »`);
      E('index.html', 'modifié en dehors du bloc DONNÉES. La mise en page et le code ne changent pas lors d\'une mise à jour de contenu :\n' + dif.join('\n')
        + '\n      Annule ce changement. Seule exception : une date ou un chiffre écrit en dur devenu faux (corrige-le, puis relance : node outils/pages.js --mise-en-page)');
    }
    let mod = [];
    try { mod = git(['diff', '--name-only', 'HEAD', '--', ...FIXES]).split('\n').filter(Boolean) } catch (e) { }
    if (mod.length) E('fichiers protégés', `${mod.join(', ')} : à remettre comme avant avec  git checkout HEAD -- ${mod.join(' ')}\n      (vérification du dimanche, correction d'affichage voulue : node outils/pages.js --mise-en-page)`);
    const css = (html.match(/<style[\s>]/g) || []).length;
    if (css) E('index.html', `${css} bloc(s) <style> : tout le style vit dans app.css`);
  }

  /* ---------- 2. Données ---------- */
  const texte = (o, t, vide = true) => {
    if (t == null || t === '') { if (vide) E(o, 'vide'); return }
    const n = nu(t);
    if (/\b(undefined|null|NaN|TODO|XXX)\b|Lorem ipsum|\[object/.test(n)) E(o, 'texte cassé : « ' + n.slice(0, 80) + ' »');
    for (const b of ['b', 'a', 'i', 'em', 'strong']) if ((t.match(new RegExp(`<${b}[\\s>]`, 'g')) || []).length !== (t.match(new RegExp(`</${b}>`, 'g')) || []).length) E(o, `balise <${b}> mal fermée`);
    if (/(…|\.\.\.)\s*$/.test(n)) A(o, 'le texte finit par « … » : est-il coupé ? ' + n.slice(-40));
    if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(n)) A(o, 'contient un emoji');
  };
  const url = (o, u) => { let ok = false; try { ok = new URL(u).protocol === 'https:' && !/\s/.test(u) } catch (e) { } if (!ok) E(o, 'adresse incorrecte : ' + u) };
  const jour = d => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !isNaN(new Date(d + 'T12:00:00Z'));
  const ici = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const paris = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Paris', dateStyle: 'short', timeStyle: 'short' }).format(new Date()).replace(' ', 'T');
  const V = avant ? lireAvant(avant) : null;

  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(D.UPDATED)) E('UPDATED', `format attendu AAAA-MM-JJTHH:MM, trouvé « ${D.UPDATED} »`);
  else { if (D.UPDATED > paris) E('UPDATED', `dans le futur (${D.UPDATED}, il est ${paris} à Paris)`); if (V && V.UPDATED && D.UPDATED < V.UPDATED) E('UPDATED', `plus ancien que la version en ligne (${V.UPDATED})`) }

  const ids = new Set();
  D.NEWS.forEach((n, i) => {
    if (n.v !== undefined && !(Array.isArray(n.v) && /^[\w-]{11}$/.test(n.v[0]) && (['franceinfo', 'France 24', 'Public Sénat', 'LCP', 'RFI', 'AFP', 'Euronews', 'TF1 INFO', 'LCI', 'BFMTV', 'BFM Business', 'CNEWS', 'Le Figaro', 'Le Monde', 'Le Parisien', 'Libération', 'Les Echos', 'Ouest-France'].includes(n.v[1]) || /^ici [A-Za-zÀ-ÿ’ -]+$/.test(n.v[1])) && typeof n.v[2] === 'string' && !/[<>"`]/.test(n.v[2]))) E('actu ' + n.id, "vidéo invalide : v:['identifiant YouTube (11 caractères)','franceinfo | France 24 | Public Sénat | LCP','titre sans guillemets droits ni < >']");
    const o = 'actu ' + (n.id || '#' + (i + 1));
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n.id || '')) E(o, 'id absent ou incorrect (minuscules sans accents, chiffres et tirets)');
    if (ids.has(n.id)) E(o, 'id en double'); ids.add(n.id);
    if (!jour(n.d)) E(o, 'date incorrecte : ' + n.d); else if (n.d > paris.slice(0, 10)) E(o, 'datée du futur : ' + n.d);
    if (i && jour(n.d) && n.d > D.NEWS[i - 1].d) A(o, `rangée après une actu plus ancienne (l'appli remet l'ordre toute seule)`);
    ['g', 'h', 't', 'w'].forEach(k => texte(o + ', ' + k, n[k]));
    if (!n.s || !n.s.length) E(o, 'aucune source'); (n.s || []).forEach(s => { if (!s[0]) E(o, 'source sans nom'); url(o, s[1]) });
    if (n.pk && !D.POLLS[n.pk]) E(o, `fiche de sondage « ${n.pk} » introuvable dans POLLS`);
    if (n.g === 'Sondages' && !n.pk) A(o, 'rubrique Sondages sans fiche technique (pk)');
  });
  if (V) { const p = V.NEWS.filter(n => !ids.has(n.id)).map(n => n.id); if (p.length) E('actus disparues', p.join(', ') + ' : une actu publiée ne se supprime jamais (liens partagés)') }

  const cid = new Set();
  D.C.forEach(c => {
    const o = 'candidat ' + c.id; if (cid.has(c.id)) E(o, 'en double'); cid.add(c.id);
    if (!/^[a-z0-9]+$/.test(c.id || '')) E(o, 'id incorrect'); if (!D.BLOCS[c.b]) E(o, 'famille inconnue : ' + c.b);
    ['n', 'p', 'st', 'role', 'bio'].forEach(k => texte(o + ', ' + k, c[k]));
    Object.entries(c.t || {}).forEach(([k, v]) => { if (!D.THEMES[k]) E(o, 'thème inconnu : ' + k); texte(o + ', ' + k, v) });
    if (!c.s || !c.s.length) E(o, 'aucune source'); if (!c.cl || !c.cl[0]) E(o, 'classement non expliqué (cl)');
    [...(c.s || []), ...(c.cl || []).slice(1)].forEach(k => { if (!D.S[k]) E(o, `source « ${k} » absente de S`) });
    if (c.poll && !(Array.isArray(c.poll) && c.poll.length === 2 && c.poll[0] <= c.poll[1] && c.poll[1] <= 100)) E(o, 'fourchette de sondage incorrecte');
    if (c.pk && !D.POLLS[c.pk]) E(o, `fiche de sondage « ${c.pk} » introuvable`);
  });
  if (V) { const p = V.C.filter(c => !cid.has(c.id)).map(c => c.id); if (p.length) E('candidats disparus', p.join(', ') + ' : un candidat qui se retire reste dans la liste, avec son statut à jour') }
  Object.entries(D.S).forEach(([k, v]) => { if (!v || !v[0]) E('S.' + k, 'sans nom'); url('S.' + k, v && v[1]) });
  { const b = (html.match(/const S\s*=\s*\{([\s\S]*?)\n\};/) || [])[1] || '', vu = new Set(); if (!b) E('S', 'liste des sources introuvable');
    for (const m of b.matchAll(/(?:^|[,{])\s*(\w+)\s*:\s*\[/gm)) { if (vu.has(m[1])) E('S.' + m[1], 'nom de source utilisé deux fois : seule la dernière s\'afficherait, donne-lui un autre nom'); vu.add(m[1]) } }
  Object.entries(D.PROGRAMMES).forEach(([k, v]) => { if (!cid.has(k)) E('PROGRAMMES.' + k, 'candidat inconnu'); if (v && v[1]) url('PROGRAMMES.' + k, v[1]) });
  Object.entries(D.DECOUVRIR).forEach(([k, v]) => { if (!cid.has(k)) E('DECOUVRIR.' + k, 'candidat inconnu'); if (Array.isArray(v)) url('DECOUVRIR.' + k, v[1]) });

  /* Sondages : fiche technique complète (obligation légale) */
  Object.entries(D.POLLS).forEach(([k, p]) => { ['i', 'c', 'd', 'n', 'me', 'u'].forEach(f => { if (!p[f]) E('sondage ' + k, `fiche incomplète : il manque « ${f} » (institut i, commanditaire c, dates d, échantillon n, marge me, lien u)`) }); if (p.u) url('sondage ' + k, p.u); if (p.me && !/\d/.test(p.me)) E('sondage ' + k, 'marge d\'erreur sans chiffre') });
  if (!D.POLLS[D.POLL_DEF]) E('POLL_DEF', 'fiche introuvable');
  D.DUELS.forEach(d => { const o = `duel ${d[0]}/${d[2]}`; if (!cid.has(d[0]) || !cid.has(d[2])) E(o, 'candidat inconnu'); if (d[4] && !D.POLLS[d[4]]) E(o, 'fiche introuvable : ' + d[4]); if (Math.abs(d[1] + d[3] - 100) > .11) E(o, `le total fait ${d[1] + d[3]} %, pas 100 %`) });
  D.AGG.forEach(a => { url('agrégateur ' + a[0], a[5]) });
  D.TLDR.forEach(t => { texte('TLDR', t[0]); texte('TLDR', t[1]); if (t[2] && !['agg', 'days'].includes(t[2]) && !D.POLLS[t[2]]) E('TLDR', 'fiche introuvable : ' + t[2]); if (!t[2] && D.POLLRX.test(t[0] + ' ' + t[1])) E('TLDR', `« ${t[0]} » parle d'un sondage sans sa fiche (3e élément)`) });

  /* Story, Flash info */
  const st = D.STORY.slides || [];
  if (!jour(D.STORY.d)) E('STORY', 'date incorrecte'); if (st.length < 3 || st.length > 6) E('STORY', `${st.length} écrans (3 à 6)`);
  st.forEach((s, i) => { const o = 'story, écran ' + (i + 1); ['k', 'h', 't'].forEach(k => texte(o + ', ' + k, s[k])); if (s.n && !ids.has(s.n)) E(o, `actu « ${s.n} » introuvable`); if (s.pk && !D.POLLS[s.pk]) E(o, 'fiche introuvable : ' + s.pk); if (!s.pk && /\d ?%/.test(nu(s.h + ' ' + s.t)) && D.POLLRX.test(nu(s.h + ' ' + s.t))) A(o, 'semble donner un résultat de sondage sans sa fiche (pk)') });
  if (!D.TICKER.length) E('TICKER', 'vide');
  D.TICKER.forEach((t, i) => { const o = 'Flash info ' + (i + 1); texte(o, t[1]); if (t[1] && t[1].length > 60) E(o, `titre trop long (${t[1].length} caractères, 55 au plus)`); if (/^#actu-/.test(t[2] || '')) { if (!ids.has(t[2].slice(6))) E(o, `lien mort : ${t[2]}`) } else if (!i) E(o, 'le 1er titre, seul affiché, doit mener à une actu (#actu-<id>)'); if (t[3] && !D.POLLS[t[3]]) E(o, 'fiche introuvable : ' + t[3]) });

  /* Match */
  if (D.Q.length !== 53) E('Match', `${D.Q.length} affirmations au lieu de 53 (les textes de l'appli disent 53)`);
  D.Q.forEach((q, i) => { const o = 'Match, affirmation ' + (i + 1); texte(o, q.s); texte(o + ', explication', q.c); const p = Object.entries(q.p || {}); if (!p.length) E(o, 'plus aucun candidat n\'a de position : elle ne compte pour personne. Retrouve au moins une position sourcée, ou remplace l\'affirmation par une autre (et change QV)'); p.forEach(([k, v]) => { if (!D.MAIN.includes(k) || (v !== 1 && v !== -1)) E(o, `position incorrecte : ${k} ${v}`) }) });
  D.MAIN.forEach(m => { if (!cid.has(m)) return E('MAIN', 'candidat inconnu : ' + m); const v = D.Q.map(q => (q.p || {})[m]).filter(Boolean), y = v.filter(x => x > 0).length; if (v.length >= 5) { const k = Math.max(y, v.length - y) / v.length; if (k > .6001) A('Match', `${m} : répondre toujours pareil le place à ${Math.round(k * 100)} % (la méthode annonce 60 % au plus)`) } });
  const pages = new Set([...((html.match(/VIEWS\s*=\s*\[([^\]]*)\]/) || [])[1] || '').matchAll(/'(\w+)'/g)].map(x => x[1]));
  D.CORRECTIONS.forEach(c => { if (!jour(c[0])) E('CORRECTIONS', 'date incorrecte : ' + c[0]); texte('CORRECTIONS ' + c[0], c[1]); if (/^#actu-/.test(c[2] || '') && !ids.has(c[2].slice(6))) E('CORRECTIONS ' + c[0], 'lien mort : ' + c[2]); if (/^#candidat-/.test(c[2] || '') && !cid.has(c[2].slice(10))) E('CORRECTIONS ' + c[0], 'lien mort : ' + c[2]);
    if (c[2] && !/^#(actu|candidat)-/.test(c[2]) && !pages.has(c[2].slice(1)) && !html.includes('id="' + c[2].slice(1) + '"')) E('CORRECTIONS ' + c[0], 'page inconnue : ' + c[2]) });
  D.GLOSS.forEach(g => texte('dico ' + g[0], g[1])); D.FAQ.forEach(([, q]) => q.forEach(([a, b]) => texte('FAQ « ' + a + ' »', b)));

  /* Jeux */
  (D.MOTS || []).forEach(([m, d]) => { if (!/^[A-Z]{4,8}$/.test(m)) E('mot du jour', `« ${m} » : majuscules sans accents, 4 à 8 lettres`); texte('mot ' + m, d) });
  (D.QUIPROPOSE || []).forEach(q => { if (!D.MAIN.includes(q[0])) E('Qui propose ça', 'candidat hors de MAIN : ' + q[0]); if (!D.THEMES[q[1]]) E('Qui propose ça', 'thème inconnu : ' + q[1]); texte('Qui propose ça, ' + q[0], q[2]) });
  { const n = D.MAIN.map(m => (D.QUIPROPOSE || []).filter(q => q[0] === m).length); if (Math.min(...n) < 1 || Math.min(...n) !== Math.max(...n)) E('Qui propose ça', 'chaque candidat de MAIN doit avoir le même nombre de mesures (au moins une)') }
  (D.VRAIFAUX || []).forEach(q => { texte('Vrai ou faux', q[0]); texte('Vrai ou faux, explication', q[2]); if (typeof q[1] !== 'boolean') E('Vrai ou faux', 'réponse absente : ' + q[0]); url('Vrai ou faux', q[4]) });

  /* ---------- 3. Dates cohérentes ---------- */
  const T = [D.ELECTION, D.ELECTION2].map(ici), prv = d => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() - 1); return x.toISOString().slice(0, 10) }, suiv = d => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10) };
  /* minuit à Paris un jour donné, en temps universel */
  const minuit = d => { for (const h of [22, 23]) { const x = new Date(prv(d) + `T${h}:00:00Z`); if (new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', hour: '2-digit', hourCycle: 'h23' }).format(x) === '00') return +x } };
  const lire = (re, o) => { const m = html.match(re); if (!m) { E(o, 'introuvable dans index.html'); return null } try { return new Function('return ' + m[1])() } catch (e) { E(o, 'illisible'); return null } };
  const blk = lire(/const BLK=(\[\[.*?\]\]);/, 'masquage des sondages (BLK)');
  if (blk) T.forEach((t, i) => { if (!blk[i] || blk[i][0] !== minuit(prv(t)) || blk[i][1] !== minuit(suiv(t))) E('masquage légal des sondages (BLK)', `tour ${i + 1} : il doit aller du ${prv(t)} 0 h au ${suiv(t)} 0 h (heure de Paris). Si un texte officiel a changé les dates du vote, décale ensemble BLK, RES_T, ICS_EV, AGENDA et les textes, relance avec --mise-en-page et préviens l'éditeur ; sinon remets ELECTION et ELECTION2 comme avant`) });
  const res = lire(/const RES_T=(\[\[.*?\]\]);/, 'soirées électorales (RES_T)');
  if (res) T.forEach((t, i) => { if (!res[i] || res[i][3] !== minuit(t) + 20 * 36e5) E('soirées électorales (RES_T)', `tour ${i + 1} : résultats à partir du ${t} à 20 h`) });
  T.forEach((t, i) => { if (!html.includes(`['${t.replace(/-/g, '')}',"Présidentielle : ${i ? '2nd' : '1er'} tour"`)) E('rappels d\'agenda (ICS_EV)', `il manque le ${i ? '2nd' : '1er'} tour, le ${t}`); if (!D.AGENDA.some(a => a[0] === t)) E('AGENDA', `il manque le ${i ? '2nd' : '1er'} tour, le ${t}`) });
  D.AGENDA.forEach((a, i) => { if (!jour(a[0])) E('AGENDA', 'date incorrecte : ' + a[0]); else if (i && a[0] < D.AGENDA[i - 1][0]) E('AGENDA', `« ${a[1]} » n'est pas à sa place (ordre des dates)`); texte('AGENDA ' + a[0], a[2]) });
  /* Une date de vote périmée ailleurs que dans l'historique (actus, corrections, FAQ qui raconte le changement, story) */
  const hist = [D.NEWS, D.CORRECTIONS, D.STORY].map(x => JSON.stringify(x)).join(' '), brut = html.replace(/\/\*[\s\S]*?\*\//g, '');
  const vote = T.map(t => { const [, m, j] = t.split('-').map(Number); return `${j} ${['', 'janvier', 'février', 'mars', 'avril', 'mai', 'juin'][m]}` });
  for (const l of brut.split('\n')) { const n = nu(l).replace(/\u00a0/g, ' '), m = n.match(/(1er tour|premier tour|2nd tour|second tour)[^.;|]{0,40}?\b(\d{1,2} (?:avril|mai)) 2027/i); if (m && !vote.includes(m[2]) && !/^\s*\{id:'|^\s*\['20\d\d-|^\s*\{k:/.test(l)) E('date du vote', `« ${m[0].trim()} » ne correspond pas à ${vote.join(' et ')}`) }
  /* Interdiction légale : la veille et le jour du vote */
  const now = Date.now(), on = (blk || []).find(([a, b]) => now >= a && now < b);
  if (on && V) { const vu = new Set(V.NEWS.map(n => n.id)); D.NEWS.filter(n => !vu.has(n.id) && (n.pk || D.POLLRX.test(nu(n.h + ' ' + n.t)))).forEach(n => E('actu ' + n.id, 'parle d\'un sondage pendant la période d\'interdiction (veille et jour du vote)')); if (JSON.stringify(V.POLLS) !== JSON.stringify(D.POLLS)) E('POLLS', 'modifié pendant la période d\'interdiction des sondages') }
  ['t1', 't2'].forEach((k, i) => { const R = D.RESULTS[k]; if (R && R.r && R.r.length && now < minuit(T[i]) + 20 * 36e5) E('RESULTS.' + k, 'des résultats avant 20 h, c\'est interdit par la loi') });

  /* Images d'aperçu des candidats */
  const im = path.join(ROOT, 'partage'); let L = {}; try { L = JSON.parse(fs.readFileSync(path.join(im, 'liste.json'), 'utf8')) } catch (e) { }
  const ref = D.C.filter(c => !fs.existsSync(path.join(im, c.id + '.jpg')) || L[c.id] !== `${c.n}|${c.p}|${D.BLOCS[c.b][1]}`).map(c => c.id);
  if (ref.length) A('image de partage', `à refaire pour ${ref.join(', ')} : python3 outils/partage.py, puis relance node outils/pages.js (sans ça, l'image générale du site est utilisée)`);

  avert.slice(0, 30).forEach(t => console.log('  ! ' + t)); if (avert.length > 30) console.log(`  ! … et ${avert.length - 30} autres avertissements`);
  if (err.length) {
    console.error(`\n✗ Garde-fou : ${err.length} erreur${err.length > 1 ? 's' : ''} à corriger AVANT de publier.`); err.slice(0, 40).forEach(t => console.error('  ✗ ' + t));
    process.exitCode = 1;
  } else console.log(`✓ Garde-fou : ${D.NEWS.length} actus, ${D.C.length} candidats, ${D.Q.length} affirmations, votes les ${vote.join(' et ')}${miseEnPage ? ' (changement de mise en page accepté)' : ', mise en page intacte'}.`);
  return err;
};
/* Données de la version précédente (git HEAD) */
function lireAvant(h) {
  try {
    const vm = require('vm'), a = h.indexOf(DEB), b = h.indexOf(FIN), names = [...h.slice(a, b).matchAll(/^const ([A-Z_0-9]+)\s*=/gm)].map(m => m[1]);
    return vm.runInNewContext(h.slice(a, b) + `;({${names.join(',')}})`, { Date });
  } catch (e) { return null }
}
if (require.main === module) module.exports({ miseEnPage: process.argv.includes('--mise-en-page') });
