# Vérifie le contraste des textes (WCAG AA : 4,5:1, ou 3:1 pour les grands textes) sur toutes les rubriques, en clair et en sombre, à 390 et 1280 px.
# Usage : depuis le dossier du dépôt, lancer python3 -m http.server 8765, puis python3 outils/contraste.py. Attendu : « 0 issues ».
import asyncio, json, sys
from playwright.async_api import async_playwright
JS = r"""
() => {
 const parse=c=>{const m=c.match(/rgba?\(([^)]+)\)/);if(!m)return null;const p=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1}};
 const lum=({r,g,b})=>{const f=v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)};return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)};
 const blend=(top,bot)=>({r:top.r*top.a+bot.r*(1-top.a),g:top.g*top.a+bot.g*(1-top.a),b:top.b*top.a+bot.b*(1-top.a),a:1});
 const bgOf=el=>{let layers=[];let e=el;let grad=false;
   while(e&&e.nodeType===1){const cs=getComputedStyle(e);if(cs.backgroundImage&&cs.backgroundImage!=='none'&&/gradient/.test(cs.backgroundImage)){grad=cs.backgroundImage;const m=cs.backgroundImage.match(/rgba?\([^)]+\)/);if(m){layers.push(parse(m[0]));}}
     const c=parse(cs.backgroundColor);if(c&&c.a>0){layers.push(c);if(c.a>=1)break}
     e=e.parentElement}
   let col={r:255,g:255,b:255,a:1};
   if(!e||e.nodeType!==1){const rb=parse(getComputedStyle(document.body).backgroundColor);if(rb&&rb.a>0)col=rb;else{const rh=parse(getComputedStyle(document.documentElement).backgroundColor);if(rh&&rh.a>0)col=rh}}
   for(let i=layers.length-1;i>=0;i--){col=blend(layers[i],col)}
   return {col,grad};};
 const out=[];const seen=new Set();
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 let n;while(n=walker.nextNode()){const t=n.textContent.trim();if(!t)continue;const el=n.parentElement;if(!el||seen.has(el))continue;
   const r=el.getBoundingClientRect();if(r.width<1||r.height<1)continue;
   const cs=getComputedStyle(el);if(cs.visibility==='hidden'||+cs.opacity===0)continue;
   let o=1,e=el;while(e){o*=+getComputedStyle(e).opacity;e=e.parentElement}if(o<0.05)continue;
   if(el.closest('[aria-hidden=true]')&&!el.closest('.axis2'))continue;
   const v=el.closest('.view');if(v&&!v.classList.contains('on'))continue;
   if(el.closest('#modal')&&!document.querySelector('#modal').classList.contains('on'))continue;
   if(el.closest('#sv')&&!document.querySelector('#sv').classList.contains('on'))continue;
   if(el.closest('svg'))continue;
   seen.add(el);
   let fg=parse(cs.color);const {col:bg,grad}=bgOf(el);fg=blend({...fg,a:fg.a*o},bg);
   const L1=lum(fg),L2=lum(bg);const ratio=(Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05);
   const fs=parseFloat(cs.fontSize),fw=+cs.fontWeight||400;const large=fs>=24||(fs>=18.66&&fw>=700);
   const need=large?3:4.5;
   if(ratio<need){const sel=(el.id?'#'+el.id:el.tagName.toLowerCase())+(el.className&&typeof el.className==='string'?'.'+el.className.trim().split(/\s+/).join('.'):'');
     out.push({t:t.slice(0,40),sel,ratio:+ratio.toFixed(2),need,fs,fw,fg:`rgb(${fg.r|0},${fg.g|0},${fg.b|0})`,bg:`rgb(${bg.r|0},${bg.g|0},${bg.b|0})`,grad:!!grad,par:el.parentElement?.className?.toString().slice(0,30)})}}
 return out;}
"""
SVGJS = r"""
() => { // svg text on hemicycle: compare fill vs card bg (stroke halo = card) -> fine; check rank numbers on bubbles
 const out=[];document.querySelectorAll('.view.on svg text').forEach(t=>{const f=getComputedStyle(t).fill;out.push(f)});return out.length;}
"""
async def main():
    mode=sys.argv[1] if len(sys.argv)>1 else 'all'
    res={}
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for scheme in ['light','dark']:
            for w,h in [(390,844),(1280,900)]:
                ctx=await b.new_context(viewport={'width':w,'height':h},color_scheme=scheme,reduced_motion='reduce')
                await ctx.add_init_script("try{if(!localStorage.getItem('p27mode'))localStorage.setItem('p27mode','\"auto\"')}catch(e){}")  # le site est sombre par défaut : on teste le thème qui suit l'appareil
                pg=await ctx.new_page()
                async def check(label):
                    await pg.wait_for_timeout(500)
                    r=await pg.evaluate(JS)
                    for x in r:
                        k=(scheme,x['sel'],x['fg'],x['bg'])
                        if k not in res: res[k]=dict(x,where=f'{label}@{w}',scheme=scheme)
                for v in ['brief','candidats','echiquier','pourtoi','themes','duel','match','sondages','actus','voter','methode','actu-lecornu-annonce-2-milliards','actu-lisnard-16-point-melenchon']:
                    await pg.goto(f'http://localhost:8765/index.html#{v}');await pg.wait_for_timeout(700)
                    await check(v)
                await pg.goto('http://localhost:8765/index.html#candidat-lisnard');await pg.wait_for_timeout(700);await check('fiche')
                await pg.goto('http://localhost:8765/index.html?test-blackout#sondages');await pg.wait_for_timeout(700);await check('blackout')
                await pg.goto('http://localhost:8765/index.html#brief');await pg.wait_for_timeout(700)
                await pg.click('[data-privacy]');await check('privacy')
                await pg.keyboard.press('Escape');await pg.wait_for_timeout(300)
                await pg.goto('http://localhost:8765/index.html#brief');await pg.wait_for_timeout(700)
                await pg.click('#storyopen')
                n=await pg.evaluate("document.querySelectorAll('#sbars i').length")
                for i in range(n):
                    await check(f'story{i}')
                    await pg.click('#snext')
                # match: answer all to see results
                await pg.goto('http://localhost:8765/index.html#match');await pg.wait_for_timeout(700)
                for i in range(15):
                    await pg.keyboard.press('ArrowRight' if i%2 else 'ArrowLeft');await pg.wait_for_timeout(120)
                await pg.wait_for_timeout(800);await check('match-res')
                await ctx.close()
                c2=await b.new_context(viewport={'width':w,'height':h},color_scheme=scheme,user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1')
                await c2.add_init_script("try{if(!localStorage.getItem('p27mode'))localStorage.setItem('p27mode','\"auto\"')}catch(e){}")  # le site est sombre par défaut : on teste le thème qui suit l'appareil
                await c2.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})")
                pg=await c2.new_page();await pg.goto('http://localhost:8765/index.html#brief');await pg.wait_for_timeout(1200);await check('hello')
                await c2.close()
        await b.close()
    rows=sorted(res.values(),key=lambda x:x['ratio'])
    for x in rows:
        print(f"{x['ratio']:5} /{x['need']} {x['scheme']:5} {x['where']:28} {x['sel'][:38]:38} fs{x['fs']:.0f} w{x['fw']} {x['fg']} on {x['bg']}{' GRAD' if x['grad'] else ''} | {x['t']}")
    print(len(rows),'issues')
asyncio.run(main())
