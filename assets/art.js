function paint(c,id,t,width,height){
 const w=width||c.clientWidth,h=height||c.clientHeight,d=width?1:Math.min(2,devicePixelRatio);
 if(!w||!h)return;
 if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
 let g=c.getContext('2d'),s=Math.min(w/500,h/420),{sin,cos,PI:P}=Math;
 g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);g.translate(w/2,h/2);g.scale(s,s);
 const ink='#151525',milk='#fff9e8',blue='#3031ed',lime='#d6ff42',pink='#ff9fc8',red='#ff552c';
 const path=(fn,n=180)=>{g.beginPath();for(let j=0;j<=n;j++)g.lineTo(...fn(j/n))};
 const stroke=(color,width)=>{g.lineWidth=width;g.strokeStyle=color;g.stroke()};
 const fill=color=>{g.fillStyle=color;g.fill()};
 const circle=(x,y,r,color)=>{g.beginPath();g.arc(x,y,r,0,P*2);fill(color)};
 g.lineJoin='round';g.lineCap='round';
 if(id===0){
 g.rotate(-.48+.035*sin(t));g.scale(.78,.78);
 function loop(q,j){let a=q*P*2,b=j*8.3;return [(208+b)*cos(a),(124+b)*sin(2*a)+sin(a)*34+b*sin(a)*.7]}
 for(let part of [[.25,.75],[.75,1.25]]){
 for(let k=0;k<8;k++){path(u=>loop(part[0]+.5*u,k-3.5));stroke(k===0?ink:blue,11);stroke(k===0?ink:k===7?milk:lime,7.5)}
 for(let j=0;j<4;j++){let a=part[0]+.5*((t*.075+j*.251)%1),p=loop(a,j*2-2.5);circle(...p,10,ink);circle(p[0]-2,p[1]-3,9,j%2?milk:red)}
 }
 }else if(id===1){
 for(let k=0;k<6;k++){let a=((t*.2+k/6)%1);g.globalAlpha=1-a;g.beginPath();g.ellipse(0,116,70+a*167,14+a*43,0,0,P*2);stroke(ink,3)}
 g.globalAlpha=1;let y=55-Math.abs(sin(t*1.6+.75))*148;
 circle(0,y,85,ink);g.save();g.translate(0,y);g.rotate(t*.4);for(let j=-6;j<=6;j++){let a=j*12;g.beginPath();g.ellipse(0,a,Math.sqrt(85*85-a*a),14,0,0,P*2);stroke(milk,2)}g.restore();
 }else if(id===2){
 // Two sprockets with a common chain pitch and external tangent runs.
 const tau=2*P, R=107,r=R*18/48,D=286,phase=t*1.52-.92;
 const beta=Math.acos((r-R)/D),span=D*Math.sin(beta),wrap=2*R*beta;
 const length=2*span+wrap+2*r*(P-beta);
 const line=(x,y,u,v,col,b)=>{g.beginPath();g.moveTo(x,y);g.lineTo(u,v);stroke(col,b)};
 const xy=(x,r,a)=>[x+r*cos(a),r*sin(a)];
 g.scale(.81,.81);g.translate(70,0);g.rotate(.155);
 function pedal(a,front){
   const [x,y]=xy(0,156,a);
   line(0,0,x,y,ink,31);line(0,0,x,y,front?red:blue,23);
   g.save();g.translate(x,y);g.rotate(-.155);
   g.beginPath();g.roundRect(-32,-11,64,22,6);fill(front?milk:blue);stroke(ink,4);
   for(let k=-2;k<=2;k++)line(k*10,-5,k*10,4,ink,3);
   g.restore();
 }
 pedal(phase+P,false);
 function gear(x,r,n){
   g.save();g.translate(x,0);g.rotate(phase*48/n);
   path(u=>xy(0,r-6+5*cos(n*u*tau),u*tau),n*6);fill(lime);
   circle(0,0,r-19,ink);
   if(x===0){
     for(let j=0;j<4;j++){
       g.rotate(P/2);
       g.beginPath();g.moveTo(-19,0);g.lineTo(-26,-87);g.lineTo(26,-87);g.lineTo(19,0);fill(lime);
       circle(0,-71,10,ink);circle(0,-71,4,milk);
       line(-17,-84,-17,-55,ink,3)
     }
     circle(0,0,38,ink);circle(0,0,32,lime);
   }else{circle(0,0,16,milk);circle(0,0,9,ink)}
   g.restore()
 }
 gear(0,R,48);gear(-D,r,18);
 function chain(q){
   if(q<wrap)return xy(0,R,q/R-beta);
   q-=wrap;
   if(q<span)return [R*cos(beta)-q*sin(beta),R*sin(beta)+q*cos(beta)];
   q-=span;
   if(q<length-2*span-wrap)return xy(-D,r,beta+q/r);
   q=length-2*span-wrap+span-q;
   return [R*cos(beta)-q*sin(beta),-R*sin(beta)-q*cos(beta)]
 }
 path(u=>chain(u*length),320);stroke(ink,14);stroke(milk,8);
 const count=Math.round(length*48/(tau*R));
 for(let k=0;k<count;k++){
   let q=(k*length/count+R*(phase+beta))%length;
   let p=chain((q+length)%length);circle(...p,5.6,milk);circle(...p,2.8,ink)
 }
 // Short motion arcs frame the sweep of the cranks.
 for(let a of [phase,phase+P]){
   for(let j=0;j<2;j++){
     g.beginPath();g.arc(0,0,177+j*12,a-1.59+j*.3,a-.34-j*.16);stroke(j?blue:lime,j?4:7)
   }
 }
 pedal(phase,true);
 circle(0,0,24,ink);circle(0,0,17,red);circle(0,0,9,milk);circle(0,0,5,ink);
 }else if(id===7){
   // Twelve sprockets on one axle. Highlight travels across the cassette.
   const teeth=[30,27,24,21,19,17,16,15,14,13,12,11];
   const tick=t*2.7+3, step=Math.floor(tick)%22, active=Math.min(step,22-step);
   g.scale(.9,.9);g.rotate(-.32);
   g.translate(-111,-14);
   function disc(x,y,r,color){
     g.beginPath();g.ellipse(x,y,r*.52,r,0,0,P*2);fill(color);
   }
   for(let k=0;k<12;k++){
     const n=teeth[k],r=n*5.72,x=k*25,theta=t*.48;
     const raised=k===active, col=raised?red:milk;
     const ring=(off,color)=>{
       g.beginPath();
       for(let j=0;j<n;j++){
         for(const [u,dr] of [[0,-8],[.17,-8],[.26,1],[.66,1],[.75,-8]]){
           const a=theta+(j+u)*2*P/n;
           g.lineTo(x+off+.52*(r+dr)*cos(a),(r+dr)*sin(a))
         }
       }
       g.closePath();fill(color);stroke(ink,3)
     }
     ring(-6,ink);ring(0,col);
     disc(x,0,r-19,ink);
     disc(x+2,0,r-25,raised?pink:blue);
     for(let j=0;j<6;j++){
       const a=theta+j*P/3;
       path(u=>[x+2+.52*(r-22)*u*cos(a),(r-22)*u*sin(a)],1);
       stroke(ink,8)
     }
     if(raised){
       for(const side of [-1,1]){
         for(let j=-1;j<=1;j++){
           path(u=>[x+j*(12+u*9),side*(r+13+u*(j?10:20))],1);stroke(ink,5)
         }
       }
     }
   }
   disc(278,0,30,ink);disc(284,0,26,milk);disc(287,0,18,ink);
 }else if(id===3){
   // Illustrative double beat. The animation isn't an athlete's ECG.
   const phase=t%1, pulse=(p,w)=>Math.exp(-(((phase-p)/w)**2));
   const beat=pulse(.16,.065)+.56*pulse(.37,.062);
   const draw=(d,color,edge=ink,weight=7)=>{
     const shape=new Path2D(d);
     if(color){g.fillStyle=color;g.fill(shape)}
     if(edge){g.strokeStyle=edge;g.lineWidth=weight;g.stroke(shape)}
   };
   // A sweep traces the line behind the heart.
   const wave=new Path2D('M-237 16H-218L-204 -6L-189 34L-174 -64L-158 74L-142 16H143L157 -11L169 42L182 -75L198 55L209 16H237');
   g.strokeStyle=ink;g.lineWidth=9;g.stroke(wave);
   g.setLineDash([95,1100]);g.lineDashOffset=100-phase*1200;
   g.strokeStyle=lime;g.lineWidth=5;g.stroke(wave);
   g.setLineDash([]);g.lineDashOffset=0;
   for(const [x,y,dx,dy] of [[-135,-92,-28,-14],[-107,-118,-20,-30],[145,93,26,17],[129,119,15,29],[-117,110,-36,21],[140,-110,24,-23]]){
     path(u=>[x+dx*(u+beat*.32),y+dy*(u+beat*.32)],1);stroke(ink,8)
   }
   g.save();g.scale(.94+.078*beat,.94+.064*beat);g.rotate(-.05+.028*beat);
   const scarlet='#ff393c',shadow='#bf1447';
   // Arch, branch vessels and vena cava
   draw('M-50 -49C-71 -100 -36 -139 -13 -143L-20 -175L0 -180L8 -150L20 -151L23 -188L43 -186L41 -147L52 -144L66 -174L85 -164L73 -133C104 -111 104 -69 84 -33L45 -41C69 -103 9 -133 -4 -70L-5 -42Z',scarlet);
   draw('M-43 -88Q-42 -116 -13 -126',null,milk,6);
   draw('M-111 -7C-79 -49 -90 -119 -88 -149L-53 -149L-48 -83L-33 -52L-77 25Z',blue);
   draw('M-88 -149Q-74 -160 -53 -149Q-69 -139 -88 -149Z',milk,ink,5);
   draw('M-67 -119L-65 -93',null,milk,5);
   draw('M49 -42L114 -74L127 -44L63 -9Z',scarlet);
   draw('M-29 -30Q-17 -111 112 -113L119 -80Q48 -75 34 -23Z',blue);
   draw('M24 -69Q46 -90 86 -94',null,milk,6);
   // Ventricles and descending coronary branches
   draw('M-10 -46C43 -80 105 -43 118 13C127 57 115 143 91 173C69 199 -35 152 -81 106C-130 57 -138 6 -109 -29C-87 -54 -51 -60 -10 -46Z',scarlet);
   draw('M104 -11C131 15 116 133 89 169Q72 191 5 157C77 154 99 65 104 -11Z',shadow,null);
   draw('M-117 20C-145 -42 -99 -93 -50 -77Q-14 -64 -27 -29C-40 -14 -79 -20 -117 20Z',red);
   draw('M-90 -48Q-79 -60 -62 -57',null,milk,7);
   const vessels='M-37 -27C11 -40 22 -3 26 23S20 96 66 148M24 18Q69 4 86 -22M28 66Q4 47 -30 55T-90 42M37 106Q15 103 -2 86M-28 55L-53 80M62 1L81 9';
   draw(vessels,null,ink,11);draw(vessels,null,milk,4);
   draw('M-91 15Q-77 0 -55 1M-69 86Q-57 102 -31 112M60 36L61 54',null,milk,8);
   circle(-39,2,4,milk);
   g.restore();
 }else if(id===4){
 // Screen-printed ridgelines, with a switchback trail to the summit.
 g.scale(.94,.94);
 function poly(color,...pts){g.beginPath();for(const p of pts)g.lineTo(...p);g.closePath();fill(color)}
 circle(-96,-78,83,lime);
 for(const [x,y,len] of [[-149,-114,80],[-164,-96,45],[132,-64,75],[151,-48,36]]){
   const dx=9*sin(t*.6+y);path(u=>[x+dx+len*(u-.5),y],1);stroke(milk,6)
 }
 poly(blue,[-240,147],[-162,25],[-139,38],[-102,-31],[-31,42],[144,-36],[174,9],[186,6],[240,147]);
 poly(pink,[-240,147],[-162,25],[-178,69],[-139,38],[-102,-31],[-114,23],[-130,31],[-144,72]);
 poly(milk,[144,-36],[174,9],[186,6],[213,78],[158,21],[165,39],[131,6],[101,25]);
 const peak=[18,-151];
 poly(ink,[-240,161],[-146,71],[-106,55],[-71,-18],[-54,-24],peak,[54,-86],[74,-78],[103,-12],[131,2],[151,60],[240,161]);
 poly(milk,[-191,115],[-146,71],[-106,55],[-71,-18],[-54,-24],peak,[-5,-68],[3,-73],[-37,-8],[-29,-10],[-80,45],[-64,13],[-105,76],[-123,73]);
 poly(pink,peak,[-5,-68],[3,-73],[-37,-8],[-26,-33],[-53,-10]);
 poly(blue,peak,[54,-86],[74,-78],[103,-12],[131,2],[151,60],[211,130],[135,90],[71,17],[88,20],[38,-61],[44,-38]);
 poly(milk,peak,[54,-86],[74,-78],[103,-12],[72,-49],[73,-35],[42,-80]);
 poly(pink,[103,-12],[131,2],[151,60],[129,34],[133,50]);
 poly(blue,[-240,161],[-125,101],[-83,94],[-39,53],[-72,115],[2,86],[80,161]);
 poly(ink,[-240,161],[-120,124],[-81,135],[-33,114],[6,149],[92,91],[161,120],[240,161]);
 poly(pink,[-240,161],[-120,124],[-81,135],[-125,134],[-140,146]);
 poly(milk,[92,91],[161,120],[240,161],[155,136],[164,145],[112,120],[119,133]);
 const route=[[-114,152],[-20,119],[-41,99],[44,64],[1,40],[34,12],[3,-9],[24,-44],[10,-73],[20,-110],peak];
 const points=[];
 for(let i=1;i<route.length;i++){
   let [x,y]=route[i-1],[a,b]=route[i],n=Math.round(Math.hypot(a-x,b-y)/12);
   for(let k=0;k<n;k++)points.push([x+(a-x)*k/n,y+(b-y)*k/n])
 }
 points.push(peak);
 for(const p of points){circle(...p,4.7,ink);circle(...p,2.8,lime)}
 const q=Math.min(1,(t%6)/5)*(points.length-1),j=Math.min(points.length-2,Math.floor(q));
 const p=points[j].map((v,k)=>v+(points[j+1][k]-v)*(q-j));
 circle(...p,11,ink);circle(...p,7,lime);
 path(u=>[18,-151-u*44],1);stroke(ink,5);
 const wave=4*sin(4*t);
 poly(lime,[20,-195],[40,-192+wave],[62,-195-wave],[55,-184],[62,-174-wave],[40,-171+wave],[20,-174]);stroke(ink,3);
 }else if(id===6){
 g.translate(0,5*sin(t*2));g.rotate(.09*sin(t*1.6));g.scale(.94,.94);
 g.beginPath();g.moveTo(-86,-6);g.lineTo(0,199);g.lineTo(86,-6);g.closePath();fill('#ffb154');stroke(ink,7);
 g.save();g.clip();for(let k=-9;k<10;k++){for(let sign of [-1,1]){path(u=>[u*200-100,k*32+sign*u*200],1);stroke(ink,4)}}g.restore();
 g.beginPath();g.moveTo(-90,-5);g.bezierCurveTo(-131,-49,-83,-68,-62,-75);g.bezierCurveTo(-90,-109,-24,-116,-14,-139);g.quadraticCurveTo(0,-159,-23,-191);g.bezierCurveTo(40,-182,72,-135,55,-107);g.quadraticCurveTo(108,-89,83,-58);g.quadraticCurveTo(126,-26,90,-5);g.closePath();fill(milk);stroke(ink,7);
 g.beginPath();g.moveTo(-62,-75);g.quadraticCurveTo(-7,-69,55,-107);g.moveTo(-79,-23);g.quadraticCurveTo(10,-12,83,-58);stroke(ink,6);
 for(let [x,y,col] of [[-34,-48,pink],[30,-65,red],[-27,-98,blue],[14,-134,pink],[65,-28,blue],[12,-40,blue],[-74,-46,red],[24,-95,red]]){path(u=>[x+u*10,y+u*6],1);stroke(col,7)}
 for(let k=0;k<10;k++){let a=2*P*k/10+t*.14;path(u=>[(152+21*u)*cos(a),(152+21*u)*sin(a)],1);if(Math.abs(cos(a))>.46)stroke(blue,8)}
 }else{
 for(let i=0;i<40;i++){let a=i*P/20+t*.18;path(u=>[cos(a)*(124+u*(50+20*cos(3*a+t))),sin(a)*(124+u*(50+20*cos(3*a+t)))]);stroke(lime,4)}
 g.beginPath();for(let p of [[19,-116],[-79,13],[-12,13],[-28,112],[81,-21],[10,-21]])g.lineTo(...p);g.closePath();fill(milk)
 }
}
