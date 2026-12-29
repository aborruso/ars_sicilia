# Genera index.html dalla conversazione reale del 29/12/2026 (testi integrali in fonti/).
# Le risposte sono estratti letterali: […] segna i tagli.
import random, html
random.seed(11)
ARCH=["Disegni di legge","Leggi regionali","Interrogazioni","Interpellanze","Mozioni","Ordini del giorno","Risoluzioni","Pareri","Resoconti d'aula","Convocazioni","Sommari di commissione","Biblioteca"]
SCENE=[
 dict(q="Come finì la mozione di sfiducia a Musumeci? Chi l'aveva firmata?",
  arch=[(4,"n. 431, 15 firme"),(8,"seduta 207, 24 a 36")],
  a=["La mozione n. 431 fu <b>respinta</b> il 22 luglio 2020: 24 favorevoli, 36 contrari, 0 astenuti […]","La firmarono 15 deputati M5S: Pasqua (primo firmatario), De Luca, Campo […]"],
  f="mozione 431 · resoconto seduta 207",leggi=10.5),
 dict(q="E cosa disse Musumeci in Aula?",
  arch=[(8,"la replica in Aula")],
  a=["In replica definì la mozione «strumentale e pretestuosa» […]","[…] chiese di giudicarlo a fine legislatura, votando ciascuno secondo coscienza."],
  f="resoconto seduta 207",leggi=8.5),
 dict(q="Da quale disegno di legge nasce la legge 34 del 2026 sulla dirigenza, e quanto ci ha messo?",
  arch=[(1,"n. 34 del 2026"),(0,"ddl 779")],
  a=["La legge nasce dal <b>ddl n. 779</b>, presentato il 5 luglio 2024 […]","L'Aula la approvò il 10 novembre 2026 […]","Dal deposito alla pubblicazione: <b>868 giorni</b>, circa 2 anni e 4 mesi e mezzo."],
  f="ddl 779 · legge 34/2026",leggi=11),
]
H=[];J=[]
def clip(id,t0,d,inner,cls="",track=1): H.append(f'<div id="{id}" class="clip {cls}" data-start="{t0:.2f}" data-duration="{d:.2f}" data-track-index="{track}">{inner}</div>')
def show(sel,t,d=.35,y=12): J.append(f'tl.fromTo("{sel}",{{opacity:0,y:{y}}},{{opacity:1,y:0,duration:{d},ease:"power3.out"}},{t:.2f});')
INTRO=4.2
clip("intro",0,INTRO,'<div id="intro-in"><h1>Domande agli archivi<br>dell\'Assemblea Regionale Siciliana</h1><p>Una conversazione vera, dal terminale.</p></div>',"pieno")
J.append('tl.fromTo("#intro-in",{y:26},{y:0,duration:1.2,ease:"power3.out"},0);')
J.append(f'tl.to("#intro-in",{{opacity:0,duration:.35}},{INTRO-.45});')
t=INTRO; eventi=[]; blocchi=[]
for n,s in enumerate(SCENE):
    t0=t; k=t0+.9; chars=[]
    for i,c in enumerate(s["q"]):
        chars.append(f'<span id="q{n}c{i}">{html.escape(c)}</span>')
        J.append(f'tl.set("#q{n}c{i}",{{opacity:1}},{k:.3f});')
        k+=random.uniform(.045,.095)+(.28 if c in "?," else 0)+(random.choice([0,0,.09]) if c==" " else 0)
    k+=.7
    inner=f'<p class="dom"><i>&gt;</i> {"".join(chars)}</p><p class="stato" id="st{n}">consulta gli archivi…</p>'
    show(f"#st{n}",k,.25,0); k+=.6
    for (idx,dato) in s["arch"]:
        eventi.append((k,idx,dato)); k+=1.5
    k+=.3
    for j,a in enumerate(s["a"]):
        inner+=f'<p class="ris" id="a{n}r{j}">{a}</p>'; show(f"#a{n}r{j}",k); k+=1.3
    inner+=f'<p class="fonti" id="f{n}"><span>Fonti:</span> {s["f"]}</p>'; show(f"#f{n}",k)
    fine=k+s["leggi"]-1.3*len(s["a"])+1.5
    blocchi.append((f"b{n}",t0,fine-t0,f'<div id="b{n}in">{inner}</div>'))
    J.append(f'tl.fromTo("#b{n}in",{{opacity:0}},{{opacity:1,duration:.3}},{t0:.2f});')
    J.append(f'tl.to("#b{n}in",{{opacity:0,duration:.3}},{fine-.35:.2f});')
    t=fine
