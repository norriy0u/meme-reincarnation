// ─── BG COLLAGE ──────────────────────────────────────────────────────────────
const BG_EMOJIS = ['😂','🐸','😎','🤔','😭','🔥','💀','🙈','😤','🤯','🙄','😩','🤡','👀','🥴'];
const bgCol = document.getElementById('bg-collage');
for(let i=0;i<80;i++){
  const d=document.createElement('div');
  d.className='bg-tile';
  d.style.transform=`rotate(${(Math.random()*6-3)}deg)`;
  d.textContent=BG_EMOJIS[i%BG_EMOJIS.length];
  bgCol.appendChild(d);
}

// ─── COUNTER ─────────────────────────────────────────────────────────────────
let pastLives = parseInt(localStorage.getItem('meme_lives')||'0');
document.getElementById('counter').textContent = pastLives;

// ─── STATE ───────────────────────────────────────────────────────────────────
let stream=null, snapped=false, snapDataURL=null, exprFallback=null;
let lastResult=null, lastMemeCanvas=null;

// ─── AUDIO ───────────────────────────────────────────────────────────────────
let aCtx;
function getACtx(){if(!aCtx)aCtx=new(window.AudioContext||window.webkitAudioContext)();return aCtx;}
function playArpeggio(){
  const ctx=getACtx();
  [261.6,329.6,392,523.2].forEach((f,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type='sine';o.frequency.value=f;
    g.gain.setValueAtTime(0.25,ctx.currentTime+i*0.07);
    g.gain.exponentialRampToValueAtTime(0.01,ctx.currentTime+i*0.07+0.1);
    o.connect(g);g.connect(ctx.destination);
    o.start(ctx.currentTime+i*0.07);o.stop(ctx.currentTime+i*0.07+0.15);
  });
}
function playShutter(){
  const ctx=getACtx();
  const buf=ctx.createBuffer(1,ctx.sampleRate*0.02,ctx.sampleRate);
  const d=buf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const src=ctx.createBufferSource(),flt=ctx.createBiquadFilter(),g=ctx.createGain();
  flt.type='highpass';flt.frequency.value=3000;
  g.gain.setValueAtTime(0.4,ctx.currentTime);g.gain.exponentialRampToValueAtTime(0.01,ctx.currentTime+0.02);
  src.buffer=buf;src.connect(flt);flt.connect(g);g.connect(ctx.destination);src.start();
}
function playReveal(){
  const ctx=getACtx();
  [440,370,294].forEach((f,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type='sine';o.frequency.value=f;
    g.gain.setValueAtTime(0.2,ctx.currentTime+i*0.12);
    g.gain.exponentialRampToValueAtTime(0.01,ctx.currentTime+i*0.12+0.12);
    o.connect(g);g.connect(ctx.destination);
    o.start(ctx.currentTime+i*0.12);o.stop(ctx.currentTime+i*0.12+0.15);
  });
}
function playCash(){
  const ctx=getACtx();
  [523,659,784,1047].forEach((f,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain();
    o.type='triangle';o.frequency.value=f;
    g.gain.setValueAtTime(0.2,ctx.currentTime+i*0.06);
    g.gain.exponentialRampToValueAtTime(0.01,ctx.currentTime+i*0.06+0.08);
    o.connect(g);g.connect(ctx.destination);
    o.start(ctx.currentTime+i*0.06);o.stop(ctx.currentTime+i*0.06+0.1);
  });
}

// ─── WEBCAM ───────────────────────────────────────────────────────────────────
const video = document.getElementById('video');
async function startCam(){
  try{
    stream = await navigator.mediaDevices.getUserMedia({video:{width:480,height:480,facingMode:'user'},audio:false});
    video.srcObject=stream;
    video.style.display='block';
    document.getElementById('btnSnap').style.display='inline-block';
  } catch(e){
    video.style.display='none';
    document.getElementById('expr-picker').style.display='block';
    document.getElementById('btnSnap').style.display='none';
  }
}
startCam();

