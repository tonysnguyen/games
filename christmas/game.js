'use strict';
(()=>{
const pieceSets={
  "classic": {
    "atlas": "assets/holiday-pieces-cute.png",
    "bounds": [
      [
        38,
        220,
        224,
        282
      ],
      [
        320,
        218,
        248,
        284
      ],
      [
        634,
        213,
        242,
        287
      ],
      [
        930,
        224,
        268,
        268
      ],
      [
        1246,
        235,
        274,
        255
      ],
      [
        1577,
        217,
        244,
        286
      ],
      [
        1870,
        225,
        264,
        279
      ]
    ]
  },
  "polished": {
    "atlas": "assets/holiday-pieces-polished.png",
    "bounds": [
      [
        42,
        191,
        258,
        330
      ],
      [
        319,
        191,
        284,
        330
      ],
      [
        622,
        188,
        284,
        332
      ],
      [
        927,
        200,
        312,
        316
      ],
      [
        1248,
        204,
        305,
        314
      ],
      [
        1570,
        181,
        272,
        340
      ],
      [
        1859,
        199,
        291,
        321
      ]
    ]
  }
};
const $=id=>document.getElementById(id),canvas=$('board'),ctx=canvas.getContext('2d');const W=480,N=5;
// Chimes is embedded; the two additional playlist tracks are packaged in assets.
const musicSource='assets/chimes.mp3';
const workshopSwing={title:'Workshop Swing',src:'assets/workshop-swing.wav'};
const musicPlaylist=[{title:'Holiday Weasel',src:'assets/holiday-weasel.mp3'},{title:'Wish Background',src:'assets/wish-background.mp3'},{title:'Chimes (Christmas Fairytale)',src:musicSource},{title:'Christmas Piano',src:'assets/christmas-piano.mp3'},{title:'Cozy Christmas',src:'assets/cozy-christmas.mp3'},workshopSwing,{title:'Christmas opening',src:'assets/opening-christmas.mp3'}];let musicTrackIndex=0;
const openingMusic=workshopSwing;let openingMusicFinished=false;
const MUSIC_VOLUME=.14;let musicEnabled=true,musicStarted=false,musicPlaying=false,musicBlocked=false;
// Each new page visit starts with music enabled; the footer can mute this session.
const backgroundMusic=typeof Audio!=='undefined'?new Audio(openingMusic.src):null;
if(backgroundMusic){backgroundMusic.id='musicTrack';$('app').appendChild?.(backgroundMusic);backgroundMusic.loop=false;backgroundMusic.onended=nextMusicTrack;backgroundMusic.preload='none';backgroundMusic.volume=0;backgroundMusic.onpause=()=>musicPlaying=false;backgroundMusic.onplaying=()=>{musicPlaying=true;musicBlocked=false;refreshMusicButton()}}
let chainAudio=null,lastChainTone=0;
function refreshMusicButton(){if(!musicEnabled)chainAudio?.suspend?.().catch(()=>{});const button=$('musicToggle');button.title=(openingMusicFinished?musicPlaylist[musicTrackIndex]:openingMusic).title+' · Music playlist';$('musicState').textContent=musicEnabled?'On':'Off';button.setAttribute?.('aria-pressed',String(musicEnabled));button.setAttribute?.('aria-label',musicEnabled?'Turn background music off':'Turn background music on')}
function playMusic(){if(!backgroundMusic||!musicEnabled||!musicStarted||document.hidden||paused)return;const play=backgroundMusic.play();play?.catch?.(()=>{musicPlaying=false;musicBlocked=true;refreshMusicButton()})}
function nextMusicTrack(){if(!backgroundMusic)return;if(!openingMusicFinished){openingMusicFinished=true;musicTrackIndex=0}else musicTrackIndex=(musicTrackIndex+1)%musicPlaylist.length;backgroundMusic.src=musicPlaylist[musicTrackIndex].src;backgroundMusic.currentTime=0;backgroundMusic.volume=0;refreshMusicButton();playMusic()}
function startMusic(){musicStarted=true;playMusic()}
// Try on the closed-door screen, then retry in a trusted gesture for mobile browsers.
function unlockMusic(){if(musicEnabled)startMusic()}
addEventListener('pointerup',e=>{if(e.target?.closest?.('#musicToggle'))return;unlockMusic()},{passive:true});
addEventListener('keydown',e=>{if(e.target?.closest?.('#musicToggle'))return;unlockMusic()});

function updateMusic(dt){if(!backgroundMusic)return;const target=musicEnabled&&!document.hidden&&!paused?MUSIC_VOLUME:0;backgroundMusic.volume+=Math.max(-dt*MUSIC_VOLUME/1.5,Math.min(dt*MUSIC_VOLUME/1.5,target-backgroundMusic.volume))}
$('musicToggle').onclick=()=>{if(musicEnabled&&musicBlocked){startMusic();return}musicEnabled=!musicEnabled;try{localStorage.setItem('giftMergeNextMusic',musicEnabled?'on':'off')}catch{}if(!musicEnabled){if(backgroundMusic){backgroundMusic.pause();backgroundMusic.volume=0}}else startMusic();refreshMusicButton()};refreshMusicButton();
document.addEventListener?.('visibilitychange',()=>{if(document.hidden){backgroundMusic?.pause();if(backgroundMusic)backgroundMusic.volume=0}else playMusic()});
addEventListener('pagehide',()=>backgroundMusic?.pause());addEventListener('pageshow',playMusic);
const palette=[['#db5265','#9b2448'],['#37b9ad','#147b7c'],['#b58bd5','#7045a2'],['#efc04f','#b07926'],['#548ee5','#2c56aa'],['#e2e9f2','#8492aa'],['#e993b5','#ac477c']];
let sceneLandingSnow=[],sceneLanded=false;
let sceneElapsed=-1,sceneComplete=false,sceneDoorReady=false,sceneFontReady=!document.fonts;
function scenePhase(start,duration){if(sceneComplete)return 1;if(sceneElapsed<0)return 0;const t=Math.max(0,Math.min(1,(sceneElapsed-start)/duration));return t*t*(3-2*t)}
function sceneShedVisibility(){return sceneComplete||sceneElapsed>=1.55?1:0}
function sceneDropOffset(){if(sceneComplete||reducedMotion)return 0;const t=Math.max(0,(sceneElapsed-1.55)/.42);if(t<1)return -(shedLayout.y+shedLayout.h+24/scale)*(1-t*t);const impact=sceneElapsed-1.97;if(impact<.1)return Math.sin(impact/.1*Math.PI)*6/scale;if(impact<.28)return -Math.sin((impact-.1)/.18*Math.PI)*2/scale;return 0}

function releaseLandingSnow(){if(reducedMotion)return;for(let i=0;i<104;i++){const u=(i+.5)/104,x=shedLayout.x+shedLayout.w*(.03+.94*u),y=shedLayout.y+shedLayout.h*(.135+Math.abs(u-.5)*.18);sceneLandingSnow.push({x,y,vx:(u-.5)*(25+Math.random()*45)/scale,vy:(-18-Math.random()*45)/scale,r:(1.3+Math.random()*2.5)/scale,t:0,life:1.3+Math.random()*1.2,phase:i*2.4})}}
function updateLandingSnow(dt){for(const p of sceneLandingSnow){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=125/scale*dt}sceneLandingSnow=sceneLandingSnow.filter(p=>p.t<p.life)}
function drawLandingSnow(){for(const p of sceneLandingSnow){snowCtx.save();snowCtx.globalAlpha=Math.min(1,p.t/.07,Math.max(0,(p.life-p.t)/.65))*.9;snowCtx.translate(p.x,p.y);snowCtx.rotate(p.phase+p.t);snowCtx.fillStyle='#f4fbff';snowCtx.beginPath();snowCtx.arc(0,0,p.r,0,Math.PI*2);snowCtx.fill();snowCtx.fillStyle='#fffdf4';snowCtx.beginPath();snowCtx.arc(p.r*.65,-p.r*.25,p.r*.6,0,Math.PI*2);snowCtx.fill();snowCtx.restore()}}

function updateSceneReveal(dt){if(sceneComplete)return;if(sceneElapsed<0){if(!(art&&treeArt&&rightTreeArt&&foregroundArt&&shedArt&&tunnelArt&&jellyArt&&timberArt&&sceneDoorReady&&sceneFontReady))return;sceneElapsed=0}sceneElapsed+=dt;const shed=sceneShedVisibility(),ui=scenePhase(2.4,.5);$('app').style.setProperty('--scene-shed',String(shed));$('app').style.setProperty('--scene-ui',String(ui));$('app').style.setProperty('--scene-drop',(sceneDropOffset()*scale)+'px');if(!sceneLanded&&sceneElapsed>=1.97){sceneLanded=true;releaseLandingSnow()}if(sceneElapsed>=3.1)$('app').classList.add('sceneShed');if(sceneElapsed>=2.4)$('app').classList.add('sceneUi');if(sceneElapsed>=3.25){sceneComplete=true;$('app').classList.remove('sceneBoot','sceneShed','sceneUi')}}
let paused=false,idleTime=0;
let H=820,scale=1,state='intro',cells=[],next=[],score=0,best=0,merges=0,highest=1,selected=[],pointer=null,snapshot=null,mergeAnim=null,falls=[],particles=[],hintIds=[],hintTime=0,time=0,previous=0,rect={x:35,y:220,cell:82},rng=Date.now()>>>0,art=null;
const mapArtSource='assets/winter-landscape.jpg';
const giftArtSource='assets/wrapped-gifts.png';let giftArt=null,shedArt=null,foregroundArt=null,tunnelArt=null,timberArt=null;const timberSource='assets/shed-timber.jpg';const tunnelSource='assets/wooden-chute.png';const foregroundSource='assets/foreground-gifts-evergreen-painted.png';const shedSource='assets/workshop-shed.png?v=bare-roof';

$('leaderFrame').src=shedSource;
$('app').style.setProperty('--boost-wood',`url(${timberSource})`);if(typeof Image!=='undefined'){const image=new Image();image.onload=()=>art=image;image.src=mapArtSource;const timber=new Image();timber.onload=()=>timberArt=timber;timber.src=timberSource;const tunnel=new Image();tunnel.onload=()=>tunnelArt=tunnel;tunnel.src=tunnelSource;const fg=new Image();fg.onload=()=>foregroundArt=fg;fg.src=foregroundSource;const shed=new Image();shed.onload=()=>shedArt=shed;shed.src=shedSource;const gifts=new Image();gifts.onload=()=>giftArt=gifts;gifts.src=giftArtSource;}
let unlockedPieces=2,unlockedPowers=new Set(),discoveryCovers={},unlockCards=[],unlockCardAge=0;
try{const saved=JSON.parse(localStorage.getItem('giftMergeNextDiscoveries')||'null');if(saved){unlockedPieces=Math.max(2,Math.min(7,Number(saved.pieces)||2));unlockedPowers=new Set((saved.powers||[]).filter(v=>[101,102,103].includes(v)))}}catch{}
function saveDiscoveries(){try{localStorage.setItem('giftMergeNextDiscoveries',JSON.stringify({pieces:unlockedPieces,powers:[...unlockedPowers]}))}catch{}}
function specialLevel(type){return type===101?4:type===102?8:12}
function availablePower(type){return unlockedPowers.has(type)&&stage>=specialLevel(type)}
function knownPiece(type){return type>=101?unlockedPowers.has(type):type<=unlockedPieces}
function discoveryRequired(){return Object.values(discoveryCovers).some(type=>!knownPiece(type))}
function discoverPiece(type){if(knownPiece(type))return;if(type>=101)unlockedPowers.add(type);else unlockedPieces=Math.max(unlockedPieces,type);saveDiscoveries();if(type>=101){if(!roundUnlocks.includes(type))roundUnlocks.push(type);status('New special unlocked: '+specialName(type));return}if(!roundNewItems.includes(type))roundNewItems.push(type);status('New matching gift unlocked: '+giftName(type))}
function unlockCardActive(){return unlockCards.length>0&&['playing','levelcomplete'].includes(state)}
function closeUnlockCard(){if(!unlockCardActive()||unlockCardAge<.35)return false;unlockCards.shift();unlockCardAge=0;$('unlockContinue').hidden=true;if(!unlockCards.length&&state==='playing'&&!timedLevel()&&movesLeft===0){if(goalsFull())celebrate();else timeout()}refresh();return true}
function setupDiscoveries(){discoveryCovers={};const offered=[];if(levelDesign().types>unlockedPieces)offered.push(unlockedPieces+1);for(const [level,type] of [[4,101],[8,102],[12,103]])if(stage>=level&&!unlockedPowers.has(type)){offered.push(type);break}for(const type of offered){let id=Array.from({length:25},(_,i)=>i).find(i=>woodCovers[i]!==null&&!discoveryCovers[i]);if(id===undefined){const protectedIds=new Set(findMatch().slice(0,3));id=Array.from({length:25},(_,i)=>i).find(i=>activeCell(i)&&!protectedIds.has(i)&&levelBlocks[i]===0&&woodCovers[i]===null&&playableStructure(levelBlocks,woodCovers.map((age,j)=>j===i?1:age)));if(id===undefined)continue;woodCovers[id]=1;woodCoverDamage[id]=0;}cells[id]=type;discoveryCovers[id]=type}}
function unlockCardLayout(){const w=rect.cell*N,x=rect.x,y=rect.y,buttonH=44/scale,buttonTop=y+w-12/scale-buttonH,lineH=Math.min(18/scale,w*.06);return{x,y,w,mid:x+w/2,buttonH,buttonTop,lineH}}
function drawUnlockCard(){const button=$('unlockContinue');if(!unlockCardActive()){button.hidden=true;return}const type=unlockCards[0],special=type>=101,{w,x,y,mid,buttonH,buttonTop,lineH}=unlockCardLayout(),pop=reducedMotion?1:1-Math.pow(1-Math.min(1,unlockCardAge/.32),3);ctx.save();rounded(x,y,w,w,8,'#21150ffa');ctx.textAlign='center';ctx.fillStyle='#ffe7a4';ctx.font='900 '+Math.min(22,w*.065)+'px Georgia';ctx.fillText(special?'New special unlocked!':'New matching gift unlocked!',mid,y+w*.13,w*.90);const lines=special?(type===101?['Freezes and clears a row.','Connect 5 to earn another.']:type===102?['Blasts the nearby pieces.','Connect 7 to earn another.']:['Clears the whole board!','Connect 9 to earn another.']):['Connect 3 or more of this kind.','Joins your collection next level.'];if(special)lines.push('Connect it later to activate.');const lastLine=buttonTop-12/scale,firstLine=lastLine-(lines.length-1)*lineH,nameY=firstLine-24/scale,artTop=y+w*.19,artBottom=nameY-19/scale,artY=(artTop+artBottom)/2,size=Math.max(25,Math.min(130,w*.36,artBottom-artTop))*(reducedMotion?1:.8+.2*pop);drawWrappedGift(mid,artY,type,size,true);if(!reducedMotion)for(let k=0;k<10;k++){const a=k*Math.PI/5+unlockCardAge*.35,r=size*.65;circle(mid+Math.cos(a)*r,artY+Math.sin(a)*r,1.8/scale,k%2?'#ffe49a':'#e6faff')}ctx.fillStyle='#fff4d6';ctx.font='800 '+Math.min(17,w*.057)+'px system-ui';ctx.fillText(special?specialName(type):giftName(type),mid,nameY,w*.88);ctx.font='700 '+Math.min(13,w*.043)+'px system-ui';lines.forEach((line,i)=>ctx.fillText(line,mid,firstLine+i*lineH,w*.88));ctx.restore();button.hidden=false;button.disabled=unlockCardAge<.35;button.style.boxSizing='border-box';button.style.height=(buttonH*scale)+'px';button.style.minHeight='0';button.style.maxWidth=(w*.75*scale)+'px';button.style.left=(mid*scale)+'px';button.style.top=((buttonTop+buttonH/2)*scale)+'px';button.setAttribute?.('aria-label','Continue: '+(special?'New special unlocked, '+specialName(type):'New matching gift unlocked, '+giftName(type)))}
function dismissUnlockFromPage(e){if(!unlockCardActive())return false;e.preventDefault?.();e.stopImmediatePropagation?.();closeUnlockCard();return true}
addEventListener('pointerdown',dismissUnlockFromPage,{capture:true,passive:false});
function concealedPiece(id){return woodCovers[id]!==null&&(coverMaterials[id]==='snow'||woodCoverDamage[id]===0)&&(coverMaterials[id]!=='paper'||paperCellReveal(id)>=1)}


function random(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296}function newValue(){const needed=Array.from({length:goalColors()},(_,i)=>i+1).filter(tier=>collected[tier-1]<goalNeed()),pool=needed.length?needed:Array.from({length:goalColors()},(_,i)=>i+1);return pool[Math.floor(random()*pool.length)]}function value(n){return 2**n}function color(n){return palette[(n-1)%palette.length]}
try{best=+localStorage.getItem('giftMergeNextBest')||0}catch{}
let openingTime=0,openingLanded=false,bagFill=0,levelTime=60,shuffleCharges=0,undoCharges=0,shuffleAnim=null,goalBursts=[],levelFilling=false;
// Thirty gradual levels introduce shelf space, wrapping and clearable obstacles in small steps.
const progressionShapes=[['00000','01110','01110','01110','00000'],['00100','01110','11111','01110','00100'],['00000','11111','11111','11111','00000'],['00100','01110','11111','11111','01110'],['01110','11111','11111','11111','01110'],['11111','11111','11111','11111','11111']];
const levelDesigns=[{"name":"First gifts","rows":["00000","01110","01110","01110","00000"],"types":2,"need":6,"seconds":90,"ice":0,"blocks":0},{"name":"Ribbon practice","rows":["00000","01110","01110","01110","00000"],"types":2,"need":6,"seconds":90,"ice":0,"blocks":0},{"name":"A cozy rhythm","rows":["00000","01110","01110","01110","00000"],"types":2,"need":6,"seconds":90,"ice":0,"blocks":0},{"name":"First snowflake","rows":["00100","01110","11111","01110","00100"],"types":2,"need":6,"seconds":90,"ice":0,"blocks":0,"special":101},{"name":"Room to grow","rows":["00100","01110","11111","01110","00100"],"types":2,"need":6,"seconds":90,"ice":0,"blocks":0},{"name":"Lavender ribbons","rows":["00100","01110","11111","01110","00100"],"types":3,"need":6,"seconds":112,"ice":0,"blocks":0},{"name":"More room for gifts","rows":["00000","11111","11111","11111","00000"],"types":3,"need":6,"seconds":112,"ice":0,"blocks":0},{"name":"Ornament sparkle","rows":["00000","11111","11111","11111","00000"],"types":3,"need":6,"seconds":122,"ice":0,"blocks":0,"special":102},{"name":"First frost","rows":["00000","11111","11111","11111","00000"],"types":3,"need":6,"seconds":117,"ice":1,"blocks":0},{"name":"Crated gifts","rows":["00100","01110","11111","11111","01110"],"types":3,"need":6,"seconds":124,"ice":1,"blocks":1},{"name":"Golden parcels","rows":["00100","01110","11111","11111","01110"],"types":4,"need":6,"seconds":146,"ice":1,"blocks":1},{"name":"A brilliant gift","rows":["00100","01110","11111","11111","01110"],"types":4,"need":6,"seconds":156,"ice":1,"blocks":1,"special":103},{"name":"Room for ribbons","rows":["01110","11111","11111","11111","01110"],"types":4,"need":6,"seconds":146,"ice":1,"blocks":1},{"name":"Winter wrapping","rows":["01110","11111","11111","11111","01110"],"types":4,"need":6,"seconds":151,"ice":2,"blocks":1},{"name":"A cozy rhythm","rows":["01110","11111","11111","11111","01110"],"types":4,"need":6,"seconds":151,"ice":2,"blocks":1},{"name":"Candy stripes","rows":["11111","11111","11111","11111","11111"],"types":5,"need":6,"seconds":173,"ice":2,"blocks":1},{"name":"Corner collection","rows":["01110","11111","11111","11111","01110"],"types":5,"need":6,"seconds":173,"ice":2,"blocks":1},{"name":"Snowflake celebration","rows":["11111","11111","11111","11111","11111"],"types":5,"need":9,"seconds":189,"ice":1,"blocks":0,"special":101},{"name":"Ribbon staircase","rows":["11110","11111","11111","11111","01111"],"types":5,"need":9,"seconds":191,"ice":2,"blocks":1},{"name":"Christmas crates","rows":["11111","11111","11111","11111","11111"],"types":5,"need":9,"seconds":198,"ice":2,"blocks":2},{"name":"Silver wrapping","rows":["11111","11111","11111","11111","11111"],"types":6,"need":9,"seconds":220,"ice":2,"blocks":2},{"name":"Frozen staircase","rows":["01111","11111","11111","11111","11110"],"types":6,"need":9,"seconds":225,"ice":3,"blocks":2},{"name":"Silver snowfall","rows":["11111","11111","11111","11111","11111"],"types":6,"need":9,"seconds":225,"ice":3,"blocks":2},{"name":"Ornament celebration","rows":["01110","11111","11111","11111","01110"],"types":6,"need":9,"seconds":223,"ice":2,"blocks":1,"special":102},{"name":"A little sparkle","rows":["11111","11111","11111","11111","11111"],"types":6,"need":9,"seconds":225,"ice":3,"blocks":2},{"name":"Starry wrapping","rows":["11110","11111","11111","11111","01111"],"types":7,"need":9,"seconds":247,"ice":3,"blocks":2},{"name":"Packing party","rows":["11111","11111","11111","11111","11111"],"types":7,"need":9,"seconds":254,"ice":3,"blocks":3},{"name":"Winter staircase","rows":["01111","11111","11111","11111","11110"],"types":7,"need":9,"seconds":259,"ice":4,"blocks":3},{"name":"Almost Christmas","rows":["01110","11111","11111","11111","01110"],"types":7,"need":9,"seconds":259,"ice":4,"blocks":3},{"name":"Christmas celebration","rows":["11111","11111","11111","11111","11111"],"types":7,"need":9,"seconds":257,"ice":3,"blocks":2,"special":103}];
let movesLeft=12,levelGoalTypes=2;
function timedLevel(){return stage%6===0}
function difficultyCushion(){return stage<=3?10:Math.max(4,8-Math.floor((stage-4)/5))}
function discoveryAllowance(){return (levelDesign().types>unlockedPieces?2:0)+([[4,101],[8,102],[12,103]].some(([level,type])=>stage>=level&&!unlockedPowers.has(type))?2:0)}
function moveBudget(){const config=levelDesign(),obstacles=(config.ice||0)+(config.blocks||0);if(objectiveMode()!=='collect')return Math.max(10,8+3*targetTotal()+Math.ceil(obstacles*.8))+discoveryAllowance();return difficultyCushion()+Math.ceil(goalColors()*goalNeed()/3)+Math.ceil(obstacles*1.3)+discoveryAllowance()}

function objectiveMode(){return stage>=9&&stage%5===4?'frost':stage>=10&&stage%5===0?'crates':'collect'}
function obstacleCount(){return levelBlocks.filter(v=>v>0).length}
function targetRemaining(){return levelBlocks.filter(v=>v===(objectiveMode()==='frost'?2:1)).length}
function targetTotal(){return objectiveMode()==='frost'?(levelDesign().ice||0):(levelDesign().blocks||0)}
function objectiveProgress(){return objectiveMode()==='collect'?packed/bagGoal():1-targetRemaining()/Math.max(1,targetTotal())}

function objectiveCopy(){return objectiveMode()==='collect'?'Pack '+bagGoal()+' gifts':objectiveMode()==='frost'?'Free the frozen gifts':'Break the shipping crates'}
function earnedSpecial(n){return stage===1?0:n>=9&&availablePower(103)?103:n>=7&&availablePower(102)?102:n>=5&&availablePower(101)?101:0}
function spendMove(){if(!timedLevel())movesLeft=Math.max(0,movesLeft-1)}
function rewardAt(id,label,kind='gift'){const p=center(id);window.GiftRewardMotion?.trigger({...p,label,kind,reducedMotion})}
function levelDesign(){return levelDesigns[Math.min(stage-1,levelDesigns.length-1)]}
function activeCell(id){return id>=0&&id<25&&levelDesign().rows[Math.floor(id/N)][id%N]==='1'}
function shelfRows(){return levelDesign().rows.filter(row=>row.includes('1')).length}function firstRow(){return levelDesign().rows.findIndex(row=>row.includes('1'))}
function goalColors(){return levelGoalTypes}
function goalNeed(){return (stage<=6?6:stage<=8?7:stage<=16?9:stage<=26?12:15)+Math.floor((stage-1)/30)*3}
function bagGoal(){return goalColors()*goalNeed()}
let collected=Array(7).fill(0);
function goalsFull(){if(discoveryRequired())return false;return objectiveMode()==='collect'?collected.slice(0,goalColors()).every(v=>v>=goalNeed()):targetRemaining()===0}
function openingTransition(){if(state!=='opening')return 1;const t=Math.max(0,Math.min(1,(openingTime-3.2)/1.1));return reducedMotion?(t===1?1:0):t*t*(3-2*t)}
function goalPoint(tier){const count=goalColors(),gap=Math.min(85/scale,90,(W-94)/count),size=Math.min((H*scale<=620?44:55)/scale,62,gap*.78),base=Math.min(rect.y+rect.cell*N+65/scale,H-size*.46-94/scale),e=openingTransition(),startY=rect.y+rect.cell*N*.79;return{x:W/2+(tier-1-(count-1)/2)*gap,y:startY+(base-startY)*e,size:size*(1+.12*(1-e))}}
let introducedThisRun=new Set();
function beginSpecialLevel(){if(state!=='specialintro')return false;$('specialIntro').hidden=true;$('app').classList.remove('specialIntroActive');fillLevelFromChute();return true}
$('specialIntroStart').onclick=beginSpecialLevel;
function showSpecialIntro(type){introducedThisRun.add(type);state='specialintro';const panel=$('specialIntro');panel.hidden=false;$('specialIntroName').textContent=specialName(type);$('specialIntroCount').textContent='Connect '+(type===101?5:type===102?7:9);$('specialIntroDetails').textContent=(type===101?'Freezes and clears a row.':type===102?'Blasts nearby pieces.':'Clears the whole board!')+' Swipe through it on a later match to use it.';$('specialIntroArt').style.backgroundPosition=((type-101)*50)+'% center';$('specialIntroLevel').textContent='Level '+stage+' · Meet your new special';$('app').classList.add('specialIntroActive');placeSpecialIntro();status('Level '+stage+' · '+specialName(type)+'. '+$('specialIntroCount').textContent);refresh()}
function placeSpecialIntro(){const panel=$('specialIntro'),board=rect.cell*N*scale;panel.style.width=Math.min(360,board*.82)+'px';panel.style.top=(rect.y*scale+board*.08)+'px';panel.style.height=Math.min(Math.max(215,board*.84),board*.94)+'px'}
function fillLevelFromChute(){const introduction=[101,102,103].find(type=>stage===specialLevel(type)&&!introducedThisRun.has(type));if(introduction){showSpecialIntro(introduction);return}levelFilling=true;const ids=Array.from({length:25},(_,id)=>id).filter(activeCell).sort((a,b)=>Math.floor(b/N)-Math.floor(a/N)||a%N-b%N);falls=ids.map((id,i)=>({id,tier:cells[id],from:-1,fresh:true,delay:i*.045}));state='falling';mergeAnim={t:0,duration:.72+(ids.length-1)*.045};$('app').classList.add('starting');status(discoveryRequired()?'Open pieces beside the wooden panels to discover what is inside.':levelDesign().special?'Connect the '+specialName(levelDesign().special).toLowerCase()+' in a swipe of 3+!':stage===1?'Connect the red row, then the green row. Swipe 3 or more!':levelDesign().name+' · Match the same holiday pieces!');refresh()}
function seedCoveredPowers(){const powers=[...unlockedPowers].filter(availablePower);for(let id=0;id<25;id++)if(levelBlocks[id]===1){woodCovers[id]=1;woodCoverDamage[id]=0;cells[id]=powers.length?powers[id%powers.length]:newValue()}}
function stockBoard(){completedLeaderboard=false;$('roundNote').hidden=true;$('app').classList.remove('roundComplete');roundSpecials={};roundUnlocks=[];roundNewItems=[];$('noteUnlocks').hidden=true;snowStorm=null;stormWait=30+Math.random()*15;stormVisits=0;gnome=null;gnomeWait=nextGnomeWait();levelGoalTypes=Math.min(levelDesign().types,unlockedPieces);window.GiftMotion?.clear();window.GiftRewardMotion?.clear();movesLeft=moveBudget();levelBlocks=Array(25).fill(0);iceChips=[];woodCovers=Array(25).fill(null);woodCoverDamage=Array(25).fill(0);coverMaterials=Array(25).fill('wood');paperPatterns=Array(25).fill(0);paperRoll=null;woodSplinters=[];specialFx=null;cells=Array.from({length:25},(_,id)=>activeCell(id)?newValue():0);if(levelDesign().special&&availablePower(levelDesign().special)){const ids=Array.from({length:25},(_,i)=>i).filter(activeCell);cells[ids[Math.floor(ids.length/2)]]=levelDesign().special}if(stage===1){cells[6]=cells[7]=cells[8]=1;cells[16]=cells[17]=cells[18]=2}seedLevelBlocks();seedCoveredPowers();setupDiscoveries();ensureMatch()}
function ensureMatch(){const needed=Array.from({length:goalColors()},(_,i)=>i+1).filter(tier=>collected[tier-1]<goalNeed());for(let id=0;id<25;id++){const match=group(id);if(match.length>=3&&(!needed.length||match.some(i=>needed.includes(cells[i]))))return}const tier=needed.sort((a,b)=>(goalNeed()-collected[b-1])-(goalNeed()-collected[a-1]))[0]||1;for(let a=0;a<25;a++)if(activeCell(a)&&woodCovers[a]===null&&levelBlocks[a]!==1)for(const b of neighbors(a))if(activeCell(b)&&woodCovers[b]===null&&levelBlocks[b]!==1)for(const c of neighbors(b))if(c!==a&&activeCell(c)&&woodCovers[c]===null&&levelBlocks[c]!==1){for(const id of [a,b,c])if(cells[id]<101)cells[id]=tier;return}}

function levelSeconds(){return Math.max(60,levelDesign().seconds-Math.min(24,Math.max(0,Math.floor((stage-4)/3))*3))+Math.floor((stage-1)/30)*12}
let playerName='',playerId='';
try{playerId=localStorage.getItem('giftMergeNextPlayerId')||''}catch{}
if(!/^gm_[a-zA-Z0-9-]{12,}$/.test(playerId)){playerId='gm_'+(typeof crypto!=='undefined'&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));try{localStorage.setItem('giftMergeNextPlayerId',playerId)}catch{}}
function savedPlayerRanks(){try{const rows=JSON.parse(localStorage.getItem('giftMergeNextLocalRanks')||'[]');return Array.isArray(rows)?rows.filter(v=>allowedPlayerName(v.name||'')&&Number.isFinite(v.score)&&v.score>=0):[]}catch{return[]}}
function storePlayerRanks(rows){try{localStorage.setItem('giftMergeNextLocalRanks',JSON.stringify(rows))}catch{}}
function renameLocalPlayer(name){const rows=savedPlayerRanks(),own=rows.find(v=>v.playerId===playerId)||rows.find(v=>!v.playerId&&v.name.toLocaleLowerCase()===playerName.toLocaleLowerCase());if(own){own.playerId=playerId;own.name=name;storePlayerRanks(rows)}}

function normalizePlayerName(name){
  return name.normalize('NFKC').trim().replace(/\s+/gu,' ');
}
function allowedPlayerName(name){
  if(!name||name.length<2||name.length>24||!/[\p{L}\p{N}]/u.test(name)||!/^[\p{L}\p{M}\p{N} ._'’\-]+$/u.test(name))return false;
  const plain=name.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'')
    .replace(/[013457]/g,char=>({'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t'})[char]);
  const parts=plain.split(/[^\p{L}\p{N}]+/u);
  const compact=parts.join('').replace(/(.)\1{2,}/gu,'$1$1');
  const compressed=compact.replace(/(.)\1+/gu,'$1');
  return !/(?:fuck|sh[i1]t|bitch|cunt|whore|slut|d[i1]ckhead|asshole|motherf|n[i1]gg[ae]|faggot|bastard|bullsh)/i.test(compact)
    && !/fuk|fuck|shit|bitch|cunt/.test(compressed)
    && !parts.some(part=>/^(ass|dick|piss|cock|damn|fag|twat|wank|b[cs]h|stfu)$/i.test(part))
    && !/^(ass|dick|piss|cock|damn|fag|twat|wank|stfu)$/i.test(compact);
}
try{const saved=normalizePlayerName(localStorage.getItem('giftMergeNextPlayerName')||'');if(allowedPlayerName(saved))playerName=saved}catch{}
$('playerName').value=playerName;$('play').disabled=!allowedPlayerName(playerName);
function placeNamePlate(){const plate=$('namePlate'),editing=document.activeElement===$('playerName'),base=(rect.y+rect.cell*N)*scale+43;let top=base;if(editing){const viewport=window.visualViewport,appTop=$('app').getBoundingClientRect().top,visibleBottom=(viewport?viewport.offsetTop+viewport.height:window.innerHeight)-appTop,panelHeight=plate.getBoundingClientRect().height||62;top=Math.max(12,Math.min(base,visibleBottom-panelHeight-18))}plate.style.top=top+'px';if(editing)$('app').classList.add('nameEditing');else $('app').classList.remove('nameEditing')}

function hideNamePrompt(){$('app').classList.remove('namePrompted')}
function engageNameEntry(){hideNamePrompt()}
function promptNameFromOutside(e){if(state!=='intro')return false;if(e.target?.closest?.('#namePlate')){engageNameEntry();return false}hideNamePrompt();void $('app').offsetWidth;$('app').classList.add('namePrompted');return true}
addEventListener('pointerdown',promptNameFromOutside,{passive:true,capture:true});
addEventListener('click',promptNameFromOutside,{passive:true,capture:true});
$('playerName').onfocus=()=>{engageNameEntry();placeNamePlate();requestAnimationFrame(placeNamePlate)};$('playerName').onblur=()=>requestAnimationFrame(placeNamePlate);
if(window.visualViewport){window.visualViewport.addEventListener('resize',placeNamePlate);window.visualViewport.addEventListener('scroll',placeNamePlate)}
function rememberPlayer(){const name=normalizePlayerName($('playerName').value||'');if(!allowedPlayerName(name)){$('playerNameError').textContent='Use a clean name with 2–24 letters or numbers.';$('playerNameError').hidden=false;$('playerName').setAttribute?.('aria-invalid','true');$('playerName').focus?.();return false}renameLocalPlayer(name);playerName=name;$('playerName').value=name;$('playerNameError').hidden=true;$('playerName').removeAttribute?.('aria-invalid');try{localStorage.setItem('giftMergeNextPlayerName',name)}catch{}return true}
$('playerName').oninput=()=>{engageNameEntry();$('play').disabled=!allowedPlayerName(normalizePlayerName($('playerName').value||''));$('playerNameError').hidden=true;$('playerName').removeAttribute?.('aria-invalid')};$('playerName').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();openDoors()}};
function localPlayerRanks(){let rows=savedPlayerRanks();const name=playerName||'Guest',old=rows.find(v=>v.playerId===playerId)||rows.find(v=>!v.playerId&&v.name.toLocaleLowerCase()===name.toLocaleLowerCase());if(old){old.playerId=playerId;old.name=name;old.score=Math.max(old.score,score);old.level=Math.max(old.level||1,stage)}else rows.push({playerId,name,score,level:stage});rows.sort((a,b)=>b.score-a.score);rows=rows.slice(0,100);storePlayerRanks(rows);return rows}
let debugOpened=false,debugHold=null,debugPress=null;
let leaderRequest=0;
function safeText(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function rankIcon(rank){if(rank<=3){const labels=['First: Gold Christmas tree','Second: Silver Present','Third: Bronze Ornament'];return '<span class="holidayAward award'+rank+'" role="img" aria-label="'+labels[rank-1]+'"></span>'}return String(rank)}

const podiumClasses=['goldRank','silverRank','bronzeRank'];
let ownRankIndex=-1;
function syncRankAnchor(){const pin=$('rankAnchor'),scroller=$('rankScroll'),row=scroller.querySelector?.('#rankSelf');if(ownRankIndex<0||!row){pin.hidden=true;pin.style.visibility='hidden';pin.disabled=true;return}const a=row.getBoundingClientRect(),b=scroller.getBoundingClientRect(),outside=a.top<b.top-1||a.bottom>b.bottom+1;pin.hidden=!outside;pin.style.visibility=outside?'visible':'hidden';pin.disabled=!outside}
$('rankScroll').onscroll=syncRankAnchor;
let rankScrollFrame=0;
$('rankAnchor').onclick=()=>{const scroll=$('rankScroll'),row=scroll.querySelector?.('#rankSelf');if(!row)return;const r=row.getBoundingClientRect(),s=scroll.getBoundingClientRect(),from=scroll.scrollTop,to=Math.max(0,Math.min(scroll.scrollHeight-scroll.clientHeight,from+r.top-s.top-(scroll.clientHeight-r.height)/2));cancelAnimationFrame(rankScrollFrame);if(reducedMotion){scroll.scrollTop=to;syncRankAnchor();return}const start=performance.now(),duration=Math.min(1150,600+Math.abs(to-from)*.12);function step(now){const t=Math.min(1,(now-start)/duration),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;scroll.scrollTop=from+(to-from)*e;syncRankAnchor();if(t<1)rankScrollFrame=requestAnimationFrame(step)}rankScrollFrame=requestAnimationFrame(step)};
$('rankScroll').addEventListener?.('pointerdown',()=>cancelAnimationFrame(rankScrollFrame),{passive:true});$('rankScroll').addEventListener?.('wheel',()=>cancelAnimationFrame(rankScrollFrame),{passive:true});
function renderRanks(entries){const rows=[];ownRankIndex=entries.findIndex(v=>v.playerId===playerId);for(let i=0;i<Math.min(100,Math.max(3,entries.length));i++){const entry=entries[i],own=i===ownRankIndex;rows.push('<li class="rankRow '+(i<3?'podium '+podiumClasses[i]+' ':'')+(!entry?'emptyRank ':'')+(own?'selfRank':'')+'"'+(own?' id="rankSelf"':'')+'><span class="rankIcon">'+rankIcon(i+1)+'</span><span class="rankNameBand"><span class="rankNameText">'+safeText(entry?.name||'Open spot')+'</span></span><strong>'+safeText(entry?Number(entry.score).toLocaleString():'—')+'</strong></li>')} $('rankRows').innerHTML=rows.join('');const own=entries[ownRankIndex];
const pin=$('rankAnchor');
pin.classList.remove(...podiumClasses);
if(own && ownRankIndex<3)pin.classList.add(podiumClasses[ownRankIndex]);
$('rankAnchor').innerHTML=own?'<span>#'+(ownRankIndex+1)+'</span><span class="rankNameBand"><span class="rankNameText">'+safeText(own.name)+'<small>YOUR POSITION · TAP TO VIEW</small></span></span><strong>'+Number(own.score).toLocaleString()+' ↕</strong>':'';$('rankScroll').scrollTop=0;syncRankAnchor();requestAnimationFrame(syncRankAnchor)}
// A challenge carries only a score. Names and postcard data stay on the device.
const challengeMatch=(window.location?.search||'').match(/[?&]challenge=([0-9]{1,9})(?:&|$)/);
const friendTarget=challengeMatch?Number(challengeMatch[1]):0;
if(friendTarget){
 $('challengeIntro').hidden=false;
 $('challengeIntro').textContent='Friend challenge · Beat '+friendTarget.toLocaleString()+' points';
}
function challengeResult(){
 if(!friendTarget)return '';
 if(score>friendTarget)return 'Friend challenge won!';
 if(score===friendTarget)return 'You tied the challenge!';
 return (friendTarget-score+1).toLocaleString()+' more points to beat the challenge';
}
$('shareRun').onclick=async()=>{
 const url='https://tonysnguyen.games/gift-merge/?challenge='+Math.min(999999999,score);
 const text='I scored '+score.toLocaleString()+' in Gift Merge. Can you beat it?';
 try{
   if(navigator.share){await navigator.share({title:'Gift Merge',text,url});return}
   await navigator.clipboard.writeText(url);
   $('shareRun').textContent='Challenge link copied';
 }catch(error){
   if(error.name==='AbortError')return;
   const input=$('friendLink');input.value=url;input.hidden=false;input.focus();input.select();
 }
};
async function showLeaderboard(){$('friendLink').hidden=true;$('shareRun').hidden=score<1;$('shareRun').textContent='Challenge a friend';if(score>best){best=score;try{localStorage.setItem('giftMergeNextBest',best)}catch{}}$('app').classList.add('gameover');const request=++leaderRequest;const localRanks=localPlayerRanks();renderRanks(localRanks);$('leaderStatus').textContent='This device · checking online scores…';if(typeof fetch!=='function'){$('leaderStatus').textContent='This device · online leaderboard not connected';return}try{const response=await fetch('https://firestore.googleapis.com/v1/projects/tony-arcade/databases/(default)/documents:runQuery',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'giftMergeNextScores'}],orderBy:[{field:{fieldPath:'score'},direction:'DESCENDING'}],limit:100}}),signal:AbortSignal.timeout(6000)});if(!response.ok)throw Error('Unavailable');const data=await response.json();const entries=data.filter(v=>v.document).map(v=>{const f=v.document.fields||{};return{playerId:v.document.name.split('/').pop(),name:allowedPlayerName(f.playerName?.stringValue||f.name?.stringValue||'')?(f.playerName?.stringValue||f.name?.stringValue):'Player',score:Number(f.score?.integerValue||f.score?.doubleValue||0)}}).filter(v=>Number.isFinite(v.score)&&v.score>=0);if(request!==leaderRequest||state!=='over')return;if(entries.length){renderRanks(entries);$('leaderStatus').textContent='Online · top 100 players'}else{$('leaderStatus').textContent='This device · no online scores yet'}}catch{if(request===leaderRequest&&state==='over')$('leaderStatus').textContent='This device · online leaderboard not connected'}}
function openDebug(){if(state==='intro')return;debugOpened=true;$('debugLevel').value=stage;$('debugPanel').classList.remove('hidden');$('debugClose').focus?.()}
function closeDebug(){gnomeInspect=[];$('gnomeInspectBar').hidden=true;debugOpened=false;$('debugPanel').classList.add('hidden')}
function debugLoadLevel(level){loadPlayArt();unlockCards=[];unlockCardAge=0;$('unlockContinue').hidden=true;continueState=null;heartFlights=[];gnome=null;gnomeWait=10+Math.random()*5;stage=Math.max(1,Math.min(99,Math.floor(Number(level)||1)));levelTime=levelSeconds();collected=Array(7).fill(0);packed=0;fullTimer=0;delivery=null;shuffleAnim=null;goalBursts=[];snapshot=null;selected=[];pointer=null;particles=[];$('over').classList.add('hidden');$('intro').classList.add('hidden');$('app').classList.remove('gameover');$('app').classList.remove('attract');$('shedDoors').classList.add('opened');stockBoard();next=Array.from({length:3},newValue);fillLevelFromChute();closeDebug()}
function cancelDebugHold(){if(debugHold!==null)clearTimeout(debugHold);debugHold=null;debugPress=null}
$('timerDebugHit').onpointerdown=e=>{if(state==='intro')return;cancelDebugHold();debugPress={x:e.clientX,y:e.clientY};$('timerDebugHit').setPointerCapture?.(e.pointerId);debugHold=setTimeout(()=>{debugHold=null;debugPress=null;openDebug()},650)};
$('timerDebugHit').onpointermove=e=>{if(debugPress&&Math.hypot(e.clientX-debugPress.x,e.clientY-debugPress.y)>10)cancelDebugHold()};
$('timerDebugHit').onpointerup=cancelDebugHold;$('timerDebugHit').onpointercancel=cancelDebugHold;$('timerDebugHit').oncontextmenu=e=>e.preventDefault();
$('timerDebugHit').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openDebug()}};
$('debugReplayIntros').onclick=()=>{unlockedPieces=2;unlockedPowers=new Set();discoveryCovers={};unlockCards=[];unlockCardAge=0;saveDiscoveries();returnHome();status('Introductions reset. Enter to test discoveries again.')};$('debugDiscover').onclick=()=>{const id=Object.keys(discoveryCovers).map(Number).find(id=>!knownPiece(discoveryCovers[id]));if(id!==undefined){breakWoodCovers([id]);closeDebug();refresh()}};$('debugStorm').onclick=()=>{closeDebug();startSnowStorm()};$('debugSanta').onclick=()=>{santaFlight={t:0,duration:9,direction:Math.random()<.5?1:-1};closeDebug();refresh()};$('debugPaper').onclick=()=>{dropWoodCover('paper');closeDebug();refresh()};$('debugClose').onclick=closeDebug;$('debugResume').onclick=closeDebug;$('debugJump').onclick=()=>debugLoadLevel($('debugLevel').value);$('debugRestart').onclick=()=>debugLoadLevel(stage);
$('debugTime').onclick=()=>{levelTime+=30;refresh()};$('debugBoosts').onclick=()=>{shuffleCharges+=3;undoCharges+=3;refresh()};
$('debugComplete').onclick=()=>{delivery=null;shuffleAnim=null;falls=[];mergeAnim=null;levelFilling=false;$('app').classList.remove('starting');$('app').classList.remove('gameover');$('over').classList.add('hidden');collected=Array.from({length:4},(_,i)=>i<goalColors()?goalNeed():0);packed=bagGoal();celebrate();refresh();closeDebug()};
$('debugCover').onclick=()=>{dropWoodCover();closeDebug();refresh()};
$('debugSpecials').onclick=()=>{const ids=Array.from({length:25},(_,i)=>i).filter(activeCell);[101,102,103].forEach((type,i)=>cells[ids[i]]=type);ensureMatch();state='playing';falls=[];mergeAnim=null;closeDebug();refresh()};
$('debugEnd').onclick=()=>{levelTime=0;levelFilling=false;timeout();closeDebug()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&debugOpened)closeDebug()});
let heartHalves=0,heartLevels=0,heartFlights=[],lastHeartAward=false,continueState=null,completedLeaderboard=false;
function saveHeartProgress(){try{localStorage.setItem('giftMergeNextHearts',JSON.stringify({halves:heartHalves,completed:heartLevels}))}catch{}}
function loadHeartProgress(){try{const saved=JSON.parse(localStorage.getItem('giftMergeNextHearts')||'{}');heartHalves=Math.max(0,Math.min(6,Math.floor(Number(saved.halves)||0)));heartLevels=Math.max(0,Math.floor(Number(saved.completed)||0))}catch{heartHalves=heartLevels=0}heartFlights=[];refreshHeartDock()}
function heartDockPoint(slot=0){return{x:W/2+(slot-1)*27/scale,y:shedLayout.y+shedLayout.h*.815}}
function refreshHeartDock(){const pending=heartFlights.filter(f=>!f.landed).length,visible=Math.max(0,heartHalves-pending);$('heartDock').innerHTML=Array.from({length:3},(_,i)=>{const halves=Math.max(0,Math.min(2,visible-i*2)),shape='M14 25C10 21 2 16 2 9c0-8 10-9 12-2 2-7 12-6 12 2 0 7-8 12-12 16Z';return '<svg viewBox="0 0 28 28" aria-hidden="true"><defs><linearGradient id="lifeRose'+i+'" x2=".5" y2="1"><stop stop-color="#ffb5a4"/><stop offset=".35" stop-color="#f33b4e"/><stop offset="1" stop-color="#b50e2e"/></linearGradient><clipPath id="lifeClip'+i+'"><rect width="'+(halves===2?28:halves===1?14:0)+'" height="28"/></clipPath></defs><path d="'+shape+'" fill="#742130" stroke="#ffe2a5" stroke-width="1.8"/><path d="'+shape+'" fill="url(#lifeRose'+i+')" clip-path="url(#lifeClip'+i+')"/><path d="M7 9c0-3 4-4 6-1" fill="none" stroke="#ffebd8" stroke-width="1.7" opacity="'+(halves?'.7':'0')+'"/></svg>'}).join('');$('heartDock').setAttribute?.('aria-label',Math.floor(heartHalves/2)+' full hearts'+(heartHalves%2?' and half a heart':'')+'. Half a heart every 3 completed levels.');$('continueLevel').hidden=!(state==='over'&&(completedLeaderboard||continueState&&heartHalves>=2));$('continueLevel').disabled=!completedLeaderboard&&heartHalves<2;$('continueLevel').textContent=completedLeaderboard?'Back to level':'Continue ♥ · '+(timedLevel()?'+45s':'+6 moves');$('continueLevel').setAttribute?.('aria-label',completedLeaderboard?'Return to your completed level without spending a heart':'Use one heart to continue this level')}
function grantHeartHalf(){if(heartHalves>=6)return false;const slot=Math.floor(heartHalves/2);heartHalves++;heartFlights.push({t:0,slot,half:heartHalves%2===1,landed:false});saveHeartProgress();refreshHeartDock();return true}
function completeHeartProgress(){heartLevels++;lastHeartAward=heartLevels%3===0?grantHeartHalf():false;saveHeartProgress()}
function heartDockOpacity(){if(state==='intro')return 0;if(reducedMotion)return state==='opening'?0:1;if(state!=='opening')return 1;const t=Math.max(0,Math.min(1,(openingTime-3.65)/.85));return t*t*(3-2*t)}
function updateHeartFlights(dt){for(const f of heartFlights){f.t+=dt;if(!f.landed&&f.t>=1.8){f.landed=true;refreshHeartDock()}}heartFlights=heartFlights.filter(f=>f.t<2.3)}
function drawHeartToken(x,y,size,half,empty=false){ctx.save();ctx.translate(x,y);ctx.scale(size/28,size/28);ctx.beginPath();ctx.moveTo(0,11);ctx.bezierCurveTo(-5,7,-13,1,-13,-6);ctx.bezierCurveTo(-13,-15,-2,-16,0,-8);ctx.bezierCurveTo(2,-16,13,-15,13,-6);ctx.bezierCurveTo(13,1,5,7,0,11);ctx.closePath();ctx.fillStyle='#5a321f';ctx.fill();ctx.strokeStyle='#ffe4a5';ctx.lineWidth=1.3;ctx.stroke();if(empty){ctx.restore();return}if(half){ctx.save();ctx.beginPath();ctx.rect(-15,-18,15,32);ctx.clip();ctx.beginPath();ctx.moveTo(0,11);ctx.bezierCurveTo(-5,7,-13,1,-13,-6);ctx.bezierCurveTo(-13,-15,-2,-16,0,-8);ctx.bezierCurveTo(2,-16,13,-15,13,-6);ctx.bezierCurveTo(13,1,5,7,0,11);ctx.closePath()}ctx.fillStyle=grad(-8,-14,9,12,[[0,'#ffb5a4'],[.35,'#f33b4e'],[1,'#b50e2e']]);ctx.fill();if(half)ctx.restore();ctx.restore()}
function drawBeamHearts(){
 if(state==='intro'||state==='over')return;
 const filled=heartHalves-heartFlights.filter(f=>!f.landed).length;
 ctx.save();ctx.globalAlpha*=heartDockOpacity();
 for(let slot=0;slot<3;slot++){
   const at=heartDockPoint(slot),halves=filled-slot*2;
   drawHeartToken(at.x,at.y,Math.min(22/scale,shedLayout.h*.039),halves===1,halves<=0);
 }
 ctx.restore();
}
function drawHeartFlights(){if(state==='intro')return;for(const f of heartFlights){const t=Math.max(0,Math.min(1,(f.t-.35)/1.45)),e=reducedMotion?t:giftFlight(t),dock=heartDockPoint(f.slot),start={x:W/2,y:rect.y+rect.cell*N*.75},x=start.x+(dock.x-start.x)*e,y=start.y+(dock.y-start.y)*e-(reducedMotion?0:Math.sin(t*Math.PI)*rect.cell*.45);ctx.save();ctx.globalAlpha=f.landed?Math.max(0,1-(f.t-1.8)/.5):1;ctx.shadowColor='#ffdf9a';ctx.shadowBlur=12/scale;if(!f.landed)drawHeartToken(x,y,(30*(1-e)+18*e)/scale,f.half);if(f.landed){ctx.strokeStyle='#ffe2a0';ctx.lineWidth=2/scale;ctx.beginPath();ctx.arc(dock.x,dock.y,(13+(f.t-1.8)*35)/scale,0,Math.PI*2);ctx.stroke()}else if(!reducedMotion)for(let k=0;k<6;k++){const a=k*Math.PI/3+f.t*2;circle(x+Math.cos(a)*17/scale,y+Math.sin(a)*13/scale,1.3/scale,k%2?'#ffe5a0':'#fff5de')}ctx.restore()}}
function continueLevel(){if(state==='over'&&completedLeaderboard){completedLeaderboard=false;leaderRequest++;$('app').classList.remove('gameover');$('over').classList.add('hidden');state='levelcomplete';showRoundNote();refresh();return true}if(state!=='over'||!continueState||heartHalves<2)return false;heartHalves-=2;saveHeartProgress();const saved=continueState;continueState=null;state=saved.state;delivery=saved.delivery;falls=saved.falls;mergeAnim=saved.mergeAnim;shuffleAnim=saved.shuffleAnim;levelFilling=saved.levelFilling;levelTime=45;if(!timedLevel())movesLeft=6;snapshot=null;gnome=null;gnomeWait=5+Math.random()*5;selected=[];pointer=null;leaderRequest++;$('app').classList.remove('gameover');$('over').classList.add('hidden');status('One heart used. Keep packing! '+(timedLevel()?'+45 seconds':'+6 moves'));refresh();return true}
$('unlockContinue').onclick=closeUnlockCard;$('continueLevel').onclick=continueLevel;$('debugHeart').onclick=()=>{grantHeartHalf();refresh()};

