const $=s=>document.querySelector(s);
const modal=$('dialog'),items=[];

function stopVideo() {
  modal.querySelectorAll('video').forEach(el=>el.pause());
}
function openNote(i,initial=0){
  setRecent(i);
  stopVideo();
  modal.onkeydown=null;
  const {name,title,copy,folder,media}=data[i];
  $('nav span').textContent=i===0?'CICI OS':'CICI / 2026';
  $('#page').textContent=String(i+1).padStart(2,'0')+' / '+data.length;
  const article=$('article');
  article.innerHTML='<h2></h2><h3></h3><p></p>';
  const heading=$('article h2');
  heading.textContent=name;
  if(i===0){
    const year=document.createElement('small');
    year.textContent='2026';
    heading.prepend(year);
  }
  $('article h3').textContent=title;
  $('article p').textContent=copy;
  modal.classList.toggle("photos",media.length>0);
  if (media.length) album(article,media,folder,name,initial);
  else if(data[i].empty){
    article.querySelector('h3').remove();
    article.querySelector('p').textContent='此文件夹为空';
  }else if(!data[i].textOnly) heading.after(illustration(i));
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
  $('footer button').onclick=()=>openNote((i+data.length-1)%data.length);
  $('footer button:last-child').onclick=()=>openNote((i+1)%data.length);
}

