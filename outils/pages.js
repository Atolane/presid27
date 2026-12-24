/* Pages fixes des candidats, pour les moteurs de recherche : candidats/index.html (la liste) et candidats/<id>/index.html
   (une page par candidat), plus sitemap.xml. Tout est fabriqué à partir du bloc DONNÉES d'index.html : ne modifie jamais
   ces pages à la main, relance plutôt  node outils/pages.js  après chaque mise à jour des données (avant le commit).
   Ces pages ne montrent AUCUN chiffre de sondage (les phrases qui parlent de sondages sont retirées) : elles restent ainsi
   conformes la veille et le jour du vote, et renvoient vers l'appli pour les sondages et leur fiche technique. */
const fs=require('fs'),path=require('path');
const D=require('./donnees')();
const ROOT=path.join(__dirname,'..'),SITE='https://laprez27.fr';
const esc=t=>String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const noPoll=t=>String(t||'').split(/(?<=[.!?])\s+/).filter(x=>!D.POLLRX.test(x)).join(' ');
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
const upd=new Date(D.UPDATED),updTxt=upd.toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Paris'});
const ini=n=>n.split(/[\s-]+/).filter(w=>/^[A-ZÉÈ]/.test(w)).map(w=>w[0]).slice(0,2).join(''); /* comme l'appli */
const src=k=>D.S[k]?`<a href="${esc(D.S[k][1])}" target="_blank" rel="noopener">${esc(D.S[k][0])}</a>`:'';

const CSS=`@font-face{font-family:Jakarta;font-weight:500 800;font-display:swap;src:url(/fonts/plus-jakarta-sans.woff) format("woff")}
@font-face{font-family:Inter;font-weight:400 700;font-display:swap;src:url(/fonts/inter.woff) format("woff")}
:root{color-scheme:light dark;--bg:light-dark(#f8f9fa,#0e1033);--ink:light-dark(#0e1033,#f4f5ff);--mute:light-dark(#5b6075,#a9aecd);--card:light-dark(#ffffff,#161a45);--edge:light-dark(#e7e9ee,rgba(255,255,255,.09));--soft:light-dark(#f1f2f6,#1d2155);--blue2:light-dark(#2b35ff,#9aa2ff);--ft:Jakarta,system-ui,sans-serif;--sh:light-dark(0 12px 32px -20px rgba(14,16,51,.22),0 0 0 transparent)}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:400 16px/1.6 Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--blue2);text-underline-offset:3px}main{max-width:760px;margin:0 auto;padding:12px 20px 56px}
.top{display:flex;align-items:center;gap:10px;padding:14px 20px;max-width:760px;margin:0 auto;font:800 17px/1 var(--ft);word-spacing:.08em;text-decoration:none;color:var(--ink)}
.top img{width:34px;height:34px;border-radius:10px}
.crumb{font-size:14px;color:var(--mute)}.crumb a{color:var(--mute)}
h1{font:800 clamp(30px,6vw,44px)/1.08 var(--ft);letter-spacing:-.025em;word-spacing:.06em;margin:14px 0 10px}
h2{font:800 21px/1.2 var(--ft);margin:34px 0 12px;letter-spacing:-.015em;word-spacing:.06em}
.who{display:flex;align-items:center;gap:16px;margin-top:18px}.av{flex:none;display:grid;place-items:center;width:64px;height:64px;border-radius:20px;color:#fff;font:800 22px/1 var(--ft)}
.fam{display:inline-flex;align-items:center;gap:7px;padding:5px 11px;border-radius:999px;background:var(--soft);font-size:13px;font-weight:600}.fam i{width:9px;height:9px;border-radius:50%}
.card{background:var(--card);border:1px solid var(--edge);border-radius:20px;padding:18px 20px;margin:12px 0;box-shadow:var(--sh)}
.kv{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}.kv div{background:var(--soft);border-radius:14px;padding:14px 16px;font-size:13px;color:var(--mute)}.kv b{display:block;color:var(--ink);font:700 16px/1.35 var(--ft);margin-top:4px}
ul.th{list-style:none;padding:0;margin:0}ul.th li{background:var(--card);border:1px solid var(--edge);border-radius:14px;padding:14px 18px;margin:10px 0}ul.th b{display:block;margin-bottom:3px;font:700 14.5px/1.4 var(--ft);color:var(--blue2)}
.src,.note{font-size:14px;color:var(--mute)}
.cta{display:flex;flex-wrap:wrap;gap:10px;margin:30px 0 0}.btn{display:inline-flex;align-items:center;min-height:48px;padding:0 22px;border-radius:999px;background:#2b35ff;color:#fff;font-weight:600;text-decoration:none}.btn.g{background:var(--card);color:var(--ink);box-shadow:inset 0 0 0 1px var(--edge)}
.list{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:10px;padding:0;list-style:none}.list a{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--edge);border-radius:14px;padding:12px 14px;color:var(--ink);text-decoration:none}.list b{font:700 15px/1.3 var(--ft)}.list .av{width:42px;height:42px;border-radius:13px;font-size:15px}.list small{display:block;color:var(--mute);font-size:13px}
footer{max-width:760px;margin:0 auto;padding:0 20px 40px;font-size:14px;color:var(--mute)}footer a{color:var(--mute)}
:focus-visible{outline:3px solid #e0213f;outline-offset:3px}`;