let signSnow=[],signSnowReleased=false;
function updateSignSnow(dt){if(state!=='over'){signSnow=[];signSnowReleased=false;return}if(!signSnowReleased&&endSceneAge>=1.16){signSnowReleased=true;if(!reducedMotion){const sign=$('over').querySelector?.('.holidaySign'),box=sign?.getBoundingClientRect(),app=canvas.getBoundingClientRect();if(box){const x=(box.left-app.left)/scale,y=(box.top-app.top)/scale,w=box.width/scale,h=box.height/scale;for(let i=0;i<48;i++)signSnow.push({x:x+w*(.08+Math.random()*.84),y:y+h*(.10+Math.random()*.30),vx:(Math.random()-.5)*36,vy:12+Math.random()*26,r:(1+Math.random()*2.5)/scale,t:0,life:1.3+Math.random()*.8,phase:Math.random()*6})}}}for(const flake of signSnow){flake.t+=dt;flake.x+=(flake.vx+Math.sin(flake.t*4+flake.phase)*8)*dt;flake.y+=flake.vy*dt;flake.vy+=37*dt}signSnow=signSnow.filter(p=>p.t<p.life)}
function drawSignSnow(){const layer=$('signSnowFX');if(!layer||typeof layer.getContext!=='function')return;const c=layer.getContext('2d');if(!c)return;if(layer.width!==canvas.width||layer.height!==canvas.height){layer.width=canvas.width;layer.height=canvas.height}c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,layer.width,layer.height);if(!signSnow.length)return;c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);for(const p of signSnow){c.globalAlpha=Math.min(1,(p.life-p.t)/.5);c.fillStyle='#f4fbff';c.beginPath();c.arc(p.x,p.y,p.r,0,Math.PI*2);c.fill()}c.globalAlpha=1;c.setTransform(1,0,0,1,0,0)}
let endSceneAge=0;
function timeout(){endSceneAge=0;signSnow=[];signSnowReleased=false;continueState={state:['playing','merging','falling','delivering','shuffling'].includes(state)?state:'playing',delivery,falls:[...falls],mergeAnim,shuffleAnim,levelFilling};state='over';pointer=null;selected=[];delivery=null;falls=[];mergeAnim=null;$('result').textContent=score;$('summary').textContent=`${timedLevel()?'Time’s up!':'Out of moves!'} Level ${stage} · ${delivered} gifts packed`;if(friendTarget)$('summary').textContent+=' · '+challengeResult();$('over').classList.remove('hidden');showLeaderboard();status(timedLevel()?'Time’s up! Try again.':'Out of moves! Try another route.');refresh()}
let shedLayout={x:0,y:0,w:480,h:640};
function screenInsets(){if(typeof getComputedStyle!=='function')return{top:0,bottom:0};const css=getComputedStyle($('app'));return{top:parseFloat(css.getPropertyValue('--safe-top'))||0,bottom:parseFloat(css.getPropertyValue('--safe-bottom'))||0}}
function resize(){const insets=screenInsets();const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);scale=r.width/W;H=r.height/scale;canvas.width=r.width*d;canvas.height=r.height*d;const short=r.height<=620,landscape=r.width>r.height,bottom=(short?(landscape?130:154):182)+insets.bottom,clearTop=Math.max(landscape?68:64,insets.top+64);const fw=Math.min(W+68,Math.max(120,(r.height-bottom-clearTop)/.792*.75/scale)),fh=fw/ .75,fy=H-bottom/scale-fh*.792; shedLayout={x:(W-fw)/2,y:fy,w:fw,h:fh};const cell=fw*.78/N;rect={x:shedLayout.x+fw*.11,y:fy+fh*.213,cell};const dock=heartDockPoint(1);$('heartDock').style.left=(dock.x*scale)+'px';$('heartDock').style.top=(dock.y*scale)+'px';const frame=$('leaderFrame');frame.style.left=(shedLayout.x*scale)+'px';frame.style.top=(fy*scale)+'px';frame.style.width=(fw*scale)+'px';frame.style.height=(fh*scale)+'px';$('status').style.top=Math.max(58,fy*scale-50)+'px';const doors=$('shedDoors'),doorW=cell*N*scale;doors.style.left=(rect.x*scale-3)+'px';doors.style.top=(rect.y*scale-3)+'px';doors.style.width=(doorW+6)+'px';doors.style.height=(doorW+6)+'px';doors.style.setProperty('--signature-font',((doorW+6)*.078)+'px');doors.style.setProperty('--door-title-size',Math.min(58,doorW*.18)+'px');placeNamePlate();$('namePlate').style.width=Math.min(320,cell*N*scale*.82)+'px';$('play').style.top=((rect.y+cell*N)*scale+84)+'px';$('intro').style.setProperty('--intro-caption-top',((rect.y+cell*N)*scale+111)+'px');$('over').style.setProperty('--board-left',((rect.x-8)*scale)+'px');$('over').style.setProperty('--board-top',((rect.y-8)*scale)+'px');$('over').style.setProperty('--board-width',((cell*N+16)*scale)+'px');$('over').style.setProperty('--rank-anchor-top',((rect.y+cell*N)*scale+30)+'px');$('over').style.setProperty('--actions-top',((rect.y+cell*N)*scale+78)+'px');const footer=document.querySelector('footer');const footerLeft=Math.max(8,rect.x*scale-12),footerRight=Math.max(8,(W-rect.x-cell*N)*scale-12);for(const [key,value] of Object.entries({'--beam-bottom':(shedLayout.y+shedLayout.h*baseBeamJoin)*scale,'--footer-top':r.height-57-insets.bottom,'--footer-left':footerLeft,'--footer-right':footerRight,'--footer-width':r.width-footerLeft-footerRight}))$('app').style.setProperty(key,value+'px');if(footer){footer.style.top=(r.height-57-insets.bottom)+'px';footer.style.left=Math.max(8,rect.x*scale-12)+'px';footer.style.right=Math.max(8,(W-rect.x-cell*N)*scale-12)+'px'}if(state==='levelcomplete')placeRoundNote()}
addEventListener('resize',resize);if(typeof ResizeObserver==='function')new ResizeObserver(resize).observe($('app'));function center(id){return{x:rect.x+(id%N+.5)*rect.cell,y:rect.y+(Math.floor(id/N)+.5)*rect.cell}}function adjacent(a,b){return Math.abs(a%N-b%N)+Math.abs(Math.floor(a/N)-Math.floor(b/N))===1}function neighbors(id){return[id-1,id+1,id-N,id+N].filter(n=>n>=0&&n<N*N&&adjacent(id,n))}
let levelBlocks=Array(25).fill(0),iceChips=[];
function playableStructure(blocks=levelBlocks,covers=woodCovers){const ids=Array.from({length:25},(_,id)=>id).filter(id=>activeCell(id)&&blocks[id]!==1&&covers[id]===null);if(ids.length<3)return false;const seen=new Set([ids[0]]);for(const id of seen)for(const next of neighbors(id))if(ids.includes(next))seen.add(next);return seen.size===ids.length&&Array.from({length:25},(_,id)=>id).filter(id=>activeCell(id)&&blocks[id]===1).every(id=>neighbors(id).some(n=>seen.has(n)))}
function seedLevelBlocks(){const config=levelDesign(),protectedIds=new Set(findMatch().slice(0,3)),candidates=Array.from({length:25},(_,id)=>id).filter(id=>activeCell(id)&&cells[id]<101&&!protectedIds.has(id));for(let i=candidates.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[candidates[i],candidates[j]]=[candidates[j],candidates[i]]}let wood=0,ice=0;for(const id of candidates){if(wood<(config.blocks||0)){levelBlocks[id]=1;if(playableStructure()){wood++;continue}levelBlocks[id]=0}if(ice<(config.ice||0)){levelBlocks[id]=2;ice++}if(wood>=(config.blocks||0)&&ice>=(config.ice||0))break}}
function clearLevelBlocks(ids,adjacentMatch=false){for(let id=0;id<25;id++){const type=levelBlocks[id];if(!type||type===1&&woodCovers[id]!==null||!(ids.includes(id)||adjacentMatch&&ids.some(other=>adjacent(id,other))))continue;levelBlocks[id]=0;const p=center(id);if(type===1){for(let k=0;k<6;k++)woodSplinters.push({x:p.x,y:p.y,vx:(k%2?1:-1)*(30+k*8),vy:-80-k*5,angle:k,t:0,spin:k%2?5:-5,w:rect.cell*.22,h:rect.cell*.1})}else for(let k=0;k<8;k++)iceChips.push({x:p.x,y:p.y,a:k*Math.PI/4,speed:30+k*7,t:0});score+=10}}
function drawLevelIce(){if(['intro','over','opening','levelcomplete'].includes(state))return;for(let id=0;id<25;id++)if(levelBlocks[id]===2){const p=center(id),w=rect.cell*.86,h=rect.cell*.84;ctx.save();rounded(p.x-w/2,p.y-h/2,w,h,5,grad(p.x-w/2,p.y-h/2,p.x+w/2,p.y+h/2,[[0,'#e8fcff9c'],[.4,'#9cdde759'],[1,'#4a98c8a6']]));ctx.strokeStyle='#d6f7ffe6';ctx.lineWidth=1.5/scale;ctx.strokeRect(p.x-w/2+2,p.y-h/2+2,w-4,h-4);for(let k=0;k<4;k++){const x=p.x-w*.35+k*w*.2;line([{x,y:p.y-h*.36},{x:x+w*.21,y:p.y-h*.10}],'#f8ffffa8',1.3/scale)}circle(p.x-w*.3,p.y+h*.32,2/scale,'#efffff');circle(p.x+w*.3,p.y-h*.3,2/scale,'#efffff');ctx.restore()}for(const chip of iceChips){ctx.save();ctx.globalAlpha=Math.max(0,1-chip.t/.6);ctx.translate(chip.x+Math.cos(chip.a)*chip.speed*chip.t,chip.y+Math.sin(chip.a)*chip.speed*chip.t+160*chip.t*chip.t);ctx.rotate(chip.a+chip.t*4);ctx.fillStyle='#d1f7ff';ctx.beginPath();ctx.moveTo(-4,-6);ctx.lineTo(4,-3);ctx.lineTo(2,6);ctx.closePath();ctx.fill();ctx.restore()}}

