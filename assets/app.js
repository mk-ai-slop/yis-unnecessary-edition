const {stats,year,activities,asOf,initials}=profile;
const brand=initials+' / '+String(year).slice(-2);
const stamp=asOf+' · '+activities+' activities';
const beats=stats.beats?.value, energy=stats.kwh?.value;
const fmt=x=>Math.round(x).toLocaleString('en-US');
const cards=[null],ids=[''],kinds=[0];
function add(key,kind,id,title,method,describe){
  const stat=stats[key];
  if(!stat || !Number.isFinite(stat.value) || stat.value<=0 || !stat.count)return;
  const {value,count,total,hours}=stat;
  const [number,unit='',copy='',detail='']=describe(value);
  const group=({flight:'runs',bounce:'runs',turns:'rides',kwh:'rides',shifts:'rides'})[key]||'activities';
  const coverage=count+' of '+total+' '+group+(hours?' · '+hours.toFixed(1)+' hours of contributing activities.':'.')+' Missing readings are excluded.';
  cards.push([title,key==='calories'?title+' · '+count+' workouts':title,number,unit,copy,method,coverage,detail]);
  ids.push(id); kinds.push(kind);
}
add('flight',1,'airborne','Time airborne',"Estimate. For each run, subtract estimated foot contact time from time with running dynamics. Multiply timer seconds by the share of samples with contact data, then by (1 − steps per minute × contact milliseconds ÷ 60,000). Walk breaks, stops and changes in pace make this an approximation.",s=>[
  (s/3600).toFixed(1)+' hours','', 'Both feet off the ground for '+(s/86400).toFixed(2)+' days.',profile.flightNote||'']);
add('turns',2,'pedal-revolutions','Pedal revolutions',"Estimate. Average crank rpm × estimated timer minutes with cadence, based on the share of records with a reading. One full turn counts once, even though both legs helped. Recorded zeros stay in the average.",n=>[fmt(n)]);
add('shifts',7,'shifts','Gear shifts',
  'Each front or rear gear-change event in a Garmin FIT file counts once. If both derailleurs move, that counts as two shifts. Button presses are not recorded.',
  n=>{
    const s=stats.shifts;
    const minutes=Math.round(s.favoriteSeconds/60);
    const duration=minutes>0 ? ' · '+Math.floor(minutes/60)+'h\u00a0'+String(minutes%60).padStart(2,'0')+'m' : '';
    const favorite=s.favorite ? 'Favorite gear: '+s.favorite.replace('x','\u00a0×\u00a0')+duration : '';
    const detail=fmt(s.front)+' front shifts + '+fmt(s.rear)+' rear shifts. The busiest ride logged '+fmt(s.peak)+' shifts.'+
      (s.favorite?' The '+s.favorite.replace('x',' × ')+' combination led with '+(s.favoriteSeconds/3600).toFixed(1)+' of '+(s.knownSeconds/3600).toFixed(1)+' hours of known gear time. Ranked by estimated time in gear, including coasting. Excludes recorded timer stops, time before the first known gear, and sessions where gear time exceeds timer time by more than 1%. All shift events still count.':'');
    return [fmt(n),favorite,profile.shiftCopy||'',detail]
  });
add('beats',3,'heartbeats','Heartbeats',"Estimate. Average heart rate × timer minutes for each activity, summed before rounding.",n=>[
  fmt(n),'About '+fmt(Math.round(n/10000)*1000)+' liters of blood pumped','Assuming 100 mL per beat.',"Garmin recorded heart rate, but it cannot tell us your volume per beat. The 100 mL example is a round assumption. Actual stroke volume varies with effort and person. Try a different assumption below."]);
add('bounce',4,'vertical-oscillation','Vertical Oscillation',"Estimate. For each run, multiply the estimated steps with vertical oscillation data by the average rise of your torso per step. Count the upward part once, even on flat roads.",m=>[
  (m/1609.344).toFixed(1)+' miles','About '+(m/8848.86).toFixed(m<88488?1:0)+' Everests',"All that vertical motion, and the finish line was still straight ahead.",
  fmt(m)+' meters of cumulative upward movement ÷ 8,848.86 meters above sea level = '+(m/8848.86).toFixed(1)+' Everest heights. This measures motion, not elevation gain.']);
add('kwh',5,'human-generator','Human generator',"Estimate. Mean recorded watts × timer seconds × the fraction of samples with power, divided by 3,600,000. Recorded zeros count. This represents mechanical work at the bike.",k=>[
  k.toFixed(1)+' kWh','$'+(k*.2).toFixed(2)+' worth of electricity','Your least profitable side hustle.',
  'At an example rate of $0.20 per kWh, '+k.toFixed(3)+' kWh would cost $'+(k*.2).toFixed(2)+'. This assumes perfect conversion. Actual generation would lose energy.']);
