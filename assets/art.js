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
 g.rotate(-.18);for(let k=0;k<2;k++){let x=k?110:-110,r=k?70:108;g.save();g.translate(x,0);g.rotate(t*1.2*108/r);for(let i=0;i<r/2;i++){g.rotate(4*P/r);g.fillStyle=lime;g.fillRect(-4,r-6,8,14)}circle(0,0,r,lime);circle(0,0,r-16,ink);for(let i=0;i<5;i++){g.rotate(P*2/5);g.fillStyle=lime;g.fillRect(-8,0,16,r-8)}circle(0,0,25,lime);circle(0,0,11,ink);g.restore()}
 for(let sign of [-1,1]){path(u=>[-130+230*u,sign*(118-39*u)]);stroke(milk,5)}
 g.rotate(0);g.translate(-110,0);g.rotate(t*1.2);path(u=>[0,-141*u]);stroke(red,18);path(u=>[-30+60*u,-141]);stroke(milk,15);
 }else if(id===3){
 g.scale(1+.065*Math.pow(Math.max(0,cos(t*6)),6),1+.06*sin(t*6));g.translate(0,-24);
 for(let i=11;i>0;i--){path(u=>{let a=u*2*P;return [i*16*sin(a)**3,-i*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))]});fill(i%2?ink:pink)}
 }else if(id===4){
 function poly(points,color){g.beginPath();for(let p of points)g.lineTo(...p);g.closePath();fill(color)}
 circle(98,-94+5*sin(t),69,lime);
 poly([[-242,158],[-125,-25],[-88,4],[-7,-175],[62,-54],[78,-68],[231,158]],ink);
 poly([[-7,-175],[62,-54],[37,-71],[78,20],[4,-81],[-47,-32],[-20,-99],[-65,-49]],milk);
 poly([[-7,-175],[-20,-99],[-65,-49]],pink);
 poly([[-242,158],[-125,-25],[-88,4],[-102,38],[-123,15]],milk);
 poly([[78,-68],[231,158],[98,37],[60,8],[88,17]],pink);
 for(let j=0;j<9;j++){let x=-164+j*20,y=140-j*29;circle(x,y,4,lime)}
 let a=(t*.21)%1;circle(-164+160*a,140-232*a,11,lime)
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