let woodCovers=Array(25).fill(null),woodCoverDamage=Array(25).fill(0),coverMaterials=Array(25).fill('wood'),paperPatterns=Array(25).fill(0),paperRoll=null,woodSplinters=[];
function paperRollProgress(){if(!paperRoll)return 1;return Math.max(0,Math.min(1,(paperRoll.t-.18)/1.05))}
function paperCellReveal(id){if(!paperRoll||!paperRoll.ids.includes(id))return 1;return Math.max(0,Math.min(1,paperRollProgress()*paperRoll.ids.length-paperRoll.ids.indexOf(id)))}
function startPaperRoll(){if(paperRoll)return false;const existing=woodCovers.filter(v=>v!==null).length,capacity=Math.min(5,Math.max(1,Math.floor(Array.from({length:25},(_,i)=>i).filter(activeCell).length/3)))-existing;if(capacity<1)return false;const protectedIds=new Set([...findMatch().slice(0,3),...selected]),options=[];for(const axis of ['row','column'])for(let line=0;line<5;line++){let run=[];const flush=()=>{for(let length=Math.min(run.length,capacity);length>=1;length--)for(let start=0;start+length<=run.length;start++){const ids=run.slice(start,start+length),covers=woodCovers.map((age,id)=>ids.includes(id)?0:age);if(playableStructure(levelBlocks,covers))options.push({axis,ids})}run=[]};for(let position=0;position<5;position++){const id=axis==='row'?line*5+position:position*5+line;if(activeCell(id)&&cells[id]>0&&cells[id]<101&&woodCovers[id]===null&&levelBlocks[id]===0&&!protectedIds.has(id))run.push(id);else flush()}flush()}if(!options.length)return false;const longest=Math.max(...options.map(v=>v.ids.length)),pool=options.filter(v=>v.ids.length>=Math.max(1,longest-1)),chosen=pool[Math.floor(Math.random()*pool.length)],ids=Math.random()<.5?[...chosen.ids].reverse():chosen.ids,pattern=Math.floor(Math.random()*2);for(const id of ids){woodCovers[id]=0;woodCoverDamage[id]=0;coverMaterials[id]='paper';paperPatterns[id]=pattern}paperRoll={ids,axis:chosen.axis,t:0,duration:1.45,pattern};status('A gnome is wrapping a '+(chosen.axis==='row'?'row':'column')+'! Tear each square free.');return ids[0]}
function updatePaperRoll(dt){if(!paperRoll)return;paperRoll.t+=dt;if(paperRoll.t>=paperRoll.duration)paperRoll=null}
function drawPaperRoll(){if(!paperRoll||reducedMotion||['intro','over','opening'].includes(state))return;const r=paperRoll,p=paperRollProgress(),first=center(r.ids[0]),last=center(r.ids[r.ids.length-1]),axis=r.axis==='row',direction=axis?Math.sign(last.x-first.x)||1:Math.sign(last.y-first.y)||1,span=rect.cell*r.ids.length,from=(axis?first.x:first.y)-direction*rect.cell*.5,edge=from+direction*span*p,rx=axis?edge:first.x,ry=axis?first.y:edge,fade=r.t>1.23?Math.max(0,1-(r.t-1.23)/.22):1;ctx.save();ctx.globalAlpha=fade;ctx.translate(rx,ry);if(!axis)ctx.rotate(Math.PI/2);const length=rect.cell*.98,width=rect.cell*.17;ctx.shadowColor='#160b0860';ctx.shadowBlur=4/scale;rounded(-width/2,-length/2,width,length,4,grad(-width/2,0,width/2,0,[[0,'#95324c'],[.35,'#f5c2ab'],[.65,'#c14965'],[1,'#85273d']]));ctx.shadowBlur=0;ellipse(0,-length/2,width*.5,width*.25,'#fff0cc');ellipse(0,length/2,width*.5,width*.25,'#edcea3');ellipse(0,-length/2,width*.18,width*.10,'#7c5140');ctx.strokeStyle='#fff0bf';ctx.lineWidth=1/scale;ctx.beginPath();ctx.ellipse(0,-length/2,width*.34,width*.17,p*24,0,Math.PI*1.65);ctx.stroke();ctx.restore()}
function tornPaperHoles(damage,w,h){const shapes=[[[ -.52,-.52],[.10,-.52],[.06,-.34],[.17,-.26],[-.01,-.15],[.03,.01],[-.20,-.02],[-.31,.13],[-.52,.08]],[[.52,.52],[-.10,.52],[-.05,.36],[-.18,.26],[.02,.18],[-.02,.02],[.20,.07],[.30,-.10],[.52,-.05]]];return shapes.slice(0,Math.min(2,damage)).map(shape=>shape.map(([x,y])=>({x:x*w,y:y*h})))}
function dropWoodCover(material=null){const paper=material==='paper'||material!=='wood'&&stage>=4&&Math.random()<(stage>=12?.55:.4);if(paper)return startPaperRoll();const protectedIds=new Set([...findMatch(),...selected]),count=woodCovers.filter(v=>v!==null).length,limit=Math.min(3,Math.max(1,Math.floor(Array.from({length:25},(_,i)=>i).filter(activeCell).length/5)));if(count>=limit)return false;const choices=Array.from({length:25},(_,i)=>i).filter(id=>activeCell(id)&&cells[id]>0&&cells[id]<101&&woodCovers[id]===null&&levelBlocks[id]===0&&!protectedIds.has(id)&&playableStructure(levelBlocks,woodCovers.map((age,index)=>index===id?0:age)));if(!choices.length)return false;const id=choices[Math.floor(Math.random()*choices.length)];woodCovers[id]=0;woodCoverDamage[id]=0;coverMaterials[id]='wood';status(coverMaterials[id]==='paper'?'A gnome wrapped a piece! Tear it free with nearby matches.':'A gnome covered a gift! Open nearby gifts or catch the gnome.');return id}
function gnomeDifficulty(level=stage){return level<4?{min:12,max:18,duration:2.5}:level<9?{min:10,max:15,duration:2.4}:level<16?{min:8,max:12,duration:2.3}:level<25?{min:6,max:9,duration:2.2}:{min:4.5,max:7,duration:2.1}}
function nextGnomeWait(){const p=gnomeDifficulty();return p.min+Math.random()*(p.max-p.min)}
function paperPatch(row,w,h){const points=[],step=w/8;for(let k=0;k<=8;k++)points.push({x:-w/2+k*step,y:-h/2+row*h/3+(row?((k%2?1:-1)*h*.025):0)});for(let k=8;k>=0;k--)points.push({x:-w/2+k*step,y:-h/2+(row+1)*h/3+(row<2?((k%2?1:-1)*h*.025):0)});return points}
function paintWrapping(w,h,id){const red=id%2;ctx.save();ctx.beginPath();ctx.rect(-w/2,-h/2,w,h);ctx.clip();ctx.fillStyle=grad(-w/2,-h/2,w/2,h/2,red?[[0,'#ce4655'],[.48,'#b32940'],[1,'#8a2338']]:[[0,'#39856b'],[.48,'#25674f'],[1,'#194d3c']]);ctx.fillRect(-w/2,-h/2,w,h);
 // Staggered printed Christmas motifs, deliberately offset like a repeat on a paper roll.
 const step=w*.31,offset=(id%3)*step*.17;
 for(let row=-1;row<5;row++)for(let col=-1;col<5;col++){const x=-w*.46+col*step+(row%2?step*.5:0)+offset,y=-h*.43+row*h*.30;ctx.save();ctx.translate(x,y);ctx.rotate((row+col)%2?.18:-.14);const r=w*.071,kind=((row+col+12)%3);ctx.fillStyle='#fff0ce';ctx.strokeStyle='#fff0ce';ctx.lineWidth=Math.max(.65/scale,w*.012);ctx.lineCap='round';if(kind===0){ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(-r*.7,0);ctx.lineTo(-r*.32,0);ctx.lineTo(-r,r*.78);ctx.lineTo(r,r*.78);ctx.lineTo(r*.32,0);ctx.lineTo(r*.7,0);ctx.closePath();ctx.fill();ctx.fillRect(-r*.13,r*.65,r*.26,r*.43)}else if(kind===1){for(let j=0;j<3;j++){const angle=j*Math.PI/3;ctx.beginPath();ctx.moveTo(-Math.cos(angle)*r,-Math.sin(angle)*r);ctx.lineTo(Math.cos(angle)*r,Math.sin(angle)*r);ctx.stroke()}circle(0,0,r*.18,'#fff6e4')}else{ctx.lineWidth=r*.47;ctx.beginPath();ctx.moveTo(-r*.25,r);ctx.lineTo(-r*.25,-r*.35);ctx.bezierCurveTo(-r*.25,-r*1.1,r*.7,-r*1.1,r*.7,-r*.35);ctx.stroke();ctx.strokeStyle=red?'#e8b76b':'#e3b66a';ctx.lineWidth=r*.17;line([{x:-r*.43,y:r*.45},{x:-r*.08,y:r*.18}],ctx.strokeStyle,ctx.lineWidth);line([{x:-r*.43,y:-r*.06},{x:-r*.08,y:-r*.32}],ctx.strokeStyle,ctx.lineWidth)}circle(r*1.65,r*1.35,w*.009,'#e8bd73');ctx.restore()}
 // Fine satin sheen and folded paper edges, without wood grain or plank bands.
 ctx.fillStyle=grad(-w/2,0,w/2,0,[[0,'#ffffff00'],[.28,'#fff4d509'],[.43,'#fff4d528'],[.57,'#ffffff08'],[1,'#ffffff00']]);ctx.fillRect(-w/2,-h/2,w,h);ctx.fillStyle='#150d1725';ctx.beginPath();ctx.moveTo(-w/2,h/2);ctx.lineTo(-w*.34,h*.34);ctx.lineTo(w*.34,h*.34);ctx.lineTo(w/2,h/2);ctx.closePath();ctx.fill();line([{x:-w/2,y:h/2},{x:-w*.34,y:h*.34},{x:w*.34,y:h*.34},{x:w/2,y:h/2}],'#ffe9bd42',.75/scale);line([{x:-w*.49,y:-h*.48},{x:w*.49,y:-h*.48}],'#fff3d57a',1/scale);line([{x:-w*.49,y:-h*.48},{x:-w*.49,y:h*.47}],'#fff3d547',.7/scale);ctx.restore()}

function drawPaperCover(w,h,damage,id){const holes=tornPaperHoles(damage,w,h),pattern=paperPatterns[id];ctx.save();const reveal=paperCellReveal(id);if(reveal<1&&paperRoll){const axis=paperRoll.axis==='row',first=paperRoll.ids[0],last=paperRoll.ids[paperRoll.ids.length-1],forward=axis?last%5>=first%5:Math.floor(last/5)>=Math.floor(first/5);ctx.beginPath();ctx.rect(axis?(forward?-w/2:w/2-w*reveal):-w/2,axis?-h/2:(forward?-h/2:h/2-h*reveal),axis?w*reveal:w,axis?h:h*reveal);ctx.clip()}ctx.beginPath();ctx.rect(-w/2,-h/2,w,h);for(const hole of holes)traceWoodHole(hole);ctx.clip('evenodd');paintWrapping(w,h,pattern);ctx.restore();for(const hole of holes){ctx.save();ctx.beginPath();ctx.rect(-w/2,-h/2,w,h);ctx.clip();ctx.beginPath();traceWoodHole(hole);ctx.strokeStyle='#fff1d5';ctx.lineWidth=1.8/scale;ctx.stroke();ctx.restore()}if(damage){const x=damage===1?-w*.20:w*.20,y=damage===1?-h*.02:h*.07;ctx.save();ctx.translate(x,y);ctx.beginPath();ctx.moveTo(-w*.13,0);ctx.quadraticCurveTo(0,-h*.18,w*.13,-h*.04);ctx.lineTo(w*.04,h*.09);ctx.quadraticCurveTo(0,-h*.04,-w*.13,0);ctx.fillStyle='#ffe9ce';ctx.fill();ctx.strokeStyle='#bb8976';ctx.lineWidth=.8/scale;ctx.stroke();ctx.restore()}}

function shedWoodPanel(id,row){if(coverMaterials[id]==='snow'){const p=center(id);for(let k=0;k<9;k++)woodSplinters.push({snow:true,x:p.x+(Math.random()-.5)*rect.cell*.8,y:p.y+rect.cell*(.3-(3-woodCoverDamage[id])*.17),vx:(Math.random()-.5)*75,vy:-25-Math.random()*45,t:0,angle:0,spin:0,w:rect.cell*(.03+Math.random()*.05),h:0});return}if(coverMaterials[id]==='paper'){const p=center(id);woodSplinters.push({x:p.x,y:p.y-rect.cell*.79/2+(row+.5)*rect.cell*.79/3,vx:(row%2?1:-1)*22,vy:-18,angle:0,t:0,spin:row%2?2:-2,w:rect.cell*.42,h:rect.cell*.34,paper:true,pattern:paperPatterns[id],phase:row});return}const p=center(id),w=rect.cell*.87,h=rect.cell*.79;woodSplinters.push({x:p.x,y:p.y-h/2+(row+.5)*h/3,vx:(row%2?1:-1)*24,vy:-12,angle:0,t:0,spin:row%2?2:-2,w:w*.98,h:h/3-2/scale,panel:true})}
function damageWoodCovers(opened){const gifts=[...new Set(opened)].filter(id=>cells[id]>0&&cells[id]<101&&woodCovers[id]===null);for(let id=0;id<25;id++){if(woodCovers[id]===null)continue;const hits=gifts.filter(other=>adjacent(id,other)).length;if(!hits)continue;const old=woodCoverDamage[id],damage=Math.min(3,old+hits);for(let hit=old;hit<damage;hit++)shedWoodPanel(id,[0,2,1][hit]);woodCoverDamage[id]=damage;if(damage>=3)breakWoodCovers([id])}}