FINE=t; OUT=6.5; TOT=FINE+OUT
righe="".join(f'<li id="ar{i}"><span class="nome">{html.escape(a)}</span><span class="dati">'+"".join(f'<em id="d{i}_{m}">{html.escape(d)}</em>' for m,(tt,ii,d) in enumerate(eventi) if ii==i)+f'</span></li>' for i,a in enumerate(ARCH))
clip("scena",INTRO,FINE-INTRO,f'<div id="scena-in"><div id="term"><div class="barra"><b></b><b></b><b></b></div></div><div id="archivi"><h2>I dodici archivi</h2><ul>{righe}</ul></div></div>',"pieno",1)
for id,a,d,inner in blocchi: clip(id,a,d,inner,"blocco",2)
J.append(f'tl.fromTo("#scena-in",{{opacity:0}},{{opacity:1,duration:.4}},{INTRO});')
J.append(f'tl.to("#scena-in",{{opacity:0,duration:.35}},{FINE-.4:.2f});')
visti={}
for m,(tt,i,d) in enumerate(eventi):
    if i in visti: J.append(f'tl.to("#d{i}_{visti[i]}",{{opacity:0,duration:.2}},{tt:.2f});')
    visti[i]=m
    J.append(f'tl.to("#ar{i}",{{backgroundColor:"#d97706",color:"#ffffff",duration:.3}},{tt:.2f});')
    J.append(f'tl.to("#ar{i}",{{backgroundColor:"#fef3c7",color:"#102a43",duration:.5}},{tt+3.2:.2f});')
    show(f"#d{i}_{m}",tt+.7,.3,8)
clip("chiusa",FINE,OUT,'<div id="chiusa-in"><h1>Un unico punto da cui partire,<br>e in cui raccogliere.</h1><p>Dal terminale, con l\'assistente AI che preferisci.</p><p class="nota">L\'AI può sbagliare: apri sempre il link alla fonte.</p></div>',"pieno")
J.append(f'tl.fromTo("#chiusa-in",{{opacity:0,y:20}},{{opacity:1,y:0,duration:.6,ease:"power3.out"}},{FINE+.1:.2f});')
css='''
@font-face{font-family:"Manrope";src:url("assets/fonts/manrope.woff2");font-weight:400 800}
@font-face{font-family:"Fraunces";src:url("assets/fonts/fraunces.woff2");font-weight:400 700}
@font-face{font-family:"JetBrains Mono";src:url("assets/fonts/jetbrains.woff2");font-weight:400 700}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1920px;height:1080px;overflow:hidden;background:#fafaf9}
#root{position:relative;width:1920px;height:1080px;background:#fafaf9;color:#102a43;font-family:"Manrope"}
.pieno{position:absolute;inset:0}
#intro-in,#chiusa-in{position:absolute;left:130px;right:130px;top:330px}
h1{font-family:"Fraunces";font-weight:700;font-size:100px;line-height:1.15;letter-spacing:-.02em;color:#1e3a5f}
#intro-in p,#chiusa-in p{font-size:46px;margin-top:44px;color:#334e68}
#chiusa-in p.nota{font-size:38px;margin-top:22px;color:#92400e;font-weight:600}
#term{position:absolute;left:100px;top:110px;width:1130px;height:860px;background:#102a43;border-radius:18px}
.barra{height:58px;padding:21px 26px;display:flex;gap:12px;border-bottom:2px solid #334e68}
.barra b{width:16px;height:16px;border-radius:50%;background:#627d98}
.blocco{position:absolute;left:150px;top:205px;width:1030px;height:740px;font-family:"JetBrains Mono";font-size:37px;line-height:1.42;color:#f0f4f8}
.dom{font-weight:700;color:#fff}.dom i{font-style:normal;color:#fbbf24}.dom span{opacity:0}
.stato{color:#9fb3c8;font-size:31px;margin-top:20px}
.ris{margin-top:24px}.ris b{color:#fcd34d}
.fonti{margin-top:28px;font-size:31px;color:#bcccdc}.fonti span{color:#fbbf24}
#archivi{position:absolute;left:1280px;top:110px;width:540px}
#archivi h2{font-family:"Fraunces";font-size:42px;color:#1e3a5f;line-height:58px;margin-bottom:14px}
#archivi ul{list-style:none}
#archivi li{position:relative;height:60px;margin-bottom:5.6px;padding:0 18px;border-radius:9px;background-color:#eceae7;color:#57534e;display:flex;align-items:center;justify-content:space-between;font-size:29px;font-weight:600}
.nome{white-space:nowrap}
.dati{position:relative;height:60px;flex:1}
.dati em{position:absolute;right:0;top:0;line-height:60px;font-style:normal;font-size:28px;font-weight:700;white-space:nowrap;opacity:0}
'''
open("index.html","w").write(f'''<!doctype html>
<html lang="it"><head><meta charset="UTF-8"/><meta name="viewport" content="width=1920, height=1080"/>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>{css}</style></head>
<body><div id="root" data-composition-id="main" data-start="0" data-duration="{TOT:.2f}" data-width="1920" data-height="1080">
{chr(10).join(H)}
</div><script>
const tl=gsap.timeline({{paused:true}});
{chr(10).join(J)}
window.__timelines=window.__timelines||{{}};window.__timelines["main"]=tl;
</script></body></html>''')
print("durata",round(TOT,1),[ (b[0],round(b[1],1),round(b[1]+b[2],1)) for b in blocchi])