const GCJS=`<script>(function(){try{if(!/(^|\\.)laprez27\\.fr$/.test(location.hostname)||navigator.webdriver||JSON.parse(localStorage.getItem('p27nocount')||'false'))return;var q=new URLSearchParams({p:location.pathname,t:document.title,s:[screen.width,screen.height,devicePixelRatio||1].join(','),rnd:Math.random().toString(36).slice(2)});if(document.referrer&&document.referrer.indexOf(location.hostname)<0)q.set('r',document.referrer);var i=new Image();i.referrerPolicy='no-referrer-when-downgrade';i.src='https://presid27.goatcounter.com/count?'+q}catch(e){}})()</script>`;

const page=({title,desc,url,body,ld})=>`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:site_name" content="La Prez 27"><meta property="og:locale" content="fr_FR">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${SITE}/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f8f9fa">
<link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/manifest.webmanifest">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g,'\\u003c')}</script>
<style>${CSS}</style>
</head>
<body>
<a class="top" href="/"><img src="/icon-192.png" alt="">La Prez 27</a>
<main>
${body}
</main>
<footer><p>La Prez 27 · appli d'info indépendante et non partisane sur la présidentielle 2027. Données à jour le ${updTxt}, chaque info renvoie à sa source. Page fabriquée à partir des mêmes données que l'appli. <a href="/#methode">Notre méthode</a> · <a href="/#faq">Questions fréquentes</a> · <a href="/candidats/">Tous les candidats</a></p></footer>
${GCJS}
</body>
</html>
`;

const out=(rel,html)=>{const f=path.join(ROOT,rel);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,html)};
/* Repart de zéro : une page d'un candidat retiré de C ne doit pas rester en ligne */
fs.rmSync(path.join(ROOT,'candidats'),{recursive:true,force:true});