function breakWoodCovers(ids){for(let id=0;id<25;id++)if(woodCovers[id]!==null&&ids.includes(id)){for(let hit=woodCoverDamage[id];hit<3;hit++)shedWoodPanel(id,[0,2,1][hit]);if(discoveryCovers[id]){const discovery=discoveryCovers[id];discoverPiece(discovery);if(discovery<101)cells[id]=newValue();delete discoveryCovers[id]}woodCovers[id]=null;woodCoverDamage[id]=0;if(levelBlocks[id]===1)levelBlocks[id]=0;score+=20;const p=center(id);for(let k=0;k<6;k++)woodSplinters.push({x:p.x,y:p.y+(k%3-1)*rect.cell*.19,vx:(k%2?1:-1)*(30+k*9),vy:-80-k*7,paper:coverMaterials[id]==='paper',snow:coverMaterials[id]==='snow',pattern:id,phase:k,angle:k*.8,t:0,spin:k%2?5:-5,w:rect.cell*(.18+(k%3)*.05),h:rect.cell*.10})}}
function woodCoverHoles(damage,w,h){return [0,2,1].slice(0,Math.min(2,damage)).map(row=>[{x:-w/2,y:-h/2+row*h/3},{x:w/2,y:-h/2+row*h/3},{x:w/2,y:-h/2+(row+1)*h/3},{x:-w/2,y:-h/2+(row+1)*h/3}])}
function traceWoodHole(points){ctx.moveTo(points[0].x,points[0].y);for(const p of points.slice(1))ctx.lineTo(p.x,p.y);ctx.closePath()}
function drawShelfSnow(id,damage){const c=rect.cell,sw=c*.91,base=c*.40,building=snowStorm?.ids.includes(id),growth=building?Math.max(0,Math.min(1,(snowStorm.t-.65)/1.65)):1,settle=growth*growth*(3-2*growth),sh=c*[.85,.57,.29][damage]*settle;if(sh<.5)return;const top=base-sh,seed=id*1.73;ctx.save();ctx.beginPath();ctx.rect(-sw/2,-c*.48,sw,c*.94);ctx.clip();
 // Soft overlapping drifts accumulate against the back and side walls, anchored to the ledge.
 ctx.beginPath();ctx.moveTo(-sw/2,base);ctx.lineTo(-sw/2,top+sh*.25);ctx.bezierCurveTo(-sw*.43,top-sh*.03,-sw*.30,top+sh*.03,-sw*.19,top+sh*.13);ctx.bezierCurveTo(-sw*.03,top+sh*.32,sw*.04,top-sh*.10,sw*.20,top+sh*.02);ctx.bezierCurveTo(sw*.35,top+sh*.12,sw*.43,top+sh*.06,sw/2,top+sh*.22);ctx.lineTo(sw/2,base);ctx.closePath();ctx.fillStyle=grad(0,top,0,base,[[0,'#fbfeff'],[.3,'#e8f4fc'],[.76,'#bdd9ee'],[1,'#7dacc9']]);ctx.fill();
 for(let k=0;k<3;k++){const yy=base-sh*(.24+k*.21),xx=Math.sin(seed+k*2)*sw*.15;ctx.beginPath();ctx.moveTo(-sw*.49,yy+sh*.10);ctx.bezierCurveTo(-sw*.25,yy-sh*.13,xx,yy+sh*.10,sw*.49,yy-sh*.03);ctx.strokeStyle=k%2?'#ffffff50':'#85b4d32e';ctx.lineWidth=Math.max(.6,sh*.035);ctx.stroke()}
 // Fine granules catch the light without hard block-shaped edges.
 for(let k=0;k<15;k++){const xx=Math.sin(k*7.1+seed)*sw*.44,yy=top+sh*(.28+((k*37)%61)/100);circle(xx,yy,c*.006,k%3?'#ffffff55':'#7fa9c533')}
 if(building&&growth<1){for(let k=0;k<14;k++){const xx=Math.sin(k*4.7+seed)*sw*.46,fall=(snowStorm.t*(1.6+k%3*.3)+k*.19)%1,yy=-c*.48+fall*(top+c*.48+sh*.18);circle(xx,yy,c*(.008+k%3*.004),'#f8fdffdf')}}ctx.restore()}

function drawWoodCovers(){if(['intro','over','opening','levelcomplete'].includes(state))return;for(let id=0;id<25;id++){const cover=woodCovers[id]!==null,age=cover?woodCovers[id]:levelBlocks[id]===1?1:null;if(age===null)continue;const p=center(id),w=rect.cell*.87,h=rect.cell*.79,t=Math.min(1,age/.32),drop=reducedMotion?0:(1-t)*(1-t)*rect.cell*.6,removed=cover?[0,2,1].slice(0,woodCoverDamage[id]):[];ctx.save();ctx.translate(p.x,p.y-drop);ctx.rotate((id%2?1:-1)*.018);if(cover&&coverMaterials[id]==='snow'){ctx.rotate(-(id%2?1:-1)*.018);ctx.translate(0,drop);drawShelfSnow(id,woodCoverDamage[id]);ctx.restore();continue}if(cover&&coverMaterials[id]==='paper'){ctx.rotate(-(id%2?1:-1)*.018);ctx.translate(0,drop);drawPaperCover(rect.cell*.99,rect.cell*.97,woodCoverDamage[id],id);ctx.restore();continue}for(let row=0;row<3;row++){if(removed.includes(row))continue;const y=-h/2+row*h/3,ph=h/3-2/scale;ctx.save();ctx.shadowColor='#160b0870';ctx.shadowBlur=3/scale;ctx.shadowOffsetY=2/scale;rounded(-w/2,y,w,ph,2/scale,'#d58b43');ctx.shadowBlur=0;ctx.shadowOffsetY=0;drawShelfTimber(-w/2+1,y+1,w-2,ph-2,id+row);ctx.fillStyle=grad(0,y,0,y+ph,[[0,'#ffd39570'],[.3,'#eda25136'],[1,'#80381944']]);ctx.fillRect(-w/2+1,y+1,w-2,ph-2);line([{x:-w/2+2,y:y+1},{x:w/2-2,y:y+1}],'#ffe1aa',1/scale);for(const x of [-w*.39,w*.39]){circle(x,y+ph*.5,2/scale,'#68402b');circle(x-.5/scale,y+ph*.5-.5/scale,1.2/scale,'#d3ae75')}ctx.restore()}if(!cover){rounded(-w*.48,-h*.065,w*.96,h*.13,2,'#a18b6a');line([{x:-w*.43,y:-h*.05},{x:w*.43,y:-h*.05}],'#e4ceb0',1/scale)}ctx.restore()}for(const chip of woodSplinters){ctx.save();ctx.globalAlpha=Math.max(0,1-chip.t/(chip.paper?1.1:chip.panel?.85:.65));ctx.translate(chip.x+chip.vx*chip.t,chip.y+chip.vy*chip.t+(chip.paper?90:200)*chip.t*chip.t);ctx.rotate(chip.angle+chip.spin*chip.t);if(chip.snow){circle(0,0,chip.w*.5,'#edf9ff');circle(-chip.w*.12,-chip.w*.13,chip.w*.23,'#ffffff');ctx.restore();continue}if(chip.paper){ctx.translate(Math.sin(chip.t*12+chip.phase)*chip.w*.08,0);ctx.scale(1,.75+Math.sin(chip.t*10)*.15);ctx.beginPath();traceWoodHole([{x:-chip.w*.5,y:-chip.h*.28},{x:-chip.w*.13,y:-chip.h*.5},{x:chip.w*.43,y:-chip.h*.3},{x:chip.w*.34,y:chip.h*.16},{x:chip.w*.1,y:chip.h*.49},{x:-chip.w*.4,y:chip.h*.32}]);ctx.clip();paintWrapping(chip.w,chip.h,chip.pattern);ctx.restore();continue}rounded(-chip.w/2,-chip.h/2,chip.w,chip.h,1,'#dfa05b');if(timberArt)drawShelfTimber(-chip.w/2,-chip.h/2,chip.w,chip.h,1);line([{x:-chip.w*.4,y:-chip.h*.35},{x:chip.w*.4,y:-chip.h*.35}],'#ffdc9a',1);if(chip.panel)for(const x of [-chip.w*.39,chip.w*.39])circle(x,0,1.5/scale,'#795037');ctx.restore()}}


function matchingChain(ids){if(!ids.length||new Set(ids).size!==ids.length||ids.some(id=>!Number.isInteger(id)||!activeCell(id)||!cells[id]||woodCovers[id]!==null||levelBlocks[id]===1))return false;return new Set(ids.map(id=>cells[id]).filter(tier=>tier<101)).size<=1}
function connectedChain(ids){if(!matchingChain(ids))return false;const seen=new Set([ids[0]]);for(const id of seen)for(const next of neighbors(id))if(ids.includes(next))seen.add(next);return seen.size===ids.length}
function group(id){if(!activeCell(id)||!cells[id]||woodCovers[id]!==null||levelBlocks[id]===1)return[];let best=[];for(const tier of cells[id]>=101?Array.from({length:goalColors()},(_,i)=>i+1):[cells[id]]){const found=[id],seen=new Set(found);for(const current of found)for(const next of neighbors(current))if(activeCell(next)&&woodCovers[next]===null&&levelBlocks[next]!==1&&!seen.has(next)&&(cells[next]===tier||cells[next]>=101)){seen.add(next);found.push(next)}if(found.length>best.length)best=found}return best}
function findMatch(){for(let i=0;i<cells.length;i++){const g=group(i);if(g.length>=3)return g}return[]}
// Only automatic background/rotation protection can suspend play; no player pause control.
function pauseGame(){if(paused||['intro','over'].includes(state))return false;paused=true;pointer=null;selected=[];backgroundMusic?.pause();chainAudio?.suspend?.().catch(()=>{});refresh();return true}
function resumeGame(){if(!paused||document.hidden||window.innerWidth>window.innerHeight&&window.innerHeight<=480)return false;paused=false;previous=0;idleTime=0;playMusic();refresh();return true}
addEventListener('resize',()=>{if(window.innerWidth>window.innerHeight&&window.innerHeight<=480){pauseGame();$('rotatePanel').focus?.()}else resumeGame()});
document.addEventListener?.('visibilitychange',()=>{document.hidden?pauseGame():resumeGame()});addEventListener('pagehide',pauseGame);addEventListener('pageshow',resumeGame);
function chainPoints(length){return length*30+Math.max(0,length-3)**2*10}
function hintChain(){let fallback=[];for(let a=0;a<25;a++)for(const b of neighbors(a))for(const c of neighbors(b))if(c!==a&&matchingChain([a,b,c])){const ids=[a,b,c];if(ids.some(id=>cells[id]>=101||collected[cells[id]-1]<goalNeed()))return ids;fallback=ids}return fallback}
function status(s){$('status').textContent=s}function refresh(){$('timerDebugHit').setAttribute?.('aria-label',(timedLevel()?'Timer':'Moves left')+': hold for debug options');refreshHeartDock();$('order').textContent=objectiveCopy();$('progress').innerHTML=`<b>LEVEL ${stage}</b><span class="levelName">${levelDesign().name}</span><span>${objectiveMode()==='collect'?packed+' / '+bagGoal()+' packed':targetRemaining()+' remaining'}</span><span class="levelMeter" aria-hidden="true"><i style="width:${Math.min(100,objectiveProgress()*100)}%"></i></span>`;$('score').textContent=score;$('best').textContent=friendTarget?(score>friendTarget?'CHALLENGE WON':'TO BEAT '+friendTarget.toLocaleString()):'BEST '+best;for(let i=0;i<3;i++){$('next'+i).textContent=value(next[i]);$('next'+i).style.background=color(next[i])[1]}$('shuffleCount').textContent=shuffleCharges;$('undoOver').disabled=levelTime<=0||undoCharges<=0||!snapshot;$('shuffle').disabled=paused||state!=='playing'||shuffleCharges<=0}
let mergePops=[],stage=1,packed=0,delivered=0,delivery=null,bagBounce=0,fullTimer=0;function orderTier(){return 4}const giftNames=['Candy cane jelly','Christmas tree jelly','Teddy bear','Star jelly','Toy train','Bauble jelly','Stocking jelly'];function giftName(tier){return giftNames[(tier-1)%7]}
let playArtRequested=false;
function loadPlayArt(){
 if(playArtRequested||typeof Image==='undefined')return;
 playArtRequested=true;
 function load(src,onReady){
   const image=new Image();
   image.onload=()=>onReady(image);
   image.src=src;
 }
 load("assets/shuffle-hands.png",image=>shuffleHandArt=image);
 load(gnomeSource,image=>gnomeArt=image);
 load('assets/full-body-gnome-trio.png',image=>fullGnomeArt=image);
 load('assets/magical-specials-atlas.png',image=>specialArt=image);
}
function start(){loadPlayArt();introducedThisRun=new Set();$('specialIntro').hidden=true;$('app').classList.remove('specialIntroActive');unlockCards=[];unlockCardAge=0;$('unlockContinue').hidden=true;paused=false;idleTime=0;hideNamePrompt();continueState=null;heartFlights=[];lastHeartAward=false;gnome=null;gnomeWait=10+Math.random()*5;$('app').classList.remove('gameover');$('app').classList.remove('starting');$('app').classList.remove('attract');$('shedDoors').classList.add('opened');chuteSnow=[];snowPuffCooldown=0;stage=1;levelFilling=false;shuffleCharges=undoCharges=0;shuffleAnim=null;goalBursts=[];levelTime=levelSeconds();packed=delivered=0;collected=Array(7).fill(0);delivery=null;bagBounce=0;fullTimer=0;mergePops=[];state='playing';score=merges=0;highest=1;selected=[];snapshot=null;mergeAnim=null;falls=[];particles=[];hintIds=[];pointer=null;stockBoard();next=Array.from({length:3},newValue);['intro','over'].forEach(id=>$(id).classList.add('hidden'));status('Swipe 3+ matching holiday pieces to fill the colored gift boxes.');refresh()}
let specialArt=null,specialFx=null;


function specialName(type){return type===101?'Snowflake':type===102?'Ornament':'Super shiny gift'}
function specialTargets(origin,type){return Array.from({length:25},(_,id)=>id).filter(id=>activeCell(id)&&woodCovers[id]===null&&cells[id]&&(type===103||type===101&&Math.floor(id/N)===Math.floor(origin/N)||type===102&&Math.hypot(id%N-origin%N,Math.floor(id/N)-Math.floor(origin/N))<=1.5))}
function specialFootprint(id,chain){
 const kind=cells[id],targets=new Set([...chain,...specialTargets(id,kind)]),triggered=new Set([id]);
 for(const target of targets)if(cells[target]>=101&&!triggered.has(target)){triggered.add(target);for(const hit of specialTargets(target,cells[target]))targets.add(hit)}
 const kinds=[...triggered].map(target=>cells[target]);let combo='';
 if(kinds.includes(103)&&kinds.length>1){for(const hit of specialTargets(id,103))targets.add(hit);combo='Holiday spectacular!'}
 else if(kinds.filter(v=>v===102).length>=2){for(const hit of Array.from({length:25},(_,i)=>i))if(activeCell(hit)&&woodCovers[hit]===null&&Math.hypot(hit%N-id%N,Math.floor(hit/N)-Math.floor(id/N))<=2.7)targets.add(hit);combo='Double ornament blast!'}
 else if(kinds.includes(101)&&kinds.includes(102)){for(let hit=0;hit<25;hit++)if(activeCell(hit)&&woodCovers[hit]===null&&Math.abs(Math.floor(hit/N)-Math.floor(id/N))<=1)targets.add(hit);combo='Frostwork fireworks!'}
 else if(kinds.filter(v=>v===101).length>=2){for(let hit=0;hit<25;hit++)if(activeCell(hit)&&woodCovers[hit]===null&&(hit%N===id%N||Math.floor(hit/N)===Math.floor(id/N)))targets.add(hit);combo='Snowflake cross!'}
 // Expanded combo areas can uncover another special: resolve its normal blast too.
 for(const target of targets)if(cells[target]>=101&&!triggered.has(target)){triggered.add(target);for(const hit of specialTargets(target,cells[target]))targets.add(hit)}
 return {kind,targets,triggered,kinds,combo};
}
function activateSpecial(id,chain=[]){if(state!=='playing'||chain.length<3||!chain.includes(id)||!connectedChain(chain)||cells[id]<101)return false;
 snapshot={movesLeft,levelBlocks:[...levelBlocks],woodCovers:[...woodCovers],woodCoverDamage:[...woodCoverDamage],coverMaterials:[...coverMaterials],paperPatterns:[...paperPatterns],discoveryCovers:{...discoveryCovers},cells:[...cells],next:[...next],score,merges,highest,rng,stage,packed,delivered,collected:[...collected]};
 spendMove();
 const {kind,targets,triggered,kinds,combo}=specialFootprint(id,chain);
 if(combo)rewardAt(id,combo,'combo');
 const effectKind=Math.max(kind,...[...triggered].map(target=>cells[target]));specialFx={frostCombo:kinds.includes(101)&&kinds.length>1,kind:effectKind,origin:id,ids:[...targets],values:[...cells],t:0,duration:kinds.includes(101)&&kinds.length>1?1.55:effectKind===103?1.5:effectKind===101?1.25:1.1};selected=[];pointer=null;state='special';status(specialName(kind)+'! '+(kind===101?'Freeze and shatter!':kind===102?'Holiday pop!':'A whole-board Christmas sparkle!'));refresh();return true
}
function updateSpecial(dt){if(state!=='special'||!specialFx)return;specialFx.t+=dt;if(specialFx.t<specialFx.duration)return;
 const cleared=specialFx.ids;damageWoodCovers(cleared);clearLevelBlocks(cleared);for(const id of cleared){const tier=cells[id];if(tier>0&&tier<101){const old=collected[tier-1];collected[tier-1]=Math.min(goalNeed(),old+1);delivered++;score+=40;if(old<goalNeed()&&collected[tier-1]>=goalNeed())goalBursts.push({tier,t:0});const p=center(id);for(let k=0;k<7;k++){const a=k*Math.PI*2/7;particles.push({x:p.x,y:p.y,vx:Math.cos(a)*60,vy:Math.sin(a)*60-40,life:.6+Math.random()*.4,r:2+Math.random()*2,star:true,color:specialFx.kind===101?'#d7f8ff':'#ffe6a0'})}}cells[id]=0}
 packed=collected.slice(0,goalColors()).reduce((a,b)=>a+b,0);specialFx=null;merges++;if(goalsFull())celebrate();else refill();refresh()
}
function drawSpecialGift(x,y,type,size,amount=1){if(specialArt){const cell=specialArt.width/3,k=type-101,fit=size*.96/Math.max(cell,specialArt.height);ctx.save();ctx.translate(x,y);ctx.scale(amount,amount);const aura=ctx.createRadialGradient(0,0,0,0,0,size*.55);
 aura.addColorStop(0,type===101?'#9ceaff62':type===102?'#fe85614a':'#ffd67563');aura.addColorStop(1,'#fff0bb00');
 circle(0,0,size*.55,aura);
 if(!reducedMotion)for(let j=0;j<3;j++){
 const a=time*.72+j*Math.PI*2/3,r=size*.44;
 const px=Math.cos(a)*r,py=Math.sin(a)*r*.83,ray=size*(.022+.016*(1+Math.sin(time*2+j)));
 ctx.fillStyle=type===101?'#e2faff':'#fff0bc';ctx.beginPath();
 for(let i=0;i<8;i++){const angle=i*Math.PI/4,len=i%2?ray*.22:ray;const xx=px+Math.cos(angle)*len,yy=py+Math.sin(angle)*len*1.4;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}
 ctx.closePath();ctx.fill()}ctx.shadowColor=type===101?'#a1e5ff':'#ffdd8c';ctx.shadowBlur=selected.some(id=>cells[id]===type)?10:3;ctx.drawImage(specialArt,k*cell,0,cell,specialArt.height,-cell*fit/2,-specialArt.height*fit/2,cell*fit,specialArt.height*fit);ctx.restore();return}if(type===103)drawWrappedGift(x,y,6,size,true,amount);ctx.save();ctx.translate(x,y);ctx.scale(size/70*amount,size/70*amount);ctx.shadowColor=type===101?'#a2edff':'#ffe19a';ctx.shadowBlur=10;
 if(type===101){ellipse(0,5,24,24,grad(-20,-20,25,25,[[0,'#e4fcff'],[.45,'#68bcdd'],[1,'#266984']]));ctx.shadowBlur=0;for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.save();ctx.rotate(a);line([{x:0,y:0},{x:0,y:-24}],'#efffff',3);line([{x:-6,y:-15},{x:0,y:-10},{x:6,y:-15}],'#f1ffff',2);ctx.restore()}circle(-8,-8,3,'#ffffffaa')}
 else if(type===102){ellipse(0,5,25,27,grad(-20,-22,24,28,[[0,'#ffce8d'],[.3,'#e75652'],[.7,'#b42639'],[1,'#641e2a']]));ctx.shadowBlur=0;rounded(-9,-27,18,9,3,'#e8bd63');ctx.strokeStyle='#ffda82';ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,-30,6,Math.PI,0);ctx.stroke();line([{x:-21,y:7},{x:0,y:16},{x:22,y:6}],'#ffda85',3);ellipse(-9,-7,5,9,'#fff7df88')}
 else{ctx.shadowBlur=12;ctx.fillStyle='#fff8cd';ctx.font='bold 36px Georgia';ctx.textAlign='center';ctx.fillText('✦',0,15)}
 ctx.restore()}
function specialShake(){if(reducedMotion||state!=='special'||specialFx?.kind!==103)return{x:0,y:0};const phase=(specialFx.t/specialFx.duration-.28)/.65;if(phase<0||phase>1)return{x:0,y:0};const amp=Math.min(10/scale,rect.cell*.11)*Math.pow(1-phase,2);return{x:Math.sin(specialFx.t*93)*amp,y:Math.cos(specialFx.t*117)*amp*.7}}
function specialGiftAlpha(id){if(state!=='special'||!specialFx?.ids.includes(id))return 1;if(cells[id]>=101)return 0;const t=specialFx.t/specialFx.duration,start=specialFx.frostCombo?.58:specialFx.kind===101?.57:specialFx.kind===102?.23:.28;const progress=specialFx.kind===101||specialFx.frostCombo?frostPhase(specialFx,id):t;return Math.max(0,Math.min(1,1-(progress-start)/.16))}
function drawSpecialFx(){if(!specialFx||state!=='special')return;const f=specialFx,t=Math.min(1,f.t/f.duration),p=center(f.origin),c=rect.cell;ctx.save();
 // Keep the visual blast within the shed opening, leaving the HUD legible.
 ctx.beginPath();ctx.rect(rect.x,rect.y,c*N,c*N);ctx.clip();
 if(f.kind===101||f.frostCombo)drawReleasedFrost(f);
 if(f.kind!==101){const superGift=f.kind===103,launch=f.frostCombo?.58:superGift?.28:.23,u=Math.max(0,(t-launch)/(1-launch));if(t<launch){const charge=t/launch,pulse=1+charge*(superGift?1.3:.4);ctx.save();ctx.translate(p.x,p.y);if(!reducedMotion)ctx.rotate(Math.sin(charge*25)*charge*.08);drawSpecialGift(0,0,f.kind,c*.8*pulse);ctx.restore();const halo=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,c*(superGift?1.4:.8));halo.addColorStop(0,'#fff3bb55');halo.addColorStop(1,'#ffe09a00');ctx.fillStyle=halo;ctx.fillRect(p.x-c*1.6,p.y-c*1.6,c*3.2,c*3.2)}
 if(t>=launch){const reach=c*(superGift?7.2:2.2),radius=reach*(1-Math.pow(1-u,2));ctx.save();ctx.globalAlpha=(1-u)*.85;const flash=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,Math.max(1,radius));flash.addColorStop(0,superGift?'#fffbe9':'#ffe6b0');flash.addColorStop(.18,superGift?'#ffebafa0':'#ffb06199');flash.addColorStop(.65,'#f8b64622');flash.addColorStop(1,'#ec9c3000');ctx.fillStyle=flash;ctx.fillRect(rect.x,rect.y,c*N,c*N);ctx.strokeStyle='#fff0b2';ctx.lineWidth=c*(superGift?.13:.06)*(1-u)+1;ctx.beginPath();ctx.arc(p.x,p.y,radius,0,Math.PI*2);ctx.stroke();if(superGift){ctx.globalAlpha=(1-u)*.65;ctx.strokeStyle='#f5c871';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,radius*.75,0,Math.PI*2);ctx.stroke()}ctx.restore();
 // Angular sprite fragments preserve the ornament's ruby/gold or the gift's foil/ribbon materials.
 for(let k=0;k<(superGift?42:28);k++){const angle=k*2.399963,seed=(k*17%31)/31,speed=c*(superGift?3.9:2.1)*(.45+seed),x=p.x+Math.cos(angle)*speed*u,y=p.y+Math.sin(angle)*speed*u+c*u*u*.8;ctx.save();ctx.globalAlpha=Math.max(0,1-u)*.95;ctx.translate(x,y);ctx.rotate(angle+u*(k%2?7:-6));const w=c*(superGift?.24:.17)*(.65+seed),h=w*(.6+seed);ctx.beginPath();ctx.moveTo(-w/2,-h*.3);ctx.lineTo(w*.1,-h/2);ctx.lineTo(w/2,h*.1);ctx.lineTo(-w*.15,h/2);ctx.closePath();ctx.clip();if(specialArt){const cell=specialArt.width/3,col=superGift?2:1,sx=col*cell+(k%4)*cell/4,sy=(Math.floor(k/4)%4)*specialArt.height/4;ctx.drawImage(specialArt,sx,sy,cell/4,specialArt.height/4,-w/2,-h/2,w,h)}else{ctx.fillStyle=k%3?'#c52c35':'#e9bb5c';ctx.fillRect(-w/2,-h/2,w,h)}ctx.restore()}
 if(superGift)for(let k=0;k<24;k++){const angle=k*Math.PI/12,rr=reach*(.08+u*.65),x=p.x+Math.cos(angle)*rr,y=p.y+Math.sin(angle)*rr;ctx.save();ctx.globalAlpha=1-u;ctx.translate(x,y);ctx.rotate(angle+u);ctx.fillStyle=k%2?'#fff8d4':'#eebd58';ctx.beginPath();for(let j=0;j<10;j++){const r=c*(j%2?.035:.095)*(1-u*.5),a=j*Math.PI/5;j?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(r,0)}ctx.closePath();ctx.fill();ctx.restore()}}}ctx.restore()}



// Motion changes rendering only: board identities and hit targets remain fixed.
function landingPose(age){return{x:1,y:1,lift:0,flutter:0}}
function giftFlight(t){const u=Math.max(0,Math.min(1,t));return u<.14?.035*Math.pow(u/.14,2):.035+.965*(1-Math.pow(1-(u-.14)/.86,3))}

function chainChime(length){if(!musicEnabled||length<3||document.hidden)return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;chainAudio??=new Audio();if(chainAudio.state==='suspended')chainAudio.resume().catch(()=>{});const now=chainAudio.currentTime;if(now-lastChainTone<.045)return;lastChainTone=now;const osc=chainAudio.createOscillator(),gain=chainAudio.createGain();osc.type='sine';osc.frequency.setValueAtTime(440*Math.pow(2,Math.min(12,length-3)/12),now);gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(.015+Math.min(length,7)*.0015,now+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+.16);osc.connect(gain);gain.connect(chainAudio.destination);osc.start(now);osc.stop(now+.18);osc.onended=()=>{osc.disconnect();gain.disconnect()}}catch{}}

