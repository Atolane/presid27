"""Images d'aperçu (1200 × 630) affichées quand on partage un lien sur WhatsApp, X, iMessage, Insta…

  python3 outils/partage.py            refait les images des candidats nouveaux ou modifiés (partage/<id>.jpg)
  python3 outils/partage.py --tout     refait toutes les images des candidats
  python3 outils/partage.py --site     refait aussi l'image générale (og.jpg, et og.png pour les anciens liens)

Même modèle pour tout le monde : nom, parti, pastille de la famille politique (couleurs de l'appli), aucun chiffre de
sondage, aucune photo. À lancer après l'ajout d'un candidat (outils/garde.js le rappelle), puis relancer node outils/pages.js.
Ne demande que Playwright (déjà utilisé pour les vérifications)."""
import json, os, subprocess, sys, html, base64
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'partage')
b64 = lambda f: base64.b64encode(open(os.path.join(ROOT, f), 'rb').read()).decode()
data = json.loads(subprocess.run(['node', '-e', "const D=require('./outils/donnees')();const ini=n=>n.split(/\\s+/).filter(w=>/^[A-ZÉÈ]/.test(w)).map(w=>w[0]).slice(0,2).join('');console.log(JSON.stringify(D.C.map(c=>({id:c.id,n:c.n,p:c.p,c:D.BLOCS[c.b][1],i:ini(c.n)}))))"], cwd=ROOT, capture_output=True, text=True, check=True).stdout)


def encre(h):
    f = lambda x: x / 12.92 if x <= .03928 else ((x + .055) / 1.055) ** 2.4
    r, g, b = (f(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5))
    return '#fff' if 1.05 / (.2126 * r + .7152 * g + .0722 * b + .05) >= 4.5 else '#0e1033'


CSS = f"""@font-face{{font-family:Jakarta;font-weight:500 800;src:url(data:font/woff;base64,{b64('fonts/plus-jakarta-sans.woff')})}}
@font-face{{font-family:Inter;font-weight:400 700;src:url(data:font/woff;base64,{b64('fonts/inter.woff')})}}
*{{box-sizing:border-box;margin:0}}body{{width:1200px;height:630px;overflow:hidden;position:relative;background:#fbf3ec;color:#0e1033;font-family:Inter}}
.g{{position:absolute;border-radius:50%;filter:blur(90px)}}.g1{{right:-120px;top:-170px;width:640px;height:520px;background:#2b35ff;opacity:.30}}.g2{{right:-90px;bottom:-190px;width:560px;height:430px;background:#ff4d63;opacity:.30}}.g3{{left:-190px;bottom:-200px;width:620px;height:420px;background:#ffcfb8;opacity:.95}}
.l{{position:absolute;left:80px;top:64px;display:flex;align-items:center;gap:18px;font:800 38px/1 Jakarta;letter-spacing:-.01em;word-spacing:.06em}}.l img{{width:64px;height:64px;border-radius:18px}}
.b{{position:absolute;left:80px;bottom:62px;display:flex;align-items:center;gap:26px;font:500 27px/1.2 Inter;color:#3c4060}}.u{{display:inline-flex;align-items:center;height:62px;padding:0 32px;border-radius:99px;background:#2b35ff;color:#fff;font:800 30px/1 Jakarta}}
h1{{font:800 96px/1.03 Jakarta;letter-spacing:-.035em;word-spacing:.05em}}"""
CAND = """<div class="g g1"></div><div class="g g2"></div><div class="g g3"></div>
<div class="l"><img src="data:image/png;base64,{logo}">La Prez 27</div>
<div style="position:absolute;left:80px;top:166px;width:770px;height:300px;display:flex;flex-direction:column;justify-content:center">
<p style="font:700 26px/1 Inter;color:#c8102e;letter-spacing:.05em;text-transform:uppercase;margin-bottom:20px">Présidentielle 2027</p>
<h1 id="n">{n}</h1><p id="p" style="font:500 36px/1.25 Inter;color:#3c4060;margin-top:18px">{p}</p></div>
<div style="position:absolute;right:92px;top:176px;width:252px;height:252px;border-radius:64px;transform:rotate(5deg);display:grid;place-items:center;background:{c};color:{e};font:800 108px/1 Jakarta;letter-spacing:-.02em;box-shadow:0 34px 70px -26px rgba(14,16,51,.5)">{i}</div>
<div class="b"><span class="u">laprez27.fr</span>Propositions, programme et sources</div>"""
SITE = """<div class="g g1"></div><div class="g g2"></div><div class="g g3"></div>
<div class="l">La Prez <span style="color:#e0213f;margin-left:-8px">27</span></div>
<div style="position:absolute;left:80px;top:178px;width:780px"><h1 style="font-size:66px;line-height:1.12;white-space:nowrap">La présidentielle 2027<br>en 30 secondes</h1><p style="font:500 32px/1.42 Inter;color:#3c4060;margin-top:26px;width:620px">Sondages, candidats, actus du jour et quiz Match. Neutre et sans pub.</p></div>
<img src="data:image/png;base64,{logo}" style="position:absolute;right:78px;top:138px;width:300px;height:300px;transform:rotate(5deg);border-radius:70px;box-shadow:0 34px 70px -26px rgba(14,16,51,.5)">
<div class="b"><span class="u">laprez27.fr</span></div>"""
# le nom et le parti rétrécissent s'ils sont longs, sur deux lignes au plus
FIT = """()=>{const f=(e,max,min,lines)=>{let s=max;const lh=()=>parseFloat(getComputedStyle(e).lineHeight);e.style.fontSize=s+'px';while(s>min&&(e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().height>lh()*lines+4)){s-=2;e.style.fontSize=s+'px'}};
const n=document.querySelector('#n');if(n){n.style.whiteSpace='normal';f(n,100,56,2);f(document.querySelector('#p'),36,24,2)}}"""

tout, site = '--tout' in sys.argv, '--site' in sys.argv
os.makedirs(OUT, exist_ok=True)
lst = os.path.join(OUT, 'liste.json')
vu = json.load(open(lst, encoding='utf8')) if os.path.exists(lst) else {}
sig = lambda c: f"{c['n']}|{c['p']}|{c['c']}"
todo = [c for c in data if tout or vu.get(c['id']) != sig(c) or not os.path.exists(os.path.join(OUT, c['id'] + '.jpg'))]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1200, 'height': 630})
    def rendu(corps, dest, **k):
        pg.set_content(f'<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><style>{CSS}</style><body>{corps}</body></html>'); pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(60); pg.evaluate(FIT); pg.screenshot(path=dest, **k)
    logo = b64('icon-512.png')
    for c in todo:
        rendu(CAND.format(logo=logo, n=' '.join(f'<span style="white-space:nowrap">{html.escape(w)}</span>' for w in c['n'].split()), p=html.escape(c['p']), c=c['c'], e=encre(c['c']), i=c['i']), os.path.join(OUT, c['id'] + '.jpg'), type='jpeg', quality=82)
    if site: rendu(SITE.format(logo=logo), os.path.join(ROOT, 'og.jpg'), type='jpeg', quality=90); pg.screenshot(path=os.path.join(ROOT, 'og.png'))
    b.close()
ids = {c['id'] for c in data}
for f in os.listdir(OUT):
    if f.endswith('.jpg') and f[:-4] not in ids: os.remove(os.path.join(OUT, f))
json.dump({c['id']: sig(c) for c in data}, open(lst, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(f"{len(todo)} image(s) de partage refaite(s) sur {len(data)}" + (", et l'image générale" if site else "") + ".")