for(const c of D.C){
  const col=D.BLOCS[c.b][1],fam=D.BLOCS[c.b][0],url=`${SITE}/candidats/${c.id}/`;
  const th=Object.entries(D.THEMES).filter(([k])=>c.t&&c.t[k]&&noPoll(c.t[k]).trim());
  const prog=D.PROGRAMMES[c.id],disc=D.DECOUVRIR[c.id];
  const discU=Array.isArray(disc)?disc[1]:disc?'https://fr.wikipedia.org/wiki/'+encodeURIComponent(disc):null,discS=Array.isArray(disc)?disc[0]:'Wikipédia';
  const bio=noPoll(c.bio),prev=noPoll(c.prev);
  const title=`${c.n} : programme et propositions pour la présidentielle 2027 | La Prez 27`;
  let desc='';for(let k=Math.min(3,th.length);k>=0;k--){desc=`${c.n} (${c.p}) et la présidentielle 2027 : sa candidature, ses propositions${k?' ('+th.slice(0,k).map(([,l])=>l).join(', ')+'…)':''} et ses sources. Neutre et sourcé.`;if(desc.length<=160)break}
  const body=`<p class="crumb"><a href="/">Accueil</a> › <a href="/candidats/">Candidats 2027</a> › ${esc(c.n)}</p>
<div class="who"><span class="av" style="background:${col}" aria-hidden="true">${esc(ini(c.n))}</span><div><h1>${esc(c.n)}</h1></div></div>
<p><b>${esc(c.p)}</b> · <span class="fam"><i style="background:${col}"></i>${esc(fam)}</span></p>
<div class="kv"><div>Statut<b>${esc(c.st)}</b></div><div>${c.age?'Âge':'Fonction'}<b>${c.age?c.age+' ans':esc(c.role)}</b></div>${c.age&&c.role?`<div>Fonction<b>${esc(c.role)}</b></div>`:''}</div>
${bio?`<p>${esc(bio)}${prev?` <span class="src">(${esc(prev)})</span>`:''}</p>`:''}
${c.cl?`<p class="note"><b>Pourquoi « ${esc(fam)} » ?</b> ${esc(cap(c.cl[0]))} ${c.cl.slice(1).map(src).join(' · ')}</p>`:''}
<h2>Ses propositions</h2>
${th.length?`<ul class="th">${th.map(([k,l])=>`<li><b>${esc(l)}</b>${esc(noPoll(c.t[k]))}</li>`).join('')}</ul>`:'<p class="note">Pas encore de propositions détaillées dans les sources consultées.</p>'}
<h2>Son programme</h2>
${prog&&prog[1]?`<p><a href="${esc(prog[1])}" target="_blank" rel="noopener">Voir le programme complet</a> <span class="src">(${esc(prog[0])} · site officiel)</span></p>`:`<p class="note">${esc(prog&&prog[2]?prog[2]:'Pas encore trouvé de programme complet publié en ligne.')}</p>`}
${discU?`<p><a href="${esc(discU)}" target="_blank" rel="noopener">Découvrir ${esc(c.n)}</a> <span class="src">(${esc(discS)})</span></p>`:''}
<h2>Sondages</h2>
<p class="note">Ses intentions de vote, avec la fiche technique de chaque sondage (institut, dates, échantillon, marge d'erreur), sont dans <a href="/#sondages">l'appli, rubrique Sondages</a>.</p>
<p class="src">Sources : ${(c.s||[]).map(src).filter(Boolean).join(' · ')}</p>
<div class="cta"><a class="btn" href="/#candidat-${c.id}">Voir sa fiche dans l'appli</a><a class="btn g" href="/#match">Faire le Match</a>${D.MAIN.includes(c.id)?`<a class="btn g" href="/#duel">Le comparer</a>`:''}</div>`;
  const ld={'@context':'https://schema.org','@type':'ProfilePage',url,name:title,inLanguage:'fr-FR',dateModified:D.UPDATED,isPartOf:{'@type':'WebSite',name:"La Prez 27",url:SITE+'/'},mainEntity:{'@type':'Person',name:c.n,...(c.p&&!/^sans parti/i.test(c.p)?{affiliation:{'@type':'Organization',name:c.p}}:{}),...(discU?{sameAs:[discU]}:{})}};
  out(`candidats/${c.id}/index.html`,page({title,desc,url,body,ld}));
}

/* Liste de tous les candidats, par famille politique (même ordre que l'appli) */
const groups=Object.entries(D.BLOCS).map(([b,[l,col]])=>[l,col,D.C.filter(c=>c.b===b)]).filter(g=>g[2].length);
const listBody=`<p class="crumb"><a href="/">Accueil</a> › Candidats 2027</p>
<h1>Les candidats à la présidentielle 2027</h1>
<p>Les ${D.C.length} personnes suivies par La Prez 27, rangées par famille politique selon la grille officielle des nuances du ministère de l'Intérieur. Seules celles qui réuniront 500 parrainages seront sur le bulletin du 1er tour, le 11 avril 2027.</p>
${groups.map(([l,col,cs])=>`<h2>${esc(l)}</h2><ul class="list">${cs.map(c=>`<li><a href="/candidats/${c.id}/"><span class="av" style="background:${col}" aria-hidden="true">${esc(ini(c.n))}</span><span><b>${esc(c.n)}</b><small>${esc(c.p)}</small></span></a></li>`).join('')}</ul>`).join('\n')}
<div class="cta"><a class="btn" href="/#candidats">Ouvrir l'appli</a><a class="btn g" href="/#match">Faire le Match</a></div>`;
out('candidats/index.html',page({title:"Candidats à la présidentielle 2027 : la liste complète | La Prez 27",desc:`Les ${D.C.length} candidats déclarés à la présidentielle 2027, par famille politique : parti, statut, propositions et programme de chacun. Neutre et sourcé.`,url:SITE+'/candidats/',body:listBody,ld:{'@context':'https://schema.org','@type':'CollectionPage',name:'Candidats à la présidentielle 2027',url:SITE+'/candidats/',inLanguage:'fr-FR',dateModified:D.UPDATED}}));

/* Plan du site pour les moteurs de recherche */
const day=D.UPDATED.slice(0,10);
const urls=[[SITE+'/','daily'],[SITE+'/candidats/','daily'],...D.C.map(c=>[`${SITE}/candidats/${c.id}/`,'weekly'])];
fs.writeFileSync(path.join(ROOT,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u,f])=>`  <url>\n    <loc>${u}</loc>\n    <lastmod>${day}</lastmod>\n    <changefreq>${f}</changefreq>\n  </url>`).join('\n')}
</urlset>
`);
console.log(`${D.C.length} pages candidats + la liste + sitemap.xml (${urls.length} adresses) fabriquées.`);