// Cache an ice glaze in each gift's silhouette. Transparent sprite margins stay clear.
const frostStamps = new Map();
function frostStamp(tier){
 if(!jellyArt || !pieceBounds[tier-1])return null;
 if(frostStamps.has(tier))return frostStamps.get(tier);
 const [sx,sy,sw,sh]=pieceBounds[tier-1];
 const stamp=document.createElement('canvas'),fit=144/Math.max(sw,sh);
 stamp.width=Math.round(sw*fit);stamp.height=Math.round(sh*fit);
 const brush=stamp.getContext('2d'),w=stamp.width,h=stamp.height;
 const glaze=brush.createLinearGradient(0,0,w,h);
 glaze.addColorStop(0,'#fbffff');glaze.addColorStop(.34,'#c8f6ff');
 glaze.addColorStop(.63,'#8dd4f0');glaze.addColorStop(1,'#518eaf');
 brush.fillStyle=glaze;brush.fillRect(0,0,w,h);
 brush.fillStyle='#ffffff61';brush.beginPath();brush.moveTo(w*.05,0);
 brush.lineTo(w*.29,0);brush.lineTo(w*.82,h);brush.closePath();brush.fill();
 brush.globalCompositeOperation='destination-in';
 brush.drawImage(jellyArt,sx,sy,sw,sh,0,0,w,h);
 frostStamps.set(tier,stamp);return stamp;
}
function frostPhase(f,id){
 const distance=Math.abs(id%N-f.origin%N)+Math.abs(Math.floor(id/N)-Math.floor(f.origin/N));
 return f.t/f.duration-(reducedMotion?0:Math.min(.16,distance*.04));
}
function drawFrostCoat(tier,size,strength){
 if(strength<=0)return;
 const stamp=frostStamp(tier);
 if(!stamp)return;
 const fit=size*.95/Math.max(stamp.width,stamp.height),w=stamp.width*fit,h=stamp.height*fit;
 ctx.save();ctx.globalAlpha*=strength;ctx.drawImage(stamp,-w/2,-h/2,w,h);ctx.restore();
}
function drawReleasedFrost(f){
 const c=rect.cell;
 if(f.kind===101){
  const p=center(f.origin);
  ctx.save();ctx.globalAlpha=Math.max(0,1-f.t/f.duration/.56);
  if(ctx.globalAlpha>0)drawSpecialGift(p.x,p.y,101,c*.82);
  ctx.restore();
 }
 if(reducedMotion)return;
 for(const id of f.ids){
  const phase=frostPhase(f,id),u=(phase-.50)/.34;
  if(u<=0||u>=1)continue;
  const p=center(id);
  for(let k=0;k<4;k++){
   const angle=id*1.37+k*2.4,r=c*(.10+(.23+.035*k)*u);
   const x=p.x+Math.cos(angle)*r,y=p.y+Math.sin(angle)*r+c*.29*u*u;
   const size=c*(.045+.009*k)*(1-.48*u);
   ctx.save();ctx.globalAlpha=(1-u)*.92;ctx.translate(x,y);ctx.rotate(angle+u*1.8);
   ctx.fillStyle=k%2?'#d9faff':'#a7dff0';ctx.beginPath();ctx.moveTo(0,-size);
   ctx.lineTo(size*.53,0);ctx.lineTo(0,size*.83);ctx.lineTo(-size*.42,0);ctx.closePath();ctx.fill();
   ctx.fillStyle='#ffffffbc';ctx.beginPath();ctx.moveTo(0,-size);ctx.lineTo(0,size*.53);
   ctx.lineTo(-size*.42,0);ctx.closePath();ctx.fill();ctx.restore();
  }
 }
}

function takeNext(){const v=next.shift();next.push(newValue());return v}
function merge(ids){if(paused||state!=='playing'||ids.length<3||!connectedChain(ids))return false;const special=ids.find(id=>cells[id]>=101);if(special!==undefined)return activateSpecial(special,ids);
 snapshot={movesLeft,levelBlocks:[...levelBlocks],woodCovers:[...woodCovers],woodCoverDamage:[...woodCoverDamage],coverMaterials:[...coverMaterials],paperPatterns:[...paperPatterns],discoveryCovers:{...discoveryCovers},cells:[...cells],next:[...next],score,merges,highest,rng,stage,packed,delivered,collected:[...collected]};const anchor=ids[ids.length-1],tier=cells[anchor];spendMove();state='merging';mergeAnim={ids:[...ids],anchor,tier,t:0};selected=[];hintIds=[];pointer=null;refresh();return true}
function finishMerge(){const m=mergeAnim;damageWoodCovers(m.ids);clearLevelBlocks(m.ids,true);for(const id of m.ids)cells[id]=0;const earned=earnedSpecial(m.ids.length);if(earned)roundSpecials[earned]=(roundSpecials[earned]||0)+1;if(earned)rewardAt(m.anchor,specialName(earned)+'!');window.GiftMotion?.burst?.(center(m.anchor).x,center(m.anchor).y,m.ids.length,rect.cell,reducedMotion);if(earned)cells[m.anchor]=earned;const points=chainPoints(m.ids.length);score+=points;merges++;highest=Math.max(highest,m.tier);const p=center(m.anchor);mergePops.push({x:p.x,y:p.y,id:m.anchor,t:0,points,label:m.ids.length>=5?'Brilliant!':m.ids.length===4?'Lovely!':''});delivery={x:p.x,y:p.y,tier:m.tier,amount:m.ids.length,t:0};state='delivering';mergeAnim=null;status(earned?specialName(earned)+' earned! Swipe it into a matching line.':'Filling the '+giftName(m.tier).toLowerCase()+' box!');refresh()}
function refill(){falls=[];let spawned=0;for(let x=0;x<N;x++){let y=N-1;while(y>=0){if(!activeCell(y*N+x)||woodCovers[y*N+x]!==null||levelBlocks[y*N+x]>0){if(!activeCell(y*N+x))cells[y*N+x]=0;y--;continue}const bottom=y;while(y>=0&&activeCell(y*N+x)&&woodCovers[y*N+x]===null&&levelBlocks[y*N+x]===0)y--;const top=y+1,items=[];for(let r=bottom;r>=top;r--)if(cells[r*N+x])items.push({tier:cells[r*N+x],row:r});for(let r=top;r<=bottom;r++)cells[r*N+x]=0;let write=bottom;for(const item of items){const id=write*N+x;cells[id]=item.tier;if(write!==item.row)falls.push({id,tier:item.tier,from:item.row-write});write--}while(write>=top){const id=write*N+x,v=takeNext();cells[id]=v;falls.push({id,tier:v,from:top-write-1,fresh:true,delay:spawned++*.045});write--}}}ensureMatch();for(const f of falls)f.tier=cells[f.id];state='falling';mergeAnim={t:0,duration:Math.max(.30,...falls.filter(f=>f.fresh).map(f=>f.delay+.72))}}
function settle(){levelFilling=false;$('app').classList.remove('starting');falls=[];mergeAnim=null;if(!timedLevel()&&movesLeft===0){state='playing';if(!unlockCards.length)timeout();return}if(findMatch().length){state='playing'}else{state='over';$('result').textContent=score;$('summary').textContent=`${delivered} gifts packed · Round ${stage} · Best ${best}`;if(friendTarget)$('summary').textContent+=' · '+challengeResult();$('over').classList.remove('hidden');showLeaderboard()}refresh()}
function undo(){if(paused||unlockCardActive())return false;if(undoCharges<=0||levelTime<=0||!snapshot||['opening','shuffling','merging','falling','delivering','special','levelcomplete'].includes(state))return false;undoCharges--;goalBursts=[];({score,merges,highest,rng,stage,packed,delivered,movesLeft}=snapshot);levelBlocks=[...(snapshot.levelBlocks||Array(25).fill(0))];iceChips=[];woodCovers=[...(snapshot.woodCovers||Array(25).fill(null))];woodCoverDamage=[...(snapshot.woodCoverDamage||Array(25).fill(0))];coverMaterials=[...(snapshot.coverMaterials||Array(25).fill('wood'))];paperPatterns=[...(snapshot.paperPatterns||Array(25).fill(0))];paperRoll=null;discoveryCovers={...(snapshot.discoveryCovers||{})};woodSplinters=[];collected=[...snapshot.collected];cells=[...snapshot.cells];next=[...snapshot.next];snapshot=null;delivery=null;bagBounce=0;fullTimer=0;mergePops=[];particles=[];state='playing';mergeAnim=null;falls=[];selected=[];hintIds=[];pointer=null;$('app').classList.remove('gameover');$('over').classList.add('hidden');status('Last merge undone. Try another combination.');refresh();return true}
let shuffleHandArt=null;

function shuffleHandPose(side,progress){const t=Math.max(0,Math.min(1,progress)),smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)},presence=smooth(t/.23)*(1-smooth((t-.76)/.24)),phase=Math.max(0,Math.min(1,(t-.2)/.6)),w=W*.73,h=w*(shuffleHandArt?shuffleHandArt.height/shuffleHandArt.width:2/3),left=side==='left',wave=Math.sin(phase*Math.PI*2+(left?0:Math.PI)),reach=reducedMotion?1:presence,x=-w+(w*.96+(reducedMotion?0:wave*rect.cell*.24))*reach;const ids=Array.from({length:25},(_,i)=>i).filter(activeCell),top=Math.min(...ids.map(i=>center(i).y))-rect.cell/2,bottom=Math.max(...ids.map(i=>center(i).y))+rect.cell/2;return{x:left?x:W-x-w,y:top+(bottom-top)*(left?.34:.66)-h*.47+(reducedMotion?0:wave*rect.cell*.15*presence),w,h,angle:reducedMotion?0:wave*.10*presence,alpha:presence}}
function drawShuffleHands(){if(state!=='shuffling'||!shuffleAnim||!shuffleHandArt)return;const progress=shuffleAnim.t/shuffleAnim.duration;for(const side of ['left','right']){const p=shuffleHandPose(side,progress);ctx.save();ctx.globalAlpha=p.alpha;ctx.translate(side==='left'?p.x:p.x+p.w,p.y+p.h*.5);if(side==='right')ctx.scale(-1,1);ctx.rotate(p.angle);ctx.shadowColor='#12200d66';ctx.shadowBlur=9/scale;ctx.shadowOffsetY=5/scale;/* Continue the red fabric beyond the sprite's cut edge, keeping the sleeve rooted offscreen throughout the wave. */const sleeveLength=W*.9,strip=Math.max(2,shuffleHandArt.width*.018);ctx.drawImage(shuffleHandArt,0,0,strip,shuffleHandArt.height,-sleeveLength,-p.h*.5,sleeveLength+2,p.h);ctx.drawImage(shuffleHandArt,0,-p.h*.5,p.w,p.h);ctx.restore()}}

function shuffle(){if(paused||unlockCardActive())return false;if(state!=='playing'||shuffleCharges<=0)return false;shuffleCharges--;snapshot={movesLeft,levelBlocks:[...levelBlocks],woodCovers:[...woodCovers],woodCoverDamage:[...woodCoverDamage],coverMaterials:[...coverMaterials],paperPatterns:[...paperPatterns],discoveryCovers:{...discoveryCovers},cells:[...cells],next:[...next],score,merges,highest,rng,stage,packed,delivered,collected:[...collected]};const ids=Array.from({length:25},(_,i)=>i).filter(id=>activeCell(id)&&woodCovers[id]===null&&levelBlocks[id]===0),values=ids.map(i=>cells[i]);for(let attempt=0;attempt<80;attempt++){for(let i=values.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[values[i],values[j]]=[values[j],values[i]]}ids.forEach((id,i)=>cells[id]=values[i]);if(findMatch().length&&ids.some(id=>cells[id]!==snapshot.cells[id]))break}ensureMatch();selected=[];pointer=null;hintIds=[];hintTime=0;const sources={};for(const id of ids)(sources[snapshot.cells[id]]??=[]).push(id);shuffleAnim={t:0,duration:1.8,items:ids.map(id=>({to:id,from:sources[cells[id]]?.shift()??id,tier:cells[id]}))};falls=[];state='shuffling';mergeAnim=null;status('Presents shuffled! Find a new connection.');refresh();return true}
let leaderboardExitAge=-1;
function leaveLeaderboard(){if(state!=='over'){returnHome();return}if(leaderboardExitAge>=0)return;leaderboardExitAge=0;cancelAnimationFrame(rankScrollFrame);$('over').classList.add('leaving');$('again').disabled=true}
function updateLeaderboardExit(dt){if(leaderboardExitAge<0)return;leaderboardExitAge+=dt;if(leaderboardExitAge<1.35)return;leaderboardExitAge=-1;$('over').classList.remove('leaving');$('again').disabled=false;returnHome();sceneElapsed=-1;sceneComplete=false;sceneLanded=false;sceneLandingSnow=[];nameCameo=null;$('app').classList.remove('sceneShed','sceneUi');$('app').classList.add('sceneBoot');$('app').style.setProperty('--scene-shed','0');$('app').style.setProperty('--scene-ui','0');const signatures=document.querySelectorAll?.('.magicSignature *');if(signatures){for(const el of signatures)el.style.animation='none';void $('shedDoors').offsetWidth;for(const el of signatures)el.style.animation=''} }
function returnHome(){start();state='intro';openingTime=0;openingLanded=false;bagFill=0;closeDebug();cancelDebugHold();$('shedDoors').classList.remove('opened');$('app').classList.remove('starting');$('app').classList.add('attract');$('intro').classList.remove('hidden');$('playerNameError').hidden=true;$('play').disabled=!allowedPlayerName(normalizePlayerName($('playerName').value||''));placeNamePlate();status('Enter the workshop to start a new game.');refresh()}
function openDoors(){if(state!=='intro'||!rememberPlayer())return;startMusic();start();openingTime=0;openingLanded=false;bagFill=1;state='opening';$('app').classList.add('starting');status('Swipe 3 matching holiday pieces. Fill the candy goals below!');refresh()}$('play').onclick=openDoors;$('again').onclick=leaveLeaderboard;$('home').onclick=returnHome;$('undoOver').onclick=undo;$('shuffle').onclick=shuffle;
// A bonus visitor uses its own animation and never participates in gift chains.
let gnome=null,gnomeWait=10,gnomeArt=null,fullGnomeArt=null,lastGnome=-1;
const gnomeFrames=[[30,0,670,724],[755,0,625,724],[1540,0,620,724]];
const gnomeSource='assets/peeking-gnomes.png';

const fullGnomeFrames=[[120,0,500,724],[835,0,470,724],[1565,0,475,724]];


let gnomeInspect=[],lastGnomeLocation=null;const gnomeSpotHistory={};
function inspectGnomes(){gnome=null;gnomeInspect=[];for(const kind of ['roofLeft','roof','roofRight','shedBottom','frameLeft','frameRight','frameTop','frameBottom','sideLeft','sideRight']){spawnGnome(false,kind);gnome.t=.6;gnomeInspect.push({...gnome})}gnome=null;debugOpened=true;$('debugPanel').classList.add('hidden');$('gnomeInspectBar').hidden=false}
$('debugGnomes').onclick=inspectGnomes;$('gnomeReroll').onclick=inspectGnomes;$('gnomeVariant').onclick=()=>{for(const g of gnomeInspect)g.variant=(g.variant+1)%3};$('gnomeInspectDone').onclick=closeDebug;
function spawnGnome(first=false,forcedKind=null){const locations=['roofLeft','roofRight','roof','shedBottom','frameLeft','frameRight','frameTop','frameBottom','side'],choices=locations.filter(k=>k!==lastGnomeLocation),kind=forcedKind||(first?'roofLeft':choices[Math.floor(Math.random()*choices.length)]),size=Math.min(106,94/scale);let spot=Math.random();const previousSpot=gnomeSpotHistory[kind];if(previousSpot!==undefined&&Math.abs(spot-previousSpot)<.28)spot=(previousSpot+.35+Math.random()*.30)%1;gnomeSpotHistory[kind]=spot;lastGnomeLocation=kind;let x,y,angle=0,dx=0,dy=size,layer='shed',clip=null;
if(kind.startsWith('roof')){x=W*(kind==='roofLeft'?.16+spot*.18:kind==='roofRight'?.66+spot*.18:.50);y=shedLayout.y+shedLayout.h*(.135+Math.abs(x-W/2)/shedLayout.w*.19)-size*(kind==='roof'?.83:.18);if(kind==='roof')y=Math.max(size*.5,y);angle=kind==='roofLeft'?-.12:kind==='roofRight'?.12:0;layer='shed'}
else if(kind==='shedBottom'){x=rect.x+rect.cell*N*(.18+spot*.64);y=shedLayout.y+shedLayout.h*.825;angle=Math.PI;dy=-size;layer='bottomFront'}
else if(kind.startsWith('frame')){const r=rect,span=r.cell*N;clip={x:r.x,y:r.y,w:span,h:span};layer='inside';if(kind==='frameLeft'||kind==='frameRight'){const left=kind==='frameLeft';x=r.x+(left?0:span);y=r.y+span*(.25+spot*.50);angle=left?Math.PI/2:-Math.PI/2;dx=left?-size:size;dy=0}else{x=r.x+span*(.25+spot*.50);const top=kind==='frameTop';y=r.y+(top?0:span);angle=top?Math.PI:0;dy=top?-size:size}}
else{const left=kind==='sideLeft'||(kind!=='sideRight'&&Math.random()<.5);x=left?0:W;y=rect.y+(.12+spot*.76)*rect.cell*N;angle=left?Math.PI/2:-Math.PI/2;dx=left?-size:size;dy=0;layer='front'}
lastGnome=(lastGnome+1+Math.floor(Math.random()*2))%3;gnome={variant:lastGnome,kind,layer,clip,x,y,size:kind.startsWith('frame')?Math.min(size,rect.cell*1.1):size,torso:0,angle,dx,dy:dy*1.3,t:0,duration:first?2:gnomeDifficulty().duration,hit:false,first};if(!forcedKind&&['playing','opening'].includes(state))gnome.coverId=dropWoodCover();gnomeWait=nextGnomeWait()}
function gnomePose(){if(!gnome)return null;const g=gnome;let reveal;const rise=Math.max(0,Math.min(1,(g.t-.11)/.34)),exit=Math.max(0,(g.t-(g.duration-.38))/.38);reveal=exit>0?1-exit*exit:1+2.5*Math.pow(rise-1,3)+1.5*Math.pow(rise-1,2);if(g.t<.11)reveal=-.045*Math.sin(g.t/.11*Math.PI);if(reducedMotion)reveal=1;const knock=g.hit?g.t:0;return{variant:g.variant,x:g.x+g.dx*(1-reveal)+(g.hit?g.dx*knock*2:0),y:g.y+g.dy*(1-reveal)+(g.hit?(-45*knock+260*knock*knock):0),angle:g.angle+(g.hit?(knock<.16?-Math.sin(knock/.16*Math.PI)*.22:knock*3):0),size:g.size,torso:g.torso}}
function gnomeHead(p=gnomePose()){return p?{x:p.x+Math.sin(p.angle)*p.size*(.35+p.torso),y:p.y-Math.cos(p.angle)*p.size*(.35+p.torso)}:null}
function tapGnome(p){if(paused)return false;if(gnomeInspect.length||!gnome||gnome.hit||['intro','over','levelcomplete'].includes(state))return false;const g=gnome,pose=gnomePose();if(g.t<.12||g.t>g.duration-.10||p.x<0||p.x>W||p.y<0||p.y>H)return false;
 if(g.clip&&(p.x<g.clip.x||p.x>g.clip.x+g.clip.w||p.y<g.clip.y||p.y>g.clip.y+g.clip.h))return false;
 if(g.kind==='shedBottom'){const shelf=goalShelfLayout(),top=Math.max(shelf.top+3/scale,shedLayout.y+shedLayout.h*.835);if(p.x<shelf.x+4/scale||p.x>shelf.x+shelf.w-4/scale||p.y<top||p.y>shelf.bottom-3/scale)return false}
 if(g.kind.startsWith('roof')){const f=shedLayout,roofEdge=f.y+f.h*(.13+Math.min(1,Math.abs(p.x-W/2)/(f.w*.5))*.07);if(p.y>roofEdge)return false}
 const frame=gnomeFrames[g.variant],fit=Math.min(pose.size/frame[2],pose.size*1.25/frame[3]),w=frame[2]*fit,h=frame[3]*fit,dx=p.x-pose.x,dy=p.y-pose.y,c=Math.cos(pose.angle),sin=Math.sin(pose.angle),x=dx*c+dy*sin,y=-dx*sin+dy*c,pad=7/scale;if(x< -w/2-pad||x>w/2+pad||y< -h*.78-pose.size*pose.torso-pad||y>(g.layer==='front'?0:h*.22)+pad)return false;
 gnome.hit=true;gnome.t=0;gnome.duration=1.3;selected=[];pointer=null;snapshot=null;const remaining=woodCovers.flatMap((age,id)=>age===null?[]:[id]),coverId=Number.isInteger(gnome.coverId)&&woodCovers[gnome.coverId]!==null?gnome.coverId:remaining[Math.floor(Math.random()*remaining.length)];if(Number.isInteger(coverId)){breakWoodCovers([coverId]);if(state==='playing'){if(cells[coverId]<101&&availablePower(101))cells[coverId]=101;rewardAt(coverId,cells[coverId]>=101?specialName(cells[coverId])+' revealed!':'Cover removed!','ice')}status('Gnome caught! Cover broken — a power revealed!')}else status('Gnome caught!');refresh();return true}
