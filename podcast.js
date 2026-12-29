(()=>{
const el=s=>document.getElementById(s),pop=el('pod'),ink='#152f30',ivory='#fff0c9',gold='#ffbd46',red='#dd4d2d',dark='#8d3428',teal='#24716a';

const ic=document.createElement('button');ic.id='fmItem';ic.className='item';ic.innerHTML='<canvas width="36" height="32"></canvas><span>播客清单</span>';el('grid').append(ic)
function pen(c){const ct=c.getContext('2d');let r=(x,y,w,h,z=ink)=>{ct.fillStyle=z;ct.fillRect(x,y,w,h)},disc=(x,y,k,z)=>{for(let v=-k;v<=k;v++){let w=Math.round(Math.sqrt(k*k-v*v));r(x-w,y+v,2*w+1,1,z)}},box=(x,y,w,h,z,d=1)=>{r(x+d,y,w-2*d,h,z);r(x,y+d,w,h-2*d,z)},star=(x,y,z)=>{r(x-2,y,5,1,z);r(x,y-3,1,7,z);r(x-1,y-1,3,3,z)};return {r,disc,box,star}}
function headset(c){const {r,box}=pen(c);for(let i=0;i<3;i++){let col=[ink,gold,ink][i],d=[5,3,1][i];for(let x=-13;x<=13;x++){let y=16-Math.round(Math.sqrt(169-x*x));r(17+x-Math.floor(d/2),y+i,d,d,col)}}r(2,13,4,9);r(29,13,4,9);for(let x of [3,23]){box(x,15,10,15,ink,2);box(x+2,17,6,11,red);r(x+2,17,5,2,gold);r(x+2,19,1,5,ivory);r(x===3?10:24,16,2,13);r(x===3?12:22,18,2,9);r(x===3?2:32,20,2,6)}r(19,10,2,9);r(21,10,4,2);box(15,17,6,5,ink)}
headset(ic.firstChild);headset(el('cap'))
function clouds(r,x,y,z){r(x,y,25,2,z);r(x+3,y-2,17,3,z);r(x+7,y-4,10,3,z);r(x+10,y-6,5,2,z)}
function art(n){
let {r,disc,star,box}=pen(el('tape'))
let bg=['#70b6b4','#ed9971','#7c91b7','#549399','#8fb986'][n],tone=[red,'#26786c','#ec9042','#487ab2','#de6337'][n];
r(0,0,144,94,bg);r(0,52,144,42,'#a8d2b3');disc(116,23,13,'#ffdb76');clouds(r,2,25,ivory);clouds(r,119,34,ivory);clouds(r,33,11,'#d9e6c6')
for(let x=0;x<144;x++){let y=45+Math.round(7*Math.sin(x*.096)+3*Math.sin(x*.2));r(x,y,1,94-y,'#538e7c');let a=60+Math.round(6*Math.cos(x*.15));r(x,a,1,94-a,'#28675f');if(x%4==0)r(x,a+3,2,1,'#538e7c')}
for(let x=1;x<144;x+=4)for(let y=68;y<94;y+=4)r(x+(y%8?2:0),y,1,1,'#47887b')
star(13,41,ivory);star(133,51,gold);star(23,12,'#ffdc74');star(96,11,ivory);star(122,81,ivory);star(10,78,gold)
box(26,22,97,59,'#16403e',3);box(22,16,99,62,ink,3);box(24,18,95,58,dark,2);box(24,18,95,55,tone,2);r(27,18,89,1,'#ffbf72');r(24,21,1,49,'#ffbd63')
for(let x of [27,115])for(let y of [21,71]){disc(x,y,2,ink);r(x-1,y,3,1,ivory)}
box(30,21,83,40,ink,2);box(32,23,79,36,ivory,1);r(32,38,79,5,'#f6ae48');r(32,43,79,5,tone);r(32,48,79,5,teal)
r(35,25,9,10);r(37,28,1,5,ivory);r(38,27,3,1,ivory);r(41,28,1,5,ivory);r(38,30,3,1,ivory)
let glyph={C:[7,8,8,8,8,8,7],I:[7,2,2,2,2,2,7],F:[15,8,8,14,8,8,8],M:[17,27,21,21,17,17,17]}
let x=46;for(let ch of 'CICI FM'){let w=ch==='I'?3:ch==='M'?5:4;if(ch===' '){x+=2;continue}glyph[ch].forEach((v,i)=>{for(let j=0;j<w;j++)if(v&(1<<(w-1-j)))r(x+j*2,26+i,2,1)});x+=2*w+1}
r(105,27,4,1);r(105,30,4,1);r(105,33,3,1)
box(40,36,63,20,ink,3);box(42,38,59,16,'#304649',3);r(61,41,21,10,ink);r(63,43,17,6,'#98cebf');r(63,43,7+n*2,6,'#96583a');r(75+n,43,5-n,6,'#85412c');r(72,43,1,6,ivory)
for(let x of [51,91]){disc(x,46,8,ink);disc(x,46,6,ivory);disc(x,46,4,ink);for(let j=0;j<6;j++){let a=(n+j)*Math.PI/3;r(x+Math.round(4*Math.sin(a))-1,45+Math.round(4*Math.cos(a)),2,2,ivory)}}
for(let y=0;y<12;y++){let k=Math.floor(y/3);r(44-k,64+y,55+2*k,1,ink);if(y>0)r(46-k,64+y,51+2*k,1,'#a5422c')}
for(let x of [49,93])disc(x,71,2,ink);for(let x of [58,84])disc(x,69,2,ivory);for(let x=63;x<82;x+=3)r(x,67,1,7,dark)
for(let x of [32,103])for(let y=64;y<71;y+=2)r(x,y,8,1,dark)
}
const bars='<svg viewBox="0 0 16 14"><path d="M0 6h2v7H0zM4 2h2v11H4zM8 5h2v8H8zM12 0h2v13h-2z"/></svg>';
const episodes = [
  {
    id:'3733590322', series:'纵横四海', date:'2026.11.17',
    title:'EP89 费曼12问题', description:'打造一个支撑你生活顺利运转的人生操作系统（Life OS）',
    cover:'https://p1.music.126.net/sXqtlf5IWxD2bJISmUT79A==/109951174299041275.jpg',
    chapters:[['00:18:54','怎么找出自己的 12 个问题？'],['01:10:22','听过的东西，怎么变成创作？'],
      ['01:15:18','懂健康知识，为什么难坚持？'],['02:56:38','和 AI 一起生活是什么体验？']]
  },
  {
    id:'3837659200', series:'搞钱女孩', date:'2026.12.24',
    title:'对话薛兆丰', description:'可以错过，但不要做错！用经济学把自己重新养一遍',
    cover:'https://p1.music.126.net/-NV6oUXfbA31Fg_Vvt9Smw==/109951174517449820.jpg',
    chapters:[['00:08:52','上班和创业，怎么选？'],['00:20:53','错过和做错，有什么不同？'],
      ['00:34:15','辞职创业前，先想清楚哪两件事？'],['01:04:05','有了 AI，还需要读书吗？']]
  }
];
const list=pop.querySelector('.rows');
const chapters=pop.querySelector('.chapters');
const padded=n=>String(n).padStart(2,'0');
const episodeUrl=ep=>'https://music.163.com/program?id='+ep.id;
el('n').textContent='2026 / '+padded(episodes.length)+' 期';
function selectEpisode(i){
  const ep=episodes[i];
  art(i%5);
  el('series').innerHTML=bars;
  el('series').append(ep.series);
  el('trackno').textContent='NO. '+padded(i+1);
  el('ep').textContent=ep.title;
  el('words').textContent=ep.description;
  const tape=pop.querySelector('.art');
  tape.setAttribute('aria-label','在网易云音乐打开'+ep.series+' '+ep.title);
  for(const a of [tape,el('go'),el('notice')])a.href=episodeUrl(ep);
  Array.from(list.children).forEach((row,j)=>{
    row.classList.toggle('selected',i===j);
    row.querySelector('button').setAttribute('aria-pressed',String(i===j));
  });
  chapters.querySelectorAll('div').forEach(x=>x.remove());
  for(const [stamp,text] of ep.chapters){
    const row=document.createElement('div'), time=document.createElement('time');
    time.textContent=stamp;
    row.append(time,text);
    chapters.append(row);
  }
}
episodes.forEach((ep,i)=>{
  const row=el('episode-row').content.firstElementChild.cloneNode(true);
  const info=row.querySelector('.info'),img=row.querySelector('img');
  for(const a of row.querySelectorAll('a')){
    a.href=episodeUrl(ep);
    a.setAttribute('aria-label','网易云收听 '+ep.series+' '+ep.title);
  }
  row.querySelector('.thumb span').textContent=ep.series;
  img.onerror=()=>img.hidden=true;
  img.src=ep.cover;
  row.querySelector('strong').textContent=ep.title;
  row.querySelector('small').textContent=ep.series+' · '+ep.date+' 发布';
  info.onclick=()=>selectEpisode(i);
  list.append(row);
});
selectEpisode(0);
el('mini').onclick=el('quit').onclick=()=>pop.close();
pop.onclose=()=>{
  ic.classList.remove('active');
  if(location.hash==='#podcast')history.replaceState(null,'',location.pathname+location.search);
};
function openPodcast(){
  ic.classList.add('active');
  pop.showModal();
  const recent=el('recent');
  recent.onclick=openPodcast;
  recent.querySelector('span').textContent='播客清单';
  recent.setAttribute('aria-label','打开播客清单');
  recent.title='打开播客清单';
}
ic.onclick=openPodcast;
if(location.hash==='#podcast'){
  el('intro').style.display='none';
  el('desk').inert=false;
  openPodcast();
}
})();