// ─── COUNTDOWN + SNAP ────────────────────────────────────────────────────────
document.getElementById('btnSnap').addEventListener('click',()=>{
  if(snapped){doAnalyze();return;}
  const overlay=document.getElementById('countdown-overlay');
  const flash=document.getElementById('flash');
  let n=3;
  overlay.style.opacity='1';
  overlay.textContent=n;
  const iv=setInterval(()=>{
    n--;
    if(n>0){overlay.textContent=n;}
    else{
      clearInterval(iv);
      overlay.style.opacity='0';
      // Flash
      flash.style.opacity='1';
      setTimeout(()=>flash.style.opacity='0',150);
      playShutter();
      // Snap
      const sc=document.getElementById('snapCanvas');
      sc.width=480;sc.height=480;
      const cx=sc.getContext('2d');
      cx.drawImage(video,0,0,480,480);
      sc.style.display='block';
      video.style.display='none';
      snapDataURL=sc.toDataURL('image/jpeg',0.7);
      snapped=true;
      document.getElementById('btnSnap').textContent='🪄 FIND MY MEME PAST LIFE';
      document.getElementById('btnRetake').style.display='inline-block';
    }
  },1000);
});

document.getElementById('btnRetake').addEventListener('click',()=>{
  snapped=false;snapDataURL=null;
  document.getElementById('snapCanvas').style.display='none';
  video.style.display='block';
  document.getElementById('btnSnap').textContent='📸 SNAP YOUR FATE';
  document.getElementById('btnRetake').style.display='none';
  document.getElementById('result').style.display='none';
});

// ─── EXPRESSION FALLBACK ─────────────────────────────────────────────────────
document.querySelectorAll('.expr-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    document.querySelectorAll('.expr-btn').forEach(b=>b.classList.remove('selected'));
    btn.classList.add('selected');
    exprFallback=btn.dataset.expr;
    document.getElementById('btnAnalyzeExpr').disabled=false;
  });
});
document.getElementById('btnAnalyzeExpr').addEventListener('click',()=>doAnalyze());

// ─── TYPEWRITER ───────────────────────────────────────────────────────────────
const phrases=['Consulting the ancient meme archives...','Analyzing your dank energy...','Cross-referencing with Reddit...','Decoding your chaos frequency...','Invoking the meme gods...'];
let twIdx=0,twTimer;
function startTypewriter(){
  const el=document.getElementById('tw-text');
  clearInterval(twTimer);
  function next(){el.textContent='';let i=0;const phrase=phrases[twIdx%phrases.length];twIdx++;twTimer=setInterval(()=>{el.textContent+=phrase[i++];if(i>=phrase.length){clearInterval(twTimer);setTimeout(next,800);}},40);}
  next();
}