function updateGnome(dt){if(state==='intro'||state==='over'){gnome=null;return}if(gnome){gnome.t+=dt;if(gnome.t>=gnome.duration)gnome=null}else if(state==='playing'&&stage>=2){gnomeWait-=dt;if(gnomeWait<=0)spawnGnome()}}
// A one-off cover-screen teaser, independent of gameplay gnomes and their blockers.
let nameCameo=null,nameCameoDone=false;
function queueNameCameo(){if(nameCameoDone||state!=='intro'||!sceneComplete)return false;nameCameoDone=true;nameCameo={t:0,variant:Math.floor(Math.random()*3)};return true}
function nameCameoReveal(t){const rise=Math.max(0,Math.min(1,(t-.1)/.5)),fall=Math.max(0,Math.min(1,(t-1.45)/.55));return rise*rise*(3-2*rise)*(1-fall*fall*(3-2*fall))}
function updateNameCameo(dt){if(reducedMotion&&sceneComplete&&state==='intro')queueNameCameo();if(!nameCameo)return;if(state!=='intro'){nameCameo=null;return}nameCameo.t+=dt;if(nameCameo.t>=2.1)nameCameo=null}
document.addEventListener?.('animationstart',e=>{if(e.animationName==='signatureWrite'&&e.target?.closest?.('.magicSecond'))queueNameCameo()});
function drawNameCameo(){const surface=$('nameGnome'),c=surface.getContext('2d');surface.setAttribute?.('data-peeking',String(!!nameCameo&&state==='intro'&&nameCameo.t>.4&&nameCameo.t<1.75));if(surface.width!==canvas.width||surface.height!==canvas.height){surface.width=canvas.width;surface.height=canvas.height}c.setTransform(surface.width/W,0,0,surface.height/H,0,0);c.clearRect(0,0,W,H);if(!nameCameo||!gnomeArt||state!=='intro')return;const reveal=nameCameoReveal(nameCameo.t);if(reveal<=0)return;const plate=$('namePlate'),top=(parseFloat(plate.style.top)||0)/scale,width=(parseFloat(plate.style.width)||280)/scale,[sx,sy,sw,sh]=gnomeFrames[nameCameo.variant],w=72/scale,h=w*sh/sw,x=W/2+width*.22;c.save();c.beginPath();c.rect(0,0,W,top+1/scale);c.clip();c.globalAlpha=reducedMotion?reveal:1;c.translate(x,top+5/scale+h-h*.84*(reducedMotion?1:reveal));c.rotate(reducedMotion?0:Math.sin(nameCameo.t*9)*.045*reveal);c.drawImage(gnomeArt,sx,sy,sw,sh,-w/2,-h,w,h);c.restore()}
function drawGnome(layer='front'){const saved=gnome;for(const visitor of gnomeInspect){gnome=visitor;drawSingleGnome(layer)}gnome=saved;drawSingleGnome(layer)}
function caughtGnomePose(p){const g=gnome,e=reducedMotion?1:Math.min(1,g.t/.16),smooth=e*e*(3-2*e),inset=p.size*.53;return{...p,x:p.x+(Math.max(inset,Math.min(W-inset,g.x))-g.x)*smooth,y:p.y+Math.min(0,H-g.y-p.size*.72)*smooth}}
function drawCaughtGnome(){if(!gnome?.hit||!fullGnomeArt)return false;const g=gnome,p=caughtGnomePose(gnomePose()),[sx,sy,sw,sh]=fullGnomeFrames[g.variant],old=gnomeFrames[g.variant],oldFit=Math.min(p.size/old[2],p.size*1.25/old[3]),fit=p.size/sw;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);ctx.globalAlpha=Math.max(0,1-(g.t-.7)/.6);ctx.drawImage(fullGnomeArt,sx,sy,sw,sh,-sw*fit*.5,-old[3]*oldFit*.78,sw*fit,sh*fit);if(!reducedMotion)for(let i=0;i<5;i++){const a=i*Math.PI*2/5+g.t*5,x=Math.cos(a)*p.size*.46,y=-p.size*.5+Math.sin(a)*p.size*.20;ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=i%2?'#fff4bb':'#ffd65c';ctx.beginPath();for(let k=0;k<10;k++){const r=(k%2?2:5)/scale;k?ctx.lineTo(Math.cos(k*Math.PI/5)*r,Math.sin(k*Math.PI/5)*r):ctx.moveTo(r,0)}ctx.closePath();ctx.fill();ctx.restore()}ctx.restore();return true}
function drawSingleGnome(layer='front'){if(gnome?.hit&&fullGnomeArt){if(layer==='front')drawCaughtGnome();return}if(!gnome||!gnomeArt||layer!==gnome.layer)return;const g=gnome,p=gnomePose();ctx.save();if(g.clip){ctx.beginPath();ctx.rect(g.clip.x,g.clip.y,g.clip.w,g.clip.h);ctx.clip()}else if(g.kind.startsWith('roof')){const f=shedLayout;ctx.beginPath();ctx.moveTo(-W,-H);ctx.lineTo(W*2,-H);ctx.lineTo(W*2,f.y+f.h*.23);ctx.lineTo(f.x+f.w,f.y+f.h*.20);ctx.lineTo(W/2,f.y+f.h*.13);ctx.lineTo(f.x,f.y+f.h*.20);ctx.lineTo(-W,f.y+f.h*.23);ctx.closePath();ctx.clip()}else if(g.layer==='foreground'){ctx.beginPath();ctx.rect(0,0,W,g.y+2);ctx.clip()}else if(g.kind==='shedBottom'){const shelf=goalShelfLayout(),top=Math.max(shelf.top+3/scale,shedLayout.y+shedLayout.h*.835);ctx.beginPath();ctx.rect(shelf.x+4/scale,top,shelf.w-8/scale,Math.max(0,shelf.bottom-3/scale-top));ctx.clip()}ctx.translate(p.x,p.y);ctx.rotate(p.angle);if(g.layer==='front'){ctx.beginPath();ctx.rect(-p.size,-p.size*2,p.size*2,p.size*2);ctx.clip()}ctx.globalAlpha=g.hit?Math.max(0,1-(g.t-.7)/.6):1;const frame=gnomeFrames[g.variant];if(frame){const [sx,sy,sw,sh]=frame,fit=Math.min(p.size/sw,p.size*1.25/sh),gw=sw*fit,gh=sh*fit;if(!g.hit&&!reducedMotion)ctx.rotate(Math.sin(g.t*(g.variant===1?9:6))*.055);const extension=p.size*p.torso;if(extension){/* Add cloth below the original sprite; never stretch the beard or hands. */const coat=ctx.createLinearGradient(-gw*.3,0,gw*.3,0),colors=[['#125a52','#258b7c','#10483e'],['#8d231c','#cb4230','#75201b'],['#a16c17','#d19a30','#875715']][g.variant];colors.forEach((color,i)=>coat.addColorStop(i/2,color));ctx.fillStyle=coat;ctx.beginPath();ctx.moveTo(-gw*.32,gh*.02-extension);ctx.lineTo(gw*.32,gh*.02-extension);ctx.lineTo(gw*.30,gh*.22);ctx.lineTo(-gw*.30,gh*.22);ctx.closePath();ctx.fill()}ctx.drawImage(gnomeArt,sx,sy,sw,sh,-gw*.5,-gh*.78-extension,gw,gh)}if(g.hit){for(let i=0;i<5;i++){const a=i*Math.PI*2/5+g.t*5;ctx.save();ctx.translate(Math.cos(a)*p.size*.42,-p.size*(.42+p.torso)+Math.sin(a)*p.size*.14);ctx.rotate(a);ctx.fillStyle=i%2?'#fff4bb':'#ffd65c';ctx.beginPath();for(let k=0;k<10;k++){const r=(k%2?3:7)/scale;k?ctx.lineTo(Math.cos(k*Math.PI/5)*r,Math.sin(k*Math.PI/5)*r):ctx.moveTo(r,0)}ctx.closePath();ctx.fill();ctx.restore()}}ctx.restore()}
function drawGnomeLabels(){for(const g of gnomeInspect){const saved=gnome;gnome=g;const p=gnomeHead();gnome=saved;const text={roofLeft:'Left roof',roofRight:'Right roof',roof:'Roof peak',shedBottom:'Bottom beam',frameLeft:'Inside left',frameRight:'Inside right',frameTop:'Inside top',frameBottom:'Inside bottom',sideLeft:'Left side',sideRight:'Right side'}[g.kind];ctx.save();ctx.font='bold '+10/scale+'px system-ui';ctx.textAlign='center';const x=Math.max(48,Math.min(W-48,p.x)),y=Math.max(110/scale,Math.min(H-20,p.y+g.size*.5));rounded(x-46,y-11,92,18,4,'#24180fee');ctx.fillStyle='#fff1c9';ctx.fillText(text,x,y+2);ctx.restore()}}
function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/scale,y:(e.clientY-r.top)/scale}}function cellAt(p){const x=Math.floor((p.x-rect.x)/rect.cell),y=Math.floor((p.y-rect.y)/rect.cell);return x>=0&&x<N&&y>=0&&y<N?y*N+x:-1}
// Coordinates follow the painted roof halves and the top of the heart beam.
const snowLedges=[[.027,.425,.204,.131],[.585,.966,.131,.204],[.071,.921,.797,.797]].map(
 ([left,right,start,end])=>{
  const count=Math.ceil((right-left)*150);
  const capacity=Array.from({length:count},()=>.004);
  for(let i=-4;i<count+5;){
   const radius=3+Math.random()*10,height=.003+Math.random()*.012;
   for(let j=Math.max(0,Math.ceil(i-radius));j<Math.min(count,i+radius);j++)
    capacity[j]+=height*(1+Math.cos(Math.PI*(j-i)/radius))/2;
   i+=Math.ceil(radius*(.7+Math.random()*.65));
  }
  return {left,right,start,end,capacity,depth:Array(count).fill(0)};
 }
);
let snowSwipe=null;
const fallingClumps=[];
function ledgeY(edge,x){return edge.start+(edge.end-edge.start)*(x-edge.left)/(edge.right-edge.left)}
// Deep roof drifts grow into the sky and spill over the fascia. The lower
// shelf builds a smaller lip so the playing field stays usable.
function snowLip(edge,i){
 return Math.max(0,edge.depth[i]-edge.capacity[i])*(edge.start===edge.end?.70:.22);
}
function touchesDrift(edge,x,y,padding){
 if(x<edge.left-padding||x>edge.right+padding)return false;
 const i=Math.max(0,Math.min(edge.depth.length-1,Math.floor((x-edge.left)/(edge.right-edge.left)*edge.depth.length)));
 const offset=y-ledgeY(edge,x);
 return offset>=-edge.depth[i]-padding&&offset<=snowLip(edge,i)+padding;
}
function localSnowPoint(e){
 const p=point(e), f=shedLayout;
 return {x:(p.x-f.x)/f.w,y:(p.y-f.y)/f.h};
}
function beginSnowSwipe(e){
 if(!sceneComplete||debugOpened||state==='intro'||state==='over'||snowSwipe)return false;
 const p=localSnowPoint(e);
 const edge=snowLedges.find(edge=>touchesDrift(edge,p.x,p.y,.014));
 if(!edge)return false;
 snowSwipe={id:e.pointerId,edge,x:p.x,y:p.y,mass:0,direction:0,crumbMass:0};
 canvas.setPointerCapture(e.pointerId);
 return true;
}
function shedParticle(particle){
 if(fallingClumps.length>=96)fallingClumps.shift();
 fallingClumps.push(particle);
}
function dropSnowClump(){
 if(snowSwipe.mass<=0)return;
 const {x,y,mass,direction}=snowSwipe;
 shedParticle({x,y,r:Math.sqrt(mass)*.65,vx:direction*.12,vy:-.042});
 snowSwipe.mass=0;
}
function wipeSnow(e){
 const p=localSnowPoint(e),drag=snowSwipe,edge=drag.edge;
 const dx=p.x-drag.x,dy=p.y-drag.y;
 if(Math.abs(dx)+Math.abs(dy)<.002)return;
 const steps=Math.max(1,Math.ceil(Math.min(2,Math.hypot(dx,dy))/.012));
 const width=(edge.right-edge.left)/edge.depth.length;
 for(let step=1;step<=steps;step++){
  drag.x+=dx/steps;drag.y+=dy/steps;
  if(Math.abs(dx)>.001)drag.direction=Math.sign(dx);
  if(!touchesDrift(edge,drag.x,drag.y,.026)&&!edge.depth.some((h,i)=>h>0&&Math.abs(edge.left+(i+.5)*width-drag.x)<.022&&touchesDrift(edge,edge.left+(i+.5)*width,drag.y,.026))){dropSnowClump();continue}
  const center=(drag.x-edge.left)/width;
  for(let j=Math.max(0,Math.floor(center-2));j<Math.min(edge.depth.length,Math.ceil(center+2));j++){
   const removed=edge.depth[j]*width;
   drag.mass+=removed*.94;drag.crumbMass+=removed*.06;edge.depth[j]=0;
  }
  if(drag.crumbMass>.000004){
   const r=.0015+Math.random()*.0028;
   shedParticle({x:drag.x,y:drag.y,r,vx:drag.direction*.08+(Math.random()-.5)*.18,vy:-.035-Math.random()*.12});
   drag.crumbMass=Math.max(0,drag.crumbMass-r*r);
  }
 }
}
function endSnowSwipe(e){
 if(snowSwipe?.id!==e.pointerId)return false;
 dropSnowClump();snowSwipe=null;return true;
}
function updateLedgeSnow(dt){
 if(!sceneComplete)return;
 for(const edge of snowLedges)for(let i=0;i<edge.depth.length;i++){
  const shallow=edge.capacity[i], depth=edge.depth[i];
  const x=(i+.5)/edge.depth.length;
  const taper=Math.min(1,.12+Math.sin(Math.PI*x)*4);
  const limit=shallow+taper*(edge.start===edge.end?.023:.19)*( .75+shallow*12);
  const rate=depth<shallow?shallow/44:(limit-shallow)/240;
  edge.depth[i]=Math.min(limit,depth+dt*rate);
 }
 for(let i=fallingClumps.length-1;i>=0;i--){
  const c=fallingClumps[i];c.vy+=dt*.85;c.y+=c.vy*dt;c.x+=c.vx*dt;
  if(shedLayout.y+(c.y-c.r)*shedLayout.h>H)fallingClumps.splice(i,1);
 }
}
function drawLedgeSnow(){
 if(!sceneComplete||!shedArt||state==='intro'||state==='over')return;
 const f=shedLayout;ctx.save();ctx.translate(f.x,f.y);ctx.scale(f.w,f.h);
 for(const edge of snowLedges){
  const w=(edge.right-edge.left)/edge.depth.length;
  // Draw each continuous patch with one curved crest and a cool lower edge.
  let i=0;
  while(i<edge.depth.length){
   if(edge.depth[i]<.00045){i++;continue}
   const first=i;
   while(i<edge.depth.length&&edge.depth[i]>=.00045)i++;
   const left=edge.left+first*w,right=edge.left+i*w;
   for(const shade of [true,false]){
    const base=shade?.001:0;
    ctx.beginPath();ctx.moveTo(left,ledgeY(edge,left)+base);
    for(let j=first;j<i;j++){
     const x=edge.left+(j+.5)*w,h=edge.depth[j]*(shade?.7:1);
     const next=j+1<i?edge.depth[j+1]*(shade?.7:1):0;
     ctx.quadraticCurveTo(x,ledgeY(edge,x)-h,x+w/2,ledgeY(edge,x+w/2)-(h+next)/2);
    }
    ctx.lineTo(right,ledgeY(edge,right)+base);
    for(let j=i-1;j>=first;j--){
     const x=edge.left+(j+.5)*w;
     ctx.lineTo(x,ledgeY(edge,x)+base+snowLip(edge,j)*(shade?1:.88));
    }
    ctx.closePath();ctx.fillStyle=shade?'#bed4e2':'#fffaf3';ctx.fill();
   }
  }
 }
 ctx.restore();
}
const looseSnowCanvas=$('looseSnow'), looseSnowCtx=looseSnowCanvas.getContext('2d');
function drawLooseSnow(){
 const visible=fallingClumps.length>0||Boolean(snowSwipe?.mass);
 looseSnowCanvas.hidden=!visible;
 if(!visible)return;
 if(looseSnowCanvas.width!==canvas.width||looseSnowCanvas.height!==canvas.height){
  looseSnowCanvas.width=canvas.width;looseSnowCanvas.height=canvas.height;
 }
 const c=looseSnowCtx,f=shedLayout;
 c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
 c.clearRect(0,0,W,H);
 c.translate(f.x,f.y);c.scale(f.w,f.h);
 function clump(x,y,r){
  c.fillStyle='#bdd8e7';c.beginPath();c.ellipse(x,y,r,r*.77,0,0,Math.PI*2);c.fill();
  c.fillStyle='#fffaf3';c.beginPath();c.ellipse(x-r*.16,y-r*.22,r*.83,r*.58,0,0,Math.PI*2);c.fill();
 }
 for(const particle of fallingClumps)clump(particle.x,particle.y,particle.r);
 if(snowSwipe?.mass)clump(snowSwipe.x,snowSwipe.y,Math.sqrt(snowSwipe.mass)*.65);
}
canvas.onpointerdown=e=>{if(pointer||snowSwipe)return;if(unlockCardActive()){closeUnlockCard();return}if(paused)return;if(beginSnowSwipe(e))return;if(tapGnome(point(e))){e.preventDefault?.();return}if(state!=='playing')return;const id=cellAt(point(e));if(id<0||!activeCell(id)||!cells[id]||woodCovers[id]!==null||levelBlocks[id]===1)return;idleTime=0;hintTime=0;hintIds=[];pointer={id:e.pointerId,joined:[time]};selected=[id];canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(snowSwipe?.id===e.pointerId){wipeSnow(e);return}if(!pointer||pointer.id!==e.pointerId||state!=='playing')return;const id=cellAt(point(e));if(id<0)return;if(selected.length>1&&id===selected[selected.length-2]){selected.pop();pointer.joined.pop();return}if(!selected.includes(id)&&matchingChain([...selected,id])&&adjacent(selected[selected.length-1],id)){pointer.joined.push(time);selected.push(id);chainChime(selected.length);const power=earnedSpecial(selected.length);status(power?selected.length+' gifts · Release for '+specialName(power):selected.length+' gifts connected')}};canvas.onpointerup=e=>{if(endSnowSwipe(e))return;if(!pointer||pointer.id!==e.pointerId)return;const ids=[...selected];pointer=null;selected=[];if(ids.length>=3)merge(ids);else status('Swipe through at least 3 matching holiday pieces.')};canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(endSnowSwipe(e))return;if(!pointer||pointer.id!==e.pointerId)return;pointer=null;selected=[]};addEventListener('keydown',e=>{if(e.target?.closest?.('input,textarea'))return;if(paused)return;if(e.key==='s')shuffle()});
function circle(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}function ellipse(x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill()}function rounded(x,y,w,h,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}function grad(x,y,x2,y2,stops){const g=ctx.createLinearGradient(x,y,x2,y2);for(const [p,c]of stops)g.addColorStop(p,c);return g}function line(p,c,w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();p.forEach((v,i)=>i?ctx.lineTo(v.x,v.y):ctx.moveTo(v.x,v.y));ctx.stroke()}
// Bounds of each painted silhouette; atlas cells have unequal transparent margins.
const giftBounds=[[42,139,458,347],[537,140,460,346],[1034,140,460,346],[42,547,459,351],[538,547,461,351],[1035,548,459,350]];
function drawGiftFinish(tier){if(tier<5)return;ctx.save();ctx.beginPath();ctx.rect(-30.5,4,25.5,27.5);ctx.rect(5,4,25.5,27.5);ctx.clip();if(tier===5){ctx.fillStyle='#b6e4ffb3';for(let x=-70;x<70;x+=14){ctx.beginPath();ctx.moveTo(x,33);ctx.lineTo(x+7,33);ctx.lineTo(x+36,2);ctx.lineTo(x+29,2);ctx.closePath();ctx.fill()}}else if(tier===6){ctx.fillStyle=grad(-32,0,32,0,[[0,'#edf7ff00'],[.26,'#f1f7ff18'],[.43,'#ffffff99'],[.53,'#ffffff18'],[.75,'#d2e2ef00'],[1,'#f0f8ff33']]);ctx.fillRect(-32,3,64,30);line([{x:-29,y:29},{x:-11,y:7}],'#fff9e744',1.5)}else if(tier===7){ctx.fillStyle='#fff0c5cc';for(const x of [-24,-13,13,24])for(const y of [10,23]){ctx.save();ctx.translate(x,y);ctx.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?1.3:3.0;i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.restore()}}ctx.restore()}

const polishedPieces=document.getElementById('app').dataset?.pieces==='polished';
const {atlas:pieceAtlas,bounds:pieceBounds}=pieceSets[polishedPieces?'polished':'classic'];
let jellyArt=null;
if(typeof Image!=='undefined'){const image=new Image();image.onload=()=>jellyArt=image;image.src=pieceAtlas}
function drawWrappedGift(x,y,tier,size,glow=false,amount=1){if(tier>=101){drawSpecialGift(x,y,tier,size,amount);return}if(jellyArt){const bounds=pieceBounds,k=(tier-1)%7,[sx,sy,sw,sh]=bounds[k],fit=size*.95/Math.max(sw,sh);ctx.save();ctx.translate(x,y);ctx.scale(amount,amount);if(glow){ctx.shadowColor='#fff2b3';ctx.shadowBlur=9/scale}ctx.drawImage(jellyArt,sx,sy,sw,sh,-sw*fit/2,-sh*fit/2,sw*fit,sh*fit);ctx.restore();return}ctx.save();ctx.translate(x,y);ctx.scale(amount,amount);const s=size/70;ctx.scale(s,s);if(glow){ctx.shadowColor='#ffe4a1';ctx.shadowBlur=15;rounded(-30,-28,60,57,13,'#fff4c94a');ctx.shadowBlur=0}if(giftArt){const k=tier===6?4:tier===7?5:(tier-1)%6,[sx,sy,sw,sh]=giftBounds[k],dw=64,dh=57;ctx.save();if(tier===6)ctx.filter='grayscale(1) brightness(1.3) contrast(1.05)';ctx.drawImage(giftArt,sx,sy,sw,sh,-dw/2,32-dh,dw,dh);ctx.restore();drawGiftFinish(tier)}else{const [light,dark]=color(tier);rounded(-27,-19,56,49,10,dark);rounded(-29,-26,56,50,10,grad(-29,-26,27,24,[[0,light],[1,dark]]));rounded(-30,-28,60,13,5,light);rounded(-4.5,-28,9,53,2,grad(-4,0,5,0,[[0,'#dcb780'],[.5,'#fff0bb'],[1,'#e8c797']]));rounded(-29,-10,56,8,2,'#f5d9a3');line([{x:-23,y:-23},{x:-23,y:14}],'#fff8e52b',1.5);ctx.save();ctx.rotate(-.40);ellipse(-7,-24,10,5,'#fff0bf');ctx.restore();ctx.save();ctx.rotate(.40);ellipse(7,-24,10,5,'#f6d9a2');ctx.restore();circle(0,-24,5,'#ffe7b2');}ctx.restore()}
// Foreground artwork is drawn after the board; controls remain on the DOM above it.
const reducedMotion=typeof matchMedia!=='undefined'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function giftSprite(k,x,y,size,angle=0){if(!giftArt)return;const cw=giftArt.width/3,ch=giftArt.height/2;ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.drawImage(giftArt,k%3*cw,Math.floor(k/3)*ch,cw,ch,-size/2,-size/2,size,size);ctx.restore()}
function foregroundFrame(){const h=Math.min(370/scale,(H-rect.y-rect.cell*N)*1.85);return{h,w:h*(foregroundArt?foregroundArt.width/foregroundArt.height:1.5),y:H-h+12/scale}}
function drawForegroundProps(){if(!foregroundArt)return;ctx.save();ctx.globalAlpha=scenePhase(.65,.9);const {h,w,y}=foregroundFrame();const half=foregroundArt.width/2;ctx.drawImage(foregroundArt,0,0,half,foregroundArt.height,-w*.20,y,w/2,h);ctx.drawImage(foregroundArt,half,0,half,foregroundArt.height,W-w*.30,y,w/2,h);ctx.restore()}
// The tray tucks behind the continuous face of the beam. The angled leg
// braces below that face stay behind the tray when the beam is repainted.
const baseBeamTop=.785, baseBeamJoin=.827;
function drawShedBaseBeam(){
 const f=shedLayout;
 ctx.save();ctx.beginPath();
 ctx.rect(f.x,f.y+f.h*baseBeamTop,f.w,f.h*(baseBeamJoin-baseBeamTop));
 ctx.clip();drawShed();ctx.restore();
}
function drawShed(){if(!shedArt)return;const f=shedLayout;ctx.save();ctx.drawImage(shedArt,f.x,f.y,f.w,f.h);ctx.restore()}
// Separate scenery planes: distant moon/landscape stays fixed; trees and their lights move together.
const scenery={left:{x:0,y:0,scale:1},right:{x:0,y:0,scale:1},motion:true};
window.giftMergeScenery=scenery;
let treeArt=null,rightTreeArt=null;
if(typeof Image!=='undefined'){const image=new Image();image.onload=()=>rightTreeArt=image;image.src='assets/midground-trees-lights.png'}
const treeLayerSource='assets/midground-trees-lights-right-complete.png';
if(typeof Image!=='undefined'){const treeImage=new Image();treeImage.onload=()=>treeArt=treeImage;treeImage.src=treeLayerSource}

function treeFrame(side){const f=forestFrame(),settings=scenery[side],sway=reducedMotion||!scenery.motion?0:Math.sin(time*.28+(side==='left'?0:1.9))*1.6,k=settings.scale;return{x:f.x+settings.x+sway+(1-k)*f.w/2+(reducedMotion?0:(side==='left'?-1:1)*W*.38*(1-scenePhase(.2,1.25))),y:f.y+settings.y+(1-k)*f.h*.15,w:f.w*k,h:f.h*k}}
function drawMidground(){if(!treeArt)return;const split=.62;for(const side of ['left','right']){const f=treeFrame(side),source=side==='right'?(rightTreeArt||treeArt):treeArt,start=side==='left'?0:split,fraction=side==='left'?split:1-split;ctx.save();ctx.globalAlpha=scenePhase(.2,1.25);ctx.drawImage(source,source.width*start,0,source.width*fraction,source.height,f.x+f.w*start,f.y,f.w*fraction,f.h);ctx.restore()}}

function forestFrame(){const fit=Math.max(W/art.width,H/art.height)*1.02,w=art.width*fit,h=art.height*fit;return{x:(W-w)*.53,y:(H-h)*.25,w,h}}
// A brief disruptive gust; only unprotected ordinary pieces can be blown away.
let snowStorm=null,stormWait=30+Math.random()*15,stormVisits=0;
function startSnowStorm(){if(state!=='playing'||pointer||unlockCardActive()||paperRoll)return false;const eligible=Array.from({length:25},(_,id)=>id).filter(id=>activeCell(id)&&cells[id]>0&&cells[id]<101&&woodCovers[id]===null&&levelBlocks[id]===0&&!discoveryCovers[id]);if(eligible.length<3)return false;const protectedIds=new Set(findMatch().slice(0,3)),count=Math.min(stage>=16?4:2,eligible.length-3),ids=[];while(ids.length<count&&eligible.length){const j=Math.floor(Math.random()*eligible.length),id=eligible.splice(j,1)[0];if(!protectedIds.has(id)&&playableStructure(levelBlocks,woodCovers.map((age,k)=>ids.includes(k)||k===id?0:age)))ids.push(id)}if(!ids.length)return false;snowStorm={t:0,ids,pieces:ids.map(id=>({id,tier:cells[id],...center(id)})),direction:Math.random()<.5?1:-1,cleared:false};stormVisits++;selected=[];hintIds=[];hintTime=0;state='storm';refresh();return true}
function updateSnowStorm(dt){if(!snowStorm){if(state==='playing'&&!pointer&&stage>=8&&stormVisits<1&&!unlockCardActive()){stormWait-=dt;if(stormWait<=0&&!startSnowStorm())stormWait=5}return false}const s=snowStorm;s.t+=dt;if(!s.cleared&&s.t>=.65){for(const id of s.ids){cells[id]=newValue();woodCovers[id]=0;woodCoverDamage[id]=0;coverMaterials[id]='snow'}s.cleared=true}if(s.t>=2.6){snowStorm=null;refill();refresh()}return true}
function drawSnowStorm(){if(!snowStorm)return;const s=snowStorm,t=s.t,fade=Math.min(1,t/.45,(2.6-t)/.6),dir=s.direction;ctx.save();ctx.globalAlpha=Math.max(0,fade);ctx.fillStyle='#d9edf518';ctx.fillRect(0,0,W,H);for(let i=0;i<85;i++){const x=((i*73.17+dir*t*W*1.25)%(W+80)+W+80)%(W+80)-40,y=(i*97.31+t*55+Math.sin(t*3+i)*14)%H;ctx.strokeStyle=i%3?'#effaff9c':'#ffffffd9';ctx.lineWidth=(i%3+1)*.65/scale;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-dir*(12+i%17)/scale,y+5/scale);ctx.stroke()}for(let k=0;k<3;k++){const y=rect.y+rect.cell*(.5+k*1.7);ctx.strokeStyle='#e5f7ff25';ctx.lineWidth=12/scale;ctx.beginPath();ctx.moveTo(-W*.1,y);ctx.bezierCurveTo(W*.3,y-25*Math.sin(t*3+k),W*.65,y+25,W*1.1,y-15);ctx.stroke()}// Dense foreground snowfall and a brief whiteout over the play area.
 const boardW=rect.cell*N,peak=Math.sin(Math.min(1,t/2.6)*Math.PI);ctx.save();const fog=ctx.createRadialGradient(W*.5,rect.y+boardW*.48,boardW*.12,W*.5,rect.y+boardW*.48,boardW*.83);fog.addColorStop(0,'rgba(233,245,251,'+(peak*.68)+')');fog.addColorStop(.65,'rgba(222,240,250,'+(peak*.52)+')');fog.addColorStop(1,'rgba(220,240,250,0)');ctx.fillStyle=fog;ctx.fillRect(0,rect.y-boardW*.35,W,boardW*1.7);for(let i=0;i<180;i++){const depth=(i%5+1)/5,speed=(75+depth*150)/scale,sway=Math.sin(t*2.7+i*1.87)*(13+depth*20)/scale,xx=((i*83.73+dir*t*(50+depth*130)/scale+sway)%(W+60)+W+60)%(W+60)-30,yy=((i*67.91+t*speed)%(H+50))-25,r=(.9+depth*3.8)/scale;ctx.globalAlpha=(.40+depth*.52)*fade;circle(xx,yy,r,i%4?'#f6fcff':'#ffffff');if(i%9===0){ctx.strokeStyle='#ffffffca';ctx.lineWidth=.65/scale;line([{x:xx-r*1.7,y:yy},{x:xx+r*1.7,y:yy}],ctx.strokeStyle,ctx.lineWidth);line([{x:xx,y:yy-r*1.7},{x:xx,y:yy+r*1.7}],ctx.strokeStyle,ctx.lineWidth)}}ctx.restore();if(t>=.65){const q=Math.min(1,(t-.65)/1.3);for(const p of s.pieces){ctx.save();ctx.globalAlpha=1-q;ctx.translate(p.x+dir*q*W*.75,p.y-q*rect.cell*.55+q*q*rect.cell*2.5);ctx.rotate(dir*q*3);drawWrappedGift(0,0,p.tier,rect.cell*.82);ctx.restore()}}ctx.restore()}

