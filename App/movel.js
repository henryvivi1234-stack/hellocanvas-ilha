//v3
// Interface de celular do HelloCanvas. So o app do iPhone carrega este arquivo; o site no navegador nao muda.
// Nada aqui decide o que pode ser gerado: so reorganiza a tela que ja existe.
const all=Object.fromEntries([...document.querySelectorAll('[id]')].map(e=>[e.id,e])),$=id=>all[id]||document.getElementById(id),root=document.documentElement
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
// Icones de traco unico, por mascara: o texto do botao pode mudar sem apagar o icone.
const traco={again:'M4 12a8 8 0 1 0 3-6M4 4v5h5',wordsOpen:'M5 6h14M5 12h14M5 18h8',edit:'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 4',polish:'M12 19V5M6 11l6-6 6 6',placeOpen:'M3 19l6-9 4 6 3-4 5 7zM17 6h.01',swap:'M12 4v16M8 8l-4 4 4 4M16 8l4 4-4 4',touchOpen:'M4 20l1-4L16 5l3 3L8 19z',handOpen:'M8 12V6a1.5 1.5 0 0 1 3 0v5V4.500a1.500 1.500 0 0 1 3 0V11V6a1.500 1.500 0 0 1 3 0v8a6 6 0 0 1-11 3l-3-5a1.500 1.500 0 0 1 2.500-1.500z',add:'M12 5v14M5 12h14',sceneOpen:'M3 19l6-9 4 6 3-4 5 7zM17 6h.01'}
const mascaras=Object.entries(traco).map(([id,d])=>'.app #'+id+"::before{--i:url(\"data:image/svg+xml,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>')+'")}').join('')
const ids=(...l)=>l.map(i=>'.app #'+i+'::before').join()
const css=`
:root{--noite:#0c0c0d;--painel:#1a1a1c;--alto:#2b2b2e;--linha:#ededed17;--papel:#ededed;--apagado:#a1a1a6;--rosa:#fd2cba;--lime:var(--rosa);--curva:cubic-bezier(.22,1,.36,1);--redondo:ui-rounded,-apple-system,system-ui,sans-serif;
--cantos:linear-gradient(var(--rosa) 0 0) 0 0/14px 2px no-repeat,linear-gradient(var(--rosa) 0 0) 0 0/2px 14px no-repeat,linear-gradient(var(--rosa) 0 0) 100% 0/14px 2px no-repeat,linear-gradient(var(--rosa) 0 0) 100% 0/2px 14px no-repeat,linear-gradient(var(--rosa) 0 0) 0 100%/14px 2px no-repeat,linear-gradient(var(--rosa) 0 0) 0 100%/2px 14px no-repeat,linear-gradient(var(--rosa) 0 0) 100% 100%/14px 2px no-repeat,linear-gradient(var(--rosa) 0 0) 100% 100%/2px 14px no-repeat}
html{background:var(--noite);-webkit-text-size-adjust:100%}
body{--edge:var(--linha);--lime:var(--rosa);background:var(--noite);color:var(--papel);max-width:none;margin:0;padding:0 20px calc(168px + env(safe-area-inset-bottom));font:16px/1.45 -apple-system,system-ui,sans-serif;-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none}
body>header,#spend>details,.tela[hidden]{display:none!important}
.topo{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 0 12px}
.topo img{width:32px;height:auto}.topo h1{flex:1;font:600 28px/1.15 var(--redondo);letter-spacing:0}
.pc-luz{display:flex;align-items:center;gap:8px;background:none;border:0;padding:8px 0;font-size:14px;font-weight:500;color:var(--apagado)}
.pc-luz::before{content:'';width:8px;height:8px;border-radius:50%;background:#e5a04d}.pc-luz.on::before{background:#4cc38a}
small,#status,footer{color:var(--apagado)}label{font:500 16px/1.3 var(--redondo);color:var(--papel);margin:24px 0 12px}label small{font-weight:400}
textarea,select,button,a{background:var(--painel);border:1px solid transparent;border-radius:10px;color:var(--papel)}
button,a{font-family:var(--redondo);font-weight:500;min-height:44px;touch-action:manipulation;transition:background-color .15s var(--curva),color .15s var(--curva),transform .15s var(--curva)}button:hover,a:hover{border-color:transparent}button:active,a:active{transform:scale(.98)}
textarea:focus,select:focus{outline:2px solid var(--apagado);outline-offset:0}button:focus-visible,a:focus-visible,summary:focus-visible{outline:2px solid var(--papel);outline-offset:2px}
textarea{padding:16px;font-size:17px;resize:none;-webkit-touch-callout:default}textarea::placeholder,#pcFind::placeholder{color:#85858b}
select{appearance:none;-webkit-appearance:none;padding-right:40px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23a1a1a6' stroke-width='1.75' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")!important;background-repeat:no-repeat!important;background-position:right 12px center!important;background-size:18px!important}
main{display:block;margin:0}section{background:none;border:0;border-radius:0;padding:0}section>.row:first-child,label[for=ps],#ps,label[for=pcFix],#pcFix,label[for=pcSize],#pcSize,#r,label[for=p]{display:none}
#p{min-height:120px}#policy,#dica{color:var(--apagado);font-size:14px;margin:8px 0 0}.pc #policy{display:none}
#estilos{display:flex;align-items:flex-start;gap:16px;overflow-x:auto;margin:0 -20px 12px;padding:6px 20px 0;scrollbar-width:none;scroll-padding:20px;scroll-snap-type:x proximity}#estilos::-webkit-scrollbar{display:none}
#estilos button{flex:none;width:128px;padding:0;background:none;border:0;text-align:left;scroll-snap-align:start;font:500 15px/1.3 var(--redondo);color:var(--apagado)}
#estilos i{display:block;height:160px;border-radius:4px;background:var(--painel) center/cover;margin-bottom:12px;position:relative}
#estilos span,#estilos small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#estilos small{font:400 13px/1.4 -apple-system,system-ui;color:var(--apagado)}
#estilos .on{color:var(--papel)}#estilos .on i::after{content:'';position:absolute;inset:-6px;background:var(--cantos)}
.trilho{display:flex;gap:4px;background:var(--painel);border-radius:10px;padding:4px}.trilho button{flex:1;min-width:0;min-height:36px;background:none;border:0;border-radius:6px;padding:4px;font-size:15px;color:var(--apagado)}.trilho .on{background:var(--alto);color:var(--papel)}
.linha{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:8px 0;border-top:1px solid var(--linha)}.linha label{margin:0}.linha label small{display:none}.linha .trilho{flex:none;width:58%}.linha .trilho button{min-height:40px}
label[for=r]{margin:0;padding:16px 0 12px;border-top:1px solid var(--linha)}
#formas{background:none;padding:0;gap:0}#formas button{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:8px;min-height:60px;padding:8px 0;font-size:13px;background:none}#formas i{display:block;border:1.5px solid currentColor;border-radius:2px}#formas .on::after{content:'';position:absolute;inset:0 1px;background:var(--cantos);background-size:8px 2px,2px 8px,8px 2px,2px 8px,8px 2px,2px 8px,8px 2px,2px 8px}
#apoio{display:grid;grid-template-columns:1fr 1fr;gap:8px}#apoio>:not(button){grid-column:1/-1}#apoio label{margin-bottom:4px}#apoio #refs:empty{display:none}
.app #add,.app #sceneOpen{display:flex;align-items:center;justify-content:center;gap:8px;margin:0;padding:8px;border:0;background:var(--painel);font-size:15px;min-height:48px}body:not(.pc) #add{grid-column:1/-1}
${ids(...Object.keys(traco))}{content:'';flex:none;width:18px;height:18px;background:currentColor;-webkit-mask:var(--i) center/contain no-repeat;mask:var(--i) center/contain no-repeat}${mascaras}
#mais{margin-top:24px;border-top:1px solid var(--linha)}#mais>summary,#pcSetup>summary{list-style:none;display:flex;justify-content:space-between;align-items:center;min-height:52px;font:500 16px var(--redondo)}#pcSetup>summary{min-height:44px}summary::-webkit-details-marker{display:none}#mais>summary::after,#pcSetup>summary::after{content:'';width:8px;height:8px;border:solid var(--apagado);border-width:0 1.75px 1.75px 0;transform:rotate(45deg);margin-right:4px;transition:transform .2s var(--curva)}#mais[open]>summary::after,#pcSetup[open]>summary::after{transform:rotate(-135deg)}#mais label:first-of-type{margin-top:4px}
#refs .row{background:var(--painel);border-radius:10px;padding:8px}#refs select{background-color:var(--noite)}#cost{margin-top:16px;justify-content:flex-end}#cost #dim{display:none}.pc #cost{display:none}
#abas{position:fixed;z-index:20;left:0;right:0;bottom:0;display:flex;background:var(--noite);padding:4px 12px calc(4px + env(safe-area-inset-bottom))}
#abas button{flex:1;background:none;border:0;display:flex;flex-direction:column;align-items:center;gap:4px;padding:4px;font-size:12px;color:var(--apagado)}#abas svg{width:24px;height:24px;max-width:none;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}#abas .on{color:var(--papel)}
.baixo #abas{border-top:1px solid var(--linha)}
#doca{position:fixed;z-index:19;left:0;right:0;bottom:calc(56px + env(safe-area-inset-bottom));padding:12px 20px 8px;background:var(--noite);border-top:1px solid var(--linha)}#doca #send{margin:0;min-height:52px;font-size:17px;font-weight:600;background:var(--rosa);color:#0c0c0d}#doca #send:disabled{opacity:1;background:var(--painel);color:#85858b}
#agora{position:fixed;z-index:40;left:12px;right:12px;bottom:calc(140px + env(safe-area-inset-bottom));background:var(--papel);color:var(--noite);border-radius:12px;padding:12px 16px;box-shadow:0 8px 24px #0009;overflow:hidden}#agora[hidden]{display:none}
#agora #status{margin:0;color:var(--noite);font:500 15px/1.4 var(--redondo)}#agora button{min-height:44px!important;margin-top:12px!important;padding:8px;background:#dcdcde;color:#8d2413!important;border-color:transparent!important}
#agora.anda::before{content:'';position:absolute;left:0;top:0;height:3px;width:38%;background:var(--rosa);animation:vai 1.5s ease-in-out infinite alternate}@keyframes vai{to{transform:translateX(163%)}}
.baixo #agora{bottom:calc(72px + env(safe-area-inset-bottom))}.digita #abas,.digita #doca{display:none}
#ver{position:fixed;inset:0;z-index:30;background:var(--noite);display:flex;flex-direction:column;overflow-y:auto;overscroll-behavior:contain;padding-bottom:env(safe-area-inset-bottom)}#ver[hidden]{display:none}
#ver .barra{flex:none;display:flex;align-items:center;justify-content:space-between;padding:4px 12px}#ver .barra button{background:none;display:flex;align-items:center;gap:4px;font-size:16px;padding:8px}#ver .barra svg{width:20px;height:20px;max-width:none;fill:none;stroke:currentColor;stroke-width:1.75;stroke-linecap:round;stroke-linejoin:round}
#ver article{flex:1 0 auto;background:none;border:0;border-radius:0;padding:0;min-height:0}#ver #stage{flex:1 0 auto;height:0;min-height:60dvh;border-radius:0;background:none}#ver.mexe #stage{flex:none;height:56dvh;min-height:0}#empty{display:none}
#ver footer{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;padding:12px 20px 20px;justify-content:stretch}#ver.mexe footer{display:none}#ver footer>*{display:flex;align-items:center;justify-content:center;gap:8px;padding:8px;min-height:48px;font-size:15px;color:var(--papel)}#ver footer>[hidden],#ver footer>#usage{display:none!important}
#ver #save,#ver #swap{grid-column:1/-1}#ver #save{background:var(--rosa);color:#0c0c0d;min-height:52px;font-size:17px;font-weight:600}
#ver footer>:is(#wordsOpen,#edit,#polish,#placeOpen,#touchOpen,#handOpen){grid-column:1/-1;justify-content:flex-start;gap:12px;background:none;border-radius:0;border-top:1px solid var(--linha);padding:8px 4px;margin-bottom:-8px}#ver footer>#wordsOpen{margin-top:8px}#ver footer>:is(#wordsOpen,#edit,#polish,#placeOpen,#touchOpen,#handOpen)::before{color:var(--apagado)}
#ver footer>#heart[aria-pressed=true]{color:#ff7fd3}
#touch,#hand,#scene,#place,#force{margin:0!important;padding:16px 20px!important;border:0!important}#touch p,#hand p,#scene p,#place p,#force p{font-size:15px;color:var(--papel)}#touchGo,#touchKeep,#handGo,#handKeep,#sceneGo,#placeGo,#placeKeep,#forceGo{background:var(--rosa)!important;color:#0c0c0d!important}input[type=range]{height:32px}
#ver #agora{bottom:auto;top:56px}
.grade{display:grid!important;grid-template-columns:repeat(2,1fr)!important;gap:8px!important;margin:12px 0 32px!important}.grade button{border:0;border-radius:4px;background:var(--painel);min-height:0}.grade img{display:block;width:100%;aspect-ratio:4/5!important;object-fit:cover;object-position:50% 12%;border-radius:0!important}
#tGaleria .row{margin:0;min-height:44px;gap:12px}#tGaleria .row h2{font:500 16px var(--redondo);letter-spacing:0;white-space:nowrap}#tGaleria .row .tools{flex:1;gap:16px;flex-wrap:nowrap}#tGaleria .row small{margin-right:auto;font-size:14px;white-space:nowrap;font-variant-numeric:tabular-nums}#tGaleria .tools button{background:none;border:0;padding:0;font-size:15px}
.app #pcFind{border-radius:10px;margin-top:8px}.app #pcFind:focus{outline-color:var(--apagado)}
#pcKinds{flex-wrap:nowrap!important;overflow-x:auto;margin:8px -20px 0!important;padding:0 20px;scrollbar-width:none}#pcKinds::-webkit-scrollbar{display:none}#pcKinds button{flex:none;min-height:44px;font-variant-numeric:tabular-nums;color:var(--apagado);padding:8px 12px}.app #pcKinds [aria-pressed=true]{background:var(--alto);color:var(--papel)}
.vazia{color:var(--apagado);background:var(--painel);border-radius:12px;padding:24px;margin:12px 0 32px;text-align:center}
#bar{z-index:45;background:var(--noite)!important;border-top:1px solid var(--linha)}#bar button{flex:1}
.cartao{background:var(--painel);border-radius:12px;padding:16px;margin-top:12px}.cartao h2{font:500 16px/1.3 var(--redondo);letter-spacing:0;margin:0 0 12px}.cartao select,.cartao input,.cartao button{background-color:var(--noite)!important;border-radius:8px!important}.cartao #pcConnect{background:var(--rosa)!important;color:#0c0c0d}.cartao label{margin:16px 0 8px}#pcSetup{margin:0}.cartao h2:has(+#pcSetup){margin-bottom:0}#pcSetup input{border-color:transparent}label[for=provider]{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
#notice{margin-top:12px}#notice.bem,#notice:empty{color:var(--apagado)}#notice:empty{display:none}
#spend{border:0;background:var(--painel);border-radius:12px;padding:16px;margin:12px 0 0}#metrics{grid-template-columns:1fr 1fr}#metrics b{color:var(--papel);font-family:var(--redondo);font-weight:500;font-variant-numeric:tabular-nums}
#adult,.app #words{background:var(--painel);border:0;border-radius:16px;color:var(--papel)}#adult h2,#words h2{font:600 20px/1.3 var(--redondo);letter-spacing:0}#words h3{font:500 16px var(--redondo)}#adult button{background:var(--noite)}#adultOk{background:var(--rosa)!important;color:#0c0c0d}
#proporcao{display:block}.app #lote{padding:12px 20px 0}section details.cloud{margin-top:16px}
.app :is(#adultOk,#handGo,#handKeep,#touchGo,#touchKeep,#sceneGo,#placeGo,#placeKeep,#pcConnect):disabled{opacity:1;background:var(--alto)!important;color:#85858b!important}
@media(max-width:359px){.app #again,.app #add,.app #sceneOpen{font-size:14px!important}.app :is(#again,#add,#sceneOpen)::before{display:none}}
@media(min-width:700px){body{padding-left:8vw;padding-right:8vw}.grade{grid-template-columns:repeat(4,1fr)!important}#doca{padding-left:8vw;padding-right:8vw}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}#agora.anda::before{animation:none;width:100%}}
`
function build(){
 if(root.classList.contains('app')||!$('ps')||!$('polish'))return
 root.classList.add('app')
 const style=make('style');style.textContent=css;document.head.append(style)
 document.querySelector('meta[name=viewport]').content='width=device-width,initial-scale=1,viewport-fit=cover'
 const thumbs=window.HC_ESTILOS||{},body=document.body,section=document.querySelector('main section'),article=document.querySelector('main article')

 // Telas
 const title=(t,extra)=>{const d=make('div','topo');if(window.HC_MARCA){const m=new Image();m.alt='';m.src=window.HC_MARCA;d.append(m)}d.append(make('h1','',t));if(extra)d.append(extra);return d}
 const light=make('button','pc-luz');light.type='button';light.onclick=()=>go('Ajustes')
 const tCriar=make('div','tela'),tGaleria=make('div','tela'),tAjustes=make('div','tela')
 tCriar.id='tCriar';tGaleria.id='tGaleria';tAjustes.id='tAjustes'
 body.prepend(tCriar,tGaleria,tAjustes)
 tCriar.append(title('Criar',light),section);body.append(article);document.querySelector('main').remove()
 const empty=make('p','vazia','Suas imagens aparecem aqui assim que você gerar a primeira.')
 const mine=$('pcGallery').parentElement,cloud=$('gallery'),cloudHead=cloud.previousElementSibling
 mine.querySelector('h2').textContent='Artes';cloudHead.querySelector('h2').textContent='Na nuvem'
 $('pcGallery').classList.add('grade');cloud.classList.add('grade')
 tGaleria.append(title('Galeria'),empty,mine,cloudHead,cloud)
 const from=make('div','cartao');from.append(make('h2','','Onde gerar'));from.append(document.querySelector('label[for=provider]'),$('provider'),$('notice'))
 const link=make('div','cartao local');link.append(make('h2','','Conexão com o PC'),$('pcSetup'));$('pcSetup').querySelector('summary').textContent='Endereço e código'
 const again=make('button','','Recarregar o app');again.type='button';again.style.cssText='width:100%;margin-top:16px';again.onclick=()=>location.reload()
 $('spend').classList.add('cloud')
 tAjustes.append(title('Ajustes'),from,link,$('spend'),again)

 // Imagem em tela cheia
 const view=make('div');view.id='ver';view.hidden=true;view.setAttribute('role','dialog');view.setAttribute('aria-label','Imagem')
 const top=make('div','barra'),back=make('button');back.type='button';back.innerHTML=icon('M15 5l-7 7 7 7')+'Voltar';top.append(back);view.append(top,article);body.append(view)

 // Barra de baixo
 const tabs=make('nav');tabs.id='abas'
 const pages={Criar:[tCriar,'M4 20l1-4L16 5l3 3L8 19zM13 8l3 3'],Galeria:[tGaleria,'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 4M15 9h.01'],Ajustes:[tAjustes,'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4']},scroll={}
 let now='Criar'
 for(const [n,[,d]] of Object.entries(pages)){const b=make('button');b.type='button';b.innerHTML=icon(d)+'<span>'+n+'</span>';b.dataset.t=n;b.onclick=()=>go(n);tabs.append(b)}
 const dock=make('div');dock.id='doca';$('send').textContent='Gerar imagem';dock.append($('send'))
 const live=make('div');live.id='agora';live.hidden=true;live.append($('status'))
 body.append(tabs,dock,live)
 function go(n){
 if(n!==now)scroll[now]=scrollY
 const same=n===now;now=n
 for(const [k,[el]] of Object.entries(pages))el.hidden=k!==n
 for(const b of tabs.children){b.classList.toggle('on',b.dataset.t===n);b.dataset.t===n?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')}
 dock.hidden=n!=='Criar';body.classList.toggle('baixo',n!=='Criar')
 if(!same&&!busy())live.hidden=true
 scrollTo(0,same?0:scroll[n]||0)
 }

 // Escolhas por toque, ligadas nas listas que ja existem
 const syncs=[]
 const choose=(sel,v)=>{if(sel.value===v)return;sel.value=v;for(const t of ['input','change'])sel.dispatchEvent(new Event(t,{bubbles:true}));sync()}
 function picker(sel,box,draw){
 box.setAttribute('role','radiogroup')
 for(const o of sel.options){const b=make('button');b.type='button';b.setAttribute('role','radio');draw(b,o);b.onclick=()=>choose(sel,o.value);box.append(b)}
 syncs.push(()=>[...box.children].forEach((b,n)=>{const on=sel.options[n].selected;b.classList.toggle('on',on);b.setAttribute('aria-checked',on);b.disabled=sel.options[n].disabled}))
 return box
 }
 const sync=()=>syncs.forEach(f=>f())
 const heading=t=>{const l=make('label','',t);return l}
 const ps=$('ps'),styles=make('div');styles.id='estilos';styles.setAttribute('aria-label','Estilo')
 picker(ps,styles,(b,o)=>{const [n,...h]=o.text.split(' · '),i=make('i');const foto=thumbs[o.value]||o.value==='nanquim'&&thumbs.wai17;if(foto)i.style.backgroundImage='url('+foto+')';b.append(i,make('span','',n));if(h.length)b.append(make('small','',h.join(', ')))})
 ps.before(heading('Estilo'),styles)
 const names={simple:'Rápida',better:'Melhorada',normal:'Padrão',hd:'2K'}
 for(const [id,t] of [['pcFix','Qualidade'],['pcSize','Tamanho']]){const s=$(id),box=make('div','trilho');box.setAttribute('aria-label',t);picker(s,box,(b,o)=>b.textContent=names[o.value]||o.text);const row=make('div','linha');row.append(heading(t),box);s.before(row)}
 const many=$('pcMany');if(many){const row=make('div','linha');many.before(row);row.previousElementSibling.remove();row.append(heading('Imagens'),many)}
 const r=$('r'),shapes=make('div','trilho');shapes.id='formas';shapes.setAttribute('aria-label','Proporção')
 picker(r,shapes,(b,o)=>{const [w,h]=o.value.split(':').map(Number),k=24/Math.max(w,h),i=make('i');if(w&&h){i.style.width=w*k+'px';i.style.height=h*k+'px'}b.append(i,make('span','',o.value))})
 r.before(shapes)

 // O que se usa menos fica guardado
 const more=make('details');more.id='mais';more.append(make('summary','','Mais opções'))
 const negative=$('pcNegative'),handLabel=document.querySelector('label[for=pcHand]')
 const extra=make('div','local');document.querySelector('label[for=pcNegative]').firstChild.textContent='O que evitar ';extra.append(document.querySelector('label[for=pcNegative]'),negative,handLabel,$('pcHand'));more.append(extra)
 const ratio=r.closest('.row'),refs=$('add').parentElement;refs.id='apoio';$('add').textContent='Adicionar';$('sceneOpen').textContent='Trazer um fundo'
 const ps0=ps.parentElement;ratio.id='proporcao';ps0.after(ratio,refs);$('add').after($('sceneOpen'));($('cost')).before(more)
 const tip=make('p','local');tip.id='dica';$('p').after($('policy'),tip)
 document.querySelector('label[for=provider]').textContent='Serviço'
 // Na arte aberta: salvar, os dois atalhos e depois a lista
 for(const id of ['save','swap','heart','again','wordsOpen','edit','polish','placeOpen','touchOpen','handOpen'])if($(id))article.querySelector('footer').append($(id))

 // Aviso flutuante: progresso, resultado e erros
 let timer=0,said=''
 const busy=()=>!!live.querySelector('button')||/…|\\d s$/.test($('status').textContent)
 function tell(){
 const t=$('status').textContent.trim(),b=busy();live.classList.toggle('anda',b&&!!t);live.hidden=!t
 if(t===said&&!b)return
 said=t;clearTimeout(timer)
 if(t&&!b)timer=setTimeout(()=>live.hidden=true,/^(Pronto|Pedido|Mão|Pedaço|Fundo|Imagem)/.test(t)?3500:9000)
 }
 live.addEventListener('click',e=>{if(!busy()&&e.target.tagName!=='BUTTON')live.hidden=true})
 new MutationObserver(tell).observe(live,{childList:true,subtree:true,characterData:true})

 // Abre e fecha a imagem junto com o que o site mostra
 const out=$('out'),panels=['touch','hand','scene','place','force'].map($).filter(Boolean)
 const working=()=>panels.some(p=>!p.hidden)
 let shownSrc=''
 function follow(){
 view.classList.toggle('mexe',working());back.hidden=!$('scene').hidden
 if(out.hidden){view.hidden=true;shownSrc='';lock();return}
 if(out.src&&out.src!==shownSrc){shownSrc=out.src;view.hidden=false;view.scrollTop=0}
 lock()
 }
 const lock=()=>{body.style.overflow=view.hidden?'':'hidden';live.parentElement!==(view.hidden?body:view)&&(view.hidden?body:view).append(live)}
 new MutationObserver(follow).observe(out,{attributes:true,attributeFilter:['src','hidden']})
 panels.forEach(p=>new MutationObserver(()=>{follow();dispatchEvent(new Event('resize'))}).observe(p,{attributes:true,attributeFilter:['hidden']}))
 back.onclick=()=>{for(const id of ['touchCancel','handCancel','placeCancel','forceCancel'])if($(id)?.offsetParent)$(id).click();view.hidden=true;lock()}
 for(const g of [$('pcGallery'),cloud])g.addEventListener('click',e=>{if(e.target.closest('button')&&!g.classList.contains('pick')){shownSrc=''}},true)
 $('edit').addEventListener('click',()=>{view.hidden=true;lock();go('Criar');setTimeout(()=>refs.scrollIntoView({block:'center',behavior:'smooth'}),350)})

 // Estado do PC e das galerias
 function state(){
 const pc=$('provider').value==='pc',on=$('notice').textContent.startsWith('PC conectado')
 tip.textContent=['helloanime','anima'].includes(ps.value)?'Escreva em inglês, com frases completas.':'Escreva em inglês, separando as ideias por vírgula.'
 $('notice').classList.toggle('bem',on);light.hidden=!pc;light.classList.toggle('on',on);light.textContent=on?'PC ligado':'PC desligado'
 const p=$('pcGallery').childElementCount,c=cloud.childElementCount
 empty.hidden=p+c>0;mine.hidden=!p;cloudHead.hidden=!c;cloud.hidden=!c
 document.querySelectorAll('.pc-luz').forEach(b=>b.setAttribute('aria-label',b.textContent+'. Abrir ajustes'))
 sync()
 }
 for(const n of [$('notice'),$('pcGallery'),cloud])new MutationObserver(state).observe(n,{childList:true,characterData:true,subtree:true})
 document.addEventListener('input',()=>setTimeout(state));document.addEventListener('change',()=>setTimeout(state))

 // Teclado aberto: some o que ficaria por cima do texto; a caixa cresce com a descricao
 const field=e=>e.target.matches?.('textarea,input:not([type=range]):not([type=checkbox]):not([type=file])')
 addEventListener('focusin',e=>{if(field(e))body.classList.add('digita')});addEventListener('focusout',()=>setTimeout(()=>{if(!field({target:document.activeElement}))body.classList.remove('digita')},80))
 const p=$('p'),grow=()=>{p.style.height='auto';p.style.height=Math.min(320,p.scrollHeight+2)+'px'};p.addEventListener('input',grow)

 // Lembra a descricao se o app fechar no meio
 try{if(!p.value&&localStorage.getItem('hc-rascunho')){p.value=localStorage.getItem('hc-rascunho');p.dispatchEvent(new Event('input',{bubbles:true}))}}catch{}
 p.addEventListener('input',()=>{try{localStorage.setItem('hc-rascunho',p.value)}catch{}})
 try{for(const [id,k] of [['ps','hc-app-estilo'],['provider','hc-app-onde']]){const s=$(id),v=localStorage.getItem(k)||(id==='provider'?'pc':'');if(v&&[...s.options].some(o=>o.value===v))choose(s,v);s.addEventListener('change',()=>localStorage.setItem(k,s.value))}}catch{}
 // Primeira vez: comeca pela conexao e volta sozinho quando o PC responder
 const fresh=!localStorage.getItem('hc-pc');if(fresh)$('pcSetup').open=true
 new MutationObserver(()=>{if($('pcStatus').textContent==='Conectado.'){go('Criar');$('status').textContent='Pronto. Seu PC está conectado.'}}).observe($('pcStatus'),{childList:true})
 if($('status').textContent==='Conectando…')$('status').textContent=''
 go(fresh?'Ajustes':'Criar');state();tell();follow();grow()
 styles.querySelector('.on')?.scrollIntoView({inline:'center',block:'nearest'});scrollTo(0,0)
}
build()