function album(article,media,folder,name,initial) {
  
  const entries=media;
  const wrap=document.createElement('section');
  wrap.className='album';
  wrap.innerHTML='<div class="stage" tabindex="0" role="group" aria-label="相册"></div><div class="paging"><button aria-label="上一张">◀</button><span aria-live="polite"></span><button aria-label="下一张">▶</button></div><div class="caption"></div>';
  $('article h2').after(wrap);
  const stage=wrap.firstChild,controls=wrap.children[1],caption=wrap.lastChild;
  const [prev,next]=controls.querySelectorAll('button');
  const count=entries.length;
  const thumbs=document.createElement('div');
  thumbs.className='thumbs';
  if(count>1){
    entries.forEach(({file,caption,poster,pending,title},j)=>{
      const btn=document.createElement('button'),picture=document.createElement('img');
      btn.setAttribute('aria-label','第'+(j+1)+'张 '+(title||caption||''));
      if(pending){
        btn.className='emptyThumb';
        btn.textContent='＋';
      }else{
        if(poster)btn.className='videoThumb';
        picture.alt='';picture.src='media/'+encodeURIComponent(folder)+'/'+encodeURIComponent(poster||file);
        btn.append(picture);
      }
      thumbs.append(btn);btn.onclick=()=>{if(j!==current)change(j,'X')};
    });
    article.append(thumbs);
  }
  let current=0,blockedUntil=0,touch=null,delta=0,lastWheel=0;
  if(count===1)controls.hidden=true;
  function change(n,axis='Y'){
    if(n<0||n>=count)return;
    while(stage.children.length>1) stage.firstChild.remove();
    const old=stage.firstChild;
    if(old&&n===current)return;
    const dir=n>current?1:-1;
    current=n;
    const {file,poster,caption:note,date,dateSource,title,copy,pending,channelUrl}=entries[n];
    const linked=/^https:\/\/weixin\.qq\.com\/sph\/[A-Za-z0-9_-]+$/.test(channelUrl);
    const base='media/'+encodeURIComponent(folder)+'/';
    function player(){
      const v=document.createElement('video');
      v.controls=true;v.playsInline=true;v.preload='metadata';
      v.setAttribute('aria-label',title||note||name);
      if(poster)v.poster=base+encodeURIComponent(poster);
      v.src=base+encodeURIComponent(file);
      return v;
    }
    article.querySelector('h3').textContent=title||'';
    article.querySelector('p').textContent=copy||'';
    let node;
    if(pending){
      node=document.createElement('div');
      node.className='pending';
      node.setAttribute('aria-label','照片待补');
    }else if(linked){
      node=document.createElement('a');
      node.href=channelUrl;node.target='_blank';node.rel='noopener noreferrer';
      node.className='channelCover';
      node.setAttribute('aria-label','在视频号打开《'+title+'》');
      const img=document.createElement('img');
      img.src=base+encodeURIComponent(poster);img.alt=title;img.draggable=false;
      const badge=document.createElement('span');
      badge.textContent='▶ 视频号播放';
      node.append(img,badge);
    }else if(/\.(mp4|webm|mov|m4v)$/i.test(file)){
      node=player();
    }else{
      node=new Image();node.alt=note||name;node.draggable=false;
      node.src=base+encodeURIComponent(file);
    }
    stopVideo();
    stage.append(node);
    const animate=old&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(animate){
      old.getAnimations().forEach(a=>a.cancel());
      const options={duration:450,easing:'cubic-bezier(.22,.65,.28,1)'};
      const move=d=>'translate'+axis+'('+d+'%)';
      old.animate([{transform:move(0)},{transform:move(-dir*102)}],options).onfinish=()=>old.remove();
      node.animate([{transform:move(dir*102)},{transform:move(0)}],options);
      blockedUntil=performance.now()+470;
    }else if(old)old.remove();
    prev.disabled=n===0; next.disabled=n===count-1;
    controls.querySelector('span').textContent=String(n+1).padStart(2,'0')+' / '+String(count).padStart(2,'0');
    const stamp=document.createElement(date?'time':'span');
    stamp.className='media-date';
    stamp.title=dateSource||'日期待补';
    if(date)stamp.dateTime=date;
    stamp.textContent=date ? (dateSource==='文件日期'?'文件日期 ':'')+date.replaceAll('-','.') : '日期待补';
    const label=document.createElement('span');
    label.textContent=note||'';
    if(pending)caption.replaceChildren();
    else caption.replaceChildren(stamp,label);
    if(linked && file){
      const local=document.createElement('button');
      local.className='inlinePlay';
      local.textContent='网页内播放';
      local.onclick=()=>{
        if(stage.contains(node)){
          const v=player();
          stage.replaceChildren(v);
          local.textContent='返回封面';
          v.play().catch(()=>{v.focus()});
        }else{
          stopVideo();
          stage.replaceChildren(node);
          local.textContent='网页内播放';
        }
      };
      caption.replaceChildren(stamp,local);
    }
    thumbs.querySelectorAll('button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===n)));
    const selected=thumbs.children[n];
    if(selected) thumbs.scrollLeft=selected.offsetLeft-(thumbs.clientWidth-selected.offsetWidth)/2;
  }
  function turn(d,axis){
    if(performance.now()>=blockedUntil)change(current+d,axis);
  }
  prev.onclick=()=>turn(-1,'X');
  next.onclick=()=>turn(1,'X');
  modal.onkeydown=e=>{
    if(e.key==='Escape'&&!document.fullscreenElement){e.preventDefault();stopVideo();modal.close();return}
    if(e.target.tagName==='VIDEO'||!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key))return;
    const d=['ArrowRight','ArrowDown'].includes(e.key)?1:-1;
    const axis=['ArrowLeft','ArrowRight'].includes(e.key)?'X':'Y';
    if(axis==='Y' && !entries[current+d])return;
    e.preventDefault();turn(d,axis);
  };
  stage.addEventListener('wheel',e=>{
    if(e.ctrlKey)return;
    const axis=Math.abs(e.deltaX)>Math.abs(e.deltaY)?'X':'Y';
    const amount=(axis==='X'?e.deltaX:e.deltaY)*(e.deltaMode?24:1);
    const now=performance.now();
    if(!entries[current+Math.sign(amount)]&&now>=blockedUntil)return;
    e.preventDefault();
    if(now-lastWheel>135 || delta*amount<0)delta=0;
    lastWheel=now;
    if(now<blockedUntil)return;
    delta+=amount;
    if(Math.abs(delta)>=22){turn(Math.sign(delta),axis);delta=0}
  },{passive:false});
  stage.addEventListener('touchstart',e=>{
    touch=e.touches.length===1&&e.target.tagName!=='VIDEO'?e.touches[0]:null;
  },{passive:true});
  stage.addEventListener('touchmove',e=>{
    if(!touch||e.touches.length!==1){touch=null;return}
    const dx=touch.clientX-e.touches[0].clientX,dy=touch.clientY-e.touches[0].clientY;
    const horizontal=Math.abs(dx)>Math.abs(dy),amount=horizontal?dx:dy;
    if(!entries[current+Math.sign(amount)])return;
    if(e.cancelable)e.preventDefault();
    if(Math.abs(amount)>40){turn(Math.sign(amount),horizontal?'X':'Y');touch=null}
  },{passive:false});
  change(initial);
}
function illustration(i){
 const canvas=document.createElement('canvas');
 canvas.width=156;canvas.height=75;
 const ctx=canvas.getContext('2d');
 ctx.imageSmoothingEnabled=false;
let ink='#122d29',paper='#ffedc9',orange='#d67a4b',red='#aa4026',green='#528566',blue='#397776'
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function box(x,y,w,h,c){rect(x,y+1,w,h-2,ink);rect(x+1,y,w-2,h,ink);rect(x+2,y+2,w-4,h-4,c)}
box(3,5,82,52,paper);rect(6,54,76,1,orange);box(8,9,72,43,green)
ctx.imageSmoothingEnabled=false;ctx.drawImage(items[i],20,11,48,40)
for(let j=0;j<10;j++){rect(3+j,56+j,82,2,ink);rect(6+j,56+j,76,1,paper)}
box(12,65,83,7,orange);for(let x=11;x<81;x+=6)for(let y=0;y<3;y++)rect(x+y*2,57+y*2,5,1,ink)
rect(44,63,14,2,green)
box(99,6,49,36,paper);rect(103,10,41,28,blue);rect(131,14,6,6,paper)
for(let j=0;j<16;j++){rect(104+j,36-j,2,j+1,ink);rect(120+j,21+j,2,16-j,ink)}
for(let j=0;j<11;j++){rect(122+j,36-j,2,j+1,green);rect(133+j,26+j,2,11-j,green)}
box(119,51,13,14,orange);box(99,48,24,22,red);rect(102,50,18,3,ink);rect(103,55,2,8,orange)
box(139,47,6,24,orange);rect(141,45,2,3,ink)
return canvas;
}
document.querySelectorAll('nav button,footer button:nth-child(2)').forEach(el=>el.onclick=()=>modal.close());modal.onclick=e=>{if(e.target===modal)modal.close()}

