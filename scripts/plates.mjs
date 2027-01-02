// Original monochrome technical drawings. All coordinates are illustrative.
const white='#e8edf4',metal='#96b2c8',blue='#669ec1',orange='#ff763d',dark='#101822';
const g=(t,s)=>`<g transform="${t}">${s}</g>`;
const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const path=(d,c=metal,w=1.5,fill='none',a=1,dash='')=>`<path d="${d}" fill="${fill}" stroke="${c}" stroke-width="${w}" opacity="${a}" stroke-dasharray="${dash||'none'}"/>`;
const circle=(x,y,r,c=metal,f=dark,w=1.4,a=1)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" fill="${f}" stroke-width="${w}" opacity="${a}"/>`;
const dot=(x,y,c=orange,r=4)=>'<g class="diagram-return">'+circle(x,y,r*3,c,c,0,.11)+'</g>'+circle(x,y,r,c,c,0)+circle(x,y,r*.44,white,white,0);
const rect=(x,y,w,h,r=5,c=metal,f=dark)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${c}" stroke-width="1.5"/>`;
const text=(x,y,t,c=white,size=14)=>`<text font-family="Consolas,monospace" font-size="${size}" fill="${c}" x="${x}" y="${y}" text-anchor="middle" letter-spacing="1">${t}</text>`;
const at=(x,y,k,v)=>g(`translate(${x} ${y}) scale(${k})`,v);
const iso=v=>g('matrix(.89 .44 -.89 .44 320 212)',v);
const grid=iso(loop(17,i=>path(`M-200 ${i*25-200}h400M${i*25-200} -200v400`,metal,.8,'none',.14)));
const axes=path('M62 200H578M320 36V365',metal,1,'none',.23,'5 9');
const halo=(r,c=metal)=>circle(320,200,r,c,'none',1,.45);
const radar=axes+halo(160)+halo(123)+halo(79)+loop(72,i=>g('rotate('+i*5+' 320 200)',path('M320 38v'+(i%6?4:12),metal,1.3,'none',.6)));
const shadow=`<ellipse cx="320" cy="259" rx="158" ry="73" fill="url(#halo)"/>`;
function block(x,y,w,h,c=metal) {
  const b=w/2;
  return at(x,y,1,path(`M-${w} 0l${w} ${b}v${-h}l${-w} ${-b}z`,c,1.25,'#253343')+
    path(`M${w} 0l${-w} ${b}v${-h}l${w} ${-b}z`,c,1.25,'#121d29')+
    path(`M0 ${-h-b}l${w} ${b}-${w} ${b}-${w} ${-b}z`,c,1.45,'url(#titanium)'));
}
function drone(x,y,k=1,flat=false,wire=false) {
  const c=wire?orange:metal,fill=wire?'#492516':'#152432';
  const rotors=loop(4,i=>g('rotate('+i*90+')',
    path('M7 -8L52 -53',c,10)+path('M7 -8L52 -53',dark,5)+
    at(54,-54,1,circle(0,0,38,c,'none',1.2,.51)+`<g class="diagram-rotor ${i%2?'ccw':'cw'}">`+loop(3,j=>g(`rotate(${120*j+22})`,path('M1 -2Q19 -10 36 0Q36 4 15 5L0 2Z',c,1,wire?fill:'url(#titanium)')))+`</g>`+circle(0,0,6,orange,dark,2))));
  const body=rotors+rect(-27,-27,54,57,9,c,fill)+rect(-18,-16,36,36,5,orange,fill)+circle(0,0,13,white,fill,1.6)+circle(0,0,8,c,dark)+rect(-16,-36,32,10,4,white,dark)+dot(-9,-31,blue,2.5)+dot(9,-31,blue,2.5);
  return at(x,y,k,g(flat?'scale(1)':'scale(1 .62) rotate(24)',body));
}
function tower(x,y,s=1) {
  return at(x,y,s,path('M-19 86L0 0L19 86M-15 71H15M-11 50H11M-6 28H6',metal,3)+circle(0,0,9,orange)+dot(0,0)+loop(3,i=>{
    const r=19+i*12;
    return path(`M${r*.67} ${-r*.7}q${r*.67} ${r*.7} 0 ${1.4*r}M${-r*.67} ${-r*.7}q${-r*.67} ${r*.7} 0 ${1.4*r}`,orange,2);
  }));
}
const route=path('M96 232L196 282L280 240L372 286L536 204L307 89L190 148',orange,3)+[[96,232],[196,282],[280,240],[372,286],[536,204],[307,89],[190,148]].map(([x,y])=>dot(x,y)).join('');
const graph=path('M78 51V322H564',metal,1.4)+loop(6,i=>path(`M80 ${71+44*i}H554`,blue,.9,'none',.3,'3 6'));
const base=rect(102,67,436,233,19,metal,'#0e151e')+rect(115,81,410,203,12,'#3b5166','#07111d');
const disc=(x,y,r,c=metal)=>at(x,y,1,circle(0,0,r,c,'none',1.6)+circle(0,0,r-6,c,'none',1,.27)+dot(0,0,c,3.5));
function gate(x,y,k,c){
  return at(x,y,k,path('M-76 40V-80H76V40',c,7)+path('M-68 39V-72H68V39',c,1.5)+path('M-105 40H-50M50 40H105',c,3));
}
function cubePlane(y,k,c=blue){
  return at(320,y,k,path('M0 -82L194 0 0 82-194 0Z',c,1.5,'#12202e',.88)+path('M-194 0V9L0 91 194 9V0',c,1.2)+path('M-134 -24L50 54M135 -24L-50 54',c,.8,'none',.43));
}
// Application plates use the same projection and aircraft symbol as the technical library.
const beam=(x,y,a,b,r)=>path(`M${x} ${y}L${a-r} ${b-19}L${a+r} ${b+19}Z`,orange,1,'url(#hot)',.43)+
 path(`M${x} ${y}L${a} ${b}`,orange,1.5,'none',.9,'4 7')+dot(a,b,orange,4.4);
