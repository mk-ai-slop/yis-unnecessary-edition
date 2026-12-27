'use strict';
const {stats,year,activities,asOf,initials}=profile;
const $=s=>document.querySelector(s);
const page=$('#page'),canvas=$('#art'),math=$('#math'),sharing=$('#sharing');
const brand=initials+' / '+String(year).slice(-2);
const stamp=asOf+' · '+activities+' activities';
const tagline='You recorded everything. We counted the wrong things.';
const fmt=n=>Math.round(n).toLocaleString('en-US');
const pad=n=>String(n).padStart(2,'0');
const ink='#151525',milk='#fff9e8',blue='#3031ed',lime='#d6ff42',pink='#ff9fc8',red='#ff552c';
const colors=[[blue,milk,lime],[milk,ink,blue],[ink,milk,lime],[pink,ink,ink],
  [red,ink,ink],[blue,milk,lime],['#97f1de',ink,blue],[lime,ink,blue],[ink,milk,lime]];
const cards=[{id:'',kind:0,title:'Cover'}];
let ml=100,cents=20;

// Position varies by athlete. Art kind and URL slug never change.
function add(key,kind,id,title,method,describe){
  const stat=stats[key];
  if(!stat || !Number.isFinite(stat.value) || stat.value<=0 || !stat.count || profile.hidden?.includes(key))return;
  const group=({flight:'runs',bounce:'runs',turns:'rides',kwh:'rides',shifts:'rides'})[key]||'activities';
  const coverage=stat.count+' of '+stat.total+' '+group+(stat.hours?' · '+stat.hours.toFixed(1)+' hours of contributing activities.':'.')+' Missing readings are excluded.';
  const card={id,kind,title,method,coverage,refresh(){Object.assign(this,describe(stat.value,stat))}};
  card.refresh();
  cards.push(card);
}
function airborne(s){
  const days=s/86400;
  if(days<1)return 'That’s the total time both feet were off the ground while running.';
  const duration=days>=2.45 && days<2.5?'nearly two and a half days':
    days>=1.74 && days<1.8?'about a day and three quarters':
    'about '+days.toFixed(1)+' days';
  return 'That’s '+duration+' with both feet off the ground while running.';
}
add('flight',1,'airborne','Time airborne',
  'For each run, estimate the fraction of each minute spent on the ground from cadence and contact time. Subtract that from the time with running dynamics. Walk breaks and changes in pace make this an approximation.',
  s=>({headline:'You were airborne for',number:(s/3600).toFixed(1)+' hours',copy:airborne(s),detail:profile.flightNote||'',label:'Time airborne'}));
add('bounce',4,'vertical-oscillation','Vertical oscillation',
  'Vertical oscillation measures how far your torso moves up and down with each step. For each run, we multiply the average rise by the estimated number of steps with readings. We count the upward motion once per step.',
  m=>({headline:'Your vertical oscillation added up to',number:(m/8848.86).toFixed(m<88488.6?1:0)+' Everests',unit:(m/1609.344).toFixed(1)+' miles',
    copy:'All from a few centimeters of up-and-down movement with every running stride.',label:'Vertical oscillation',
    detail:fmt(m)+' meters of movement ÷ 8,848.86 meters per Everest = '+(m/8848.86).toFixed(1)+' Everest heights. This excludes elevation gain from climbing hills.'}));
add('turns',2,'pedal-revolutions','Pedal revolutions',
  'Average crank rpm × timer minutes with cadence readings. Each full turn counts once. Recorded zeros stay in the average.',
  n=>{
    const mm=profile.crankMm;
    const miles=n*2*Math.PI*mm/1609344;
    return {number:fmt(n),label:'Pedal turns',
      unit:mm?'About '+fmt(miles)+' miles in circles':'',
      copy:mm?'That’s how far each foot traveled around the crank.':fmt(n*2)+' individual pedal strokes.',
      detail:mm?'Each pedal follows a circle with a radius of '+mm+' mm. Multiply the circumference by '+fmt(n)+' turns to estimate the path of each pedal relative to the bike. This assumes the same crank length on every contributing ride.':''};
  });