// Desktop sprites, 36 × 32. One grid unit is one logical pixel.
function icon(canvas,i){
 const ctx=canvas.getContext('2d'),K='#142e33',W='#fff3d2',L='#fffdf3',T='#dca279',R='#bd4631',O='#fb7851',Y='#ffc653',G='#489277',M='#9ed595',B='#305681',C='#6fbec7',S='#788893',P='#e77886';
 function r(x,y,w,h,c=K){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function box(x,y,w,h,c,shade,glow=L){
  r(x+1,y,w-2,h);r(x,y+1,w,h-2);r(x+1,y+1,w-2,h-2,c);
  if(shade){r(x+w-3,y+1,2,h-2,shade);r(x+1,y+h-3,w-2,2,shade);r(x+1,y+1,w-3,1,glow);r(x+1,y+2,1,h-5,glow)}
 }
 function heart(x,y){[54,127,127,62,28,8].forEach((row,j)=>{for(let k=0;k<7;k++)if(row&(1<<k))r(x+k,y+j,1,1,R)});r(x+1,y+1,1,1,O)}
 function hill(x,y,n,c){for(let j=0;j<n;j++){r(x-j,y+j,j*2+1,1,c);if(j>1)r(x-j+1,y+j,j-1,1,M)}}
 function disc(x,y){box(x,y,10,10,K);box(x+1,y+1,8,8,B);box(x+2,y+2,6,6,K);r(x+4,y+4,2,2,W);r(x+2,y+1,4,1,C)}
 function photo(x,y){box(x,y,15,13,L);r(x+2,y+2,11,8,C);r(x+9,y+3,2,2,Y);hill(x+6,y+5,5,G)}
 switch(i){
 case 0: // high-top sneaker
  box(20,5,11,18,R,O);r(22,6,7,2,W);r(18,10,9,11,R);
  for(let j=0;j<6;j++){r(17-2*j,9+2*j,4+2*j,2);r(18-2*j,10+2*j,5+2*j,2,O);if(j<5)r(19-2*j,10+2*j,4,1,W)}
  box(2,20,29,7,R);r(7,20,22,2,R);r(3,22,6,2,W);r(5,21,3,1,L);r(9,23,20,1,O);
  for(let j=0;j<3;j++)r(16+j*3,19-j*2,4,2,W);
  box(2,24,30,5,W);r(4,27,26,1,T);r(28,12,1,6,O);break
 case 1: // concert ticket and musical notes
  box(2,9,31,19,R,O,W);box(4,11,27,15,P);
  r(2,17,4,4,K);r(29,17,4,4,K);
  for(let y=13;y<26;y+=3)r(23,y,1,2,W);
  r(12,13,2,9);r(19,11,2,9);r(14,12,5,3);box(8,20,6,4,K);box(15,18,6,4,K);
  r(25,3,2,6,Y);r(23,5,6,2,Y);r(8,4,2,4,W);r(7,5,4,2,W);break
 case 2: // trail
  r(18,1,1,12);box(19,1,10,6,O);r(20,4,8,2,R);
  for(let j=0;j<17;j++){let x=18-Math.floor(.85*j);r(x,10+j,37-2*x,1);if(j>0){r(x+1,10+j,18-x,1,j<6?L:M);r(19,10+j,17-x,1,j<5?W:G)}}
  hill(8,20,7,G);hill(28,20,7,G);r(2,27,33,1);r(5,28,27,1);
  [19,17,15,16,19,21,20,17,14,12].forEach((x,j)=>r(x,19+j,j<4?3:5,1,W));break
 case 3: // boombox
  box(7,4,22,9,K);r(9,6,18,2,W);r(10,8,16,4,'#b6dfe8');r(3,10,4,2,R);r(24,10,6,2,S);
  box(1,11,34,18,P,R,'#ffe6c7');r(4,14,28,2);r(6,14,9,1,W);r(22,14,1,2,Y);disc(3,17);disc(23,17);box(13,19,10,7,W);r(15,21,6,2);r(16,21,1,1,Y);r(19,21,1,1,Y);break
 case 4:
  for(let j=0;j<3;j++){let x=[2,6,4][j],y=21-j*8;box(x,y,28,9,[G,R,B][j]);r(x+5,y+2,22,5,W);r(x+6,y+5,20,1,T);r(x+2,y+2,1,4,L)}
  r(22,9,4,8,Y);r(23,16,2,2,T);r(10,6,15,1,C);break
 case 5: // computer
  box(5,2,26,21,W,T);box(8,5,19,14,K);r(10,6,16,11,B);r(11,6,13,1,C);r(13,9,2,3,L);r(21,9,2,3,L);r(15,14,6,1,L);r(14,13,1,1,L);r(21,13,1,1,L);r(25,20,3,1,G);
  box(3,23,30,7,W,T);for(let j=6;j<29;j+=3)r(j,25,2,1);r(12,27,11,1,S);break
 case 6:
  box(2,8,15,20,Y,T);box(3,11,28,17,Y,T);photo(9,4);photo(16,7);
  for(let j=0;j<12;j++){let x=6-Math.floor(j/4);r(x,17+j,28,1);if(j&&j<11)r(x+1,17+j,26,1,j===1?W:j===10?O:Y)}
  r(17,19,2,7,W);r(15,21,6,2,W);break
 case 7:
  box(10,6,18,6,R);r(12,8,12,2,T);box(24,8,10,6,S);box(27,7,7,7,K);box(6,10,25,15,O,R);box(2,12,9,12,K);box(3,14,5,8,B);r(4,15,2,3,C);r(12,13,3,2,W);
  box(15,16,18,12,R);r(17,18,14,8,O);[1,3,5,5,3,1].forEach((w,y)=>r(22,19+y,w,1,W));break
 case 8:
  box(11,2,14,18,W,S);r(14,4,6,1,L);for(let y=6;y<16;y+=3){r(12,y,5,1);r(20,y,4,1)}
  r(8,12,2,8);r(26,12,2,8);r(10,19,2,3);r(24,19,2,3);r(12,21,12,2);r(16,22,4,6);r(17,23,1,4,T);box(9,27,18,4,S);r(12,28,12,1,W);break
 case 9:
  box(2,7,32,21,W,T);for(let j=0;j<11;j++){let x=3+j;r(x,9+j,2,1,B);r(31-j,9+j,2,1,B);r(x,26-j,1,1,T);r(32-j,26-j,1,1,T)}
  for(let j=0;j<5;j++)r(5+j*5,8,3,1,j%2?B:R);heart(15,15);break
 case 10:
  box(6,2,21,28,W,T);for(let j=0;j<5;j++){r(4,6+j*4,5,2);r(11,7+j*4,12,1,j?T:R)}
  for(let j=0;j<17;j++){let x=29-Math.floor(j/2);r(x,10+j,5,1);if(j)r(x+1,10+j,3,1,j>14?W:j<4?P:Y)}r(20,27,3,2);r(20,29,1,1);break
 case 11:
  box(4,3,28,27,B,'#243759',C);box(10,3,16,11,S);r(12,4,8,8,W);r(21,5,3,7);box(9,16,18,13,W);r(11,17,14,2,O);r(17,20,2,7,R);r(15,21,6,2,R);r(16,20,4,1,R);r(18,19,1,1,R);r(6,26,2,2,L);break
 case 12:
  box(8,8,21,22,W,S);box(6,5,25,6,W,T);r(11,7,15,2);for(let j=0;j<3;j++)r(12+j*5,14,2,11,G);break
 }
}
data.forEach(({name},i)=>{
 const b=document.createElement('button'),c=document.createElement('canvas'),label=document.createElement('span');
 const bin=data[i].icon===12;
 b.className='item'; if(bin)b.id='bin';c.width=36;c.height=32;icon(c,data[i].icon);items.push(c);label.textContent=name;
 b.append(c,label);b.onclick=()=>openNote(i);if(bin)b.setAttribute('aria-label',name);$(bin?'#taskbar':'#grid').append(b)
})
// A small local clock, drawn on the same pixel grid as the file icons.
const panel=$('#clockPanel'),toggle=$('#clockToggle'),dial=$('#dial').getContext('2d');
function setClock(open){
  panel.hidden=!open;
  toggle.setAttribute('aria-expanded',String(open));
}
toggle.onclick=()=>setClock(panel.hidden);
$('#hideClock').onclick=()=>{setClock(false);toggle.focus({preventScroll:true})};
const dateFormat=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'2-digit',year:'numeric'});
function updateClock(){
  const date=new Date(),h=date.getHours(),m=date.getMinutes(),s=date.getSeconds();
  const time=[h,m,s].map(n=>String(n).padStart(2,'0')).join(':');
  $('#digital').textContent=time;
  $('#day').textContent=dateFormat.format(date);
  $('#clockToggle time').textContent=time.slice(0,5);
  const dot=(fraction,radius,size,color)=>{
    const theta=2*Math.PI*fraction;
    dial.fillStyle=color;
    dial.fillRect(Math.round(34+Math.sin(theta)*radius-size/2),Math.round(34-Math.cos(theta)*radius-size/2),size,size);
  };
  dial.clearRect(0,0,68,68);
  for(let i=0;i<60;i++)dot(i/60,31,i%5===0?3:1,i%5===0?'#183c48':'#c89d71');
  for(let i=0;i<16;i++)dot((h+m/60)/12,i,4,'#213f64');
  for(let i=0;i<24;i++)dot((m+s/60)/60,i,3,'#38796f');
  for(let i=-6;i<27;i+=0.5)dot(s/60,i,1,'#b44129');
  dot(0,0,4,'#b44129');
}
updateClock();
setInterval(updateClock,1000);
const recent=$('#recent');
function setRecent(i){
  const name=data[i].name;
  recent.querySelector('span').textContent=name;
  recent.setAttribute('aria-label','打开'+name);
  recent.title='打开'+name;
  recent.onclick=()=>openNote(i);
}
setRecent(0);
const folder=recent.querySelector('canvas').getContext('2d');
function paint(x,y,w,h,color){folder.fillStyle=color;folder.fillRect(x,y,w,h)}
paint(3,5,13,5,'#162e34');paint(4,6,11,5,'#ffdc79');paint(3,9,28,18,'#162e34');paint(4,10,26,16,'#df8f3f');paint(7,11,21,10,'#fff6dc');
for(let y=0;y<14;y++){let x=6-Math.floor(y/4);paint(x,14+y,28,1,'#172e34');if(y&&y<13)paint(x+1,y+14,26,1,y===1?'#fff5bf':y===12?'#ea9538':'#ffcb54')}
const smallClock=toggle.querySelector('canvas').getContext('2d');
for(let r=15;r>0;r--){
 smallClock.fillStyle=r===15||r===11?'#142e2b':r>11?'#c9422d':'#fff5d9';
 for(let y=-r;y<=r;y++){const x=Math.round(Math.sqrt(r*r-y*y));smallClock.fillRect(18-x,16+y,2*x+1,1)}
}
smallClock.fillStyle='#142e2b';
smallClock.fillRect(17,8,2,10);smallClock.fillRect(18,16,7,2);