const sweep=(x,y,k=1)=>at(x,y,k,g('scale(1 .45)',circle(0,0,60,orange,'none',1.7)+circle(0,0,74,orange,'none',1,.55)));
const lot=(x,y)=>g(`matrix(1 .36 -.86 .47 ${x} ${y})`,rect(-115,-95,230,190,3,blue,'#101f2b'));
const crosshair=(x,y,r)=>at(x,y,r/50,path('M-50 -28V-50H-28M28 -50H50V-28M-50 28V50H-28M28 50H50V28',orange,2.5));
const tree=(x,y,k)=>at(x,y,k,path('M0 0V-42',metal,3)+path('M-22 -16L0 -74 22 -16 0 -7Z',blue,1.8,'#1a3a46')+path('M0 -74V-7L22 -16Z',metal,.85,'#142a36'));
// AI research plates, with the same palette as the six technical families.
function network(x,y,k){
  const layers=[[0,3],[54,5],[108,4],[162,2]].map(([cx,n])=>Array.from({length:n},(_,i)=>[cx,(i-(n-1)/2)*25]));
  const edges=layers.slice(1).map((nodes,i)=>nodes.map(([u,v])=>layers[i].map(([a,b])=>path(`M${a} ${b}L${u} ${v}`,metal,.95,'none',.65)).join('')).join('')).join('');
  return at(x,y,k,edges+path('M0 0L54 -25 108 12.5 162 -12.5',orange,2.6)+layers.flat().map(([x,y])=>circle(x,y,5.8,metal,dark,1.4)+dot(x,y,Math.abs(y)<=25?orange:blue,2.2)).join(''));
}
function processor(x,y,k){
  return at(x,y,k,loop(4,i=>g('rotate('+i*90+')',loop(11,j=>path(`M${-52+10.4*j} -65v-14`,metal,3.5))))+
   rect(-65,-65,130,130,12,metal,'url(#titanium)')+rect(-55,-55,110,110,8,orange,'#101a25')+
   network(-44,0,.54)+text(0,43,'AI  CORE',white,11));
}
const pictures={
 'ai-flight':()=>grid+shadow+g('translate(320 224) scale(1 .51) rotate(45)',loop(4,i=>g('rotate('+i*90+')',loop(6,j=>path(`M${j*11-30} 60v${28+j*8}l${j*8} 24v42`,j===4?orange:blue,1.5,'none',.8)))))+
   block(320,256,133,21,blue)+block(320,228,125,13,metal)+
   g('translate(320 206) scale(1 .53) rotate(45)',processor(0,0,1.21))+
   loop(7,i=>path(`M${284+i*12} 166V${109+Math.abs(3-i)*5}`,i===3?orange:blue,1.3,'none',.8,'3 5'))+
   drone(320,94,1.19)+
   path('M66 161H148L232 207M578 151H501L410 201',blue,1.6,'none',.74,'4 4')+
   at(96,171,.85,rect(-51,-36,102,70,5,metal,'#10263c')+path('M-46 14L-16 -17 2 1 13 -9 45 23',blue,3)+circle(22,-17,6,orange,orange)+text(0,56,'VISION',metal,14))+
   at(539,157,1,loop(60,i=>circle(Math.cos(i*1.87)*(18+i*.49),Math.sin(i*1.87)*(11+i*.34),1.8,'none',i%5?blue:orange))+text(0,53,'LiDAR',metal,12))+
   text(320,367,'ONBOARD  INFERENCE',metal,12),
 'multiview':()=>grid+block(309,243,50,50)+block(405,199,63,102)+block(472,236,38,30)+
    path('M105 235Q200 331 379 315L507 279',orange,2.5,'none',1,'6 6')+
    path('M110 193L329 220 279 266Z',blue,1.4,'url(#cool)',.9)+path('M326 315L440 139 474 180Z',orange,1.2,'url(#hot)',.68)+
    drone(110,190,.73)+drone(317,306,.67,false,true)+crosshair(430,156,27)+dot(430,156)+network(165,90,.89)+path('M301 82L416 130',orange,1.7,'none',.82,'5 4'),
 'motion-ai':()=>grid+path('M72 268Q149 148 234 224T389 202Q475 65 569 154',blue,2,'none',.85,'5 6')+
   loop(3,i=>gate(222+i*128,247-i*28,.45+i*.09,i===1?orange:blue))+
   path('M70 287C213 197 268 312 376 222S470 133 571 170',orange,2.8)+
   drone(370,216,.79)+network(108,104,1.05)+path('M278 92H339L403 136',metal,1.8,'none',.8,'5 6')+dot(403,136),
 'neural-map':()=>grid+loop(12,i=>loop(28,j=>{
    const x=93+i*22,y=165+i*9-j*3.91;
    return circle(x+Math.sin(j*8)*1.6,y,1.75,'none',j===27?white:blue,0,.67);
   }))+loop(11,i=>loop(23,j=>circle(354+i*19,256-i*11-j*4.18,1.85,'none',j%7===0?white:metal,0,.83)))+
   drone(258,262,.99)+sweep(267,281,1.7)+path('M267 253L451 184 494 133Z',orange,1.1,'url(#hot)',.56)+
   crosshair(468,170,28)+dot(468,170)+network(385,76,.74)+path('M452 96L468 147',blue,2,'none',.9,'5 5'),
 'semantics':()=>grid+shadow+drone(143,112,.96)+drone(503,117,.97)+drone(320,300,.95,false,true)+
   path('M175 126L296 188M474 127L348 188M320 227V267',metal,2.6,'none',.8,'6 7')+
   loop(3,i=>at(219+i*21,148+i*10,1,rect(-8,-6.5,16,13,2,i===1?orange:metal,'#1c334c')))+
   loop(3,i=>at(422-i*21,148+i*10,1,rect(-8,-6.5,16,13,2,i!==1?orange:metal,'#1c334c')))+
   processor(320,195,.52)+dot(320,254,orange,4)+network(266,75,.66),
 'world':()=>grid+shadow+drone(127,218,.87)+loop(5,i=>{
   const y=68+i*65, c=i===1?orange:blue;
   return path(`M162 218 C270 218 300 ${y} 464 ${y}`,c,i===1?3:1.35,'none',.96,i===1?'':'5 5')+
     drone(496,y,.43,false,i===1)+text(556,y+5,'0'+(i+1),c,12);
   })+network(209,74,.75)+path('M289 119V186',metal,1.8,'none',.78,'4 7')+dot(289,186),

 assembly:()=>grid+shadow+cubePlane(285,.64)+loop(4,i=>{
   const x=[173,273,373,469][i],y=[153,211,94,154][i];
   return path(`M${x} ${y+11}v105`,metal,1.4,'none',.68,'4 5')+at(x,y+99,.86,g('scale(1 .49)',disc(0,0,41,orange)));
 })+drone(320,139,1.63)+block(320,251,38,26,orange)+path('M320 149V217',orange,2,'none',.8,'5 5'),
 inventory:()=>grid+g('matrix(1 .31 0 1 98 51)',
   rect(0,0,287,222,4,metal,'#0b151f')+loop(4,i=>path(`M0 ${55*i+2}h287`,metal,2))+
   loop(5,i=>path(`M${i*71+1} 0v222`,metal,2))+loop(16,i=>{
     const x=(i%4)*71+10,y=Math.floor(i/4)*55+9;
     return i===8?'':rect(x,y,53,41,2,i===7?orange:blue,i===7?'#71341d':'url(#titanium)')+
       path(`M${x+26} ${y}v13m-8 -12v12h16V${y}`,metal,1)+rect(x+6,y+22,18,9,1,white,'#acc4d5');
   }))+path('M557 293V86L605 62V270Z',blue,1.5,'#122233')+loop(4,k=>path(`M558 ${95+k*49}l45 -23`,metal,1.2))+beam(471,139,347,216,21)+drone(466,116,.84)+crosshair(347,212,41),
 'plant-meters':()=>grid+loop(3,i=>{
   const x=123+108*i;
   return path(`M${x} 94V297Q${x} 319 ${x+24} 319h60`,'#344854',22)+path(`M${x-5} 94V297Q${x-5} 316 ${x+24} 316h60`,metal,2)+
    at(x,178,1,circle(0,0,49,i===2?orange:metal,'#142432',2)+circle(0,0,42,blue,'#0b111b')+loop(21,k=>g('rotate('+(-128+k*12.8)+')',path('M0 -36v'+(k%5?4:9),white,1.6)))+
    g('rotate('+[-64,15,59][i]+')',path('M0 6V-27',orange,3))+dot(0,0)+text(0,26,'0'+(i+1),metal,12));
 })+beam(483,116,340,177,27)+drone(493,105,.89)+crosshair(339,178,61),
 solar:()=>grid+loop(4,r=>loop(5,i=>{
   const x=103+i*67+r*29,y=159-i*20+r*47; const hot=i===2&&r===2;
   return at(x,y,1,g('matrix(1 -.3 .51 1 0 0)',rect(-27,-16,56,34,1,hot?orange:metal,hot?'#843b22':'#1e3b58')+
   path('M-14 -16v34M0 -16v34M14 -16v34M-26 1h54',hot?orange:blue,1)));
 }))+beam(445,84,295,213,30)+drone(456,80,.91)+sweep(295,213,.86),
 bridges:()=>grid+loop(4,k=>{
   const w=170-k*31,h=103-k*17,x=249+55*k,y=235-36*k,c=k===0?white:blue;
   return at(x,y,1,path(`M${-w} ${-h}H${w}L${w*.7} ${h}H${-w*.7}Z`,c,1.8,k===3?'#192d41':'none',.89)+
     rect(-w*.47,-h*.66,w*.94,h*1.4,9,c,'none'));
 })+path('M79 132L327 76M419 132L482 76M130 338L360 175M368 338L468 175',blue,1.9)+
    path('M70 310L238 257 312 210 364 158 417 124',orange,2.2,'none',.8,'6 6')+
    beam(265,205,392,195,13)+crosshair(393,195,29)+drone(241,207,.79),
 roofs:()=>grid+block(309,257,179,65)+g('matrix(1 .5 -1 .5 309 192)',rect(-81,-81,162,162,2,white,'#263644')+
   rect(-74,-74,148,148,1,blue,'none')+path('M-70 -61H52V66H-70Z',metal,2,'none',.8,'6 6')+
   path('M38 38Q96 51 63 67T31 52Z',blue,1,'#1e5577'))+
   path('M164 191L280 132 448 218 451 244 278 158 163 219Z',metal,1.7,'url(#titanium)')+path('M206 177L278 141 451 226',blue,2)+block(214,169,36,36)+block(288,170,28,26)+beam(399,137,309,247,21)+drone(405,126,.77)+sweep(309,247,.61),
 stockpiles:()=>grid+path('M78 247V108L233 34 542 123V254M78 108L381 194 542 123M381 194V325',metal,1.5,'none',.6)+
   loop(6,i=>path(`M${96+i*54} ${110+i*15}v112`,blue,1,'none',.54))+
   lot(305,250)+path('M266 246V135L377 81V184Z',metal,1.4,'#1d3548')+loop(2,i=>{
   const x=234+158*i,y=250+38*i;
   return loop(13,j=>{
     const a=110-j*7;
     return at(x,y-j*(i?7:10),1,path(`M${-a} 0Q${-a*.87} ${-a*.43} 0 ${-a*.46}T${a} 0Q${a*.94} ${a*.38} 0 ${a*.42}T${-a} 0Z`,j===6?orange:metal,1,'#1c3046',.88));
   });
 })+beam(418,69,224,141,21)+drone(430,78,.96)+path('M105 264V125M95 125H115M95 264H115',orange,1.5,'none',.9,'5 5'),
 heritage:()=>grid+block(308,294,121,26)+loop(3,i=>{
   const x=308,y=264-i*67,w=143-i*25;
   return at(x,y,1,block(0,0,w*.48,59)+path(`M${-w} -76Q-55 -68 0 -120Q60 -68 ${w} -76L0 -25Z`,metal,2,'url(#titanium)')+
     loop(11,k=>path(`M0 -119L${(k-5)*w/5} ${-25-Math.abs(k-5)*10}`,blue,.77,'none',.64))+
     path(`M${-w} -76L0 -25 ${w} -76`,i===1?orange:metal,2));
 })+path('M309 12V53',orange,2)+beam(116,155,257,224,26)+drone(130,154,.71)+crosshair(256,222,32),
 seedlings:()=>grid+loop(4,i=>g(`translate(${99+i*63} ${234-i*28})`,path('M0 0V-58C0 -222 232 -135 232 42V88',blue,1.6,'none',.77)))+
   path('M99 176L288 92M335 312L526 223M222 84L397 15',metal,1,'none',.66)+g('matrix(1 .38 -1 .48 317 222)',rect(-143,-107,286,214,4,blue,'#102227')+
    loop(8,j=>path(`M-141 ${-92+j*26}H141`,blue,1,'none',.45)+loop(12,i=>{
      const skip=j===3&&i>5&&i<9;
      return at(-128+23*i,-92+26*j,1,skip?circle(0,0,7,orange,'none',2):
        path('M0 0Q-15 1 -10 -8Q0 -7 0 0Q13 1 10 8Q0 7 0 0','#88c7ac',.6,'#508f87'));
    })))+drone(393,72,.82)+beam(388,95,374,232,34)+sweep(374,232,.82),
 forest:()=>grid+loop(5,j=>loop(6,i=>{
    const x=111+i*63+j*25,y=207+j*33-i*8;
    if(j===2&&(i===2||i===3))return at(x,y,.95,g('rotate(108)',tree(0,0,.86)));
    return tree(x,y,.72+((i*17+j*7)%11)/18);
  }))+drone(232,71,.81)+beam(238,87,351,247,34)+sweep(351,247,1.05),
 waterfront:()=>grid+path('M91 331V173Q99 57 231 63L450 34Q554 27 565 123V242L365 356Z',blue,1.6,'#0d1925')+
   loop(5,i=>g(`translate(${96+i*70} ${319-i*24}) scale(${1-i*.1})`,path('M0 0V-128C0 -288 279 -288 279 -128V24',metal,2)))+
   path('M94 309L380 184 546 200 374 348Z',blue,2,'#113553')+
   loop(7,i=>path(`M${130+i*28} ${307+i*4}l185 -86`,blue,1,'none',.72,'6 6'))+
   loop(12,j=>dot(370+Math.cos(j*2.75)*j*2.7,275+Math.sin(j*.95)*13,orange,2.46))+
   path('M146 297l302 -123',orange,2,'none',1,'8 6')+sweep(371,275,.82)+beam(256,212,371,275,28)+drone(253,198,.82),
 brain:()=>grid+block(324,138,49,67)+block(216,196,35,62)+block(388,210,61,69)+block(275,293,34,34)+route+drone(115,152,.68)+path('M115 169V220',blue,1,'none',1,'3 5'),
 cerebellum:()=>grid+iso(circle(0,0,151,blue,'none',1,.65)+circle(0,0,104,blue,'none',1,.5))+
   path('M168 262L420 108',metal,1.4,'none',.7,'6 7')+block(334,192,41,96)+path('M165 267C333 323 434 231 443 108',orange,3.5)+dot(443,108)+drone(174,236,.98)+
   loop(3,i=>path(`M${284+19*i} ${277+11*i}q118 9 151 -82`,blue,1,'none',.66,'2 6')),
 surround:()=>radar+loop(4,i=>g(`rotate(${i*90} 320 200)`,path('M320 201L203 114Q320 -22 437 114Z',i===0?orange:blue,1.4,i===0?'url(#hot)':'url(#cool)',.69)))+drone(320,200,.94,true),
 rtk:()=>grid+path('M132 76L155 245L300 67L410 215L530 98L155 245L410 215L132 76',blue,1.3,'none',.69,'4 5')+
   [[132,76],[300,67],[530,98]].map(([x,y],i)=>at(x,y,.9,g(`rotate(${-22+i*27})`,rect(-53,-8,31,16,1,blue,'#254765')+rect(22,-8,31,16,1,blue,'#254765')+path('M-24 0H24',white,2)+rect(-15,-15,30,30,4,metal,'url(#titanium)')+dot(0,0)))).join('')+
   tower(155,214,.83)+path('M164 214L402 202',orange,2,'none',1,'4 5')+drone(410,208,1.09)+dot(408,202),
 lighthouse:()=>grid+path('M113 106L484 298L274 226Z',orange,1,'url(#hot)',.55)+path('M519 92L138 274L363 210Z',blue,1,'url(#cool)',.76)+
   [[113,106],[519,92]].map(([x,y])=>at(x,y,1,path('M0 0V138M-27 149L0 121 27 149M0 128V159',metal,3)+rect(-28,-23,56,47,11,white,'url(#titanium)')+disc(0,0,14,orange))).join('')+
   path('M113 106L319 205 519 92',orange,1.8,'none',.96,'5 5')+drone(319,205,.85)+dot(319,205),
 outdoor:()=>axes+halo(146)+halo(111)+drone(320,200,1.71,true)+path('M224 104L416 296M210 118L238 90M402 310L430 282',orange,1.8,'none',1,'3 4')+
   dot(224,104)+dot(416,296)+rect(273,185,94,30,4,orange,'#191613')+text(320,206,'550',white,19),
 charging:()=>grid+shadow+block(320,275,160,19)+g('translate(320 253) scale(1 .5)',disc(0,0,102,orange)+disc(0,0,72,white))+
   loop(3,i=>g(`translate(320 ${236-28*i}) scale(1 .4)`,circle(0,0,65-i*6,orange,'none',1.3,.8-i*.18)))+
   path('M297 230L329 181 321 209 345 209 310 264 318 230Z',orange,1,orange)+drone(318,120,1.46),
 bms:()=>grid+shadow+loop(6,i=>{
    const x=165+i*61,y=234+Math.abs(i-3)*9,c=i===2?orange:metal;
    return rect(x-25,y-125,52,164,8,c,'url(#cell)')+rect(x-11,y-136,24,11,3,c,'url(#titanium)')+
      loop(5,k=>rect(x-16,y+20-23*k,34,12,1,'none',i===2?(k>1?'#482513':orange):(k>3?'#283947':blue)))+path(`M${x-5} ${y-96}h12m-6-6v12`,white,2);
  })+path('M156 120V51H476V122',metal,1.6,'none',.7,'4 5')+dot(287,51),
 datalink:()=>grid+tower(145,195,1.42)+drone(466,120,1.12)+loop(3,i=>{
   const c=[orange,blue,metal][i];
   return path(`M196 ${180+22*i}L413 ${107+22*i}`,c,1.8,'none',.97,i?'7 7':'')+dot(267+21*i,156+15*i,c);
  })+path('M466 168V275',blue,1,'none',.7,'4 6')+g('translate(466 275) scale(1 .43)',disc(0,0,32,blue)),
 console:()=>base+at(91,32,.66,grid+route)+rect(355,100,156,162,6,'#385169','#121e2d')+
   loop(7,i=>path(`M374 ${116+i*20}h${[85,108,65,111,48,87,99][i]}`,i===2?orange:metal,3))+
   at(315,290,1,rect(-153,-47,306,112,36,metal,'url(#titanium)')+disc(-91,8,35,white)+disc(91,8,35,white)+dot(-91,-3,orange,10)+dot(82,5,orange,10)+rect(-38,-13,76,42,5,'#496580','#06101c')+path('M-26 14L-11 6 0 11 14 1 25 9',orange,2)),
 vision:()=>grid+[[155,270,.9],[326,302,1.21],[496,227,.78]].map(([x,y,k],j)=>at(x,y,k,
    rect(-67,-186,134,210,2,j===1?orange:blue,'none')+path('M-56 2L0 18 56 2 0 -14Z',metal,1.3,'url(#titanium)')+
    path('M-37 0L-6 -133H6L37 0Q0 12-37 0Z','#ffc19c',1,'url(#cone)')+
    path('M-14 -98Q0 -92 14 -98L19 -77Q0 -70-19 -77ZM-24 -57Q0 -48 24 -57L29 -36Q0 -25-29 -36Z','none',0,white)+dot(-66,-186,j===1?orange:blue)+text(0,-157,'0'+(j+1)))).join(''),
 ros:()=>axes+loop(3,i=>path(`M168 ${96+i*102}H217L267 201H384L426 ${96+i*102}H480`,i===1?orange:blue,2.2,'none',.85,'6 5'))+
   loop(3,i=>rect(64,72+102*i,105,48,9,metal,'url(#titanium)')+text(116,102+102*i,['RGB','IMU','LiDAR'][i])+
     rect(475,72+102*i,105,48,9,metal,'url(#titanium)')+text(527,102+102*i,['TF','MAP','BAG'][i]))+
   disc(320,201,65,blue)+circle(320,201,54,metal,dark)+text(320,209,'ROS 2',white,20)+dot(255,201)+dot(385,201),
 ai:()=>{
    const layers=[3,6,8,6,3].map((n,i)=>Array.from({length:n},(_,j)=>[99+110*i,200+(j-(n-1)*.5)*38]));
    return layers.slice(1).map((nodes,i)=>nodes.map(([x,y])=>layers[i].map(([a,b])=>path(`M${a} ${b}L${x} ${y}`,blue,1,'none',.365)).join('')).join('')).join('')+
    path('M99 200L209 143 319 219 429 143 539 162',orange,2.8)+layers.map(a=>a.map(([x,y])=>circle(x,y,8,metal,dark)+dot(x,y,blue,2)).join('')).join('')+
    [[99,200],[209,143],[319,219],[429,143],[539,162]].map(p=>dot(...p,orange,5)).join('');
 },
 'rl-flight':()=>graph+path('M76 201H562',orange,1.4,'none',1,'6 5')+path('M82 201L135 201C175 -42 224 373 293 231S387 215 421 205S489 206 560 201',blue,2.4)+
   path('M82 201L135 201C185 1 234 278 294 219S384 207 421 201H560',white,2.1)+drone(251,153,.88)+dot(135,201)+dot(421,201),
 'rl-training':()=>graph+loop(12,i=>{
    let p='M80 302';
    for(let j=1;j<=108;j++)p+='L'+(80+j*4.4).toFixed(1)+' '+(300-((169+i*5)*(1-Math.exp(-j/(15+i*5))))+Math.sin(j*.37+i*6.71)*13+Math.cos(j*.179-i)*11+Math.sin(j*1.87+i)*5).toFixed(1);
    return path(p,blue,1.6,'none',.45)
  })+path('M81 301Q121 272 157 204T269 139T410 104T552 82',orange,3)+dot(270,138)+dot(552,82),
 simulator:()=>loop(12,i=>path(`M320 160L${35+i*52} 344`,blue,.9,'none',.43))+
   loop(8,i=>path(`M65 ${162+i*i*3.6}H575`,metal,1,'none',.22))+
   gate(347,160,.45,blue)+gate(332,189,.87,metal)+gate(314,235,1.53,orange)+drone(309,284,.98)+path('M41 99V53H99M540 53H599V99M41 289V336H99M540 336H599V289',white,2),
 virtualization:()=>loop(3,i=>cubePlane(285-i*89,.92,i===1?orange:blue)+drone(320,268-i*89,.72,false,i===1))+path('M143 100V291M498 100V291',metal,1,'none',.64,'5 6'),
 twin:()=>grid+path('M320 42V350',metal,1.4,'none',.48,'4 7')+drone(176,182,1.29)+drone(464,182,1.29,false,true)+
   path('M173 268L173 299H464V268',blue,1.7)+dot(173,268)+dot(464,268)+text(173,335,'LOG',metal)+text(464,335,'MODEL',orange),
 'rl-base':()=>grid+loop(3,i=>{
   const x=133+187*i;
   return path(`M${x} 138L320 232`,metal,1.6,'none',.81,'5 5')+at(x,115,.44,path('M0 -87L180 0 0 87-180 0Z',blue,3,'url(#titanium)')+drone(0,-22,1.25,false,i===1))+dot(x,148);
  })+block(320,273,97,38,orange)+path('M239 216L317 257 401 215',white,2)+dot(320,214,orange,9)+text(320,359,'POLICY',metal)
};
export function illustration(id,title) {
  const content=pictures[id]();
  return `<svg class="blueprint" xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 640 400" stroke-linecap="round" stroke-linejoin="round">
  <title>${title} · 原理示意</title><defs>
  <radialGradient id="sky"><stop stop-color="#21364f" stop-opacity=".59"/><stop offset="1" stop-color="#152234" stop-opacity="0"/></radialGradient>
  <radialGradient id="halo"><stop stop-color="#89b4df" stop-opacity=".22"/><stop offset="1" stop-color="#6081a1" stop-opacity="0"/></radialGradient>
  <linearGradient id="titanium" x2=".42" y2=".95"><stop stop-color="#5b768e"/><stop offset=".52" stop-color="#26394b"/><stop offset="1" stop-color="#142232"/></linearGradient>
  <linearGradient id="cell"><stop stop-color="#172334"/><stop offset=".4" stop-color="#4b6075"/><stop offset="1" stop-color="#0e1924"/></linearGradient>
  <linearGradient id="cone"><stop stop-color="#a93416"/><stop offset=".5" stop-color="#f97b40"/><stop offset="1" stop-color="#a5370b"/></linearGradient>
  <linearGradient id="cool" x1="0" x2="0" y2="1"><stop stop-color="#4cb4ff" stop-opacity=".6"/><stop offset="1" stop-color="#4174a9" stop-opacity="0"/></linearGradient>
  <linearGradient id="hot" x1="0" x2="0" y2="1"><stop stop-color="#ff7c41" stop-opacity=".68"/><stop offset="1" stop-color="#ff5400" stop-opacity="0"/></linearGradient>
  </defs><rect width="640" height="400" fill="url(#sky)"/>${content}</svg>`;
}