add('calories',6,'calories','Calories','Sum of recorded workout calories. '+(profile.calorieSource||''),n=>[
  fmt(n),'≈ '+fmt(n/200)+' ice cream cones','',fmt(n)+" kcal ÷ 200 kcal per <a style=\"display:inline;margin:0\" href=\"https://www.mcdonalds.com/us/en-us/product/vanilla-cone.html\" target=\"_blank\" rel=\"noopener\">McDonald’s vanilla cone</a>, rounded to the nearest cone."]);
document.querySelector('#brand').textContent=brand;
document.querySelector('dialog small').textContent=profile.name+' · Garmin · '+year;

const $=s=>document.querySelector(s),c=$('canvas'),modal=$('dialog'),page=$('#page');
let i=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,time=.4,last=0;
const ink='#151525',milk='#fff9e8',blue='#3031ed',lime='#d6ff42',pink='#ff9fc8',red='#ff552c';
const colors=[[blue,milk,lime],[milk,ink,blue],[ink,milk,lime],[pink,ink,ink],[red,ink,ink],[blue,milk,lime],["#97f1de",ink,blue],[lime,ink,blue]];
function toggle(){ $('#pause').textContent=paused?'Play':'Pause';$('#pause').classList.toggle('off',paused)}
$('#pause').onclick=()=>{paused=!paused;toggle()};toggle();
function frame(now){if(!paused&&!modal.open&&now-last>32){time+=Math.min((now-last)/1000,.05);last=now;paint(c,kinds[i],time)}requestAnimationFrame(frame)}
let ml=100,cents=20;
function controls(){
 const heart=kinds[i]===3;if(!heart&&kinds[i]!==5)return;
 const el=$('#details');
 el.innerHTML+='<label for="adjust">'+(heart?'Assumed mL per beat':'Electricity rate in cents per kWh')+'</label><input type="range" id="adjust" min="'+(heart?60:5)+'" max="'+(heart?160:60)+'" step="'+(heart?5:1)+'" value="'+(heart?ml:cents)+'"><output for="adjust" aria-live="polite"></output>'+(heart?'<a href="https://pubmed.ncbi.nlm.nih.gov/1529949/" target="_blank" rel="noopener">Study of stroke volume during exercise</a>':'');
 let slider=$('#adjust');slider.oninput=()=>{if(heart){ml=+slider.value;let liters=beats*ml/1000;$('output').textContent=ml+' mL × '+Math.round(beats).toLocaleString('en-US')+' beats ≈ '+Math.round(liters).toLocaleString('en-US')+' liters';cards[i][3]='About '+(Math.round(liters/1000)*1000).toLocaleString('en-US')+' liters of blood pumped';cards[i][4]='Assuming '+ml+' mL per beat.'}else{cents=+slider.value;let price='$'+(energy*cents/100).toFixed(2);$('output').textContent=cents+'¢ per kWh × '+energy.toFixed(3)+' kWh ≈ '+price;cards[i][3]=price+' worth of electricity';cards[i][4]='At '+cents+'¢ per kWh, assuming perfect conversion. Your least profitable side hustle.'}
 $('.unit').textContent=cards[i][3];$('.copy p').textContent=cards[i][4]};slider.oninput()
}
function locate(){return Math.max(0,ids.indexOf(location.hash.slice(1)))}
function syncLink(){const url=new URL(location.href);url.hash=ids[i];if(url.href!==location.href)history.replaceState(null,'',url);document.title=profile.name+' · '+profile.year+' · '+(i?cards[i][0]+' · ':'')+'Year in Sport: Unnecessary Edition'}
window.addEventListener('hashchange',()=>{document.querySelectorAll('dialog[open]').forEach(x=>x.close());show(locate())});
function show(n){i=(n+cards.length)%cards.length;syncLink();page.dataset.i=kinds[i];['--bg','--fg','--accent'].forEach((k,j)=>document.body.style.setProperty(k,colors[kinds[i]][j]));document.body.style.background=colors[kinds[i]][0];
const d=cards[i];$('#chap').textContent=i?'Unnecessary Edition':profile.name;
$('.copy').innerHTML=i?'<div class="eyebrow">'+stamp+'</div><h2>'+d[1]+'</h2><div class="number">'+d[2]+'</div><div class="unit">'+d[3]+'</div><p>'+d[4]+'</p><button class="link">How was it calculated?</button>':'<h1>Year in<br>Sport<em>Unnecessary<br>Edition</em></h1><p>Because the regular Year in Sport wasn’t weird enough for a quirky person like you.</p><div class="meta">'+stamp+'</div>';
if(kinds[i]===5) $('.copy p').textContent='At '+cents+'¢ per kWh, assuming perfect conversion. Your least profitable side hustle.';if(i)$('.link').onclick=()=>{$('#details').innerHTML='<p>'+d[5]+'</p><b>Coverage</b>'+d[6]+(d[7]?'<b>Behind the number</b>'+d[7]:'');controls();modal.showModal();modal.scrollTop=0};
$('.copy').classList.remove('pop');void $('.copy').offsetHeight;$('.copy').classList.add('pop');
$('#back').classList.toggle('hide',!i);$('#next').textContent=i===cards.length-1?'Replay':i?'Next':'Start recap';document.querySelectorAll('nav button').forEach((b,j)=>b.setAttribute('aria-current',j===i));paint(c,kinds[i],time)}
cards.forEach((d,j)=>{let b=document.createElement('button');b.ariaLabel=j?d[0]:'Cover';b.title=b.ariaLabel;b.onclick=()=>show(j);$('nav').append(b)});
$('#brand').onclick=()=>show(0);$('#back').onclick=()=>show(i-1);$('#next').onclick=()=>show(i+1);$('#close').onclick=()=>modal.close();modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)modal.close()};
onkeydown=e=>{if(document.querySelector("dialog[open]"))return;if(e.key==='ArrowRight')show(i+1);if(e.key==='ArrowLeft'&&i)show(i-1)};
let touch;page.ontouchstart=e=>touch=e.touches[0];page.ontouchend=e=>{if(!touch)return;let a=e.changedTouches[0],dx=a.clientX-touch.clientX;if(Math.abs(dx)>45&&Math.abs(dx)>1.3*Math.abs(a.clientY-touch.clientY)&&(dx<0||i))show(i+(dx<0?1:-1));touch=null};onresize=()=>paint(c,kinds[i],time);show(locate());requestAnimationFrame(frame)
const sharing=$('#sharing'),feedback=$('#feedback');
function story(){
 const b=document.createElement('canvas');b.width=1080;b.height=1920;const ctx=b.getContext('2d'),[bg,fg,highlight]=colors[kinds[i]],d=cards[i];ctx.fillStyle=bg;ctx.fillRect(0,0,1080,1920);
 function line(text,y,size,color=fg){ctx.font='bold '+size+'px Arial';ctx.fillStyle=color;ctx.fillText(text,74,y,932)}
 line(brand+'     •     YEAR IN SPORT',204,38);ctx.fillRect(74,245,932,4);
 line(d?d[0]:'Year in Sport',398,84);
 line(d?d[2]:'Unnecessary Edition',565,d?161:94,highlight);
 if(d&&d[3])line(d[3],668,52);
 const copy=d?d[4]:'Because the regular Year in Sport wasn’t weird enough for a quirky person like you.';
 ctx.font='44px Arial';ctx.fillStyle=fg;let row='',y=d&&d[3]?754:674;
 for(const word of copy.split(' ')){if(ctx.measureText(row+word).width>925){ctx.fillText(row,74,y);row='';y+=55}row+=word+' '}ctx.fillText(row,74,y);
 const art=document.createElement('canvas');paint(art,kinds[i],1.34,1000,760);ctx.drawImage(art,40,888,1000,760);
 line(stamp.toUpperCase(),1710,34);line('UNNECESSARY EDITION',1772,34);return b
}
let file,shareURL;
$('#share').onclick=()=>{const d=cards[i];$('#subject').textContent=d?d[0]:'Year in Sport';$('#what').textContent=d?'The link opens this card. Anyone with it can browse the full recap.':'The link opens the full recap.';$('#url').value=location.href;feedback.textContent='';$('#send').hidden=!navigator.share;$('#send').style.display=navigator.share?'block':'none';$('#picture').style.display='none';$('#save').style.display='none';$('#preview').removeAttribute('src');sharing.showModal();sharing.scrollTop=0;
 const name=profile.year+'-'+profile.slug+'-'+(ids[i]||'year-in-sport')+'.png';story().toBlob(blob=>{if(!blob||!sharing.open)return;if(shareURL)URL.revokeObjectURL(shareURL);shareURL=URL.createObjectURL(blob);$('#preview').src=shareURL;$('#save').href=shareURL;$('#save').download=name;$('#save').style.display='block';file=new File([blob],name,{type:'image/png'});if(navigator.canShare?.({files:[file]}))$('#picture').style.display='block'},'image/png')};
$('#dismiss').onclick=()=>sharing.close();$('#url').onclick=()=>$('#url').select();
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('#url').value);feedback.textContent='Link copied.'}catch{$('#url').select();feedback.textContent='Copy the selected link.'}};
async function send(payload){try{await navigator.share(payload)}catch(e){if(e.name!=='AbortError')feedback.textContent='Use Copy link or Save story instead.'}}
$('#send').onclick=()=>send({title:document.title,url:$('#url').value});$('#picture').onclick=()=>send({files:[file]});
