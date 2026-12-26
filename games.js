'use strict';
const $ = q => document.querySelector(q);
const stage = $('#stage'), inside = $('#inside');
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const primary = text => `<button class="primary">${text} ${icon('arrow')}</button>`;
const demo = '<div class="micro">Concept only · Rewards have no cash or retail value.</div>';
const quiet = matchMedia('(prefers-reduced-motion: reduce)');
let cleanup = () => {};
let panel;
function bind(selector, handler, focus=false) {
  const b = $(selector);
  b.onclick=handler;
  if(focus) b.focus({preventScroll:true});
}
function display(html) {
  panel.innerHTML=html;
  stage.scrollTop=0;
}
function openGame(game) {
  stage.className=game;
  inside.className='';
  inside.innerHTML=`<div class="feature"><div class="brand">${game==='orelle'?'ORÉLLE':game==='stryde'?'STRYDE':'morro'}</div></div><section class="panel" aria-live="polite" aria-atomic="true"></section>`;
  panel=$('.panel');
  stage.showModal();
  if(game==='orelle') wheelGame();
  if(game==='stryde') raceGame();
  if(game==='morro') coffeeGame();
}
document.querySelectorAll('.card').forEach(card=>card.onclick=()=>openGame(card.dataset.game));
bind('.close',()=>stage.close());
stage.addEventListener('click',e=>{
  if(e.target!==stage)return;
  const b=stage.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom) stage.close();
});
stage.addEventListener('close',()=>{
  cleanup();
  cleanup=()=>{};
  inside.replaceChildren();
});
bind('#promo',()=>{
  stage.className='ad';
  inside.innerHTML='<video id="game-title" aria-label="Stryde Rapid Reflex vertical advert, silent" controls playsinline autoplay muted src="assets/stryde.mp4"></video>';
  stage.showModal();
  const ad=$('video');
  cleanup=()=>ad.pause();
});
function wheelGame(){
  const prizes=[
    ['15% off','15% off','Choose any full-size Orélle fragrance.','PETAL15'],
    ['Mini','Travel spray','Take 10 ml of Rose Veil wherever you go.','VEIL10'],
    ['Duo','Sample duo','Try Peony Silk and Amber Bloom side by side.','DUO02'],
    ['20% off','20% off','Pick a favourite from the floral collection.','ROSE20'],
    ['Gift','Silk pouch','A raspberry silk pouch for your travel spray.','SILK01'],
    ['10% off','10% off','Explore the new collection of perfume oils.','BLOOM10'],
    ['Trio','Discovery set','Three miniature scents, from fresh rose to warm amber.','TRIO03'],
    ['Deluxe','Deluxe set','Rose Veil eau de parfum with a matching travel spray.','DELUXE']
  ];
  let spin;
  const slices=prizes.map(([text],i)=>`<g transform="rotate(${i*45} 180 180)">
    <path d="M180 180L117.24 28.48A164 164 0 0 1 242.76 28.48Z" fill="${['#8d2146','#ffeadc','#c9506e','#ffcfcb'][i%4]}" stroke="#f8cf87" stroke-width="1.4"/>
    <text x="180" y="76" text-anchor="middle" fill="${i%2?'#68142b':'#fff7ed'}" font-family="Georgia" font-weight="bold" font-size="19">${text}</text>
    <path d="M180 90q1 11 8 12-7 0-8 12-1-12-8-12 7-1 8-12" fill="#ffe198" />
    <circle cx="180" cy="11" r="3.3" fill="#ffefcc"/>
    </g>`).join('');
  function start(){
    display(`<h2 id="game-title">Petal Spin</h2><p>Spin the wheel to reveal your fragrance gift.</p>
    <div class="rotor"><svg role="img" aria-label="Eight prizes including samples, discounts and a deluxe set" viewBox="0 0 360 360">
    <defs><linearGradient id="gold" x2="1" y2="1"><stop stop-color="#b16d27"/><stop offset=".3" stop-color="#ffecba"/><stop offset=".7" stop-color="#b5702c"/><stop offset="1" stop-color="#ffdaa0"/></linearGradient></defs>
    <circle cx="180" cy="180" r="175" fill="url(#gold)"/>${slices}
    <circle cx="180" cy="180" r="37" fill="url(#gold)"/><circle cx="180" cy="180" r="32" fill="#fff2e9"/>
    <text x="180" y="193" font-family="Georgia" font-size="40" fill="#802140" text-anchor="middle">O</text></svg></div>
    ${primary('Spin the wheel')}${demo}`);
    bind('.primary',()=>{
      const chosen=Math.floor(Math.random()*prizes.length);
      const button=$('.primary');
      button.textContent='Spinning…';
      button.disabled=true;
      spin=$('.rotor svg').animate([{transform:'rotate(0deg)'},{transform:`rotate(${1800-45*chosen}deg)`}],{duration:quiet.matches?100:3400,easing:'cubic-bezier(.14,.67,.09,1)',fill:'forwards'});
      spin.onfinish=()=>{
        const [,name,details,code]=prizes[chosen];
        display(`<div class="result"><span class="medal" aria-hidden="true">✧</span><div class="label">Your Orélle gift</div>
        <h2 id="game-title">${name}</h2><p>${details}</p><div class="offer">Demo code · ${code}</div>
        ${primary('Spin again')}${demo}</div>`);
        for(let i=0;i<22;i++){
          const petal=document.createElement('i');
          petal.className='petal';
          petal.style.cssText=`left:${Math.random()*88}%;animation-delay:${Math.random()*.8}s;animation-duration:${1.8+Math.random()*1.3}s`;
          $('.feature').append(petal);
          petal.onanimationend=()=>petal.remove();
        }
        bind('.primary',start,true);
      };
    },true);
  }
  cleanup=()=>spin?.cancel();
  start();
}
const scoreKey='vela-stryde-times-v1';
let historyMs=[];
try{
  historyMs=JSON.parse(localStorage.getItem(scoreKey)||'[]').filter(n=>Number.isSafeInteger(n)&&n>=0).slice(0,5);
}catch{}
function raceGame(){
  let times=[],timer,signal,moment,mode;
  function intro(){
    inside.className='';
    display(`<div class="label">Stryde running club</div><h2 id="game-title">Rapid Reflex</h2>
    <p>Tap when the track turns lime and says GO. Three rounds, one average. Can you beat 300 ms?</p>
    ${primary('Start challenge')}<button class="secondary">Local leaderboard</button>
    <div class="micro">Tap the track or use the space bar.</div>`);
    bind('.primary',start,true);
    bind('.secondary',board);
  }
  function board(){
    display(`<div class="label">This device · Best five averages</div><h2 id="game-title">Leaderboard</h2>
    ${historyMs.length?`<ol class="scores">${historyMs.map((ms,i)=>`<li><span>Run #${i+1}</span><strong>${ms} ms</strong></li>`).join('')}</ol>`:'<p>Complete three rounds to set the first time.</p>'}
    ${primary('Start challenge')}<button class="secondary">How to play</button>`);
    bind('.primary',start,true);
    bind('.secondary',intro);
  }
  function start(){
    inside.className='timed';
    times=[];
    display(`<div id="game-title" class="label">Rapid Reflex · Three rounds</div><div class="rounds"></div>
      <button id="target"><b></b><span></span></button><div class="micro">Tap or press space when you see GO.</div>`);
    const target=$('#target');
    target.focus({preventScroll:true});
    target.onpointerdown=e=>{if(e.isPrimary&&e.button===0){e.preventDefault();hit()}};
    target.onkeydown=e=>{if(['Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)hit()}};
    target.onclick=e=>{if(e.detail===0)hit()};
    wait();
  }
  function paint(state,title,sub){
    mode=state;
    const t=$('#target');
    t.className=state;
    t.querySelector('b').textContent=title;
    t.querySelector('span').textContent=sub;
  }
  function rounds(){
    $('.rounds').innerHTML=[0,1,2].map(i=>`<span class="${times.length===i?'current':''}">${i<times.length?times[i]+' ms':'Run '+(i+1)}</span>`).join('');
  }
  function wait(){
    rounds();
    paint('wait','Hold…','Wait for the signal');
    timer=setTimeout(()=>{
      signal=requestAnimationFrame(()=>{
        paint('go','GO!','Tap now');
        moment=performance.now();
      });
    },1250+Math.random()*2300);
  }
  function hit(){
    if(mode==='wait'){
      clearTimeout(timer);
      cancelAnimationFrame(signal);
      paint('early','Too soon','Tap to retry this round');
    }else if(mode==='early'||mode==='hit'){
      wait();
    }else if(mode==='go'){
      const ms=Math.round(performance.now()-moment);
      times.push(ms);
      rounds();
      if(times.length===3){mode='finished';finish()}
      else paint('hit',ms+' ms','Tap for the next round');
    }
  }
  function finish(){
    const avg=Math.round(times.reduce((a,b)=>a+b)/3);
    const best=!historyMs.length||avg<historyMs[0];
    historyMs=[...historyMs,avg].sort((a,b)=>a-b).slice(0,5);
    try{localStorage.setItem(scoreKey,JSON.stringify(historyMs))}catch{}
    inside.className='';
    display(`<div class="label">${best?'Personal best':'Your average'}</div>
    <h2 id="game-title">${avg} ms</h2><div class="rounds"></div>
    <p>${avg<300?'Sub-300 club! You beat the target.':'Aim for under 300 ms next time.'}</p>
    <div class="offer">${avg<300?'20% off · FAST20':'10% off · RUN10'}</div>${demo}
    ${primary('Run again')}<button class="secondary">Local leaderboard</button>`);
    rounds();
    bind('.primary',start,true);
    bind('.secondary',board);
  }
  function pause(){
    if(document.hidden&&['wait','go'].includes(mode)){
      clearTimeout(timer);cancelAnimationFrame(signal);
      paint('early','Paused','Tap to retry this round');
    }
  }
  document.addEventListener('visibilitychange',pause);
  cleanup=()=>{clearTimeout(timer);cancelAnimationFrame(signal);document.removeEventListener('visibilitychange',pause)};
  intro();
}

const blends=[
  ['Midnight Cold Brew','A double espresso over ice with dark chocolate notes and a crisp finish.','DARK15'],
  ['Golden Oat Latte','Silky oat milk, caramel and a ribbon of espresso over ice.','GOLD15'],
  ['Cloud Vanilla','Vanilla cold foam floats above a mellow iced milk coffee.','CLOUD15'],
  ['Orange Espresso','A bright espresso tonic with bitter orange, ice and a citrus twist.','ZEST15']
];
const steps=[
  ['What’s your ideal morning?', ['Straight into a run','A long, slow breakfast','Exploring a new city'], [0,2,3]],
  ['Pick a treat for the road.', ['Dark chocolate','Salted caramel','Lemon tart'],[0,1,3]],
  ['How do you like your coffee?', ['Strong and clean','Smooth and creamy','Light and frothy'],[0,1,2]]
];
function coffeeGame(){
  const answers=[];
  const feature=$('.feature');
  feature.insertAdjacentHTML('beforeend',`<canvas id="cup" aria-label="Rotate your 3D drink by dragging or using the left and right arrow keys" tabindex="0"></canvas>
  <button class="rotate" aria-label="Rotate cup"><svg viewBox="0 0 24 24"><path d="M7 7C-1 9-1 17 12 17c12 0 14-7 5-10M9 14l3 3-3 3"/></svg> Drag to rotate</button>`);
  let model,disposed=false,current=1;
  const canvas=$('#cup');
  function change(id){
    current=id;
    model?.flavour(id);
    if(!feature.contains(canvas))return;
    canvas.setAttribute('aria-label',blends[id][0]+'. Drag or use the left and right arrow keys to rotate.');
  }
  function fallback(){
    feature.querySelector('.rotate')?.remove();
    canvas.remove();
    feature.style.background='center 53% / cover url(assets/morro.webp)';
  }
  async function renderDrink(){
    try{
      if(!window.createCup){
        await new Promise((resolve,reject)=>{
          const script=document.createElement('script');
          script.src='cup.js';
          script.onload=resolve;
          script.onerror=reject;
          document.head.append(script);
        });
      }
      await document.fonts.load('36px Fred');
      if(disposed)return;
      model=window.createCup(canvas,quiet.matches);
      change(current);
      $('.rotate').onclick=()=>model.turn();
    }catch{if(!disposed)fallback()}
  }
  function intro(){
    answers.length=0;
    change(1);
    display(`<div class="label">Morro coffee club</div><h2 id="game-title">Brew Match</h2>
    <p>Find your signature iced coffee in three quick questions. Choose your morning, your treat and your favourite texture.</p>
    ${primary('Find my brew')}${demo}`);
    bind('.primary',question,true);
  }
  function match(){
    const votes=[0,0,0,0];
    answers.forEach((choice,i)=>votes[steps[i][2][choice]]+=[1,1.2,1.4][i]);
    return votes.indexOf(Math.max(...votes));
  }
  function question(){
    if(answers.length===steps.length)return result();
    const [q,options]=steps[answers.length];
    display(`<div class="label">Question ${answers.length+1} of 3</div>
      <div class="progress"><div style="width:${(answers.length+1)*100/3}%"></div></div>
      <h2 class="question" id="game-title">${q}</h2>
      ${options.map(answer=>`<button class="option">${answer} ${icon('arrow')}</button>`).join('')}
      <button class="secondary">Back</button>`);
    panel.querySelectorAll('.option').forEach((b,i)=>b.onclick=()=>{
      answers.push(i);
      change(match());
      question();
    });
    $('.option').focus({preventScroll:true});
    bind('.secondary',()=>{
      if(!answers.length)return intro();
      answers.pop();
      change(answers.length?match():1);
      question();
    });
  }
  function result(){
    const [name,recipe,code]=blends[match()];
    display(`<div class="result"><div class="label">Your Morro match</div><h2 id="game-title">${name}</h2><p>${recipe}</p>
      <div class="offer">15% off your first cup · ${code}</div>${demo}
      ${primary('Try again')}</div>`);
    bind('.primary',intro,true);
  }
  cleanup=()=>{disposed=true;model?.dispose()};
  intro();
  renderDrink();
}



const film=$('#film'), processFilm=$('#process-video');
let requestNumber=0;
const chapters=Array.from(document.querySelectorAll('.chapters button'));
function setupPlayer(video,button,other){
  const label=button.getAttribute('aria-label');
  let pending;
  button.hidden=false;
  video.controls=false;
  async function playFrom(time){
    const myRequest=++requestNumber;
    other.pause();
    if(/^https?:/.test(video.src)){
      // A browser-local URL supports seeking even on hosts without byte ranges.
      button.setAttribute('aria-busy','true');
      button.setAttribute('aria-label','Loading video');
      button.disabled=true;
      try{
        pending ||= fetch(video.src).then(async r=>{
          if(!r.ok)throw Error('Video unavailable');
          const bytes=await r.arrayBuffer();
          video.src=URL.createObjectURL(new Blob([bytes],{type:'video/mp4'}));
        });
        await pending;
      }catch{pending=null}
      button.removeAttribute('aria-busy');
      button.setAttribute('aria-label',label);
      button.disabled=false;
    }
    if(stage.open||myRequest!==requestNumber)return;
    button.hidden=true;
    video.controls=true;
    if(time!==undefined)video.currentTime=time;
    video.focus({preventScroll:true});
    try{await video.play()}catch{video.controls=true}
  }
  button.onclick=()=>playFrom(0);
  video.addEventListener('play',()=>other.pause());
  video.addEventListener('ended',()=>{
    video.controls=false;
    button.hidden=false;
  });
  return playFrom;
}
setupPlayer(film,$('#play-film'),processFilm);
const playStep=setupPlayer(processFilm,$('#play-process'),film);
chapters.forEach(ch=>ch.onclick=()=>playStep(Number(ch.dataset.time)));
processFilm.addEventListener('timeupdate',()=>{
  const now=processFilm.currentTime;
  chapters.forEach((el,i)=>el.setAttribute('aria-current',String(now>=+el.dataset.time && (!chapters[i+1]||now<+chapters[i+1].dataset.time))));
});
document.querySelectorAll('.card,#promo').forEach(el=>el.addEventListener('click',()=>{
  requestNumber++;
  film.pause();
  processFilm.pause();
}));