add('shifts',7,'shifts','Gear shifts',
  'Each front or rear gear change recorded in a FIT file counts once. A change at both derailleurs counts as two.',
  (n,s)=>{
    const minutes=Math.round(s.favoriteSeconds/60);
    const duration=minutes>0?' · '+Math.floor(minutes/60)+'h\u00a0'+pad(minutes%60)+'m':'';
    const unit=s.favorite?'Favorite gear: '+s.favorite.replace('x','\u00a0×\u00a0')+duration:'';
    return {number:fmt(n),unit,copy:profile.shiftCopy||'',label:'Gear shifts',
      detail:fmt(s.front)+' front shifts + '+fmt(s.rear)+' rear shifts. The busiest ride logged '+fmt(s.peak)+' shifts.'+
      (s.favorite?' The '+s.favorite.replace('x',' × ')+' combination led with '+(s.favoriteSeconds/3600).toFixed(1)+' of '+(s.knownSeconds/3600).toFixed(1)+' hours of known gear time. Includes coasting. Excludes recorded timer stops, time before the first known gear and sessions where gear time exceeds timer time by more than 1%. All shift events still count.':'')};
  });
add('beats',3,'heartbeats','Heartbeats',
  'Multiply average heart rate by timer minutes for each activity. Sum the results before rounding.',
  n=>({number:fmt(n),label:'Heartbeats',unit:'An estimated '+fmt(Math.round(n*ml/1000000)*1000)+' liters of blood pumped',
    detail:'The example assumes '+ml+' mL of blood per beat. Garmin recorded heart rate. Volume per beat varies by person and effort. Try a different assumption below.'}));
add('calories',6,'calories','Calories',
  'Sum of the recorded calorie estimates for workouts with data. '+(profile.calorieSource||''),
  n=>({headline:'You burned the equivalent of',number:fmt(n/200),unit:'ice cream cones',label:'Ice cream cones',
    copy:fmt(n)+' calories burned across recorded workouts.',
    detail:fmt(n)+' kcal ÷ 200 kcal per <a href="https://www.mcdonalds.com/us/en-us/product/vanilla-cone.html" target="_blank" rel="noopener">McDonald’s vanilla cone</a>, rounded to the nearest cone.'}));
add('kwh',5,'human-generator','Human generator',
  'Mean recorded watts × timer seconds × the fraction of samples with power, divided by 3,600,000. Recorded zeros count. This estimates mechanical work at the bike.',
  k=>({number:'$'+(k*cents/100).toFixed(2),label:'Electricity',
    unit:'Estimated value of '+k.toFixed(1)+' kWh of cycling energy',
    copy:'Your least profitable side hustle.',
    detail:'At '+cents+'¢ per kWh, this assumes perfect conversion to electricity. Real equipment would lose some energy.'}));

