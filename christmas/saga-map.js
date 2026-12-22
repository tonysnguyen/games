const postcardKey='giftMergeHolidayPostcard1';
function storePostcard(card){
  window.holidayPostcard=card;
  try{localStorage.setItem(postcardKey,JSON.stringify(card))}catch{}
}
window.awardPostcardStickers=function(completed,discovered=[]){
  let saved=window.holidayPostcard;
  if(!saved){try{saved=JSON.parse(localStorage.getItem(postcardKey))}catch{}}
  saved=saved||{};
  const level=Math.max(completed,Number(saved.level)||0);
  const previous=saved.items || (saved.positions||[]).map((p,type)=>p&&{...p,type,size:121});
  const spots=[[.31,.40],[.67,.60],[.69,.37],[.33,.69],[.48,.50],[.19,.55],[.80,.48],[.52,.73],[.50,.34],[.78,.71]];
  const items=previous.filter(p=>p && p.piece);
  for(const piece of discovered){
    if(items.some(p=>p.piece===piece))continue;
    const slot=items.length;
    const [x,y]=spots[slot%spots.length];
    const legacy=previous.find(p=>p && !p.piece && p.type===slot);
    items.push(legacy ? {...legacy,piece} : {piece,x,y,size:121,angle:0,fresh:true});
  }
  const card={level,items};storePostcard(card);return card;
};
// The postcard belongs to this browser and carries across event runs.
window.showSleighRoute = function(completed, onContinue, eligible) {
  const dialog = document.getElementById('sagaMap');
  const board = dialog.querySelector('.cardScene');
  const hint = dialog.querySelector('.cardHint');
  const share = dialog.querySelector('.shareCard');
  const next = dialog.querySelector('.playNext');
  const card=window.awardPostcardStickers(completed,eligible);
  const items=card.items.filter(item=>eligible.includes(item.piece));
  const level=completed;
  const earned=items.length;
  let selected=-1;
  const sizeControl=dialog.querySelector('.cardSize');
  const rotation=dialog.querySelector('.cardRotation');
  function save(){storePostcard(card)}
  board.replaceChildren();
  const background = new Image();
  background.src = 'assets/cascade-holiday-postcard.jpg';
  background.alt = '';
  board.append(background);
  // Flat cut-paper silhouettes and a second ink pass for the printed details.
  const designs={
    1:['#ed3944','M-18 23L-3-15C5-35 31-25 22-5L13-8C18-20 9-22 6-12L-8 27Z','#fff1dc','M-14 11l10 4-2 6-10-4zM-7-6l10 4-2 6-10-4zM4-22l5 8 5-1-4-10z'],
    2:['#249950','M0-28L16-9H10L22 6H15L26 19H5V27H-5V19H-26L-15 6H-22L-10-9H-16Z','#edbc61','M-9-4l15-4-2 4-12 4zM-14 10l27-6-2 4-24 6z'],
    3:['#b563ce','M-19-12C-34-24-13-36-8-22Q0-25 8-22C16-36 32-23 21-12Q28 8 14 17Q0 29-16 17Q-27 7-19-12Z','#52392c','M-12-5a3 3 0 1 0 6 0a3 3 0 1 0-6 0M7-5a3 3 0 1 0 6 0a3 3 0 1 0-6 0M-5 4Q0 1 5 4L0 10Z'],
    4:['#ffbf32','M0-27L8-9 27-7 13 7 17 26 0 17-17 26-13 7-27-7-8-9Z','#ffe298','M0-18L3-6-7-3Z'],
    5:['#237fc0','M-25-20H-5V-4H7V-17H17V-4H21L27 10H22Q22 24 10 20Q5 19 4 13H-6Q-8 25-20 20Q-25 18-24 10H-26Z','#f3c16e','M-21-15h11v10h-11zM-21 8h42v4h-42z'],
    6:['#24a9ad','M-6-24H6V-16C33-7 23 25 0 25S-33-7-6-16Z','#b4ebe3','M-21-2h42v7h-42zM-6-24H6v7H-6z'],
    7:['#eb4d81','M-7-25H18L14 5Q16 19 1 23L-13 26Q-29 27-26 13Q-25 8-15 6L-10 4Z','#fff1d5','M-8-25h27l-2 9H-9z'],
    101:['#51abda','M-3-26H3V-8L18-17L21-12L6-3H25V3H7L21 13L17 18L3 8V26H-3V8L-18 18L-21 13L-7 3H-25V-3H-7L-21-12L-18-17L-3-8Z','#e9f7f6','M0-7l7 7-7 7-7-7z'],
    102:['#e43840','M-7-25H7V-17C31-9 30 21 4 25C-24 29-32-7-7-17Z','#f4c468','M-7-25H7v7H-7zM-21 0l10-5 11 6 11-6 10 5v5l-10-5-11 6-11-6-10 5z'],
    103:['#d58acf','M-24-10H-12C-30-30-5-34 0-15C8-35 28-26 15-10H24V0H21V24H-21V0H-24Z','#f8ae39','M-3-13H4V24H-3zM-24-7H24v6H-24z']
  };
  const shapes=new Map(Object.entries(designs).map(([id,[ink,outline,accent,detail]])=>
    [Number(id),{ink,outline:new Path2D(outline),accent,detail:new Path2D(detail)}]));
  const embellishments={
    1:[['#e94e46','M-5 4Q-17-8-17 1Q-19 10-5 7Q4 16 7 8Q9-1-5 4Z']],
    2:[['#fa5349','M-9 4a3 3 0 1 0 6 0a3 3 0 1 0-6 0M6 13a3 3 0 1 0 6 0a3 3 0 1 0-6 0'],['#ffcc4e','M0-23l2 4 4 1-3 2 1 4-4-2-4 2 1-4-3-2 4-1Z']],
    3:[['#ffc2a2','M-17 2q4-4 7 0-2 6-7 0zM11 2q4-4 7 0-2 6-7 0z']],
    4:[['#47302b','M-12 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M-4 5q4 7 8 0z'],['#fff4ac','M-1-18l2 5-4 4z']],
    5:[['#de4b37','M-26-21h23v4h-23zM-26 6h51v6h-51z'],['#333947','M-21 13a6 6 0 1 0 12 0a6 6 0 1 0-12 0M6 13a6 6 0 1 0 12 0a6 6 0 1 0-12 0']],
    6:[['#fff4dc','M-2 7l3 5 5 1-4 3 1 5-5-3-4 3 1-5-4-3 5-1Z']],
    7:[['#fff6df','M1-9h3v5l4-3 2 2-5 4 5 3-2 2-4-3v6H1V1l-4 3-2-2 5-3-5-4 2-2 4 3Z']],
    101:[['#f5c351','M0-9l3 5 5 4-6 3-2 5-3-5-5-3 5-4z'],['#fff8e9','M-2-4l4 1 1 4-4 2-3-3Z']],
    102:[['#ffe59a','M0 8l2 3 4 1-3 2 1 4-4-2-3 2 1-4-3-2 4-1Z']],
    103:[['#fff7da','M-16 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M10 16a2 2 0 1 0 4 0a2 2 0 1 0-4 0']]
  };
  for(const [id,layers] of Object.entries(embellishments)){
    shapes.get(Number(id)).decals=layers.map(([color,d])=>[color,new Path2D(d)]);
  }
  function sticker(c,piece,x,y,size){
    const {ink,outline,accent,detail,decals}=shapes.get(piece);
    c.save();c.translate(x,y);c.scale(size/68,size/68);
    c.lineJoin='round';c.lineCap='round';
    // The fine perimeter keeps the white paper visible on ivory stationery.
    c.lineWidth=10;c.strokeStyle='#cfc5b7';c.stroke(outline);
    c.lineWidth=8.5;c.strokeStyle='#fff';c.stroke(outline);
    c.fillStyle=ink;c.fill(outline);
    c.save();c.clip(outline);
    c.fillStyle=accent;c.fill(detail);
    for(const [color,path] of decals){c.fillStyle=color;c.fill(path)}
    c.restore();
    c.lineWidth=2.2;c.strokeStyle='#382729';c.stroke(outline);
    c.restore();
  }
  const fresh=items.filter(p=>p.fresh);
  const popStart=performance.now();
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let settling=null,settleStart=0,frame=0;
  function paint(surface,exporting=false) {
    const c = surface.getContext('2d');
    c.clearRect(0,0,680,920);
    if(exporting)c.drawImage(background,0,0,680,920);
    c.textAlign='center';
    c.fillStyle='#215744';
    c.shadowColor='#fff5db'; c.shadowBlur=3;
    c.font='bold 46px Georgia'; c.fillText('Gift Merge',335,93,300);
    c.shadowBlur=0;
    c.font="italic 40px Georgia";c.fillText("Season’s Greetings",340,154);
    items.forEach((p,index)=>{
      c.save();c.translate(p.x*680,p.y*920);c.rotate(p.angle || 0);
      if(!exporting && fresh.includes(p)){
        const t=Math.min(1,(performance.now()-popStart)/280);
        c.rotate(-.19*(1-t)**2*Math.cos(t*Math.PI*2));
        const growth=1-.55*(1-t)**2*Math.cos(t*Math.PI*2);
        c.scale(growth,growth);
      }
      if(!exporting && settling===p){
        const t=Math.min(1,(performance.now()-settleStart)/390);
        const wiggle=Math.sin(t*Math.PI*3)*(1-t)**2;
        c.rotate(.13*wiggle);c.scale(1+.07*wiggle,1-.06*wiggle);
      }
      sticker(c,p.piece,0,0,p.size);
      if(!exporting && index===selected){
        c.save();c.strokeStyle='#397567';c.lineWidth=2;c.setLineDash([6,5]);
        c.strokeRect(-p.size/2,-p.size/2,p.size,p.size);c.restore();
      }
      c.restore();
    });
  }
  const surface=document.createElement('canvas');
  surface.width=680;surface.height=920;board.append(surface);
  // Keep progression separate from the printable decorating surface.
  dialog.querySelector('.cardProgress').textContent='Level '+level+' · '+earned+' / 10 stickers';
  function refresh(){
    paint(surface);
    const item=items[selected];
    sizeControl.disabled=rotation.disabled=!item;
    if(item){
      sizeControl.value=item.size;
      rotation.value=Math.round(Math.atan2(Math.sin(item.angle||0),Math.cos(item.angle||0))*180/Math.PI);
    }
  }
  sizeControl.oninput=()=>{if(items[selected]){items[selected].size=Number(sizeControl.value);save();refresh()}};
  rotation.oninput=()=>{if(items[selected]){items[selected].angle=Number(rotation.value)*Math.PI/180;save();refresh()}};
  function point(e){
    const r=surface.getBoundingClientRect();
    return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height};
  }
  const fingers=new Map();
  let gesture;
  function pose(){
    const [a,b=a]=fingers.values();
    const dx=(b.x-a.x)*680,dy=(b.y-a.y)*920;
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.max(1,Math.hypot(dx,dy)),angle:Math.atan2(dy,dx)};
  }
  function begin(){
    const item=items[selected];
    gesture={item,start:pose(),x:item.x,y:item.y,size:item.size,angle:item.angle||0};
  }
  let tap=null, moved=false, multi=false, blockClick=false;
  function hit(p){
    return items.findLastIndex(item=>{
      const dx=(item.x-p.x)*680,dy=(item.y-p.y)*920;
      const cos=Math.cos(item.angle||0),sin=Math.sin(item.angle||0);
      return Math.max(Math.abs(dx*cos+dy*sin),Math.abs(dy*cos-dx*sin))<=item.size/2;
    });
  }
  dialog.onpointerdown=e=>{
    if(e.button!==0 || fingers.size>=2)return;
    const p=point(e), control=e.target.closest('button,input,label');
    if(!fingers.size){
      blockClick=false;moved=false;multi=false;gesture=null;
      tap={x:e.clientX,y:e.clientY,index:board.contains(e.target)?hit(p):-1,control};
    }
    fingers.set(e.pointerId,p);
    if(fingers.size===2){
      multi=true;blockClick=true;
      if(selected<0)selected=tap.index;
      if(selected>=0)begin();
      refresh();
    }
    if(!control || multi)dialog.setPointerCapture(e.pointerId);
  };
  dialog.onpointermove=e=>{
    if(!fingers.has(e.pointerId))return;
    if(!multi&&!moved){
      if(tap.control||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<5)return;
      moved=true;
      if(tap.index>=0){selected=tap.index;begin()}
    }
    fingers.set(e.pointerId,point(e));
    if(!gesture)return;
    const now=pose(),{item,start}=gesture;
    item.size=Math.max(34,Math.min(360,gesture.size*now.distance/start.distance));
    item.angle=gesture.angle+now.angle-start.angle;
    // Pinch around the sticker's center even when the fingers are far from it.
    item.x=Math.max(0,Math.min(1,gesture.x+now.x-start.x));
    item.y=Math.max(0,Math.min(1,gesture.y+now.y-start.y));
    refresh();
  };
  dialog.onpointerup=dialog.onpointercancel=dialog.onlostpointercapture=e=>{
    if(!fingers.delete(e.pointerId))return;
    if(fingers.size){if(gesture)begin();return}
    if(!multi&&!moved&&!tap.control&&e.type==='pointerup')selected=tap.index;
    if(gesture){save();if(!reduced){settling=gesture.item;settleStart=performance.now();queueFrame()}}
    gesture=null;refresh();
  };
  const suppressGestureClick=e=>{if(blockClick){e.preventDefault();e.stopImmediatePropagation()}};
  dialog.addEventListener('click',suppressGestureClick,true);
  dialog.addEventListener('close',()=>dialog.removeEventListener('click',suppressGestureClick,true),{once:true});
  hint.textContent='Tap a sticker to select it. Use two fingers anywhere to move, pinch, or rotate. Tap empty space to deselect.';
  share.hidden=false;
  share.onclick=async()=>{
    try{
      await background.decode();
      const output=document.createElement('canvas');output.width=680;output.height=920;
      paint(output,true);
      const blob=await new Promise(resolve=>output.toBlob(resolve,'image/png'));
      if(!blob)throw new Error('PNG export failed');
      const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='holiday-postcard.png';
      dialog.append(link);link.click();link.remove();
      setTimeout(()=>URL.revokeObjectURL(link.href),10000);
    }catch(e){if(e.name!=='AbortError')hint.textContent='Couldn’t share the card. Please try again.'}
  };
  next.textContent='Done';
  next.onclick=()=>{dialog.close();onContinue()};
  dialog.oncancel=e=>e.preventDefault();
  if(reduced)fresh.length=0;
  items.forEach(p=>delete p.fresh);save();
  refresh();dialog.showModal();
  function animate(){
    frame=0;
    if(!dialog.open || !surface.isConnected)return;
    if(performance.now()-popStart>=280)fresh.length=0;
    if(performance.now()-settleStart>=390)settling=null;
    paint(surface);if(fresh.length||settling)queueFrame();
  }
  function queueFrame(){if(!frame)frame=requestAnimationFrame(animate)}
  if(fresh.length)queueFrame();
};
