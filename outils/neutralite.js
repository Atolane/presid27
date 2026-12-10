/* Équilibre des actus : combien d'actus, d'écrans de story et de titres du bandeau citent chaque candidat et chaque famille
   politique, sur les 30 derniers jours (ou N jours : node outils/neutralite.js 14).
   C'est un indicateur de présence, pas de ton : à lire avec un œil humain. Utilisé par la vérification du dimanche. */
const D=require('./donnees')();
const days=+process.argv[2]||30,today=new Date(),since=new Date(today-days*864e5);
const sn=c=>c.sn||c.n.split(' ').pop();
const rx=c=>new RegExp('(?<![\\p{L}])'+sn(c).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?![\\p{L}])','u');
const strip=t=>String(t||'').replace(/<[^>]+>/g,' ');
const items=[...D.NEWS.filter(n=>new Date(n.d)>=since).map(n=>['actu',n.h+' '+strip(n.t)+' '+strip(n.w)]),
  ...((D.STORY&&D.STORY.slides)||[]).map(s=>['story',(s.h||'')+' '+strip(s.t)]),...(D.TICKER||[]).map(t=>['flash',t[1]])];
const per={},fam={};
for(const c of D.C){const r=rx(c);const k=items.filter(([,t])=>r.test(t)).length;if(k){per[c.id]=k;fam[c.b]=(fam[c.b]||0)+k}}
const tot=Object.values(fam).reduce((a,b)=>a+b,0)||1;
console.log(`Équilibre sur ${days} jours : ${items.length} éléments lus (actus, story, bandeau), ${tot} citations de candidats.\n`);
console.log('Par famille :');for(const [b,[l]] of Object.entries(D.BLOCS)){const v=fam[b]||0;console.log(`  ${l.padEnd(16)} ${String(v).padStart(3)}  ${String(Math.round(v*100/tot)).padStart(3)} %  ${'█'.repeat(Math.round(v*40/tot))}`)}
console.log('\nPar candidat (les plus cités) :');Object.entries(per).sort((a,b)=>b[1]-a[1]).slice(0,15).forEach(([id,v])=>{const c=D.C.find(x=>x.id===id);console.log(`  ${c.n.padEnd(26)} ${String(v).padStart(3)}  (${D.BLOCS[c.b][0]})`)});
const miss=D.MAIN.filter(id=>!per[id]).map(id=>D.C.find(c=>c.id===id).n);
if(miss.length)console.log('\nCandidats principaux jamais cités sur la période : '+miss.join(', '));
const big=Object.entries(fam).filter(([,v])=>v/tot>.4).map(([b])=>D.BLOCS[b][0]);
if(big.length)console.log('\nÀ regarder : '+big.join(', ')+' dépasse 40 % des citations. Ce n\'est pas forcément un déséquilibre (l\'actualité peut le justifier), mais vérifie que les autres camps ont été cherchés.');
