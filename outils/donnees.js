/* Lit le bloc « DONNÉES (à mettre à jour) » d'index.html et renvoie ses constantes (sans navigateur).
   Utilisé par outils/pages.js et outils/neutralite.js. */
const fs=require('fs'),path=require('path'),vm=require('vm');
module.exports=()=>{
  const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
  const a=html.indexOf('/* ======================= DONNÉES'),b=html.indexOf('/* ======================= UTILITAIRES');
  if(a<0||b<0)throw new Error('Bloc DONNÉES introuvable dans index.html');
  const names=[...html.slice(a,b).matchAll(/^const ([A-Z_0-9]+)\s*=/gm)].map(m=>m[1]);
  const D=vm.runInNewContext(html.slice(a,b)+`;({${names.join(',')}})`,{Date});
  const rx=html.match(/const POLLRX=(\/.*?\/[gimsuy]*);/);D.POLLRX=rx?vm.runInNewContext(rx[1]):/sondag/i;
  D.html=html;return D};