const intro=$('#intro'),desk=$('#desk'),machine=$('#machine'),start=$('#start'),statusLine=$('#status');
const screenPanel=$('#screen'), track=$('#track'), fill=$('#fill');
function showProgress(value) {
  track.setAttribute('aria-valuenow',value);
  fill.style.clipPath='inset(0 '+(100-value)+'% 0 0)';
}
screenPanel.onclick=e=>{
  if (!start.hidden && !start.contains(e.target)) start.click();
};
start.onclick=async ()=>{
  if(start.hidden)return;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  screenPanel.classList.add('booting');
  start.hidden=true;
  statusLine.hidden=false;
  let ready=false;
  document.fonts.ready.then(()=>{ready=true});
  const t=performance.now();
  const duration=reduce?220:1850;
  // A 13-block startup sequence. Media in individual folders loads only on open.
  function step(now){
    const elapsed=Math.max(0,now-t);
    const blocks=Math.min(ready?13:12,Math.floor(13*elapsed/duration));
    showProgress(Math.round(100*blocks/13));
    if(blocks<13) return requestAnimationFrame(step);
    desk.scrollTop=0;
    if(!reduce){
      const scale=Math.max(innerWidth/(machine.offsetWidth*.33),innerHeight/(machine.offsetHeight*.44))*1.1;
      machine.style.transform='scale('+scale+')';
    }
    setTimeout(()=>{
      intro.style.opacity=0;
      setTimeout(()=>{
        intro.style.display='none';
        desk.inert=false;
      },reduce?0:420);
    },reduce?0:820);
  }
  requestAnimationFrame(step);
};
$('#home').onclick=()=>{
  desk.inert=true;
  screenPanel.classList.remove('booting');
  start.hidden=false;
  statusLine.hidden=true;
  showProgress(0);
  machine.style.transition='none';
  machine.style.transform='none';
  intro.style.display='grid';
  intro.offsetWidth;
  intro.style.opacity=1;
  machine.style.transition='';
};

modal.addEventListener('cancel',stopVideo);
modal.addEventListener('close',()=>{stopVideo();modal.onkeydown=null;$('article').replaceChildren()});
if(location.hash==='#sports'||location.pathname.endsWith('/sports.html')){intro.style.display='none';desk.inert=false;openNote(0)}

if(location.hash.startsWith('#talk-')){
  const i=data.findIndex(d=>d.name==='口播视频');
  const n=data[i]?.media.findIndex(m=>m.date===location.hash.slice(6));
  if(n>=0){intro.style.display='none';desk.inert=false;openNote(i,n)}
}

document.addEventListener("DOMContentLoaded",()=>{const m=document.getElementById("pack-manifest");if(m)m.remove();});