// Rare distant moon-crossing cameo, scheduled in active foreground time only.
let santaWait=90+Math.random()*120,santaFlight=null;
function updateSantaCameo(dt){if(reducedMotion||!sceneComplete||!art)return;if(santaFlight){santaFlight.t+=dt;if(santaFlight.t>=santaFlight.duration){santaFlight=null;santaWait=180+Math.random()*180}}else{ santaWait-=dt;if(santaWait<=0)santaFlight={t:0,duration:8+Math.random()*2,direction:Math.random()<.5?1:-1}}}
function drawSantaCameo(){if(!santaFlight||!art)return;const f=forestFrame(),moon={x:f.x+f.w*.665,y:f.y+f.h*.058},q=santaFlight.t/santaFlight.duration,dir=santaFlight.direction,span=W*.24,unit=Math.max(.35,Math.min(.72,W/850)),x=moon.x+dir*(q-.5)*span,y=moon.y+Math.sin(q*Math.PI)*2;ctx.save();ctx.translate(x,y);ctx.scale(dir*unit,unit);ctx.globalAlpha=Math.min(1,q*12,(1-q)*12)*.86;ctx.fillStyle='#17212a';ctx.strokeStyle='#17212a';ctx.lineCap='round';ctx.lineJoin='round';
 // Santa's hat, rounded sack and curled runner.
 ctx.beginPath();ctx.moveTo(-32,2);ctx.quadraticCurveTo(-26,9,-13,4);ctx.lineTo(-11,-1);ctx.lineTo(-16,0);ctx.lineTo(-17,-6);ctx.lineTo(-22,-9);ctx.lineTo(-25,-5);ctx.lineTo(-25,0);ctx.quadraticCurveTo(-34,-7,-35,1);ctx.closePath();ctx.fill();circle(-21,-11,2.7,'#17212a');ctx.beginPath();ctx.moveTo(-24,-13);ctx.lineTo(-18,-18);ctx.lineTo(-16,-12);ctx.closePath();ctx.fill();ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-36,8);ctx.quadraticCurveTo(-24,12,-10,8);ctx.quadraticCurveTo(-6,6,-9,5);ctx.stroke();
 for(let i=0;i<4;i++){const dx=-1+i*11,dy=-3-i*.7,bob=Math.sin(time*5+i)*.6;ctx.save();ctx.translate(dx,dy+bob);ellipse(0,0,4.6,2,'#17212a');ctx.lineWidth=1.2;line([{x:2,y:-1},{x:5,y:-5},{x:7,y:-5}],'#17212a',1.7);line([{x:5,y:-5},{x:4,y:-9},{x:2,y:-10}],'#17212a',.7);line([{x:4,y:-8},{x:7,y:-10}],'#17212a',.7);line([{x:-3,y:1},{x:-5,y:4},{x:-8,y:5}],'#17212a',.9);line([{x:2,y:1},{x:5,y:3},{x:7,y:2}],'#17212a',.9);ctx.restore()}
 ctx.lineWidth=.45;ctx.beginPath();ctx.moveTo(-18,-4);ctx.quadraticCurveTo(0,5,34,-4);ctx.stroke();ctx.restore()}

function drawForestLights(){const points=[[.265,.068,'#ffd18a'],[.316,.083,'#f98b99'],[.38,.073,'#ffdb82'],[.765,.051,'#ffd18a'],[.81,.082,'#f9899b'],[.847,.101,'#ffe199']];for(let i=0;i<points.length;i++){const [px,py,c]=points[i],f=art?treeFrame(px<.5?'left':'right'):{x:0,y:0,w:W,h:H},x=f.x+px*f.w,y=f.y+py*f.h;ctx.save();ctx.globalAlpha=(reducedMotion?.13:.13+.04*Math.sin(time*.65+i))*scenePhase(.2,1.25);const g=ctx.createRadialGradient(x,y,0,x,y,18);g.addColorStop(0,c);g.addColorStop(1,c+'00');ctx.fillStyle=g;ctx.fillRect(x-18,y-18,36,36);ctx.restore()}}
function chutePoint(){return{x:W/2,y:rect.y+3}}
let chuteSnow=[],snowPuffCooldown=0;
function updateChuteSnow(dt){snowPuffCooldown=Math.max(0,snowPuffCooldown-dt);if(!reducedMotion&&state==='falling'&&mergeAnim){for(const f of falls){if(!f.fresh||f.snowShed)continue;if(f.snowAt===undefined)f.snowAt=.025+Math.random()*.075;if(mergeAnim.t-f.delay<f.snowAt)continue;f.snowShed=true;if(snowPuffCooldown>0)continue;snowPuffCooldown=.085+Math.random()*.12;const base=shedLayout,count=9+Math.floor(Math.random()*7),bias=Math.random();for(let i=0;i<count;i++){const side=Math.random()<bias?-1:1,life=.9+Math.random()*.9;chuteSnow.push({x:W/2+side*base.w*(.06+Math.random()*.022),y:base.y+base.h*(Math.random()<.85?.015+Math.random()*.045:.105+Math.random()*.025),vx:side*(12+Math.random()*30),vy:5+Math.random()*23,life,maxLife:life,size:(1.5+Math.random()*2.3)/scale,soft:Math.random()<.07,phase:Math.random()*Math.PI*2})}chuteSnow=chuteSnow.slice(-100)}}for(const p of chuteSnow){p.life-=dt;p.x+=(p.vx+Math.sin(time*3+p.phase)*4)*dt;p.y+=p.vy*dt;p.vy+=35*dt;p.vx*=Math.max(0,1-dt*.6)}chuteSnow=chuteSnow.filter(p=>p.life>0)}
function chuteRattle(){if(reducedMotion||state!=='falling'||!mergeAnim)return{x:0,angle:0};let strength=0;for(const f of falls){if(!f.fresh)continue;const dt=mergeAnim.t-f.delay;if(dt>=0&&dt<.35)strength=Math.max(strength,Math.sin(Math.PI*dt/.35))}return{x:Math.sin(mergeAnim.t*62)*1.6*strength,angle:Math.sin(mergeAnim.t*47)*.008*strength}}
function chuteCounterLayout(){
 const f=shedLayout,mid=f.x+f.w*.5;
 // Fit inside the narrow end of the painted chute, above the roof ridge.
 const faceWidth=f.w*.154,faceHeight=f.h*.128;
 const inset=Math.max(3/scale,faceWidth*.075);
 const width=faceWidth-2*inset;
 const height=Math.min(Math.max(width*.79,61/scale),faceHeight-2*inset);
 const typeHeight=Math.min(Math.max(width*.68,52/scale),height*.88);
 const bottomPadding=Math.max(10/scale,typeHeight*.20);
 const target=f.y+(faceHeight-height)/2;
 const start=rect.y+rect.cell*N*.08;
 const y=start+(target-start)*openingTransition(),x=mid-width/2;
 return {mid,width,height,typeHeight,bottomPadding,x,y};
}
function drawChuteCounter(){
 const {mid,width,height,typeHeight,bottomPadding,x,y}=chuteCounterLayout();
 const hit=$('timerDebugHit'),touchHeight=Math.max(height*scale,44),touchWidth=Math.max(width*scale,44);
 hit.style.left=(mid*scale-touchWidth/2)+'px';hit.style.width=touchWidth+'px';
 hit.style.top=(y*scale+(height*scale-touchHeight)/2)+'px';
 hit.style.height=touchHeight+'px';if(hit.style.display!=='block')hit.style.display='block';

 ctx.save();ctx.translate(x,y);
 // A slim, nailed-on offcut shares the shelf grain and catches the same warm light.
 rounded(0,1,width,height,2,'#492b1c');
 drawShelfTimber(0,0,width,height-1,2);
 rounded(1.5,1.4,width-3,height-4,1.2,grad(0,0,0,height,[[0,'#372113da'],[.5,'#44291bd9'],[1,'#311e14e3']]));
 drawSnowLip(width*.04,.5,width*.74,Math.min(4.8,height*.09),3);
 const pin=Math.min(1.65,width*.02);
 for(const px of [width*.065,width*.935]){
   circle(px,height*.5,pin*1.3,'#342218');
   circle(px,height*.5-.35,pin,'#997956');
   circle(px-pin*.3,height*.5-pin*.55,pin*.36,'#e4be87');
 }
 const timed=timedLevel(),seconds=Math.ceil(levelTime);
 const low=timed?levelTime<=10:movesLeft<=3;
 ctx.textAlign='center';ctx.textBaseline='alphabetic';
 ctx.fillStyle='#efd4ad';ctx.font='700 '+Math.max(9/scale,typeHeight*.19)+'px system-ui';
 ctx.fillText(timed?'TIME LEFT':'MOVES LEFT',width/2,height*.255,width*.82);
 ctx.fillStyle=low?'#ffbcaa':'#fff9eb';ctx.font='900 '+typeHeight*.73+'px system-ui';
 const value=timed?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):String(movesLeft);
 const descent=Math.max(0,ctx.measureText(value)?.actualBoundingBoxDescent||0);
 ctx.fillText(value,width/2,height-bottomPadding-descent,width*.81);
 ctx.restore();
}
function drawChute(front=false){if(front||!tunnelArt)return;const f=shedLayout,r=chuteRattle(),w=f.w*.155,bottom=f.y+f.h*.05;ctx.save();ctx.translate(r.x*.95,Math.sin(time*38)*Math.abs(r.x)*.25);ctx.drawImage(tunnelArt,tunnelArt.width*.205,0,tunnelArt.width*.595,tunnelArt.height*.86,W/2-w/2,-12,w,Math.max(1,bottom+12));ctx.restore()}
function drawChuteGifts(){if(state!=='falling')return;const c=chutePoint();ctx.save();ctx.beginPath();ctx.rect(rect.x-7,c.y,rect.cell*N+14,rect.cell*N+rect.cell*.3);ctx.clip();for(const f of falls){if(!f.fresh||woodCovers[f.id]!==null||mergeAnim.t<f.delay)continue;const t=Math.max(0,Math.min(1,(mergeAnim.t-f.delay)/.50)),p=center(f.id),fan=Math.max(0,(t-.22)/.78),e=fan*fan*(3-2*fan),x=c.x+(p.x-c.x)*e,fromY=c.y-rect.cell*.32,y=fromY+(p.y-fromY)*t*t,grow=Math.min(1,.24+t*2.3);const pose=landingPose(mergeAnim.t-f.delay-.50);ctx.save();ctx.translate(x,y+pose.lift);ctx.scale(pose.x,pose.y);drawWrappedGift(0,0,f.tier,rect.cell*.82,false,grow);ctx.restore()}ctx.restore()}
function sackRect(){const size=(H*scale<=620?140:170)/scale;return{x:W/2-size/2,y:H-size-32/scale,size}}
function goalShelfLayout(){const first=goalPoint(1),last=goalPoint(goalColors()),pad=10/scale;const left=Math.max(8,Math.min(rect.x-3,first.x-first.size*.62-pad)),right=Math.min(W-8,Math.max(rect.x+rect.cell*N+3,last.x+last.size*.62+pad));return{x:left,w:right-left,top:Math.min(first.y-first.size*.65-2/scale,shedLayout.y+shedLayout.h*baseBeamTop),bottom:first.y+first.size*.46+25/scale,beam:rect.y+rect.cell*N+8/scale}}
function drawGoalShelf(){const e=openingTransition();if(state==='opening'&&e<.88)return;const f=goalShelfLayout(),h=f.bottom-f.top;ctx.save();ctx.globalAlpha=state==='opening'?(e-.88)/.12:1;
 // The tray covers the legs; only the base beam is redrawn over its top join.
 ctx.shadowColor='#10201888';ctx.shadowBlur=10/scale;ctx.shadowOffsetY=4/scale;rounded(f.x,f.top,f.w,h,5/scale,'#4a2c1a');ctx.shadowBlur=0;ctx.shadowOffsetY=0;
 if(timberArt){ctx.save();ctx.beginPath();ctx.roundRect(f.x+2,f.top+2,f.w-4,h-4,4);ctx.clip();ctx.drawImage(timberArt,f.x,f.top,f.w,h);ctx.restore()}
 ctx.fillStyle=grad(0,f.top,0,f.bottom,[[0,'#100a07fa'],[.46,'#21150ef5'],[1,'#130c08fa']]);ctx.fillRect(f.x+3,f.top+3,f.w-6,h-6);
 drawShelfTimber(f.x-2/scale,f.bottom-2/scale,f.w+4/scale,8/scale,3);drawShelfTimber(f.x,f.top,4/scale,h,0,true);drawShelfTimber(f.x+f.w-4/scale,f.top,4/scale,h,1,true);line([{x:f.x+2/scale,y:f.top+1/scale},{x:f.x+f.w-2/scale,y:f.top+1/scale}],'#c592574d',1/scale);
 drawSnowLip(f.x+f.w*.04,f.bottom-2/scale,f.w*.29,4.4,2);
 drawSnowLip(f.x+f.w*.71,f.bottom-2/scale,f.w*.22,3.7,7);
 for(const x of [f.x+7/scale,f.x+f.w-7/scale])circle(x,f.bottom+1/scale,1.6/scale,'#d7b37a');ctx.restore()}

function applyTrayExit(){if(state!=='levelcomplete')return;const t=Math.min(1,fullTimer/.6),f=goalShelfLayout();ctx.beginPath();ctx.rect(f.x-8,f.top-5,f.w+16,f.bottom-f.top+18);ctx.clip();ctx.translate(0,-(f.bottom-f.top+24)*t*t*(3-2*t))}
function drawForeground(){drawGnome('foreground');drawForegroundProps();if(state==='intro'||state==='over'||state==='levelcomplete'&&fullTimer>=.6)return;ctx.save();applyTrayExit();drawTrayContents();ctx.restore()}
function drawTrayContents(){if(objectiveMode()!=='collect'){const f=goalShelfLayout(),p=goalPoint(Math.ceil(goalColors()/2)),cy=(f.top+f.bottom)/2;ctx.save();ctx.textAlign='center';ctx.fillStyle=objectiveMode()==='frost'?'#d8f8ff':'#ffe0a5';ctx.font='900 '+16/scale+'px system-ui';ctx.fillText(objectiveMode()==='frost'?'FREE THE FROZEN GIFTS':'BREAK THE SHIPPING CRATES',W/2,cy-6/scale);ctx.fillStyle='#fff6dc';ctx.font='800 '+14/scale+'px system-ui';ctx.fillText(targetRemaining()+' / '+targetTotal()+' remaining',W/2,cy+17/scale);ctx.restore();return;}ctx.save();for(let tier=1;tier<=goalColors();tier++){const p={...goalPoint(tier)},have=Math.min(goalNeed(),collected[tier-1]),ratio=have/goalNeed();p.y-=6/scale;const arrive=goalBursts.find(b=>b.tier===tier);if(arrive&&!reducedMotion)p.y-=Math.sin(Math.min(1,arrive.t/.38)*Math.PI)*5/scale;ctx.save();ctx.globalAlpha=state==='opening'?.9:.85;drawWrappedGift(p.x,p.y,tier,p.size);ctx.restore();if(ratio){ctx.save();ctx.beginPath();ctx.rect(p.x-p.size*.6,p.y+p.size*.5-p.size*ratio,p.size*1.2,p.size*ratio);ctx.clip();drawWrappedGift(p.x,p.y,tier,p.size);ctx.restore()}const bw=Math.max(39/scale,p.size*.82),by=p.y+p.size*.46+5/scale;rounded(p.x-bw/2,by,bw,18/scale,6/scale,'#26332ef0');if(ratio)rounded(p.x-bw/2+2,by+15/scale,(bw-4)*ratio,2/scale,1/scale,['#d84c53','#2aa893','#ae77c7','#e8b941','#447acb','#a2b2c8','#dd769d'][tier-1]);ctx.fillStyle='#fff6db';ctx.textAlign='center';ctx.font='800 '+13/scale+'px system-ui';ctx.shadowBlur=0;ctx.fillText(have>=goalNeed()?'Full':have+' / '+goalNeed(),p.x,by+13/scale);ctx.shadowBlur=0}for(const burst of goalBursts){const p=goalPoint(burst.tier),t=burst.t/.95;ctx.save();ctx.globalAlpha=1-t;ctx.strokeStyle='#fff0aa';ctx.lineWidth=2;ctx.beginPath();ctx.arc(p.x,p.y,p.size*(.3+t*.55),0,Math.PI*2);ctx.stroke();for(let i=0;i<10;i++){const angle=i*Math.PI/5,rr=p.size*(.35+t*.7),x=p.x+Math.cos(angle)*rr,y=p.y+Math.sin(angle)*rr;ctx.save();ctx.translate(x,y);ctx.rotate(angle+t);ctx.fillStyle=i%2?'#fff2be':'#ffd466';ctx.beginPath();for(let k=0;k<10;k++){const r=(k%2?2:5)*(1-t*.5)/scale,aa=k*Math.PI/5;k?ctx.lineTo(Math.cos(aa)*r,Math.sin(aa)*r):ctx.moveTo(Math.cos(aa)*r,Math.sin(aa)*r)}ctx.closePath();ctx.fill();ctx.restore()}ctx.restore()}ctx.restore();if(delivery){const t=Math.min(1,delivery.t/.58),e=reducedMotion?t:giftFlight(t),p=goalPoint(delivery.tier);drawWrappedGift(delivery.x+(p.x-delivery.x)*e,delivery.y+(p.y-delivery.y)*e-(reducedMotion?0:Math.sin(t*Math.PI)*30),delivery.tier,rect.cell*.8*(1-.4*e))}}

// Warm reflected light catches the inner sill. The recess stays dark at its edges.
function cubbyLight(x,y,c){
 const light=ctx.createRadialGradient(x+c*.42,y+c*.69,0,x+c*.42,y+c*.69,c*.69);
 light.addColorStop(0,'#b779432b');
 light.addColorStop(.66,'#995e3015');
 light.addColorStop(1,'#70432000');
 ctx.fillStyle=light;
 ctx.fillRect(x+3,y+2,c-6,c-5);
 ctx.fillStyle=grad(0,y+c*.89,0,y+c*.965,[[0,'#492c1b'],[.32,'#62422a'],[1,'#322014']]);
 ctx.beginPath();
 ctx.moveTo(x+c*.09,y+c*.89);ctx.lineTo(x+c*.91,y+c*.89);
 ctx.lineTo(x+c*.98,y+c*.965);ctx.lineTo(x+c*.02,y+c*.965);
 ctx.closePath();ctx.fill();
}

// Trace only the outer edges of the cells a released special will actually hit.
function drawChargePreview(){
 if(state!=='playing'||selected.length<3)return;
 const origin=selected.find(id=>cells[id]>=101);
 if(origin===undefined)return;
 const {targets,kinds}=specialFootprint(origin,selected);
 const kind=Math.max(...kinds),c=rect.cell;
 if(kinds.includes(101))return targets;
 ctx.save();
 ctx.strokeStyle=kind===101?'#baeaff':kind===102?'#ffa18d':'#ffe49e';
 ctx.fillStyle=kind===101?'#86d9ff14':kind===102?'#ff7c6417':'#ffd27a17';
 ctx.lineWidth=c*.025;ctx.lineCap='round';
 ctx.beginPath();
 for(const id of targets){
  const p=center(id),x=p.x-c/2,y=p.y-c/2,m=c*.055;
  ctx.fillRect(x+m,y+m,c-2*m,c-2*m);
  if(!targets.has(id-N)){ctx.moveTo(x+m,y+m);ctx.lineTo(x+c-m,y+m)}
  if(!targets.has(id+N)){ctx.moveTo(x+m,y+c-m);ctx.lineTo(x+c-m,y+c-m)}
  if(id%N===0||!targets.has(id-1)){ctx.moveTo(x+m,y+m);ctx.lineTo(x+m,y+c-m)}
  if(id%N===N-1||!targets.has(id+1)){ctx.moveTo(x+c-m,y+m);ctx.lineTo(x+c-m,y+c-m)}
 }
 ctx.stroke();ctx.restore();
}

function drawShelfTimber(x,y,w,h,index=0,vertical=false){ctx.save();if(vertical){ctx.translate(x,y+h);ctx.rotate(-Math.PI/2);const t=w;w=h;h=t;x=0;y=0}rounded(x,y,w,h,1.1,grad(0,y,0,y+h,[[0,'#d99648'],[.2,'#b97531'],[.7,'#9e5523'],[1,'#653619']]));ctx.save();ctx.beginPath();ctx.rect(x+.5,y+.7,w-1,h-1.2);ctx.clip();if(timberArt){ctx.globalAlpha=.62;ctx.drawImage(timberArt,0,timberArt.height*(.04+(index%5)*.18),timberArt.width,timberArt.height*.045,x,y,w,h);ctx.globalAlpha=1}ctx.fillStyle=grad(0,y,0,y+h,[[0,'#ffd59727'],[.3,'#9c4c1200'],[1,'#47230b70']]);ctx.fillRect(x,y,w,h);for(let j=0;j<2;j++){ctx.beginPath();for(let i=0;i<=12;i++){const xx=x+w*i/12,yy=y+h*(.32+j*.28)+Math.sin(i*.6+index+j)*h*.06;i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy)}ctx.strokeStyle='#63351750';ctx.lineWidth=.55;ctx.stroke()}ctx.restore();line([{x:x+1,y:y+.7},{x:x+w-1,y:y+.7}],'#efc18468',.7);ctx.restore()}

function drawLeaderboardTrees(){const layer=$('leaderTrees');if(!layer||typeof layer.getContext!=='function')return;const front=layer.getContext('2d');if(!front)return;if(layer.width!==canvas.width||layer.height!==canvas.height){layer.width=canvas.width;layer.height=canvas.height}front.setTransform(1,0,0,1,0,0);front.clearRect(0,0,layer.width,layer.height);if(state!=='over'||!treeArt||endSceneAge<.65)return;front.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);front.save();const actions=$('over').querySelector?.('.endActions'),bounds=actions?.getBoundingClientRect(),boardBounds=canvas.getBoundingClientRect();const sign=$('over').querySelector?.('.holidaySign'),signBounds=sign?.getBoundingClientRect(),treeTop=signBounds?Math.max(0,(signBounds.bottom-boardBounds.top)/scale):0;front.beginPath();front.rect(0,treeTop,W,Math.max(0,(bounds?(bounds.top-boardBounds.top)/scale:H)-treeTop));front.clip();front.globalAlpha=Math.min(1,(endSceneAge-.65)/.5);for(const side of ['left','right']){const f=treeFrame(side),source=side==='right'?(rightTreeArt||treeArt):treeArt,start=side==='left'?0:.62,fraction=side==='left'?.62:.38;front.drawImage(source,source.width*start,0,source.width*fraction,source.height,f.x+f.w*start,f.y,f.w*fraction,f.h)}front.restore();front.setTransform(1,0,0,1,0,0)}