const statsCards=cards.slice(1);
const total=statsCards.length;
cards.push({id:'summary',kind:8,title:'Year in Sport'});
const ids=cards.map(d=>d.id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let i=0,paused=reduce.matches,time=.4,last=0,numberFrame=0;
const seen=new Set();
const current=()=>cards[i];
const onPoster=()=>current().kind===8;
const chapter=(n)=>pad(n)+' / '+pad(total);
const words=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
const closing=activities+' activities. '+(words[total]||String(total)).replace(/^./,x=>x.toUpperCase())+' completely unnecessary '+(total===1?'stat.':'stats.');
$('#brand').textContent=brand;
$('#math small').textContent=profile.name+' · Garmin · '+year;
function setPlayer(){
  const action=paused?'Play animation':'Pause animation';
  $('#pause').setAttribute('aria-label',action);
  $('#pause').title=action;
  $('#pause').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="'+
    (paused?'M7 4L20 12L7 20Z':'M5 4H10V20H5ZM14 4H19V20H14Z')+'"/></svg>';
}
function renderArt(){if(!onPoster())paint(canvas,current().kind,time)}
function frame(now){
  if(!paused&&!math.open&&!sharing.open&&!onPoster()&&now-last>32){
    time+=Math.min((now-last)/1000,.05);last=now;renderArt();
  }
  requestAnimationFrame(frame);
}
function finishNumber(){
  cancelAnimationFrame(numberFrame);
  if($('.number'))$('.number').textContent=current().number;
}
function countUp(d){
  if(seen.has(d.id)||paused||reduce.matches)return;
  seen.add(d.id);
  const el=$('.number'),parts=d.number.match(/^(\$?)([\d,.]+)(.*)$/);
  if(!parts)return;
  const [,prefix,raw,unit]=parts,amount=Number(raw.replaceAll(',',''));
  const places=raw.includes('.')?raw.split('.')[1].length:0;
  const start=performance.now();
  const tick=now=>{
    const u=Math.min(1,Math.max(0,(now-start)/550));
    if(u===1){el.textContent=d.number;return}
    const val=amount*(1-Math.pow(1-u,3));
    el.textContent=prefix+(places?val.toFixed(places):fmt(val))+unit;
    numberFrame=requestAnimationFrame(tick);
  };
  tick(start);
}
$('#pause').onclick=()=>{paused=!paused;finishNumber();setPlayer()};
setPlayer();

function openMath(){
  finishNumber();
  const d=current(),heart=d.kind===3;
  const el=$('#details');
  el.innerHTML='<p>'+d.method+'</p><b>Coverage</b>'+d.coverage+
    (d.detail?'<b>Behind the number</b><span id="why">'+d.detail+'</span>':'');
  if(heart||d.kind===5){
    el.insertAdjacentHTML('beforeend','<label for="adjust">'+(heart?'Assumed mL per beat':'Electricity rate in cents per kWh')+
      '</label><input type="range" id="adjust" min="'+(heart?60:5)+'" max="'+(heart?160:60)+'" step="'+(heart?5:1)+
      '" value="'+(heart?ml:cents)+'"><output for="adjust" aria-live="polite"></output>'+
      (heart?'<a href="https://pubmed.ncbi.nlm.nih.gov/1529949/" target="_blank" rel="noopener">Study of stroke volume during exercise</a>':''));
    const slider=$('#adjust');
    slider.oninput=()=>{
      if(heart)ml=+slider.value;else cents=+slider.value;
      d.refresh();
      $('#why').textContent=d.detail;
      $('output').textContent=heart?ml+' mL × '+fmt(stats.beats.value)+' beats ≈ '+fmt(stats.beats.value*ml/1000)+' liters':
        cents+'¢ per kWh × '+stats.kwh.value.toFixed(3)+' kWh ≈ '+d.number;
      $('.number').textContent=d.number;
      $('.sr').textContent=d.number;
      $('.unit').textContent=d.unit;
    };
    slider.oninput();
  }
  math.showModal();math.scrollTop=0;
}

function miniature(d){
  const a=document.createElement('canvas');
  paint(a,d.kind,1.34,288,242);
  a.setAttribute('aria-hidden','true');
  return a;
}
function poster(){
  const rows=$('#results');
  rows.replaceChildren();
  rows.style.setProperty('--rows',total);
  for(const d of statsCards){
    const item=document.createElement('button');
    const [bg,fg]=colors[d.kind];
    item.style.backgroundColor=bg;item.style.color=fg;
    const label=document.createElement('span'),value=document.createElement('strong');
    label.textContent=d.label;value.textContent=d.number;
    item.append(miniature(d),label,value);
    item.onclick=()=>show(ids.indexOf(d.id));
    rows.append(item);
  }
}
function locate(){return Math.max(0,ids.indexOf(location.hash.slice(1)))}
function syncLink(){
  const url=new URL(location.href);
  url.hash=current().id;
  if(url.href!==location.href)history.replaceState(null,'',url);
  document.title=profile.name+' · '+year+' · '+(onPoster()?'Summary · ':i?current().title+' · ':'')+'Year in Sport: Unnecessary Edition';
}
function show(n,animate=true){
  cancelAnimationFrame(numberFrame);
  const prev=i;
  i=Math.min(Math.max(n,0),cards.length-1);
  syncLink();
  const d=current(),end=onPoster(),copy=$('.copy');
  page.dataset.i=d.kind;
  ['--bg','--fg','--accent'].forEach((k,j)=>document.body.style.setProperty(k,colors[d.kind][j]));
  $('#art').hidden=end;$('#results').hidden=!end;
  $('#pause').hidden=end;$('#share').hidden=end;
  $('#chap').textContent=i&&!end?'Unnecessary Edition':'';
  if(!i||end){
    copy.innerHTML='<div class="athlete"></div><h1>Year in <br>Sport<em>Unnecessary <br>Edition</em></h1><p></p><div class="meta"></div>';
    $('.athlete').textContent=profile.name+' · '+year;
    $('.copy p').textContent=end?closing:tagline.replace('. We','.\nWe');
    $('.meta').textContent=end?'Through '+asOf:stamp;
    if(end)poster();
  }else{
    copy.innerHTML='<h2></h2><div class="number" aria-hidden="true"></div><span class="sr"></span><div class="unit"></div><p></p><button class="link">How was it calculated?</button>';
    $('.copy h2').textContent=d.headline||d.title;
    $('.number').textContent=d.number;
    $('.sr').textContent=d.number;
    $('.unit').textContent=d.unit||'';
    $('.copy p').textContent=d.copy||'';
    $('.link').onclick=openMath;
    countUp(d);
  }
  $('#back').hidden=!i;
  $('#replay').hidden=!end;
  $('#next').textContent=end?'Share my year':!i?'Start recap':i===total?'See summary':'Next';
  $('#position').textContent=end?'':i?chapter(i):'';
  document.querySelectorAll('nav button').forEach((b,j)=>{
    b.setAttribute('aria-current',String(j===i));
    b.classList.toggle('past',j<i);
  });
  renderArt();
  if(animate&&!paused&&!reduce.matches){
    const main=$('main');
    main.getAnimations().forEach(a=>a.cancel());
    main.animate([{opacity:.25,transform:'translateX('+(i<prev?-28:28)+'px)'},{opacity:1,transform:'translateX(0)'}],
      {duration:270,easing:'cubic-bezier(.22,.76,.3,1)'});
  }
}
cards.forEach((d,j)=>{
  const b=document.createElement('button');
  b.title=d.id==='summary'?'Summary':d.title;
  b.setAttribute('aria-label',b.title);
  b.onclick=()=>show(j);
  $('nav').append(b);
});
$('#brand').onclick=$('#replay').onclick=()=>show(0);
$('#back').onclick=()=>show(i-1);
$('#next').onclick=()=>onPoster()?openShare():show(i+1);
$('#close').onclick=()=>math.close();
$('#dismiss').onclick=()=>sharing.close();
for(const dialog of [math,sharing])dialog.onclick=e=>{
  const box=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom))dialog.close();
};
window.addEventListener('hashchange',()=>{
  for(const x of document.querySelectorAll('dialog[open]'))x.close();
  show(locate());
});
window.addEventListener('keydown',e=>{
  if(math.open||sharing.open||e.altKey||e.ctrlKey||e.metaKey)return;
  if(e.key==='ArrowRight'&&!onPoster())show(i+1);
  if(e.key==='ArrowLeft'&&i)show(i-1);
});
let touch;
page.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null};
page.ontouchcancel=()=>{touch=null};
page.ontouchend=e=>{
  if(!touch)return;
  const a=e.changedTouches[0],dx=a.clientX-touch.clientX;
  if(Math.abs(dx)>45&&Math.abs(dx)>1.3*Math.abs(a.clientY-touch.clientY)&&
    (dx<0?!onPoster():i>0)){
    if(e.cancelable)e.preventDefault();
    show(i+(dx<0?1:-1));
  }
  touch=null;
};
window.addEventListener('resize',renderArt);
show(locate(),false);
requestAnimationFrame(frame);

