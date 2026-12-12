const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const bars=(n,h)=>Array.from({length:n},(_,i)=>'<i style="height:'+ (3+h*(.15+.85*Math.abs(Math.sin(i*.16)*Math.cos(i*.051)))*(.55+.45*Math.abs(Math.sin(i*73))))+'px;animation-delay:-'+i*.143+'s"></i>').join('')
$('.bars').innerHTML=bars(27,30)
let playing=!reduced,elapsed=0,last=performance.now(),pointer=0
function controls(){
 $('.capsule').classList.toggle('paused',!playing)
 $('#play').setAttribute('aria-label',playing?'Приостановить демонстрацию':'Запустить демонстрацию')
}
controls()
$('#play').onclick=()=>{playing=!playing;controls()}
addEventListener('pointermove',e=>pointer=e.clientX/innerWidth-.5)
function draw(c,t){
 const box=c.getBoundingClientRect()
 if(box.bottom<0||box.top>innerHeight)return
 const w=box.width,h=box.height,d=Math.min(devicePixelRatio,2),ctx=c.getContext('2d')
 if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h)
 const {sin,cos,exp}=Math
 for(let j=0;j<96;j++){
  const k=j/95
  ctx.beginPath()
  ctx.strokeStyle='hsla('+(9+24*k)+',98%,'+(52+15*k)+'%,'+(.68-.32*k)+')'
  ctx.lineWidth=.85
  for(let i=0;i<=360;i++){
   const x=i/360,u=x-.5,edge=1-exp(-u*u*30),v=k-.5
   const y=.59+edge*(.22*sin(11*x+t*.63+v*2.8)+.145*cos(18*x-t*.55+v*3.2)+.1*sin(7*x+t+pointer)+v*.23)+.047*sin(x*21+t+k*3)
   ctx.lineTo(w*x,h*(.59+.4*Math.tanh((y-.59)*2.55)))
  }
  ctx.stroke()
 }
}
function paint(){all('canvas').forEach(c=>draw(c,elapsed/1800))}
function frame(now){
 if(now-last>32){if(playing&&!document.hidden){elapsed+=Math.min(now-last,100);paint();const sec=Math.floor(elapsed/1000);$('time').textContent=[Math.floor(sec/60),sec%60].map(n=>String(n).padStart(2,'0')).join(':')}last=now}
 requestAnimationFrame(frame)
}
paint();requestAnimationFrame(frame);addEventListener('resize',paint);if(reduced)addEventListener('scroll',paint,{passive:true})
const examples=[
['Voxa записывает ваш микрофон и звук собеседников. Во время встречи можно поставить запись на паузу или отметить важную фразу.','<b>● Идёт запись</b>　 12:08<div class="bars">'+bars(106,93)+'</div>Закладка　·　Сроки запуска'],
['После остановки Voxa начнёт расшифровку и разделит реплики по участникам. Имена можно изменить.','<b>Анна　 12:08</b><br>Давайте откроем доступ в пятницу. Я подготовлю анонс.<br><br><b>Иван　 12:14</b><br>Хорошо, я проверю установку до четверга.'],
['Выберите шаблон конспекта. Локальная модель выделит решения и задачи из расшифровки.','<b>Решение</b><br>Открыть доступ в пятницу.<br><br><b>Что нужно сделать</b><br>Анна — подготовить анонс.<br>Иван — проверить установку до четверга.']]
function select(i){
 all('.choices button').forEach((b,n)=>b.setAttribute('aria-pressed',n===i))
 $('#explain').textContent=examples[i][0];$('#example').innerHTML=examples[i][1]
 if(!reduced)$('#example').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:450})
}
select(0);all('.choices button').forEach((b,i)=>b.onclick=()=>select(i))
const message='Встречаемся в пятницу в десять. Я пришлю ссылку заранее.'
const observer=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{
 if(!isIntersecting)return
 target.classList.remove('hidden');observer.unobserve(target)
 if(target.querySelector('#typed')){
 let n=0;const timer=setInterval(()=>{ $('#typed').textContent=message.slice(0,++n);if(n>=message.length)clearInterval(timer)},47)
 }
}),{rootMargin:'0px 0px 60px'})
if(!reduced)all('.reveal').forEach(el=>{el.classList.add('hidden');observer.observe(el)})
else $('#typed').textContent=message
const initial=$('#answer').textContent
function reset(){ $('#answer').textContent=initial;$('#show').textContent='Показать →' }
$('#ask').onclick=reset
$('#show').onclick=()=>{
 if($('#answer').querySelector('select'))return reset()
 $('#answer').innerHTML='<label>Звук и микрофон　·　Пример<br><select style="font:inherit;padding:10px;margin-top:10px;border:2px solid coral;border-radius:10px"><option>Микрофон MacBook</option><option>AirPods</option><option>USB-микрофон</option></select></label>'
 $('#show').textContent='Вернуться в чат'
 $('#answer select').focus({preventScroll:true})
}