// ─── AI CALL ──────────────────────────────────────────────────────────────────
async function doAnalyze(){
  document.getElementById('loading').style.display='block';
  document.getElementById('result').style.display='none';
  startTypewriter();

  const exprDesc = exprFallback || 'neutral face with a hint of chaos';
  const prompt=`You are an expert meme analyst. Analyze this person's expression: "${exprDesc}". Match them to the BEST meme template and write hilarious captions. Reply ONLY valid JSON: {"expression":"3 word facial expression","mood":"one word mood","memeTemplate":"pick ONE from: Drake Approving|Distracted Boyfriend|This Is Fine Dog|Surprised Pikachu|Crying Michael Jordan|Woman Yelling at Cat|Expanding Brain|Two Buttons|Gru Plan|Hide the Pain Harold|Mocking SpongeBob|Bernie Sanders Mittens|Doge|They're The Same Picture|Always Has Been","caption":{"top":"TOP TEXT MAX 8 WORDS ALL CAPS","bottom":"BOTTOM TEXT MAX 8 WORDS ALL CAPS PUNCHLINE"},"whyThisTemplate":"one sentence explanation","pastLifeTitle":"their meme past life title like The Relatable Overthinker","matchScore":85}`;

  let data;
  try{
    const res=await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}`);
    const text=await res.text();
    const match=text.match(/\{[\s\S]*\}/);
    data=JSON.parse(match?match[0]:text);
    if(!data.memeTemplate) throw new Error('bad response');
  }catch(e){
    // Fallback
    const templates=['Drake Approving','Surprised Pikachu','Doge','Hide the Pain Harold','This Is Fine Dog'];
    data={
      expression:'chillingly chaotic energy',mood:'unhinged',
      memeTemplate:templates[Math.floor(Math.random()*templates.length)],
      caption:{top:'WHEN THE AI TRIES TO ANALYZE YOU',bottom:'BUT YOU\'RE ALREADY A MEME'},
      whyThisTemplate:'Your face radiates pure internet energy.',
      pastLifeTitle:'The Unclassifiable Chaos Agent',matchScore:Math.floor(Math.random()*30+70)
    };
  }

  clearInterval(twTimer);
  lastResult=data;
  document.getElementById('loading').style.display='none';
  renderResult(data);
}

// ─── MEME TEMPLATES (Canvas Drawn) ────────────────────────────────────────────
const TEMPLATES={
  'Drake Approving':      {w:600,h:600,userPos:{x:50,y:280,size:130},textPos:{top:{x:350,y:100},bot:{x:350,y:480}}},
  'Distracted Boyfriend': {w:600,h:400,userPos:{x:300,y:60,size:120},textPos:{top:{x:80,y:200},bot:{x:480,y:200}}},
  'This Is Fine Dog':     {w:600,h:450,userPos:{x:150,y:180,size:140},textPos:{top:{x:300,y:50},bot:{x:300,y:380}}},
  'Surprised Pikachu':    {w:600,h:450,userPos:{x:300,y:180,size:160},textPos:{top:{x:300,y:40},bot:{x:300,y:400}}},
  'Crying Michael Jordan':{w:600,h:500,userPos:{x:300,y:160,size:160},textPos:{top:{x:300,y:40},bot:{x:300,y:440}}},
  'Woman Yelling at Cat': {w:600,h:400,userPos:{x:480,y:100,size:120},textPos:{top:{x:150,y:50},bot:{x:150,y:330}}},
  'Expanding Brain':      {w:600,h:800,userPos:{x:480,y:560,size:100},textPos:{top:{x:220,y:100},bot:{x:220,y:700}}},
  'Two Buttons':          {w:600,h:500,userPos:{x:300,y:200,size:150},textPos:{top:{x:150,y:60},bot:{x:450,y:60}}},
  'Gru Plan':             {w:600,h:800,userPos:{x:300,y:400,size:120},textPos:{top:{x:300,y:80},bot:{x:300,y:680}}},
  'Hide the Pain Harold': {w:600,h:450,userPos:{x:300,y:140,size:170},textPos:{top:{x:300,y:40},bot:{x:300,y:400}}},
  'Mocking SpongeBob':    {w:600,h:450,userPos:{x:300,y:160,size:150},textPos:{top:{x:300,y:40},bot:{x:300,y:400}}},
  'Bernie Sanders Mittens':{w:600,h:500,userPos:{x:300,y:160,size:160},textPos:{top:{x:300,y:40},bot:{x:300,y:440}}},
  'Doge':                 {w:600,h:500,userPos:{x:300,y:160,size:160},textPos:{top:{x:300,y:40},bot:{x:300,y:440}}},
  "They're The Same Picture":{w:600,h:450,userPos:{x:300,y:120,size:150},textPos:{top:{x:300,y:40},bot:{x:300,y:400}}},
  'Always Has Been':      {w:600,h:500,userPos:{x:300,y:160,size:160},textPos:{top:{x:300,y:40},bot:{x:300,y:440}}},
};

const TEMPLATE_COLORS={
  'Drake Approving':['#1a1a2e','#16213e'],
  'Distracted Boyfriend':['#2d1b69','#11998e'],
  'This Is Fine Dog':['#7f4f24','#e9c46a'],
  'Surprised Pikachu':['#fbbf24','#1a1a1a'],
  'Crying Michael Jordan':['#1a1a2e','#2563eb'],
  'Woman Yelling at Cat':['#dc2626','#16a34a'],
  'Expanding Brain':['#1a1a2e','#7c3aed'],
  'Two Buttons':['#7c3aed','#1a1a2e'],
  'Gru Plan':['#334155','#1a1a2e'],
  'Hide the Pain Harold':['#047857','#1a1a2e'],
  'Mocking SpongeBob':['#f59e0b','#1a1a2e'],
  'Bernie Sanders Mittens':['#1e40af','#374151'],
  'Doge':['#d97706','#92400e'],
  "They're The Same Picture":['#6b21a8','#1a1a2e'],
  'Always Has Been':['#0f172a','#1e3a5f'],
};

function drawMemeCanvas(data){
  const mc=document.getElementById('memeCanvas');
  const tmpl=TEMPLATES[data.memeTemplate]||TEMPLATES['Surprised Pikachu'];
  const cols=TEMPLATE_COLORS[data.memeTemplate]||['#1a1a2e','#333'];
  mc.width=600;mc.height=600;
  const mx=mc.getContext('2d');

  // BG gradient
  const grad=mx.createLinearGradient(0,0,0,600);
  grad.addColorStop(0,cols[0]);grad.addColorStop(1,cols[1]);
  mx.fillStyle=grad;mx.fillRect(0,0,600,600);

  // Grid lines (meme texture)
  mx.strokeStyle='rgba(255,255,255,0.05)';mx.lineWidth=1;
  for(let i=0;i<600;i+=40){mx.beginPath();mx.moveTo(i,0);mx.lineTo(i,600);mx.stroke();}
  for(let i=0;i<600;i+=40){mx.beginPath();mx.moveTo(0,i);mx.lineTo(600,i);mx.stroke();}

  // Template label (background watermark)
  mx.font='bold 18px Nunito,sans-serif';
  mx.fillStyle='rgba(255,255,255,0.08)';
  mx.textAlign='center';
  mx.fillText(data.memeTemplate.toUpperCase(),300,580);

  // Draw user selfie if available
  if(snapDataURL){
    const img=new Image();
    img.onload=()=>{
      const up=tmpl.userPos;
      mx.save();
      mx.beginPath();mx.arc(up.x,up.y,up.size/2,0,Math.PI*2);mx.closePath();mx.clip();
      mx.drawImage(img,up.x-up.size/2,up.y-up.size/2,up.size,up.size);
      mx.restore();
      // Glow ring
      mx.beginPath();mx.arc(up.x,up.y,up.size/2+3,0,Math.PI*2);
      mx.strokeStyle='#facc15';mx.lineWidth=4;mx.stroke();
      writeMemeText(mx,data);
      saveToHoF(mc,data);
    };
    img.src=snapDataURL;
  } else {
    // Expression emoji instead
    const up=tmpl.userPos;
    mx.font=`${up.size*0.8}px serif`;
    mx.textAlign='center';
    mx.fillText(getExprEmoji(data.mood),up.x,up.y+up.size*0.3);
    writeMemeText(mx,data);
    saveToHoF(mc,data);
  }
  lastMemeCanvas=mc;
}

function getExprEmoji(mood){
  const m={'happy':'😊','sad':'😢','angry':'😠','confused':'😕','shocked':'😲','dramatic':'😱',
    'unhinged':'🤯','neutral':'😐','anxious':'😰','excited':'🤩'};
  return m[mood?.toLowerCase()]||'😂';
}

function writeMemeText(mx,data){
  mx.textAlign='center';
  // Top text
  if(data.caption?.top){
    drawMemeText(mx,data.caption.top,300,60,520);
  }
  // Bottom text
  if(data.caption?.bottom){
    drawMemeText(mx,data.caption.bottom,300,555,520);
  }
}

function drawMemeText(mx,text,x,y,maxW){
  mx.font='bold 46px Impact,Arial Black,sans-serif';
  mx.textAlign='center';
  // Word wrap
  const words=text.split(' ');
  let lines=[],cur='';
  words.forEach(w=>{
    const test=cur?cur+' '+w:w;
    if(mx.measureText(test).width>maxW&&cur){lines.push(cur);cur=w;}
    else cur=test;
  });
  if(cur)lines.push(cur);
  lines.forEach((line,i)=>{
    const ly=y+(i-(lines.length-1)/2)*52;
    mx.strokeStyle='#000';mx.lineWidth=6;mx.lineJoin='round';mx.strokeText(line,x,ly);
    mx.fillStyle='#fff';mx.fillText(line,x,ly);
  });
}

// ─── RENDER RESULT ────────────────────────────────────────────────────────────
function renderResult(data){
  document.getElementById('pastLifeTitle').textContent=data.pastLifeTitle||'THE INTERNET DWELLER';
  document.getElementById('memeIQ').textContent=data.matchScore||'??';
  document.getElementById('whyText').textContent=`Why: ${data.whyThisTemplate||''}`;

  const badges=document.getElementById('exprBadges');
  badges.innerHTML='';
  const words=(data.expression||'chaotic neutral energy').split(/\s+and\s+|\s+/).slice(0,3);
  words.forEach(w=>{const b=document.createElement('span');b.className='badge';b.textContent=w;badges.appendChild(b);});

  document.getElementById('result').style.display='block';
  playReveal();
  drawMemeCanvas(data);

  // Doge easter egg
  if(data.memeTemplate==='Doge') dogeEasterEgg();

  // Update counter
  pastLives++;
  localStorage.setItem('meme_lives',pastLives);
  document.getElementById('counter').textContent=pastLives;
}

function dogeEasterEgg(){
  const words=['wow','such meme','very face','much chaotic','wow','many vibes','so dank'];
  const cols=['#facc15','#ec4899','#38bdf8','#84cc16','#f97316'];
  for(let i=0;i<15;i++){
    setTimeout(()=>{
      const el=document.createElement('div');el.className='doge-word';
      el.style.cssText=`left:${Math.random()*90}%;top:${Math.random()*80+10}%;color:${cols[i%5]};--r:${Math.random()*30-15}deg;animation-duration:${1.5+Math.random()}s`;
      el.textContent=words[i%words.length];document.body.appendChild(el);
      setTimeout(()=>el.remove(),3000);
    },i*120);
  }
}

// ─── HALL OF FAME ─────────────────────────────────────────────────────────────
function saveToHoF(canvas,data){
  let hof=JSON.parse(localStorage.getItem('meme_hof')||'[]');
  hof.unshift({img:canvas.toDataURL('image/jpeg',0.5),title:data.pastLifeTitle,template:data.memeTemplate});
  if(hof.length>6)hof=hof.slice(0,6);
  localStorage.setItem('meme_hof',JSON.stringify(hof));
  renderHoF();
}

function renderHoF(){
  const hof=JSON.parse(localStorage.getItem('meme_hof')||'[]');
  const grid=document.getElementById('hof-grid');
  const empty=document.getElementById('hof-empty');
  if(!hof.length){empty.style.display='block';grid.innerHTML='';return;}
  empty.style.display='none';
  grid.innerHTML=hof.map((m,i)=>`
    <div class="hof-card">
      <img src="${m.img}" alt="${m.title}">
      <div class="hof-card-title" title="${m.title}">${m.title}</div>
    </div>`).join('');
}
renderHoF();

// ─── BUTTONS ─────────────────────────────────────────────────────────────────
document.getElementById('btnDownload').addEventListener('click',()=>{
  if(!lastMemeCanvas)return;
  playCash();
  const link=document.createElement('a');
  link.download='meme-past-life.png';
  link.href=lastMemeCanvas.toDataURL('image/png');
  link.click();
});

document.getElementById('btnEnhance').addEventListener('click',async()=>{
  if(!lastResult)return;
  const btn=document.getElementById('btnEnhance');
  btn.textContent='🌀 Enhancing...';btn.disabled=true;
  const prompt=`Make this meme caption MUCH funnier and more absurd. Keep it short (max 8 words each). Reply ONLY valid JSON: {"top":"NEW FUNNIER TOP TEXT","bottom":"NEW FUNNIER BOTTOM TEXT"}. Current top: ${lastResult.caption.top} | Current bottom: ${lastResult.caption.bottom} | Template: ${lastResult.memeTemplate}`;
  try{
    const res=await fetch(`https://text.pollinations.ai/${encodeURIComponent(prompt)}`);
    const text=await res.text();
    const match=text.match(/\{[\s\S]*\}/);
    const newCap=JSON.parse(match?match[0]:text);
    if(newCap.top&&newCap.bottom){lastResult.caption=newCap;drawMemeCanvas(lastResult);}
  }catch(e){}
  btn.textContent='🪄 Enhance Caption';btn.disabled=false;
});

document.getElementById('btnReset').addEventListener('click',()=>{
  snapped=false;snapDataURL=null;exprFallback=null;lastResult=null;
  document.getElementById('result').style.display='none';
  document.getElementById('snapCanvas').style.display='none';
  video.style.display='block';
  document.getElementById('btnSnap').textContent='📸 SNAP YOUR FATE';
  document.getElementById('btnRetake').style.display='none';
  document.querySelectorAll('.expr-btn').forEach(b=>b.classList.remove('selected'));
  document.getElementById('btnAnalyzeExpr').disabled=true;
});
