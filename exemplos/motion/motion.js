const $=s=>document.querySelector(s),{picoSuave:S,pico:P,freio:F,geo:G}=CURVAS
const sat=n=>Math.min(1,Math.max(n,0)),sin=Math.sin
let t=0
const at=(start,d=.6,curve=S)=>curve(sat((t-start)/d))
function spring(start,z=.67,w=14){
 const u=Math.max(0,t-start),f=w*Math.sqrt(1-z*z)
 return 1-Math.exp(-z*w*u)*(Math.cos(f*u)+z*w/f*sin(f*u))
}
function scene(id){
 const e=document.createElement('div');e.id=id;e.className='scene';$('#rig').append(e);return e
}
function item(parent,html,size=64){
 const e=document.createElement('div');e.className='frame';e.innerHTML=html;e.style.fontSize=size+'px';parent.append(e);return e
}
function pose(e,y,k=1,r=0,x=540,tilt=0,o=1,blur=0){
 const s=e.style
 s.opacity=sat(o)
 s.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) perspective(1600px) rotate('+r+'deg) rotateY('+tilt+'deg) scale('+Math.max(.001,k)+')'
 s.filter=blur>.15?'blur('+blur+'px)':'none'
}
const face=n=>'<span class="face '+n+'"></span>'
const calendarIcon='<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><rect x="6" y="12" width="52" height="45" rx="9"/><path d="M18 6V18M46 6V18M7 26H57M22 40L29 46L42 34"/></svg>'
const chatIcon='<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"><path d="M18 8H46Q58 8 58 20V38Q58 49 46 49H27L11 58V47Q6 44 6 36V20Q6 8 18 8Z"/><path d="M20 25H44M20 35H35"/></svg>'
const bellIcon='<svg viewBox="0 0 100 100" fill="currentColor"><path d="M43 17a7 7 0 0 1 14 0C86 24 71 55 89 68Q93 76 82 76H18Q7 76 11 68C29 54 14 24 43 17M39 82a11 11 0 0 0 22 0"/></svg>'
const messages=scene('messages'),memory=scene('memory'),plan=scene('plan'),response=scene('response'),flow=scene('automation'),cta=scene('diagnosis')
const ana=item(messages,'<div class="bubble" id="hero"><div class="row meta">'+face('ana')+'Ana<span class="time">14:32</span></div><span class="bit">Gostei do orçamento.</span><br><span class="bit">Me chama na</span><strong class="bit">sexta?</strong></div>')
const incoming=(name,words,time)=>item(messages,'<div class="card row">'+face(name)+words+'<span class="meta time">'+time+'</span></div>')
const lu=incoming('lu','Entrega hoje?','09:12'),bruno=incoming('bruno','Tem em estoque?','09:15')
const question=item(messages,'Quem <strong>lembrou</strong><br>de chamar?',78)
const think=item(memory,'<div id="think"><div id="disc"></div><img src="cerebro.png"><div id="paper"></div></div>')
const word=item(memory,'<strong>memória</strong>',133)
// Peripheral depth around the booking. Hollow outlines stay behind the interface.
const lineBell='<svg viewBox="0 0 100 100" width="300" height="300" fill="none" stroke="#b3ff2e" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"><path d="M43 16a7 7 0 0 1 14 0M50 16C32 16 24 30 24 46C24 57 21 60 15 67Q11 74 20 74H80Q89 74 85 67C79 60 76 57 76 46C76 30 68 16 50 16ZM40 83Q50 95 60 83"/></svg>'
const bells=Array.from({length:3},()=>item(plan,lineBell))
const action=item(plan,'<div id="act" class="card"><div class="row">'+face('ana')+'Orçamento da Ana</div><div class="control">'+calendarIcon+' Agendar retorno</div></div>')
const days=item(plan,'<div id="days">'+['SEG','TER','QUA','QUI','SEX','SÁB','DOM'].map((v,i)=>'<span class="'+(i===4?'sex':'')+'">'+v+'</span>').join('')+'</div>')
const task=item(plan,'<div id="agenda" class="task"><div class="row" style="font-size:36px;margin-bottom:22px">Sexta-feira　•　09:00<span id="tick">✓</span></div>Retomar orçamento<br>com Ana</div>')
const reminder=item(response,'<div id="notice" class="card"><div id="alarm">'+bellIcon+'</div><div><div class="row meta"><em>Lembrete</em><span class="time">agora</span></div>Retomar orçamento<br>com Ana</div></div>')
const reply=item(response,'<div id="reply" class="bubble"><span id="type"></span><span id="cursor"></span><div id="sent" class="meta" style="text-align:right;margin-top:12px">09:01　<em>✓✓</em></div></div>')
const pipe=item(flow,'<div id="flow">'+[chatIcon,calendarIcon,bellIcon].map(icon=>'<div class="taskNode card node">'+icon+'</div>').join('<div class="track"></div>')+'</div>')
const promptText=item(flow,'O que dá pra<br><strong style="font-size:98px">automatizar?</strong>',74)
// Irregular, repeatable placements outside the call-to-action text.
const sales=[
 [23.62,1.62,218,730,410,208,-12,6,.57],
 [23.89,1.75,960,1080,471,251,14,13,.49],
 [24.28,1.48,792,568,270,158,11,4,.54],
 [24.61,1.70,109,1220,504,248,-18,14,.46],
 [25.06,1.55,320,575,375,144,8,4,.58],
 [25.36,1.55,858,714,445,207,-12,7,.55],
 [25.68,1.32,238,1320,301,160,9,5,.46]
].map(([start,life,x,y,rise,size,angle,blur,alpha])=>({
 start,life,x,y,rise,angle,blur,alpha,
 el:item(cta,'<div class="sale" style="width:'+size+'px;height:'+size+'px"></div>')
}))
const calendar=item(cta,'<img class="art" width="450" height="450" src="../../05-biblioteca/objetos/15-calendario.png">')
const offer=item(cta,'<div id="cta">Diagnóstico<i>gratuito</i></div>')
const link=item(cta,'<div id="endlink">Link na bio<div class="meta">Saiba mais</div></div>')
// The camera changes focus on a whole composed scene, never on individual outgoing layers.
const cuts=[8.17,11.46,17.05,20.64,23.36]
const shots=[messages,memory,plan,response,flow,cta]
// Hold each printed pose for six output frames. Camera transitions remain continuous.
const paperTime=()=>Math.floor(t*10+1e-7)/10
// Keep the ten exposures per second, slowing only the recurring ink and pose cycles.
const pulseRate=.50
const pulse=(n,anchor,phase)=>{
 const omega=phase-2*Math.PI*Math.round(phase/(2*Math.PI))
 return sin(anchor*phase+(n-anchor)*omega*pulseRate)
}
const paperEase=(start,d,curve=S)=>curve(sat((paperTime()-start)/d))
function compose(){
 const camera=cuts.map(s=>at(s-.43,.86))
 const [a,b,c,d,e]=camera
 $('#ink').style.opacity=a-b
 $('#grid').style.opacity=.65*(b-c)+.92*(d-e)
 $('#light').style.transform='translate('+6*sin(t*.59)+'%,'+4*sin(t*.88)+'%) rotate('+(a*66+b*62-c*38+d*85-e*32+7*sin(t*.8))+'deg)'
 $('#back').style.transform='translate('+6*sin(t*.8)+'%,'+5*sin(t*.7)+'%)'
 $('#dots').style.cssText='opacity:'+(.13-.1*(a-b))+';transform:translate('+(24*sin(t*.8))+'%,'+(-11+15*sin(t*1.15))+'%) rotate('+(-38+32*b)+'deg)'
 $('#world').style.setProperty('--shinePos',(126+24*sin(t*3.55))+'%')
 for(let i=0;i<shots.length;i++){
  const shot=shots[i],prev=i?camera[i-1]:1,next=camera[i]||0
  const incoming=1-prev
  const strength=1-incoming-next
  shot.style.display=strength<.001?'none':'block'
  if(strength<.001)continue
  const z=next-incoming
  const clock=(i===1||i===5)?paperTime():t
  const push=i===0?at(5.25,2.73,G):0
  const depth=(i===2?-.24:.25)*z
  shot.style.opacity=sat((strength-.18)/.64)
  shot.style.transform='translate('+9*sin(clock*1.12)+'px,'+(9*sin(clock*.9)-35*push)+'px) scale('+(.966+.022*sin(1.8*clock)+.073*push+depth)+')'
  shot.style.filter=strength>.97?'none':'blur('+(42*(1-strength)**1.2)+'px)'
 }
}
function draw(time){
 t=time;compose()
 if(t<8.7){
  // A single original bubble remains under the new messages.
  const rise=at(-.23,.85,F),l2=at(.92,.65,P),l3=at(1.44,.6,S)
  const p=at(2.36,.95),q=at(3.01,.97),ask=at(3.71,.69),lost=at(5.13,1.6,G),buried=at(6.25,1.53,G)
  $('#hero').style.height=(300+65*l2+158*l3)+'px'
  const cue=[-.05,1.19,1.69]
  document.querySelectorAll('#hero .bit').forEach((bit,i)=>{
   const v=at(cue[i],.43,F)
   bit.style.opacity=sat(v*2)
   bit.style.transform='translateY('+37*(1-v)+'px) scale('+(.86+.14*v)+')'
  })
  pose(ana,756+127*(1-rise)-52*p+49*q-12*ask+51*lost+28*buried,.77+.21*rise+.04*l3-.23*p-.15*q-.12*lost,-9+5*rise+10*p-8*q+6*lost,541+24*q-43*lost,28*(1-rise)-8+15*lost,1-.42*lost,1.15*buried)
  const u=spring(2.79),v=spring(3.64)
  pose(lu,300+146*q+62*lost,.59+.33*u+.035*lost,14-10*u,519-80*(1-u),29*(1-u)-5,u)
  pose(bruno,265+57*lost,.62+.33*v,-15+11*v,550+80*(1-v),-34*(1-v)+6,v)
  pose(question,1085+57*(1-ask)+24*lost,.84+.16*ask,0,540,0,ask)
 }
 if(t>7.65&&t<12){
  const pop=paperEase(8.57,.65,G),settle=paperEase(9.03,.86,G),accent=at(8.98,.5,F)
  const step=Math.round(paperTime()*10)
  const ink=82+(step-82)*pulseRate
  $('#paper').style.backgroundPosition=(ink*3%9)+'px '+(-ink*4%9)+'px'
  $('#think img').style.transform='rotate('+(.87*pulse(step,82,23.1))+'deg) scale('+(1+.01*pulse(step,82,7.8))+')'
  pose(think,720-157*settle,.65+.58*pop-.28*settle,-9+12*pop-7*settle,540,12*(1-pop)-4)
  pose(word,1067-97*settle,.8+.2*accent,0,540,0,accent)
 }
 if(t>11&&t<17.55){
  const choose=at(12.29,1.28),press=sin(Math.PI*at(13.2,.55,P)),save=at(14.06,.89),stamp=spring(15.08,.59,13),focus=at(15.73,1.05)
  // Ordenar os objetos por profundidade.
  const near=at(14.04,1.07,G),far=at(13.93,1.19,G),right=at(14.35,1.13,G)
  const drift=at(14.28,2.9,G)
  pose(bells[0],897-202*near-87*drift,1.18+.34*near+.19*drift,-22+13*drift,-176+243*near,9,.43*near,13)
  pose(bells[1],361-100*far+31*drift,.51+.13*far,19-11*drift,918-47*far,-11,.49*far,8)
  pose(bells[2],1454-181*right-104*drift,1.36+.38*right+.16*drift,23-15*drift,1297-265*right,7,.39*right,14)
  pose(action,757-198*choose-104*save,.99-.12*save,-3+5*choose,540,8-14*choose)
  const button=$('#act .control')
  button.lastChild.textContent=t>=15.16?' Retorno agendado':' Agendar retorno'
  button.style.background=t>=15.16?'#d5efc8':'#b3ff2e'
  button.style.transform='scale('+(1-.068*press)+')'
  pose(days,858-98*save+33*focus,.81+.19*choose,0,540,0,choose)
  $('#days .sex').style.transform='scale('+(1+.15*sin(Math.PI*at(16.14,.61)))+')'
  pose(task,884+171*save-28*focus,.63+.33*save+.034*focus,-10+13*save-5*focus,540,26*(1-save)-6,save)
  $('#tick').style.transform='scale('+stamp+')'
 }
 if(t>16.55&&t<21.2){
  const open=at(17.82,1.03),send=at(19.74,.45,F)
  pose(reminder,775-262*open,1-.075*open,-3+6*open,540-20*open,-7+12*open)
  $('#alarm svg').style.transform='rotate('+(18*sin((t-17.13)*24)*(1-at(17.32,.68,G)))+'deg)'
  const chars='Oi, Ana! Ficou\nalguma dúvida?'
  $('#type').textContent=chars.slice(0,Math.floor(chars.length*sat((t-18.4)/1.36)))
  $('#cursor').style.opacity=1-send
  $('#sent').style.opacity=send
  pose(reply,838+68*open-25*send,.64+.36*open,14-17*open,583,36*(1-open)-6,at(18.25,.54,F))
 }
 if(t>20.15&&t<23.88){
  const lead=at(21.14,.87),zoom=at(22.52,1.06)
  pose(pipe,763-187*lead-10*zoom,.92+.065*lead+.046*zoom,0,540,8-8*lead)
  document.querySelectorAll('.track').forEach((track,i)=>track.style.setProperty('--progress',at(20.77+i*.8,.84,G)*100+'%'))
  $('#flow').children[2].style.transform='scale('+(1+.36*zoom)+')'
  const v=at(21.06,.6,F)
  pose(promptText,1029-67*v,.87+.13*v,0,540,0,v)
 }
 if(t>22.84){
  for (const {start,life,x,y,rise,angle,blur,alpha,el} of sales){
   const age=sat((t-start)/life)
   const u=G(sat((paperTime()-start)/life))
   const fade=G(sat(age/.34))*(1-G(sat((age-.57)/.43)))
   pose(el,y-rise*u,.74+.26*u,angle*(1-.35*u),x+angle*u,0,alpha*.76*fade,blur)
  }
  const focus=at(23.3,.77),ital=at(24.13,.54,F),last=at(25.21,.65)
  const printIn=paperEase(23.25,.84,G),step=Math.round(paperTime()*10)
  pose(calendar,593-84*printIn+2*pulse(step,234,1.24),.58+.46*printIn+.005*pulse(step,234,2.4),-7*(1-printIn)+.64*pulse(step,234,1.7),540,-10*(1-printIn))
  calendar.firstChild.style.filter='contrast('+(1+.034*pulse(step,234,2.1))+')'
  pose(offer,920+69*(1-focus)-31*last,.89+.11*focus,0,540,0,at(23.54,.52,F))
  $('#cta i').style.transform='scale('+(.82+.18*ital)+')'
  $('#cta i').style.opacity=ital
  pose(link,1240-67*last,.91+.09*last,0,540,0,last)
 }
}
const rendering=location.search.includes('render')
window.seek=draw
const bar=$('input'),button=$('button')
if(rendering)document.body.className='render'
function fit(){ $('#world').style.transform='scale('+$('#screen').getBoundingClientRect().width/1080+')' }
onresize=fit;fit()
// A cópia de estudo usa o relógio do navegador sem precisar da mixagem.
let running=false, startTime=0, raf=0
function tick(){
 const time=running?Math.min(+bar.max,(performance.now()-startTime)/1000):+bar.value
 draw(time)
 bar.value=time
 if(time>=+bar.max) running=false
 button.textContent=running?'Ⅱ':'▶'
 $('output').textContent='0:'+String(Math.floor(time)).padStart(2,'0')+' / 0:27'
 if(running)raf=requestAnimationFrame(tick)
}
function toggle(){
 cancelAnimationFrame(raf)
 if(+bar.value>=+bar.max)bar.value=0
 running=!running
 startTime=performance.now()-1000*bar.value
 tick()
}
bar.oninput=()=>{cancelAnimationFrame(raf);running=false;tick()}
$('#screen').onclick=button.onclick=toggle
onkeydown=e=>{if(e.code==='Space'){e.preventDefault();toggle()}}
window.ready=Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]).then(tick)
