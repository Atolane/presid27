# Vérifie l affichage de 320 à 1920 px (téléphone, tablette, ordi), en clair et en sombre : débordements, textes coupés, boutons trop petits, textes trop petits.
# Usage : depuis le dossier du dépôt, lancer python3 -m http.server 8765, puis python3 outils/affichage.py. Rien ne doit s afficher sauf des remarques mineures.
import asyncio,json,sys
from playwright.async_api import async_playwright
W=[(320,568),(360,740),(375,667),(390,844),(414,896),(430,932),(844,390),(600,960),(768,1024),(834,1194),(1024,768),(1280,800),(1440,900),(1920,1080)]
JS=r"""()=>{const W=document.documentElement.clientWidth,out={hs:document.documentElement.scrollWidth-W,over:[],small:[],tiny:[],clip:[]};
const vis=e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return false;let p=e;while(p&&p!==document.body){const s=getComputedStyle(p);if(s.display==='none'||s.visibility==='hidden')return false;if(p.hidden)return false;p=p.parentElement}return true};
const scroller=e=>{let p=e.parentElement;while(p&&p!==document.body){const s=getComputedStyle(p);if(/auto|scroll|hidden|clip/.test(s.overflowX))return true;p=p.parentElement}return false};
const act=document.querySelector('.view.on,.view.active,.view:not([hidden])');
for(const e of document.querySelectorAll('body *')){if(!vis(e))continue;const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(s.position==='fixed')continue;
 if((r.right>W+1||r.left<-1)&&!scroller(e))out.over.push(e.tagName+'.'+e.className.toString().slice(0,30)+'#'+e.id+' '+Math.round(r.left)+'→'+Math.round(r.right));
 if(e.matches('button,a,[role=button],input,select,summary')&&!e.closest('svg,.card.news h3')&&r.top<innerHeight*6&&(r.height<32||r.width<32)&&!e.closest('p,li,.src,.srcs,small,footer'))out.small.push(e.tagName+'.'+e.className.toString().slice(0,25)+' "'+(e.textContent||e.ariaLabel||'').trim().slice(0,18)+'" '+Math.round(r.width)+'x'+Math.round(r.height));
 const t=[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());
 if(t&&parseFloat(s.fontSize)<11)out.tiny.push(e.tagName+'.'+e.className.toString().slice(0,25)+' '+s.fontSize+' "'+e.textContent.trim().slice(0,20)+'"');
 if(t&&!e.closest('.sr')&&s.overflow!=='visible'&&s.textOverflow!=='ellipsis'&&(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+2)&&!/auto|scroll/.test(s.overflowY+s.overflowX)&&!s.webkitLineClamp?.match(/\d/))out.clip.push(e.tagName+'.'+e.className.toString().slice(0,25)+' "'+e.textContent.trim().slice(0,25)+'"')}
for(const k of ['over','small','tiny','clip'])out[k]=[...new Set(out[k])].slice(0,8);return out}"""
async def main():
    routes=['brief','candidats','echiquier','pourtoi','themes','duel','match','sondages','actus','voter','methode','ART','RES']
    async with async_playwright() as p:
        b=await p.chromium.launch();res={}
        for w,h in W:
          for theme in ['light','dark']:
            ctx=await b.new_context(viewport={'width':w,'height':h},color_scheme=theme,has_touch=w<900,is_mobile=w<900)
            await ctx.add_init_script("try{if(!localStorage.getItem('p27mode2'))localStorage.setItem('p27mode2','\"auto\"')}catch(e){}")  # le site est clair par défaut : on teste le thème qui suit l'appareil
            pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:80]))
            await pg.goto('http://localhost:8765/index.html');await pg.wait_for_timeout(500)
            aid=await pg.evaluate("(document.querySelector('a[href^=\"#actu-\"]')||{}).getAttribute?.('href').slice(6)")
            for r in routes:
                hsh={'ART':'actu-'+aid,'RES':'match'}.get(r,r)
                if r=='RES':
                    await pg.evaluate("localStorage.p27ans=JSON.stringify(Array.from({length:50},(q,i)=>[1,-1,0][i%3]));localStorage.p27qv='q3-2026-12'")
                    await pg.goto('http://localhost:8765/index.html#match');await pg.wait_for_timeout(700)
                else:
                    await pg.evaluate(f"location.hash='{hsh}'");await pg.wait_for_timeout(450)
                o=await pg.evaluate(JS)
                key=f'{w}x{h}'
                bad={k:v for k,v in o.items() if v and (k!='hs' or v>0)}
                if bad: res.setdefault(json.dumps(bad,ensure_ascii=False),[]).append(f'{key}/{theme}/{r}')
            if errs: print('ERR',w,theme,errs)
            await ctx.close()
        for k,v in res.items(): print(len(v),v[:6],'\n   ',k[:900],'\n')
        await b.close()
asyncio.run(main())