function draw(){if(state==='specialintro')placeSpecialIntro();drawSignSnow();drawLeaderboardTrees();$('heartDock').style.opacity=String(heartDockOpacity());ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.fillStyle=grad(0,0,0,H,[[0,'#233e3e'],[1,'#60412d']]);ctx.fillRect(0,0,W,H);const shake=specialShake();ctx.translate(shake.x,shake.y);ctx.save();ctx.globalAlpha=scenePhase(0,.65);if(art){
 // One proportional image keeps both the sky and snow undistorted.
 const f=forestFrame();ctx.drawImage(art,f.x,f.y,f.w,f.h);drawMidground();
 const moonX=f.x+f.w*.665,moonY=f.y+f.h*.058,shade=ctx.createRadialGradient(moonX,moonY,W*.055,moonX,moonY,W*.8);
 shade.addColorStop(0,'#08163008');shade.addColorStop(.24,'#08163026');shade.addColorStop(1,'#07142e55');ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
 }drawSantaCameo();ctx.restore();drawForestLights();if(state==='over'&&endSceneAge>=.65){ctx.globalAlpha=1;ctx.filter='none';drawForegroundProps();return;}ctx.filter=state==='over'?'opacity('+Math.round(Math.max(0,1-endSceneAge/.65)*100)+'%)':'none';ctx.globalAlpha=sceneShedVisibility()*(state==='over'?Math.max(0,1-endSceneAge/.65):1);ctx.translate(0,sceneDropOffset());if(state==='intro')for(let i=0;i<22;i++)circle((i*113.7+Math.sin(time*.2+i)*7)%W,(i*77+(reducedMotion?0:time)*(5+i%5))%H,i%4? .7:1.4,'#f2f7ff88');if(!cells.length){drawForeground();drawSnowStorm();return;}const a=rect,w=a.cell*N;
 // One quiet timber backing and shared shelves sit behind the exterior frame.
 rounded(a.x-10,a.y-10,w+20,w+22,4,grad(0,a.y,0,a.y+w,[[0,'#291b13'],[.45,'#39271b'],[1,'#453021']]));
 if(timberArt){ctx.drawImage(timberArt,a.x-8,a.y-8,w+16,w+16);ctx.fillStyle=grad(0,a.y,0,a.y+w,[[0,'#160e09f5'],[.45,'#21160ff0'],[1,'#281c13ed']]);ctx.fillRect(a.x-8,a.y-8,w+16,w+16)}
 for(let plank=0;plank<10;plank++){const x=a.x+plank*w/10;line([{x,y:a.y},{x,y:a.y+w}],'#37231525',1);line([{x:x+3,y:a.y},{x:x+2,y:a.y+w}],'#d8a26410',.7)}
 drawChute();
 if(state!=='over'&&state!=='intro'&&(state!=='levelcomplete'||fullTimer<.6)){
 ctx.save();ctx.beginPath();ctx.rect(a.x-8,a.y-9,w+16,w+18);ctx.clip();if(state==='levelcomplete')ctx.filter='opacity('+Math.round(Math.max(0,1-fullTimer/.5)*100)+'%)'
 // Joined timber shelves belong to the shed, with quiet warm recessed backing.
 for(let id=0;id<25;id++){if(!activeCell(id))continue;const p=center(id),c=a.cell,x=p.x-c/2,y=p.y-c/2;
 rounded(x+1,y+1,c-2,c-2,1,grad(0,y,0,y+c,[[0,'#120c09'],[.46,'#2a1c14'],[1,'#1b110c']]));
 ctx.fillStyle=grad(0,y,0,y+c*.18,[[0,'#050302b0'],[1,'#05030200']]);ctx.fillRect(x+3,y+2,c-6,c*.18);
 cubbyLight(x,y,c);
 drawShelfTimber(x-2,y+c-6,c+4,8,id);if(!activeCell(id-N))drawShelfTimber(x-2,y-3,c+4,6,id);
 drawShelfTimber(x-3,y,6,c,id,true);if(id%N===N-1||!activeCell(id+1))drawShelfTimber(x+c-3,y,6,c,id+1,true);
 if((id*7+Math.floor(id/N)*3)%5<2)drawSnowLip(x+c*.08,y+c-5.8,c*(.52+.08*(id%3)),Math.min(4,c*.065),id);
 // Small inset iron pin at each shelf joint rather than a decorative gold outline.
 circle(x+.3,y+c-2.3,.85,'#4a2c1c');circle(x+.1,y+c-2.6,.34,'#d1a173');
 }

 // Contact shadows cast by the timber surround across the inset panel.
 ctx.fillStyle=grad(0,a.y,0,a.y+a.cell*.25,[[0,'#241307b8'],[1,'#24130700']]);ctx.fillRect(a.x-8,a.y-8,w+16,a.cell*.3);
 ctx.fillStyle=grad(a.x,0,a.x+a.cell*.16,0,[[0,'#24130799'],[1,'#24130700']]);ctx.fillRect(a.x-7,a.y,a.cell*.2,w);
 ctx.fillStyle=grad(a.x+w-a.cell*.13,0,a.x+w,0,[[0,'#24130700'],[1,'#24130777']]);ctx.fillRect(a.x+w-a.cell*.13,a.y,a.cell*.22,w);

 ctx.save();ctx.beginPath();ctx.roundRect(a.x-7,a.y-9,w+14,w+14,22);ctx.clip();
 if(pointer&&state==='playing')window.GiftMotion?.draw(ctx,{selected,point:center,cell:a.cell,time,reducedMotion,joined:pointer.joined});
 const frostPreview=drawChargePreview();
 window.GiftMotion?.drawBursts?.(ctx);window.GiftRewardMotion?.draw(ctx);
 for(let id=0;id<25;id++){if(!cells[id]||state==='specialintro'||concealedPiece(id)||state==='opening'||state==='shuffling')continue;if(state==='merging'&&mergeAnim.ids.includes(id)&&id!==mergeAnim.anchor){const from=center(id),to=center(mergeAnim.anchor),t=Math.min(1,mergeAnim.t/.25),e=t*t;drawWrappedGift(from.x+(to.x-from.x)*e,from.y+(to.y-from.y)*e,cells[id],a.cell*.82,false,1-t*.8);continue}const p=center(id),f=falls.find(f=>f.id===id);if(state==='falling'&&f&&f.fresh)continue;let yy=p.y,amount=1;const landing=state==='falling'&&f?landingPose(mergeAnim.t-.30):{x:1,y:1,lift:0,flutter:0};if(state==='falling'&&f){const t=Math.min(1,mergeAnim.t/.30),e=1-Math.pow(1-t,3);yy+=f.from*a.cell*(1-e);amount=1}if(state==='merging'&&id===mergeAnim.anchor)amount=1+Math.sin(mergeAnim.t/.25*Math.PI)*.10;const pop=mergePops.find(p=>p.id===id);if(pop&&!reducedMotion)amount*=1+.13*Math.sin(Math.min(1,pop.t/.48)*Math.PI)*Math.exp(-pop.t*2);ctx.save();ctx.globalAlpha=specialGiftAlpha(id);ctx.translate(p.x,yy+landing.lift);let tilt=0;if(!reducedMotion&&selected.includes(id)){const k=selected.indexOf(id),other=selected[k+1]??selected[k-1];if(other!==undefined)tilt=Math.max(-.10,Math.min(.10,(center(other).x-p.x)/a.cell*.08));ctx.translate(0,-a.cell*.025);ctx.rotate(tilt)}ctx.scale(landing.x,landing.y);drawWrappedGift(0,0,cells[id],a.cell*.82,selected.includes(id)||hintTime>0&&hintIds.includes(id),amount);
 if(frostPreview?.has(id)){
  drawFrostCoat(cells[id],a.cell*.82*amount,reducedMotion?.38:.38+.06*Math.sin(time*2+id*.24));
 }else if(state==='special'&&(specialFx?.kind===101||specialFx?.frostCombo)&&specialFx.ids.includes(id)){
  const phase=frostPhase(specialFx,id);
  drawFrostCoat(cells[id],a.cell*.82*amount,.83*Math.max(0,Math.min(1,phase/.25)));
 }
 ctx.restore()}

 if(state==='shuffling'&&shuffleAnim){const t=Math.min(1,shuffleAnim.t/shuffleAnim.duration),travel=Math.max(0,Math.min(1,(t-.18)/.64)),e=travel*travel*(3-2*travel);for(const item of shuffleAnim.items){const from=center(item.from),to=center(item.to),lift=reducedMotion?0:Math.sin(t*Math.PI)*a.cell*.6;ctx.save();ctx.translate(from.x+(to.x-from.x)*e,from.y+(to.y-from.y)*e-lift);if(!reducedMotion)ctx.rotate(Math.sin(t*Math.PI*2+item.from)*.09*Math.sin(t*Math.PI));drawWrappedGift(0,0,item.tier,a.cell*.82,false,1+(reducedMotion?0:Math.sin(t*Math.PI)*.09));ctx.restore()}}
 ctx.restore();drawLevelIce();drawWoodCovers();drawPaperRoll();drawGnome('inside');drawChuteGifts();drawSpecialFx();ctx.restore();}

 if(state==='opening'){
 const fade=Math.max(0,Math.min(1,(4.3-openingTime)/.85));
 ctx.save();ctx.globalAlpha=fade;
 rounded(a.x-6,a.y-6,w+12,w+12,8,'#07151ce6');
 ctx.textAlign='center';ctx.shadowColor='#09171f';ctx.shadowBlur=8;
 ctx.fillStyle='#ffe8ad';ctx.font='700 '+Math.min(36,w*.11)+'px Georgia,serif';
 const plaque=chuteCounterLayout(),goal=goalPoint(1);
 const textTop=plaque.y+plaque.height+9/scale;
 const textBottom=goal.y-6/scale-goal.size*.62-9/scale;
 const fit=Math.min(1,Math.max(0,(textBottom-textTop)/105));
 ctx.translate(W/2,(textTop+textBottom)/2);
 ctx.scale(fit,fit);
 ctx.translate(-W/2,0);
 ctx.textBaseline='alphabetic';
 const copyY=-18;
 ctx.fillText('Swipe 3+',W/2,copyY,w*.82);ctx.font='700 '+Math.min(28,w*.085)+'px Georgia,serif';ctx.fillText('matching pieces',W/2,copyY+34,w*.82);
 ctx.fillStyle='#fff6df';ctx.font='700 '+Math.min(17,w*.05)+'px system-ui';
 ctx.fillText('Fill the candy goals below!',W/2,copyY+65);
 ctx.restore();
 }
 drawGnome('shed');drawShed();if(state!=='intro'&&state!=='over'&&(state!=='levelcomplete'||fullTimer<.6)){ctx.save();applyTrayExit();drawGoalShelf();ctx.restore();drawShedBaseBeam()}drawLedgeSnow();drawBeamHearts();drawShuffleHands();
 if(state!=='intro'&&state!=='over'){
   drawChuteCounter();
 }else if($('timerDebugHit').style.display!=='none'){
   $('timerDebugHit').style.display='none';
 }
 for(const p of particles){if(p.snowSplat)continue;ctx.save();ctx.globalAlpha=Math.min(1,p.life*2.5);ctx.fillStyle=p.color;if(p.snowSplat){ellipse(p.x,p.y,p.r,p.r*.8,p.color);ellipse(p.x-p.r*.22,p.y-p.r*.27,p.r*.5,p.r*.3,'#ffffff');}else if(p.star){ctx.translate(p.x,p.y);ctx.beginPath();for(let i=0;i<8;i++){const angle=i*Math.PI/4,r=i%2?p.r*.35:p.r*1.4;i?ctx.lineTo(Math.cos(angle)*r,Math.sin(angle)*r):ctx.moveTo(Math.cos(angle)*r,Math.sin(angle)*r)}ctx.closePath();ctx.fill()}else circle(p.x,p.y,p.r*.65,p.color);ctx.restore()}ctx.globalAlpha=1;ctx.translate(0,-sceneDropOffset());ctx.filter='none';drawForeground();drawSnowStorm();ctx.globalAlpha=1;

}
let roundSpecials={},roundUnlocks=[],roundNewItems=[];
function nextRound(){if(state!=='levelcomplete')return false;$('roundNote').hidden=true;$('app').classList.remove('roundComplete');stage++;levelTime=levelSeconds();packed=0;collected=Array(7).fill(0);fullTimer=0;stockBoard();next=Array.from({length:3},newValue);fillLevelFromChute();return true}
$('noteContinue').onclick=nextRound;
function postcardPieces(){
 const count=Math.min(unlockedPieces,levelDesign().types);
 const pieces=Array.from({length:count},(_,i)=>i+1).filter(piece=>piece!==2||stage>=5);
 return pieces.concat([...unlockedPowers].filter(availablePower));
}
$('notePostcard').onclick=()=>{if(state==='levelcomplete'&&stage>=3)window.showSleighRoute(stage,()=>$('notePostcard').focus(),postcardPieces())};
$('noteLeaderboard').onclick=()=>{if(state!=='levelcomplete')return;$('roundNote').hidden=true;$('app').classList.remove('roundComplete');timeout();continueState=null;completedLeaderboard=true;$('summary').textContent='Level '+stage+' complete · '+delivered+' pieces packed'+(friendTarget?' · '+challengeResult():'');refresh()};
function placeRoundNote(){const note=$('roundNote'),board=rect.cell*N*scale,inset=Math.max(16,board*.055),top=rect.y*scale+Math.max(inset,rect.cell*.42*scale),bottom=(rect.y+rect.cell*N)*scale-inset,available=Math.max(80,bottom-top);note.style.width=Math.min(360,board*.86)+'px';note.style.height=available+'px';note.style.maxHeight=available+'px';note.style.top=top+'px';const content=note.querySelector?.('.noteContent');if(content){content.style.removeProperty('--recap-height');let height=available,room=Math.max(30,height-58),natural=content.scrollHeight||room;
  if(natural>room*1.06){
    // A dense letter can borrow space above the shed while the footer stays accessible.
    const viewportWidth=W*scale,ceiling=Math.max(20,screenInsets().top||0);
    note.style.width=Math.min(390,viewportWidth-24)+'px';
    natural=content.scrollHeight||room;
    const floor=H*scale-88;
    height=Math.max(available,Math.min(natural+58,floor-ceiling));
    note.style.height=height+'px';note.style.maxHeight=height+'px';
    note.style.top=Math.max(ceiling,Math.min(top+(available-height)/2,floor-height))+'px';
    room=Math.max(30,height-58);
  }
  const fit=Math.min(1,room/natural),offset=Math.max(0,(room-natural*fit)/2);
  content.style.setProperty('--recap-height',((room-offset)/fit)+'px');
  content.style.transform='translateY('+offset+'px) scale('+fit+')' }}

function renderSpecialRecap(){const panel=$('noteUnlocks'),types=[...unlockedPowers].filter(availablePower).sort((a,b)=>Number(roundUnlocks.includes(b))-Number(roundUnlocks.includes(a))||a-b);panel.hidden=!types.length;panel.innerHTML=types.length?'<h3>'+(roundUnlocks.length?'New special unlocked!':'Your specials for level '+(stage+1))+'</h3><div class="specialShowcase" style="--special-count:'+types.length+'">'+types.map(type=>{const description=type===101?'Freezes and clears a row.':type===102?'Blasts nearby pieces.':'Clears the whole board!';const count=type===101?5:type===102?7:9;return '<div class="noteUnlock'+(roundUnlocks.includes(type)?' newlyUnlocked':'')+'">'+'<span class="specialNew">'+(roundUnlocks.includes(type)?'NEW':'')+'</span>'+'<span class="noteUnlockArt" aria-hidden="true" style="background-position:'+((type-101)*50)+'% center"></span><strong>'+specialName(type)+'</strong><span class="specialThreshold">Connect '+count+'</span><p>'+description+'</p></div>'}).join('')+'</div>':''}

function renderNoteUnlocks(){renderSpecialRecap();if(!roundNewItems.length)return;const panel=$('noteUnlocks');panel.hidden=false;const bounds=pieceBounds;panel.innerHTML='<div class="newItemRecap"><h3>New matching gift for level '+(stage+1)+'!</h3>'+roundNewItems.map(type=>{const [x,y,w,h]=bounds[type-1];return '<div class="newItemCard"><svg class="newItemArt" viewBox="'+[x,y,w,h].join(' ')+'" role="img" aria-label="'+giftName(type)+'"><image href="'+pieceAtlas+'" width="2172" height="724"/></svg><strong>'+giftName(type)+'</strong><b>Connect 3 or more</b><p>Joins your matching collection next level.</p></div>'}).join('')+'</div>'+panel.innerHTML}
function showRoundNote(){const card=stage>=3?window.awardPostcardStickers?.(stage,postcardPieces()):null;const newPieces=card?.items.filter(item=>item.fresh&&postcardPieces().includes(item.piece))||[];$('recapMessage').textContent=newPieces.length===1?(newPieces[0].piece>=101?specialName(newPieces[0].piece):giftName(newPieces[0].piece))+' sticker ready on your postcard.':newPieces.length?'New stickers are ready on your postcard.':objectiveMode()==='collect'?'All gift goals filled.':objectiveMode()==='frost'?'All frozen gifts freed.':'All shipping crates cleared.';$('notePostcard').hidden=stage<3;renderNoteUnlocks();$('noteTitle').textContent='Beautifully done!';$('noteLevel').textContent='Level '+stage+' complete';$('noteRewards').innerHTML='<div class="noteReward"><svg class="controlIcon" viewBox="0 0 32 32" aria-hidden="true"><use href="#icon-shuffle"/></svg>+1 Shuffle</div>'+(lastHeartAward?'<div class="noteReward"><svg class="controlIcon" viewBox="0 0 32 32" aria-hidden="true"><use href="#icon-heart"/></svg>+½ Heart</div>':'');$('noteSpecials').textContent=Object.entries(roundSpecials).length?'Created this round: '+Object.entries(roundSpecials).map(([type,n])=>n+' '+specialName(Number(type))).join(' · '):'';$('roundNote').hidden=false;$('app').classList.add('roundComplete');placeRoundNote()}
function completionSnowBurst(){if(!reducedMotion)for(let i=0;i<62;i++){const angle=Math.random()*Math.PI*2,v=75+Math.random()*170;particles.push({snowSplat:true,x:W/2,y:rect.y+rect.cell*2.05,vx:Math.cos(angle)*v,vy:Math.sin(angle)*v-60,life:.7+Math.random()*.75,r:i<18?4+Math.random()*5:1+Math.random()*2.8,star:false,color:i%3?'#f6fcff':'#c6e4f4'})}}
function celebrate(){if(state==='levelcomplete')return;completeHeartProgress();shuffleCharges++;undoCharges++;state='levelcomplete';gnome=null;showRoundNote();fullTimer=0;snapshot=null;score+=(timedLevel()?Math.ceil(levelTime)*5:movesLeft*50);if(score>best){best=score;try{localStorage.setItem('giftMergeNextBest',best)}catch{}}status('Level '+stage+' complete! '+(objectiveMode()==='collect'?'All jellies collected.':'Shelves cleared.'))}
function update(dt,clockDt=dt){if(debugOpened||paused)return;updateLedgeSnow(clockDt);updateLeaderboardExit(clockDt);if(state==='over')endSceneAge+=clockDt;updateSignSnow(clockDt);updateSantaCameo(clockDt);if(unlockCardActive()){unlockCardAge+=clockDt;if(unlockCardAge>=4.5)closeUnlockCard();return;}if(updateSnowStorm(dt))return;updatePaperRoll(dt);window.GiftMotion?.update?.(dt);window.GiftRewardMotion?.update(dt);if(state==='playing'&&!pointer){idleTime+=dt;if(idleTime>7&&hintTime<=0){hintIds=hintChain();hintTime=1.8;idleTime=0}}else idleTime=0;updateHeartFlights(dt);for(const chip of iceChips)chip.t+=dt;iceChips=iceChips.filter(chip=>chip.t<.6);woodCovers=woodCovers.map(age=>age===null?null:age+dt);for(const chip of woodSplinters)chip.t+=dt;woodSplinters=woodSplinters.filter(chip=>chip.t<(chip.paper?1.1:chip.panel?.85:.65));updateSpecial(dt);updateGnome(dt);if(timedLevel()&&['playing','shuffling','merging','falling','delivering'].includes(state)&&!levelFilling&&!unlockCards.length){levelTime=Math.max(0,levelTime-clockDt);if(levelTime===0)timeout()}if(state==='opening'){openingTime+=dt;if(openingTime>=4.5){fillLevelFromChute()}}if(state==='shuffling'){shuffleAnim.t+=dt;if(shuffleAnim.t>=shuffleAnim.duration){shuffleAnim=null;settle()}}for(const burst of goalBursts)burst.t+=dt;goalBursts=goalBursts.filter(b=>b.t<.95);updateChuteSnow(dt);const wasDelivering=state==='delivering';time+=dt;if(state==='levelcomplete'){const previous=fullTimer;fullTimer+=dt;if(previous<1.12&&fullTimer>=1.12)completionSnowBurst()}if(state==='delivering'){delivery.t+=dt;if(delivery.t>=.58){const tier=delivery.tier,amount=delivery.amount,previousCount=collected[tier-1];collected[tier-1]=Math.min(goalNeed(),collected[tier-1]+amount);if(previousCount<goalNeed()&&collected[tier-1]>=goalNeed()){goalBursts.push({tier,t:0});if(objectiveMode()==='collect'&&!goalsFull())window.GiftRewardMotion?.trigger({x:delivery.x,y:delivery.y,label:'Gift box packed!',kind:'objective',reducedMotion})}packed=collected.slice(0,goalColors()).reduce((a,b)=>a+b,0);delivered+=amount;delivery=null;if(goalsFull())celebrate();else refill();refresh()}}for(const p of mergePops)p.t+=dt;mergePops=mergePops.filter(p=>p.t<.65);if(hintTime>0)hintTime-=dt;if(state==='merging'){mergeAnim.t+=dt;if(mergeAnim.t>=.18)finishMerge()}else if(state==='falling'&&!wasDelivering){mergeAnim.t+=dt;if(mergeAnim.t>=mergeAnim.duration)settle()}for(const p of particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=180*dt}particles=particles.filter(p=>p.life>0)}const snowCanvas=$('snowfall'),snowCtx=snowCanvas.getContext('2d');
// Ambient snow uses its own clock so gusts continue smoothly between swipes.
const weather = {age:0, intensity:.34, target:.34, remaining:8, fuller:false, cover:.10};
const snowflakes = Array.from({length:88}, (_, i) => {
 const depth=Math.random(), phase=Math.random()*Math.PI*2;
 return {x:Math.random(), y:Math.random(), depth, phase, threshold:i/88,
  speed:9+depth*depth*33, size:.65+depth*depth*2.2, crystal:i%9===0};
});
function updateWeather(dt){
 if(reducedMotion || state==='intro')return;
 weather.age+=dt;
 weather.remaining-=dt;
 if(weather.remaining<=0){
  weather.fuller=!weather.fuller;
  weather.target=weather.fuller?.65+Math.random()*.33:.13+Math.random()*.24;
  weather.remaining=10+Math.random()*15;
 }
 weather.intensity+=(weather.target-weather.intensity)*(1-Math.exp(-dt/3.3));
 const dust=Math.min(.95,Math.max(.07,(weather.intensity-.18)*1.32));
 weather.cover+=(dust-weather.cover)*(1-Math.exp(-dt/(dust>weather.cover?9:17)));
}
// A shallow bank tapers into the exposed timber. Draw in the surface's own coordinates.
function drawSnowLip(x,y,width,depth,seed){
 const mass=reducedMotion?.28:weather.cover;
 const thickness=depth*mass;
 if(thickness<.18)return;
 const spread=width*(.4+.6*mass), left=x+(width-spread)*(.5+.32*Math.sin(seed*2.7));
 ctx.save();ctx.translate(left,y);
 ctx.fillStyle=grad(0,-thickness,0,1,[[0,'#fffffa'],[.55,'#e6f2f5'],[1,'#a9c5d4']]);
 ctx.beginPath();ctx.moveTo(0,0);
 ctx.bezierCurveTo(spread*.13,0,spread*.12,-thickness*.78,spread*.34,-thickness*.69);
 ctx.bezierCurveTo(spread*.56,-thickness*.56,spread*.6,-thickness*1.35,spread*.79,-thickness*.57);
 ctx.quadraticCurveTo(spread*.92,-thickness*.15,spread,0);
 ctx.quadraticCurveTo(spread*.57,Math.min(.9,thickness*.26),0,0);
 ctx.fill();ctx.restore();
}
function drawAmbientFlakes(dt){
 const t=weather.age, amount=.12+.87*weather.intensity;
 const wind=5+10*Math.sin(t*.105)+5*Math.sin(t*.231+.8);
 for(const f of snowflakes){
  f.y=(f.y+dt*f.speed/(H+20))%1;
  f.x=(f.x+1+dt*(wind*(.4+f.depth)+Math.sin(t*.6+f.phase)*5)/(W+24))%1;
  const strength=Math.max(0,Math.min(1,(amount-f.threshold)*9));
  if(!strength)continue;
  const x=f.x*(W+24)-12+Math.sin(t*.45+f.phase)*3,y=f.y*(H+20)-10;
  const inside=x>=rect.x && x<=rect.x+rect.cell*N && y>=rect.y && y<=rect.y+rect.cell*N;
  const alpha=strength*(.23+.46*f.depth)*(inside?.32:1);
  snowCtx.globalAlpha=alpha;
  snowCtx.fillStyle=f.depth>.72?'#fff9e8':'#e9f6ff';
  snowCtx.beginPath();snowCtx.arc(x,y,f.size*(inside?.73:1),0,Math.PI*2);snowCtx.fill();
  if(!f.crystal)continue;
  // A few turning crystals briefly catch the workshop light.
  const glint=Math.max(0,(Math.sin(t*(.69+.3*f.depth)+f.phase)-.81)/.19);
  if(!glint)continue;
  const r=(1.7+f.size)*glint*(inside?.8:1);
  snowCtx.globalAlpha=alpha*glint;snowCtx.fillStyle='#fff7d4';
  snowCtx.beginPath();snowCtx.moveTo(x,y-r*1.6);snowCtx.quadraticCurveTo(x+.3,y-.4,x+r,y);
  snowCtx.quadraticCurveTo(x+.3,y+.4,x,y+r*1.6);snowCtx.quadraticCurveTo(x-.3,y+.4,x-r,y);
  snowCtx.quadraticCurveTo(x-.3,y-.4,x,y-r*1.6);snowCtx.fill();
 }
 snowCtx.globalAlpha=1;
}
function drawSnowfall(dt){if(snowCanvas.width!==canvas.width||snowCanvas.height!==canvas.height){snowCanvas.width=canvas.width;snowCanvas.height=canvas.height}snowCtx.setTransform(snowCanvas.width/W,0,0,snowCanvas.height/H,0,0);snowCtx.clearRect(0,0,W,H);for(const p of particles){if(!p.snowSplat)continue;snowCtx.save();snowCtx.globalAlpha=Math.min(1,p.life*2.5);snowCtx.fillStyle=p.color;snowCtx.beginPath();snowCtx.ellipse(p.x,p.y,p.r,p.r*.8,0,0,Math.PI*2);snowCtx.fill();snowCtx.fillStyle='#fff';snowCtx.beginPath();snowCtx.ellipse(p.x-p.r*.22,p.y-p.r*.27,p.r*.5,p.r*.3,0,0,Math.PI*2);snowCtx.fill();snowCtx.restore()}drawLandingSnow();if(state==='intro'||reducedMotion)return;
 drawAmbientFlakes(dt);
 for(const p of chuteSnow){snowCtx.save();snowCtx.globalAlpha=Math.min(.8,p.life/.5);if(p.soft){const g=snowCtx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.size*2.3);g.addColorStop(0,'#fbfdffbb');g.addColorStop(1,'#f2f8ff00');snowCtx.fillStyle=g;snowCtx.fillRect(p.x-p.size*2.3,p.y-p.size*2.3,p.size*4.6,p.size*4.6)}else{snowCtx.fillStyle='#f4f9ff';snowCtx.beginPath();snowCtx.ellipse(p.x,p.y,p.size,p.size*.72,p.phase,0,Math.PI*2);snowCtx.fill()}snowCtx.restore()}
}
function frame(now){const elapsed=previous?Math.min(.25,Math.max(0,(now-previous)/1000||0)):0,dt=Math.min(elapsed,.035);previous=now;updateWeather(dt);updateSceneReveal(dt);updateLandingSnow(dt);updateNameCameo(dt);updateMusic(dt);update(dt,elapsed);draw();drawGnome('bottomFront');drawGnome();drawHeartFlights();drawGnomeLabels();drawUnlockCard();drawNameCameo();drawSnowfall(dt);drawLooseSnow();requestAnimationFrame(frame)}const sceneDoor=document.querySelector('.doorLeaf');if(sceneDoor&&typeof getComputedStyle==='function'){const image=new Image();image.onload=image.onerror=()=>sceneDoorReady=true;image.src=getComputedStyle(sceneDoor).backgroundImage.slice(5,-2)}else sceneDoorReady=true;document.fonts?.ready.then(()=>sceneFontReady=true,()=>sceneFontReady=true);resize();cells=Array.from({length:N*N},(_,id)=>activeCell(id)?newValue():0);next=Array.from({length:3},newValue);$('app').classList.add('attract');$('best').textContent=friendTarget?(score>friendTarget?'CHALLENGE WON':'TO BEAT '+friendTarget.toLocaleString()):'BEST '+best;loadHeartProgress();requestAnimationFrame(frame);startMusic();
window.giftNextDebug={startPaperRoll,updatePaperRoll,drawPaperRoll,tornPaperHoles,paperCellReveal,getPaperRoll:()=>paperRoll,gnomeDifficulty,nextGnomeWait,paperPatch,drawPaperCover,getCoverMaterials:()=>[...coverMaterials],setCoverMaterial:(id,type)=>coverMaterials[id]=type,difficultyCushion,concealedPiece,unlockCardLayout,dismissUnlockFromPage,knownPiece,setupDiscoveries,discoverPiece,discoveryRequired,unlockCardActive,closeUnlockCard,drawUnlockCard,getUnlocks:()=>({pieces:unlockedPieces,powers:[...unlockedPowers],covers:{...discoveryCovers},cards:[...unlockCards]}),resetUnlocks:()=>{unlockedPieces=2;unlockedPowers=new Set();unlockCards=[];discoveryCovers={}},unlockAll:()=>{unlockedPieces=7;unlockedPowers=new Set([101,102,103]);unlockCards=[];discoveryCovers={}},fullGnomeFrames,drawCaughtGnome,caughtGnomePose,woodCoverHoles,landingPose,giftFlight,objectiveMode,targetRemaining,get:()=>({movesLeft,timed:timedLevel(),objective:objectiveCopy(),obstacles:obstacleCount()}),earnedSpecial,moveBudget};window.giftMergeDebug=()=>({state,score,best,merges,highest,stage,packed,delivered,playerName,playerId,order:giftName(orderTier()),cells:[...cells],next:[...next],match:findMatch(),canUndo:!!snapshot});
})();