// Story exports use the final values even if the count-up is still running.
function story(){
  const b=document.createElement('canvas');b.width=1080;b.height=1920;
  const ctx=b.getContext('2d'),d=current(),[bg,fg,accent]=colors[d.kind];
  ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1920);
  function line(str,x,y,size,color=fg,maxWidth=940,face='bold',align='left'){
    ctx.font=face+' '+size+'px Arial, sans-serif';
    ctx.textAlign=align;ctx.fillStyle=color;ctx.fillText(str,x,y,maxWidth);
  }
  function wrap(text,y,size){
    ctx.font='normal '+size+'px Arial, sans-serif';
    let row='';
    for(const word of text.split(' ')){
      if(ctx.measureText(row+' '+word).width>925){
        line(row,70,y,size,fg,940,'normal');row='';y+=size*1.18;
      }
      row+=(row?' ':'')+word;
    }
    if(row)line(row,70,y,size,fg,940,'normal');
  }
  line(profile.name.toUpperCase(),70,180,39,fg,750);
  line(String(year),1010,180,39,fg,172,'bold','right');
  ctx.fillStyle=fg;ctx.fillRect(70,213,940,4);
  if(onPoster()){
    line('Year in Sport',66,343,116);
    line('Unnecessary Edition',66,439,83,lime,940,'italic bold');
    const top=510,step=1036/total;
    statsCards.forEach((card,index)=>{
      const [color,txt]=colors[card.kind],y=top+index*step;
      ctx.fillStyle=color;ctx.fillRect(68,Math.round(y),944,Math.ceil(step)-5);
      const art=miniature(card),h=Math.min(141,step-14),middle=y+step/2-3;
      ctx.drawImage(art,80,middle-h/2,h*288/242,h);
      if(card.kind===4){
        line('Vertical',258,middle-6,40,txt,337);
        line('oscillation',258,middle+37,40,txt,337);
      }else line(card.label,258,middle+15,43,txt,337);
      line(card.number,982,middle+20,57,txt,365,'bold','right');
    });
    line(closing,70,1634,39,milk);
    line('THROUGH '+asOf.toUpperCase(),70,1704,31,lime);
    return b;
  }
  if(!i){
    line('Year in Sport',65,411,141);
    line('Unnecessary Edition',66,533,93,accent,940,'italic bold');
    line('You recorded everything.',70,684,53,fg,940,'normal');
    line('We counted the wrong things.',70,748,53,fg,940,'normal');
  }else{
    if(d.kind===4){
      line('Your vertical oscillation',70,308,67);
      line('added up to',70,384,67);
    }else line(d.headline||d.title,70,378,d.headline?67:85);
    line(d.number,65,545,161,accent);
    if(d.unit)line(d.unit,70,649,54);
    if(d.copy)wrap(d.copy,d.unit?734:665,d.headline?42:45);
  }
  const art=document.createElement('canvas');
  paint(art,d.kind,1.34,1000,760);
  ctx.drawImage(art,40,851,1000,760);
  line(stamp.toUpperCase(),70,1690,34);
  line('UNNECESSARY EDITION',70,1750,34);
  return b;
}
let file,shareURL,revision=0;
const feedback=$('#feedback');
function openShare(){
  finishNumber();
  const request=++revision;
  const label=onPoster()?'Year in Sport':i?current().title:'Year in Sport';
  $('#subject').textContent=label;
  $('#what').textContent=onPoster()?'Save the poster or share the link to your summary. Anyone with the link can browse your recap.':
    i?'The link opens this card. Anyone with it can browse the full recap.':'The link opens the full recap.';
  $('#url').value=location.href;
  feedback.textContent='';
  $('#send').hidden=!navigator.share;
  $('#picture').hidden=$('#save').hidden=true;
  $('#preview').removeAttribute('src');
  sharing.showModal();sharing.scrollTop=0;
  const name=year+'-'+profile.slug+'-'+(current().id||'year-in-sport')+'.png';
  story().toBlob(blob=>{
    if(!sharing.open||request!==revision)return;
    if(!blob){feedback.textContent='Image unavailable. You can still copy the link.';return}
    if(shareURL)URL.revokeObjectURL(shareURL);
    shareURL=URL.createObjectURL(blob);
    $('#preview').src=$('#save').href=shareURL;
    $('#save').download=name;
    $('#save').hidden=false;
    file=new File([blob],name,{type:'image/png'});
    $('#picture').hidden=!(navigator.share&&navigator.canShare?.({files:[file]}));
  },'image/png');
}
$('#share').onclick=openShare;
$('#url').onclick=()=>$('#url').select();
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('#url').value);feedback.textContent='Link copied.'}
  catch{$('#url').select();feedback.textContent='Copy the selected link.'}
};
async function send(payload){
  try{await navigator.share(payload)}
  catch(e){if(e.name!=='AbortError')feedback.textContent='Use Copy link or Save story instead.'}
}
$('#send').onclick=()=>send({title:document.title,url:$('#url').value});
$('#picture').onclick=()=>send({files:[file]});

