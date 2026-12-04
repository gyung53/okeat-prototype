/* OKEAT 프로토타입 런타임 — Figma 변환 데이터(app-data.js)를 그대로 그려서 프로토타입 연결대로 움직인다 */
window.OK.N['x_tog']=[['ON_CLICK',0,'NODE','NAVIGATE','2308:15149','MOVE_IN',0.3,'LEFT']];
const D=window.OK, W=402, H0=874, TOP=64; let H=H0; /* 상태바 내용은 지우고 높이(64px)만 여백으로 */
const stage=document.getElementById('stage'), phone=document.getElementById('phone');
const EASE='cubic-bezier(.25,.8,.25,1)';
let cur=null, hist=[], timers=[], ovs=[], dragged=false;

/* 휴대폰에서는 가로를 꽉 채우고(좌우 여백 없음) 세로 길이는 화면에 맞춰 늘이거나 줄인다 */
const MOB=matchMedia('(max-width:820px)');
function fit(){const pw=phone.clientWidth, ph=phone.clientHeight;let s,nh=H0;
  if(MOB.matches){s=pw/W;nh=Math.round(ph/s);}else s=Math.min(pw/W, ph/H0);
  const changed=nh!==H;H=nh;stage.style.height=H+'px';stage.style.setProperty('--H',H+'px');
  stage.style.transform=`translate(${(pw-W*s)/2}px,${(ph-H*s)/2}px) scale(${s})`;
  if(changed&&cur)go(cur.dataset.frame,'',0,'',true);}
let rzT;addEventListener('resize',()=>{clearTimeout(rzT);rzT=setTimeout(fit,120);});
/* 세로 길이 차이(d)만큼: 화면 끝까지 닿는 영역은 늘이고, 아래쪽 고정 요소는 아래로 붙인다 */
function adapt(box,base,d){if(!d)return;
  for(const c of box.children){const st=c.style;if(st.transform&&st.transform!=='none')continue;
    const t=parseFloat(st.top),h=parseFloat(st.height);if(isNaN(t)||isNaN(h))continue;
    const bot=t+h;if(bot<base-2-120||bot>base+40)continue;
    if(h>250&&bot>=base-2){st.height=(h+d)+'px';
      /* 화면 전체를 덮는 안내 막: 안의 내용은 가운데 유지 */
      if(t<=-TOP+1&&h>=H0-2){for(const g of c.children){const gt=parseFloat(g.style.top);if(!isNaN(gt))g.style.top=(gt+d/2)+'px';}}
      else if(!c.dataset.sc)adapt(c,h,d);}
    else if(h<=250&&t>=base*0.55)st.top=(t+d)+'px';}}
/* 스크롤이 없는 화면이 휴대폰보다 길면: 아래 고정 바는 그대로 두고 나머지 내용을 비율대로 줄여 한 화면에 담는다 */
function squeeze(box,base,d){if(d>=0)return;
  const kids=[...box.children];let barTop=base;const keep=[];
  const num=(c,k)=>parseFloat(c.style[k]);
  for(const c of kids){const t=num(c,'top'),h=num(c,'height');if(isNaN(t)||isNaN(h))continue;
    if(h<=250&&t>=base*0.55&&t+h>=base-30&&t+h<=base+40&&!c.classList.contains('t')&&/background/.test(c.outerHTML.slice(0,3000))){keep.push(c);barTop=Math.min(barTop,t);}}
  if(!keep.length){box.classList.add('sv');return;} /* 아래 고정 바가 없으면 줄이지 않고 스크롤로 */
  for(const c of keep)c.style.top=(num(c,'top')+d)+'px';
  /* 맨 위 탭(Default/Together 등)은 크기·위치 그대로 */
  let hb=0;const head=[];for(const c of kids){if(keep.includes(c))continue;const t=num(c,'top'),h=num(c,'height');if(t>=-1&&t+h<=72){head.push(c);hb=Math.max(hb,t+h);}}
  const midsAll=kids.filter(c=>!keep.includes(c)&&!head.includes(c));
  const mids=midsAll.filter(c=>!isNaN(num(c,'top'))&&!c.style.transform);
  let need=-d;
  /* 1) 내용과 아래 바 사이 빈 공간부터 사용 */
  const cb=Math.max(hb,...mids.filter(c=>num(c,'top')<barTop).map(c=>num(c,'top')+num(c,'height')));
  const slack=Math.max(0,barTop-16-cb);
  /* 2) 화면 너비를 꽉 채운 지도·사진이 있으면 위아래를 잘라 높이만 줄임(가로는 그대로) */
  const isPic=c=>{const W0=num(c,'width'),H0=num(c,'height');return [...c.querySelectorAll('*')].some(x=>(x.matches('i.v')||/url\(/.test(x.getAttribute('style')||''))&&num(x,'width')>=W0*.9&&num(x,'height')>=H0*.8)&&!c.querySelector('.t p')?.textContent.includes('\n');};
  const big=mids.filter(c=>num(c,'width')>=380&&num(c,'height')>=150&&num(c,'top')>=hb-1&&isPic(c)&&c.querySelectorAll('.t').length<=2).sort((a,b)=>num(b,'height')-num(a,'height'))[0];
  if(need<=slack)return;
  if(big&&need-slack<=num(big,'height')*.4){const h=num(big,'height'),amt=need-slack,t=num(big,'top');big.style.height=(h-amt)+'px';big.style.overflow='hidden';
    (function walk(el,off,done){for(const ch of el.children){const ct=num(ch,'top'),chh=num(ch,'height');if(isNaN(ct))continue;const ab=off+ct;
      let want=done;if(chh>=h*.8)want=amt/2;else if(ab+chh>h*.6)want=amt;
      if(want!==done)ch.style.top=(ct-(want-done))+'px';walk(ch,ab,want);}})(big,0,0);
    for(const c of mids)if(c!==big&&num(c,'top')>=t+h-1)c.style.top=(num(c,'top')-amt)+'px';return;}
  /* 3) 아니면 Figma 화면 비율 그대로 내용 전체를 줄임: 화면 너비 배경은 가로를 꽉 채운 채 세로만, 나머지는 비율대로 */
  const k=Math.max(.6,(barTop+d-hb)/(barTop-hb));
  const w=document.createElement('div');w.className='sq';w.style.cssText=`left:0;top:0;width:${W}px;height:${base}px;`;
  box.insertBefore(w,midsAll[0]||box.firstChild);for(const c of midsAll)w.appendChild(c);fitScale(w,k,hb,0);}
/* 온보딩처럼 스크롤 없이 한 장으로 보여야 하는 화면: 가로는 꽉 채운 채 화면 전체를 비율대로 맞춤
   - 화면 너비를 꽉 채운 배경 도형은 세로로만 줄이고, 나머지(그림·글자·버튼)는 비율 그대로 줄여 가운데 정렬 */
function fitScale(box,k,y0,ox){const num=(c,p)=>parseFloat(c.style[p]);
  for(const c of [...box.children]){const tr=c.style.transform;
    if(tr&&tr.startsWith('matrix(')){const m=tr.slice(7,-1).split(',').map(Number);
      c.style.transform=`matrix(${m[0]*k},${m[1]*k},${m[2]*k},${m[3]*k},${(m[4]+ox-W/2)*k+W/2-ox},${(m[5]-y0)*k+y0})`;continue;}
    const t=num(c,'top'),l=num(c,'left'),w=num(c,'width'),h=num(c,'height');if([t,l,w,h].some(isNaN))continue;
    const full=w>=W-4&&l+ox<=2;
    /* 화면 너비 사진·카메라 영역: 찌그러뜨리지 않고 위아래만 잘라서 높이를 맞춤 */
    if(full&&!c.matches('i.v')&&(c.querySelector('[style*="url(img/"]')||c.querySelector('video'))&&!c.querySelector('.t')){
      const nh=h*k,cut=(h-nh)/2;c.style.top=((t-y0)*k+y0)+'px';c.style.height=nh+'px';c.style.overflow='hidden';
      for(const g of c.children){const gt=parseFloat(g.style.top),gh=parseFloat(g.style.height);if(isNaN(gt))continue;
        if(g.querySelector('[style*="url(img/"]')||/url\(img\//.test(g.getAttribute('style')||''))g.style.top=(gt-cut)+'px';
        else{g.style.top=(((gt+gh/2)-h/2)*k+nh/2-gh/2)+'px';g.style.transformOrigin='50% 50%';g.style.transform=`scale(${k})`;}}continue;}
    if(full&&(c.matches('i.v')||!c.querySelector('.t,[style*="url("],i.v'))){c.style.top=((t-y0)*k+y0)+'px';c.style.transformOrigin='0 0';c.style.transform=`scale(1,${k})`;}
    else if(full){c.style.top=((t-y0)*k+y0)+'px';c.style.height=(h*k)+'px';fitScale(c,k,0,ox+l);}
    else if(l+ox<=1){c.style.top=((t-y0)*k+y0)+'px';c.style.transformOrigin='0 0';c.style.transform=`scale(${k})`;}  /* 왼쪽 끝에 붙은 요소는 끝에 붙인 채 */
    else if(l+ox+w>=W-1){c.style.top=((t-y0)*k+y0)+'px';c.style.transformOrigin='100% 0';c.style.transform=`scale(${k})`;} /* 오른쪽 끝도 */
    else{c.style.top=((t-y0)*k+y0)+'px';c.style.left=((l+ox+w/2-W/2)*k+W/2-w/2-ox)+'px';c.style.transformOrigin='50% 0';c.style.transform=`scale(${k})`;}}}
/* 눌러야 다음으로 가는 곳: 통통 튀는 손가락 + 퍼지는 링으로 '여기를 눌러요' 표시 */
function tapHint(scr,sel){const t=scr.querySelector(sel);if(!t)return;const b=scr.querySelector(':scope>.body');
  const r=t.getBoundingClientRect(),sr=stage.getBoundingClientRect(),k=sr.width/W,br=b.getBoundingClientRect();
  const cx=(r.left-br.left)/k+r.width/k*.5,cy=(r.top-br.top)/k+r.height/k*.5;
  const L=document.createElement('div');L.style.cssText=`left:${cx}px;top:${cy}px;width:0;height:0;pointer-events:none;z-index:40`;b.appendChild(L);
  for(let i=0;i<2;i++){const ring=document.createElement('div');ring.style.cssText='left:-34px;top:-34px;width:68px;height:68px;border-radius:50%;border:3px solid #ff5f00';L.appendChild(ring);
    ring.animate([{transform:'scale(.4)',opacity:0},{transform:'scale(.6)',opacity:.9,offset:.15},{transform:'scale(1.6)',opacity:0}],{duration:1600,delay:i*800+600,iterations:Infinity,easing:'ease-out'});}
  const hand=document.createElement('div');hand.style.cssText='left:6px;top:4px;width:46px;height:52px';
  hand.innerHTML=`<svg width="46" height="52" viewBox="0 0 46 52"><path d="M15 25V7.5a4.5 4.5 0 0 1 9 0V22l1-.4V18a4 4 0 0 1 8 0v4.5a4 4 0 0 1 7 2.6V36c0 8-6 14-14 14h-3c-5 0-9-2.5-12-6.5L4 35a4.2 4.2 0 0 1 6.5-5.2L15 33z" fill="#fff" stroke="#1d1d1d" stroke-width="2.6" stroke-linejoin="round"/><path d="M24 22v8M32 22v8" stroke="#1d1d1d" stroke-width="2.4" stroke-linecap="round"/></svg>`;
  L.appendChild(hand);hand.animate([{transform:'translate(10px,14px) rotate(-8deg)'},{transform:'translate(0,0) rotate(0)',offset:.35},{transform:'translate(0,0) scale(.88)',offset:.45},{transform:'translate(0,0) scale(1)',offset:.55},{transform:'translate(10px,14px) rotate(-8deg)'}],{duration:1600,iterations:Infinity,easing:'cubic-bezier(.3,1.5,.5,1)'});
  const chip=document.createElement('div');chip.textContent='톡! 눌러서 태그해보기';chip.style.cssText='left:-6px;top:58px;padding:7px 12px;border-radius:999px;background:#ff5f00;color:#fff;font:700 12px/1 P;white-space:nowrap;box-shadow:0 4px 12px rgba(255,95,0,.35)';
  L.appendChild(chip);chip.animate([{transform:'translateY(0)'},{transform:'translateY(-4px)'},{transform:'translateY(0)'}],{duration:1600,iterations:Infinity,easing:'ease-in-out'});}
/* NFC 읽는 중(오킷 모션): 물결 배지가 통통 튀며 신호를 받고 → 알러겐 칩들이 튀어나와 돌다가 → 스캔 빔이 하나씩 판별(안전 ✓ / 위험 !) →
   안전 칩은 아래로 정렬, 위험 칩은 가운데로 → 배지가 뾰족한 빨간 별(위중)로 변하며 '위험 알러겐 발견!' */
(function(){const f=D.F['2072:14539'];if(f&&f.nav){const k=f.nav.replace(/.*"(.*)"/,'$1');(D.N[k]||[]).forEach(a=>{if(a[0]==='AFTER_TIMEOUT')a[1]=4.4;});}})();
function nfcFx(scr){const b=scr.querySelector(':scope>.body');if(!b||scr.querySelector('.nfx'))return;
  const sb0=scr.querySelector(':scope>.sb');if(sb0)sb0.remove();
  const t=b.querySelector('[data-id="2072:14547"]');const top=parseFloat(b.style.top)||TOP;
  const cx=201,cy=262+top,NS='http://www.w3.org/2000/svg';
  const L=document.createElement('div');L.className='nfx';L.style.cssText=`left:0;top:0;width:${W}px;height:${H}px;overflow:hidden;pointer-events:none;z-index:0;background:radial-gradient(circle at 50% ${cy}px,rgba(226,247,160,.75) 0,rgba(226,247,160,0) 46%),radial-gradient(circle at 12% 8%,rgba(255,214,196,.55) 0,rgba(255,214,196,0) 45%),radial-gradient(circle at 92% 88%,rgba(205,236,255,.55) 0,rgba(205,236,255,0) 45%),linear-gradient(180deg,#fff6ee 0%,#fffcf2 48%,#f3fbe6 100%)`;
  scr.insertBefore(L,scr.firstChild);b.style.zIndex='1';
  const warm=document.createElement('div');warm.style.cssText=`left:0;top:0;width:100%;height:100%;opacity:0;background:radial-gradient(circle at 50% ${cy}px,rgba(255,138,100,.32) 0,rgba(255,138,100,0) 55%)`;L.appendChild(warm);
  const sv=document.createElementNS(NS,'svg');sv.setAttribute('width',W);sv.setAttribute('height',H);sv.style.cssText='position:absolute;left:0;top:0;overflow:visible';L.appendChild(sv);
  const el=(n,a,p=sv)=>{const e=document.createElementNS(NS,n);for(const q in a)e.setAttribute(q,a[q]);p.appendChild(e);return e;};
  const defs=el('defs',{});const cg=el('radialGradient',{id:'nbeam',cx:'0',cy:'0',r:'1'},defs);
  const beam=el('path',{d:`M${cx},${cy} L${cx+175},${cy-40} A180,180 0 0 1 ${cx+175},${cy+40} Z`,fill:'rgba(198,240,58,.28)',opacity:0});
  const rings=[0,1].map(()=>el('circle',{cx,cy,r:60,fill:'none',stroke:'#b4e50d','stroke-width':3,opacity:0}));
  const blob=el('path',{fill:'#ff8a1f'});

  /* 결과 화면의 실제 알러겐 아이콘을 그대로 칩으로 */
  const src=frameEl('5009:5032');const safe=[...src.querySelectorAll('[data-id="5009:5058"]>*')].slice(0,7);const danger=src.querySelector('[data-id="5009:5055"]');
  const chips=[];const all=safe.map(e=>({e,bad:false}));if(danger)all.splice(4,0,{e:danger,bad:true});
  all.forEach((o,i)=>{const w=document.createElement('div');w.style.cssText='left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;display:flex;align-items:center;justify-content:center';
    const n=o.e.cloneNode(true);n.style.position='relative';n.style.left='0';n.style.top='0';n.style.transform=o.bad?'scale(1)':'scale(1.25)';w.appendChild(n);
    const mk=document.createElement('div');mk.style.cssText=`left:28px;top:-4px;width:18px;height:18px;border-radius:50%;background:${o.bad?'#ff2d55':'#7cc800'};color:#fff;font:800 12px/18px P;text-align:center;opacity:0;box-shadow:0 2px 6px rgba(0,0,0,.2)`;mk.textContent=o.bad?'!':'✓';w.appendChild(mk);
    L.appendChild(w);chips.push({w,mk,bad:o.bad,a0:-Math.PI/2+i*2*Math.PI/all.length,judged:false});});
  const sortedSafe=chips.filter(c=>!c.bad);
  const lerp=(a,b,u)=>a+(b-a)*u,cl=u=>Math.max(0,Math.min(1,u)),eo=u=>1-Math.pow(1-u,3),eio=u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2;
  const back=(u,s=1.9)=>1+(s+1)*Math.pow(u-1,3)+s*Math.pow(u-1,2);
  const tri=x=>{const f=x/(2*Math.PI)-Math.floor(x/(2*Math.PI));return 1-4*Math.abs(f-.5);};
  const starR=th=>{const n=8,Ro=1.32,Ri=.62,seg=Math.PI/n;let a=((th+Math.PI/2)%(2*seg)+2*seg)%(2*seg);const o=a<seg;const a0=o?0:seg;const r0=o?Ro:Ri,r1=o?Ri:Ro;
    const p0=[r0,0],p1=[r1*Math.cos(seg),r1*Math.sin(seg)];const u=a-a0;const dx=p1[0]-p0[0],dy=p1[1]-p0[1];const c=Math.cos(u),s2=Math.sin(u);return (p0[0]*dy-p0[1]*dx)/(c*dy-s2*dx);};
  const shape3=(R,wv,sx=1,sy=1)=>{let d='';const N=160;for(let q=0;q<=N;q++){const th=2*Math.PI*q/N;const r=R*(wv.w*(1+.08*Math.cos(10*th))+wv.s*starR(th)+wv.c*1.04);d+=(q?'L':'M')+(cx+r*Math.cos(th)*sx).toFixed(1)+','+(cy+r*Math.sin(th)*sy).toFixed(1);}return d+'Z';};
  const shape=(R,wav,spk,sx=1,sy=1)=>{let d='';const N=160;for(let q=0;q<=N;q++){const th=2*Math.PI*q/N;const r=R*lerp(1+wav*Math.cos(10*th),starR(th),spk);d+=(q?'L':'M')+(cx+r*Math.cos(th)*sx).toFixed(1)+','+(cy+r*Math.sin(th)*sy).toFixed(1);}return d+'Z';};
  /* 색은 HSL로 섞어서 중간에 탁한 색(올리브·갈색)이 생기지 않게 */
  const toHsl=c=>{if(c.startsWith('hsl')){const m=c.match(/[\d.]+/g).map(Number);return[m[0],m[1],m[2]];}const v=c[0]==='#'?[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255):c.match(/[\d.]+/g).slice(0,3).map(x=>x/255);const[r,g,b]=v,mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;}return[h,s*100,l*100];};
  const mix=(c1,c2,u)=>{const A=toHsl(c1),B=toHsl(c2);let dh=B[0]-A[0];if(dh>180)dh-=360;if(dh<-180)dh+=360;return `hsl(${(A[0]+dh*u+360)%360},${lerp(A[1],B[1],u)}%,${lerp(A[2],B[2],u)}%)`;};
  const say=(txt,col)=>{if(!t)return;const sp=t.querySelector('span');t.animate([{transform:'scale(1)'},{transform:'scale(.8)',opacity:0}],{duration:140}).finished.then(()=>{if(sp){sp.textContent=txt;if(col)sp.style.color=col;}t.animate([{transform:'scale(.7)',opacity:0},{transform:'scale(1.08)',opacity:1,offset:.7},{transform:'scale(1)',opacity:1}],{duration:320,easing:'ease-out'});});};
  const said=[false,false];const t0=performance.now();
  (function f(now){if(!scr.isConnected)return;const ms=now-t0;
    /* 배지: 등장 바운스 → 신호 받을 때마다 통통 */
    const inU=cl(ms/550);let sx=1,sy=1;if(ms<550){const k=back(inU,2.6);sx=k;sy=k;}else if(ms<2900){const ph=((ms-550)%520)/520;const j=Math.sin(ph*Math.PI*2)*.06;sx=1+j;sy=1-j;}
    const morph=eio(cl((ms-2950)/450));
    if(ms>=2950){const u=cl((ms-2950)/450);sx=sy=lerp(1,1.1,u)*(1+.18*Math.sin(u*Math.PI));}
    /* 물결 → 뾰족 → 동그라미 → 물결 … 순환하다가 마지막엔 빨간 뾰족 별 */
    const CY=[['w','#ff8a1f'],['s','#e8401c'],['c','#b6e21f']]; /* 물결=경·중증 주황, 뾰족=위중 빨강, 동그라미=안전 연두 */const seg=560,ph0=Math.max(0,ms-550);const k0=Math.floor(ph0/seg)%3,k1=(k0+1)%3;let pu=cl((ph0%seg-260)/300);pu=pu<1?back(pu,1.4):1;
    let wv={w:0,s:0,c:0};wv[CY[k0][0]]+=1-pu;wv[CY[k1][0]]+=pu;let col=mix(CY[k0][1],CY[k1][1],cl(pu));
    if(ms<550){wv={w:1,s:0,c:0};col='#ff8a1f';}
    if(morph>0){const m=morph;wv={w:wv.w*(1-m),s:wv.s*(1-m)+m,c:wv.c*(1-m)};col=mix(col,'#e8401c',m);}
    const R=lerp(58,62,morph);blob.setAttribute('d',shape3(R,wv,sx,sy));blob.setAttribute('fill',col);
    /* 신호 링 */
    rings.forEach((r,i)=>{const p=((ms+i*500)%1000)/1000;const on=ms>300&&ms<1700;r.setAttribute('r',lerp(64,140,eo(p)));r.setAttribute('opacity',on?(1-p)*.7:0);});
    /* 칩: 1) 튀어나와 궤도 2) 빔 판별 3) 정렬 */
    const rot=ms*.0009;const beamA=-Math.PI/2+(ms-1500)/1300*2*Math.PI;
    beam.setAttribute('opacity',ms>1500&&ms<2800?1:0);beam.setAttribute('transform',`rotate(${beamA*180/Math.PI} ${cx} ${cy})`);
    chips.forEach((c,i)=>{const st=600+i*70;const u=cl((ms-st)/420);let a=c.a0+rot,rr=lerp(0,122,u?back(u):0),x=cx+rr*Math.cos(a),y=cy+rr*Math.sin(a),sc=u?back(u,2.2):0;
      if(!c.judged&&ms>1500&&ms<2850){let da=((beamA-a)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);if(da<.35){c.judged=ms;}}
      if(c.judged){const p=(ms-c.judged)/350;c.mk.style.opacity=cl(p*3);c.mk.style.transform=`scale(${p<1?back(cl(p),2.5):1})`;
        if(c.bad){x+=Math.sin(ms/28)*4*cl(1-(ms-c.judged)/700);c.w.style.filter='drop-shadow(0 0 8px rgba(255,45,85,.8))';}
        else if(p<1)sc*=1+.25*Math.sin(p*Math.PI);}
      const so=cl((ms-2900-i*25)/480),e=eio(so);
      if(so>0){if(c.bad){x=lerp(x,cx,e);y=lerp(y,cy,e);sc=lerp(sc,2.6,e);c.mk.style.opacity=1-e;c.w.style.filter='none';c.w.querySelectorAll('i.v').forEach(v=>v.style.opacity=1-e);}else{const j=sortedSafe.indexOf(c);const tx=cx+(j-(sortedSafe.length-1)/2)*40,ty=cy+118;x=lerp(x,tx,e);y=lerp(y,ty+(so<1?-28*Math.sin(so*Math.PI):0),e);sc=lerp(sc,1,e);c.w.style.opacity=lerp(1,.75,e);}}
      c.w.style.transform=`translate(${x}px,${y}px) scale(${sc})`;});
    if(!said[0]&&ms>1500){said[0]=true;say('알러겐을 하나씩 구별하는 중…');}
    if(!said[1]&&ms>3150){said[1]=true;say('위험 알러겐 발견!','#e8401c');warm.animate([{opacity:0},{opacity:1}],{duration:500,fill:'forwards'});}
    if(ms<4500)requestAnimationFrame(f);})(t0);}
/* ===== 실제 카메라 연동 + 인식 모션 ===== */
const CAM={stream:null,facing:'environment',shot:null,warned:false};
function camStop(){if(CAM.stream){CAM.stream.getTracks().forEach(t=>t.stop());CAM.stream=null;}}
function camNote(scr,msg){const n=document.createElement('div');n.style.cssText=`left:50%;top:${TOP+24}px;transform:translateX(-50%);padding:8px 14px;border-radius:999px;background:rgba(0,0,0,.6);color:#fff;font:500 12px/1.3 P;white-space:nowrap;z-index:50;pointer-events:none`;n.textContent=msg;scr.appendChild(n);n.animate([{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.85},{opacity:0}],{duration:3200,fill:'forwards'}).finished.then(()=>n.remove());}
async function camStart(scr){const box=scr.querySelector('[data-id="2072:14678"]');if(!box)return;
  let v=box.querySelector('video.cam');if(!v){v=document.createElement('video');v.className='cam';v.setAttribute('playsinline','');v.muted=true;v.autoplay=true;v.style.cssText='left:0;top:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .3s';box.insertBefore(v,box.querySelector('[data-id="2072:14680"]'));}
  camStop();
  try{if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('nomedia');
    CAM.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:CAM.facing,width:{ideal:1280},height:{ideal:1280}},audio:false});
    if(!scr.isConnected){camStop();return;}
    v.srcObject=CAM.stream;await v.play().catch(()=>{});v.style.opacity='1';v.style.zIndex='1';const ph=box.querySelector('[data-id="2072:14679"]');if(ph)ph.style.visibility='hidden';const br=box.parentElement.querySelector('[data-id="2072:14680"]');if(br)br.style.zIndex='2';v.style.transform=CAM.facing==='user'?'scaleX(-1)':'';
  }catch(e){v.style.opacity='0';if(!CAM.warned){CAM.warned=true;camNote(scr,'카메라를 쓸 수 없어 예시 사진으로 보여드려요');}}}
function camShot(scr){const v=scr.querySelector('video.cam');CAM.shot=null;
  if(v&&CAM.stream&&v.videoWidth){const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;const x=c.getContext('2d');if(CAM.facing==='user'){x.translate(c.width,0);x.scale(-1,1);}x.drawImage(v,0,0);CAM.shot=c.toDataURL('image/jpeg',.85);}}
function camFx(scr){CAM.shot=null;camStart(scr);
  const sh=scr.querySelector('[data-id="2072:14693"]');if(sh)sh.addEventListener('click',()=>{camShot(scr);camStop();},true);
  const flip=scr.querySelector('[data-id="2072:14695"]');if(flip){flip.style.cursor='pointer';flip.addEventListener('click',e=>{e.stopPropagation();CAM.facing=CAM.facing==='user'?'environment':'user';camStart(scr);});}
  const gal=scr.querySelector('[data-id="2072:14686"]');if(gal){gal.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();const f=document.createElement('input');f.type='file';f.accept='image/*';
    f.onchange=()=>{const file=f.files&&f.files[0];if(!file)return;const r=new FileReader();r.onload=()=>{CAM.shot=r.result;camStop();go('2072:14703','SMART_ANIMATE',.3);};r.readAsDataURL(file);};f.click();},true);}}
function scanFx(scr){const b=scr.querySelector(':scope>.body');const ov=b.querySelector('[data-id="2072:14728"]');if(ov)ov.style.display='none';
  const area=b.querySelector('[data-id="2072:14709"]');if(!area)return;const img=area.querySelector('[data-id="2072:14710"]');
  if(CAM.shot&&img){img.style.background=`url(${CAM.shot}) center/cover no-repeat`;img.style.left='0';img.style.top='0';img.style.width='100%';img.style.height='100%';}
  const AW=parseFloat(area.style.width),AH=parseFloat(area.style.height);const NS='http://www.w3.org/2000/svg';
  const L=document.createElement('div');L.style.cssText=`left:0;top:0;width:${AW}px;height:${AH}px;pointer-events:none;overflow:hidden`;area.appendChild(L);
  /* 셔터 플래시 */
  const fl=document.createElement('div');fl.style.cssText='left:0;top:0;width:100%;height:100%;background:#fff';L.appendChild(fl);fl.animate([{opacity:.9},{opacity:0}],{duration:380,fill:'forwards',easing:'ease-out'});
  /* 사진이 살짝 어두워지며 '분석 모드' */
  const dim=document.createElement('div');dim.style.cssText='left:0;top:0;width:100%;height:100%;background:rgba(10,20,0,.28)';L.appendChild(dim);dim.animate([{opacity:0},{opacity:1}],{duration:500,delay:250,fill:'both'});
  /* 스캔 선 + 지나간 자리 격자 */
  const grid=document.createElement('div');grid.style.cssText=`left:0;top:0;width:100%;height:100%;background-image:linear-gradient(rgba(190,240,40,.22) 1px,transparent 1px),linear-gradient(90deg,rgba(190,240,40,.22) 1px,transparent 1px);background-size:22px 22px`;L.appendChild(grid);
  const line=document.createElement('div');line.style.cssText=`left:0;top:0;width:100%;height:70px;background:linear-gradient(180deg,rgba(190,240,40,0),rgba(190,240,40,.35) 85%,#c6f03a 100%);border-bottom:2px solid #d6ff4a;box-shadow:0 6px 18px rgba(198,240,58,.7)`;L.appendChild(line);
  line.animate([{transform:`translateY(-70px)`},{transform:`translateY(${AH}px)`}],{duration:1300,delay:350,iterations:2,easing:'cubic-bezier(.45,0,.55,1)',fill:'both'});
  grid.animate([{clipPath:`inset(0 0 100% 0)`,opacity:1},{clipPath:`inset(0 0 0 0)`,opacity:1,offset:.5},{clipPath:`inset(0 0 0 0)`,opacity:0}],{duration:2600,delay:350,fill:'both'});
  /* 특징점 포착 */
  const pts=[];for(let i=0;i<16;i++){const x=AW*(.22+Math.random()*.56),y=AH*(.18+Math.random()*.64);pts.push([x,y]);
    const d=document.createElement('div');d.style.cssText=`left:${x-4}px;top:${y-4}px;width:8px;height:8px;border-radius:50%;background:#d6ff4a;box-shadow:0 0 0 0 rgba(214,255,74,.8)`;L.appendChild(d);
    const t0=600+i*90;d.animate([{transform:'scale(0)',opacity:0},{transform:'scale(1.6)',opacity:1,offset:.3},{transform:'scale(1)',opacity:1}],{duration:400,delay:t0,fill:'both'});
    d.animate([{boxShadow:'0 0 0 0 rgba(214,255,74,.8)'},{boxShadow:'0 0 0 10px rgba(214,255,74,0)'}],{duration:700,delay:t0,iterations:2});
    d.animate([{opacity:1},{opacity:0}],{duration:300,delay:3000,fill:'forwards'});}
  /* 점들을 잇는 선 */
  const sv=document.createElementNS(NS,'svg');sv.setAttribute('width',AW);sv.setAttribute('height',AH);sv.style.cssText='position:absolute;left:0;top:0';L.appendChild(sv);
  for(let i=1;i<pts.length;i++){const [a,c]=[pts[i-1],pts[i]];const ln=document.createElementNS(NS,'line');ln.setAttribute('x1',a[0]);ln.setAttribute('y1',a[1]);ln.setAttribute('x2',c[0]);ln.setAttribute('y2',c[1]);ln.setAttribute('stroke','rgba(214,255,74,.55)');ln.setAttribute('stroke-width','1');
    const len=Math.hypot(c[0]-a[0],c[1]-a[1]);ln.setAttribute('stroke-dasharray',len);ln.setAttribute('stroke-dashoffset',len);sv.appendChild(ln);
    ln.animate([{strokeDashoffset:len},{strokeDashoffset:0}],{duration:250,delay:650+i*90,fill:'both'});ln.animate([{opacity:1},{opacity:0}],{duration:300,delay:3000,fill:'forwards'});}
  /* 모서리 괄호가 대상으로 모여들며 잠김 */
  const fx=AW*.2,fy=AH*.16,fw=AW*.6,fh=AH*.68;
  const lock=document.createElement('div');lock.style.cssText=`left:${fx}px;top:${fy}px;width:${fw}px;height:${fh}px;border:3px solid #d6ff4a;border-radius:22px;box-shadow:0 0 0 2000px rgba(0,0,0,.0),0 0 24px rgba(214,255,74,.6)`;L.appendChild(lock);
  lock.animate([{transform:'scale(1.45)',opacity:0},{transform:'scale(1.45)',opacity:0,offset:.01},{transform:'scale(.96)',opacity:1,offset:.7},{transform:'scale(1)',opacity:1}],{duration:650,delay:3050,fill:'both',easing:'cubic-bezier(.2,.8,.2,1)'});
  lock.animate([{boxShadow:'0 0 0 2000px rgba(0,0,0,0),0 0 24px rgba(214,255,74,.6)'},{boxShadow:'0 0 0 2000px rgba(0,0,0,.35),0 0 24px rgba(214,255,74,.6)'}],{duration:500,delay:3200,fill:'both'});
  ['2072:14711','2072:14712','2072:14713','2072:14714'].forEach(k=>{const e=area.querySelector(`[data-id="${k}"]`);if(e)e.animate([{opacity:1},{opacity:.35}],{duration:400,delay:3000,fill:'forwards'});});
  const chip=document.createElement('div');chip.style.cssText=`left:${fx}px;top:${fy-16}px;padding:6px 12px 6px 10px;border-radius:999px;background:#d6ff4a;color:#1d2400;font:700 13px/1 P;white-space:nowrap;display:flex;align-items:center;gap:6px`;
  chip.innerHTML='<span style="display:inline-block;width:14px;height:14px;border-radius:50%;background:#1d2400;color:#d6ff4a;font:700 10px/14px P;text-align:center">✓</span>인식 완료';L.appendChild(chip);
  chip.animate([{transform:'translateY(8px) scale(.6)',opacity:0},{transform:'translateY(0) scale(1.06)',opacity:1,offset:.7},{transform:'translateY(0) scale(1)',opacity:1}],{duration:450,delay:3500,fill:'both',easing:'cubic-bezier(.3,1.4,.5,1)'});
  /* 아래 안내 문구 */
  const msg=document.createElement('div');const my=parseFloat(b.querySelector('[data-id="2072:14708"]').style.top)+AH+71+26;
  msg.style.cssText=`left:0;top:${my}px;width:${W}px;text-align:center;color:#fff;font:600 16px/1.4 P;z-index:5`;b.appendChild(msg);
  const say=(t,at)=>setTimeout(()=>{if(!msg.isConnected)return;msg.animate([{opacity:1},{opacity:0}],{duration:150}).finished.then(()=>{msg.textContent=t;msg.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:250});});},at);
  msg.textContent='사진을 분석하고 있어요';say('재료를 찾는 중…',1500);say('알러겐을 확인하는 중…',2700);say('분석 완료!',3600);
  const sh=b.querySelector('[data-id="2072:14724"]');if(sh)sh.animate([{transform:'scale(1)'},{transform:'scale(.85)',offset:.4},{transform:'scale(1)'}],{duration:300});}
/* NFC 결과 3장: 몇 초 머물면 다음 결과로 자동으로 넘어감(탭해도 바로 넘어감) */
const NFC_SEQ=[['5009:5032','2182:6199'],['2182:6288'],['2182:6484']];
function nfcAuto(scr,id){const i=NFC_SEQ.findIndex(a=>a.includes(id));if(i<0||i===NFC_SEQ.length-1)return;
  setTimeout(()=>{if(scr.isConnected&&cur===scr)go(NFC_SEQ[i+1][0],'DISSOLVE',.4);},4500);}
/* 결과 화면을 화면 높이에 맞춤: 글자·카드 크기는 그대로, 사진 영역의 여백과 크기만 줄여 아래 카드 내용을 끌어올림 */
function nfcFit(b,avail){const num=(c,p)=>parseFloat(c.style[p]);const kids=[...b.children].filter(c=>!isNaN(num(c,'top')));
  const photo=kids.find(c=>num(c,'width')<340&&num(c,'width')>200&&c.querySelector('[style*="url(img/"]'));const card=kids.filter(c=>num(c,'width')>=340&&num(c,'width')<400).sort((a,b)=>num(b,'top')-num(a,'top'))[0];
  if(!photo||!card)return;const ct=num(card,'top');let cb=0;for(const g of card.children){const t=num(g,'top'),h=num(g,'height');if(!isNaN(t))cb=Math.max(cb,t+h);}
  const S=Math.max(0,ct+cb+18-avail);if(!S)return;const pt=num(photo,'top'),ph=num(photo,'height'),pb=pt+ph;
  const up=Math.min(S,36),rest=S-up,kp=Math.max(.6,(ph-rest)/ph);
  for(const c of kids){const t=num(c,'top'),h=num(c,'height');
    if(t>=pb-6)c.style.top=(t-S)+'px';
    else if(t+h/2>pt&&t+h/2<pb&&num(c,'width')<400){const cy=t+h/2;const ny=pt-up+(cy-pt)*kp;c.style.top=(ny-h/2)+'px';c.style.transformOrigin='50% 50%';c.style.transform=`scale(${kp})`;}}}
/* 상태바 자리(위 64px)는 바로 아래 화면 맨 윗부분 색으로 채운다 */
/* 장바구니: 현재 배달지에서 너무 먼 가게는 목록 맨 아래로 내리고 흐리게 + 주문 불가 안내 */
function cartFar(scr){const st=scr.querySelector('[data-id="2072:9096"]');if(!st||scr.querySelector('.farStore'))return;
  const list=st.parentElement,sum=list.querySelector(':scope>[data-id="2072:9115"]');
  const c=st.cloneNode(true);c.classList.add('farStore');
  c.querySelectorAll('[data-r]').forEach(e=>e.removeAttribute('data-r'));c.querySelectorAll('.tap').forEach(e=>e.classList.remove('tap'));
  const q=id=>c.querySelector('[data-id="'+id+'"]');const txt=(id,t)=>{const sp=q(id).querySelector('span');sp.textContent=t;};
  q('2072:9104').remove();
  txt('2072:9100','두바이쫀득쿠키');txt('2072:9102','6,000원');q('2072:9101').remove();
  q('2072:9100').style.top='36px';q('2072:9102').style.top='61.5px';
  for(const id of ['2072:9100','2072:9102','2072:9112']){q(id).style.width='auto';}
  q('2072:9099').style.cssText+=';left:-24px;top:-4px;width:140px;height:100px;background:url(img/dab1f0d9572b.webp) center/cover no-repeat';
  txt('2072:9112','청자다방 영통구청점');
  const lab=q('2072:9114');lab.style.width='auto';lab.style.left='auto';lab.style.right='0px';const ls=lab.querySelector('span');ls.textContent='주문 불가';ls.style.color='#e8401c';ls.style.fontWeight='600';
  const card=q('2072:9097'),head=q('2072:9111');[card,head].forEach(e=>{e.style.opacity='.4';e.style.filter='grayscale(.6)';});
  const note=document.createElement('div');note.className='farNote';
  note.style.cssText='position:absolute;left:20px;top:191px;width:362px;height:44px;border-radius:12px;background:#f4f4f4;display:flex;align-items:center;gap:8px;padding:0 14px;box-sizing:border-box;font:500 13px/1.3 P;color:#6b6b6b';
  note.innerHTML='<svg width="16" height="16" viewBox="0 0 16 16"><path d="M8 1.2a5 5 0 0 0-5 5c0 3.6 5 8.6 5 8.6s5-5 5-8.6a5 5 0 0 0-5-5Z" fill="none" stroke="#9a9a9a" stroke-width="1.4"/><circle cx="8" cy="6.2" r="1.7" fill="#9a9a9a"/></svg><span><b style="font-weight:700;color:#3a3a3a">거리가 멀어 현재 주문 불가</b> · 배달지 변경 시 주문 가능</span>';
  c.appendChild(note);
  const h=259,top=parseFloat(sum.style.top);c.style.top=top+'px';c.style.height=h+'px';c.style.borderWidth='0';
  st.style.borderWidth='0 0 1px 0';
  list.insertBefore(c,sum);sum.style.top=(top+h)+'px';
  list.style.height=(parseFloat(list.style.height)+h)+'px';
  requestAnimationFrame(()=>{const nm=q('2072:9112'),bd=q('2072:9113');if(nm&&bd){const k=nm.getBoundingClientRect().width/(nm.offsetWidth||1);bd.style.left=(nm.offsetWidth+8)+'px';q('2072:9111').style.width='auto';}});}
/* ---------- 장바구니 수량 → 금액 (메인 장바구니 / 함께주문 장바구니 → 결제 화면까지 이어짐) ---------- */
const CART_IT={'뿌링클 3&7 콤보':[25000,1,'BHC 보정점'],'뿌링 치즈볼':[6000,2,'BHC 보정점'],'로제떡볶이':[11000,1,'배떡 기흥역점'],
  '빙하 물냉면':[10000,1,'빙하타고 냉면 본점'],'내 맘대로 떡볶이 + 가라아게 세트':[12900,1,'뽁떡떡볶이'],
  '콤비네이션 피치세트':[20900,1,'피자나라 치킨공주 수원영통점'],'코울슬로':[1900,2,'피자나라 치킨공주 수원영통점'],'보쌈/족발 반반':[31900,1,'마늘은약이다 보쌈족발']};
const QTY={};const nrm=t=>(t||'').replace(/&amp;/g,'&').replace(/•+|\s+/g,'');const CN={};for(const k in CART_IT)CN[nrm(k)]=k;
const won=n=>n.toLocaleString('ko-KR')+'원';const num=t=>+(t||'').replace(/[^\d]/g,'');
const qOf=k=>QTY[k]??CART_IT[k][1];
function cntItem(inst){const card=inst.parentElement;if(!card)return null;for(const t of card.querySelectorAll(':scope>.t')){const k=CN[nrm(t.textContent)];if(k)return k;}return null;}
function cntSet(inst,q){const sp=inst.querySelector('.t span');if(sp)sp.textContent=q;}
function cntShow(scr,key,k,anim){let inst=scr.querySelector('[data-id="'+key+'"]');if(!inst)return;const q=qOf(k),want=q>=2?'2072:7098':'2072:7088';
  if(inst.dataset.c!==want){swap(inst,want,anim?'SMART_ANIMATE':'INSTANT',anim?.3:0);inst=scr.querySelector('[data-id="'+key+'"]');}
  if(inst)cntSet(inst,q);}
function base(t){if(t.dataset.base==null)t.dataset.base=t.textContent.trim();return t.dataset.base;}
function setT(t,v){const sp=t.querySelector('span');(sp||t).textContent=v;}
function cartSync(scr){const ts=[...scr.querySelectorAll('.t')].filter(t=>!t.closest('.farStore'));
  scr.querySelectorAll('[data-cs="2072:7087"]').forEach(inst=>{if(inst.closest('.farStore'))return;const k=cntItem(inst);if(!k)return;if(String(qOf(k))!==inst.textContent.trim())cntShow(scr,inst.dataset.id,k,false);});
  const sd={};for(const k in CART_IT){const [u,q0,st]=CART_IT[k];sd[nrm(st)]=(sd[nrm(st)]||0)+(qOf(k)-q0)*u;}
  const box=t=>t.getBoundingClientRect();const rowAmt=t=>{const r=box(t);return ts.find(x=>x!==t&&/^-?[\d,]+원$/.test(base(x))&&Math.abs(box(x).top-r.top)<6&&box(x).left>r.left);};
  let tot=0,hit=false;
  for(const t of ts){const n=nrm(t.textContent);if(n.length<4)continue;const st=Object.keys(sd).find(s=>s.startsWith(n)||s===n);if(!st)continue;const a=rowAmt(t);if(!a)continue;
    tot+=sd[st];hit=true;setT(a,won(num(base(a))+sd[st]));}
  let pay=null;
  for(const t of ts){if(t.textContent.trim()==='결제 금액'){const a=rowAmt(t);if(a&&hit){pay=num(base(a))+tot;setT(a,won(pay));}}}
  for(const t of ts){const m=/^([\d,]+)원 결제하기$/.exec(base(t));if(m)setT(t,won(pay!=null?pay:num(m[1])+tot)+' 결제하기');}
  /* 결제 화면의 담은 메뉴 줄: '코울슬로 2개' / '1,900원 x 2' */
  for(const t of ts){const m=/^(.+?)\s*(\d+)개$/.exec(base(t));if(!m)continue;const k=CN[nrm(m[1])];if(!k)continue;const q=qOf(k);setT(t,m[1]+' '+q+'개');
    const r=box(t);const p=ts.find(x=>x!==t&&Math.abs(box(x).left-r.left)<4&&box(x).top>r.top&&box(x).top-r.top<40);if(p)setT(p,q>1?won(CART_IT[k][0])+' x '+q:won(CART_IT[k][0]));}}
stage.addEventListener('click',e=>{const inst=e.target.closest('[data-cs="2072:7087"]');if(!inst||inst.closest('.farStore'))return;const k=cntItem(inst);if(!k)return;
  e.stopPropagation();const r=inst.getBoundingClientRect();if(e.clientX>r.left+r.width*.62)QTY[k]=qOf(k)+1;else if(e.clientX<r.left+r.width*.38){if(qOf(k)<=1)return;QTY[k]=qOf(k)-1;}else return;
  const scr=inst.closest('.scr');cntShow(scr,inst.dataset.id,k,true);cartSync(scr);},true);
function paintStrip(scr){paintStrip0(scr);liftStrip(scr);}
/* 스크롤 화면: 상단 여백 띠가 고정돼서 내용이 잘려 보이지 않도록, 본문을 맨 위까지 펼치고 띠를 같이 스크롤되게 */
function liftStrip(scr){const b=scr.querySelector(':scope>.body');if(!b||!b.classList.contains('sv')||scr.classList.contains('nocut'))return;
  let w=b.querySelector(':scope>.inner');
  if(!w||b.children.length>1){w=document.createElement('div');w.className='inner';w.style.cssText='position:absolute;left:0;top:'+TOP+'px;width:402px;height:0';
    const st=b.scrollTop;while(b.firstChild)w.appendChild(b.firstChild);b.appendChild(w);b.style.top='0';b.style.height=H+'px';b.scrollTop=st;}
  const sb=scr.querySelector(':scope>.sb');if(sb){sb.style.cssText+=';position:absolute;left:0;width:402px;height:'+TOP+'px;pointer-events:none;top:'+(-TOP)+'px;z-index:3';w.insertBefore(sb,w.firstChild);}}
function paintStrip0(scr){const sb=scr.querySelector(':scope>.sb');if(!sb)return;
  if(scr.dataset.frame==='2072:14703'){sb.style.background='#242424';return;} /* 촬영 중 어두운 막과 같은 색 */
  /* 화면 전체를 덮는 오버레이(어둡게 깔리는 막)가 있으면 상태바 자리도 그 아래에 깔리게 */
  const b=scr.querySelector(':scope>.body');if(b&&[...b.children].some(c=>parseFloat(c.style.top)<=-TOP+1&&parseFloat(c.style.height)>=H-80)){sb.style.zIndex='0';scr.insertBefore(sb,scr.firstChild);}
  const r=scr.getBoundingClientRect(), k=r.height/H, x=r.left+r.width/2, y=r.top+(TOP+3)*k;
  for(const e of document.elementsFromPoint(x,y)){if(!scr.contains(e)||e===scr)continue;const cs=getComputedStyle(e);
    if(/url\(/.test(cs.backgroundImage)){if(/url\("?[^"]*img\//.test(cs.backgroundImage)&&e.offsetWidth>300){sb.remove();return;}continue;}
    const m=/rgba?\([^)]*\)/.exec(cs.backgroundImage);
    let c=m?m[0]:cs.backgroundColor;if(!c||/rgba\([^)]*,\s*0\)$/.test(c)||c==='transparent')continue;
    if(/rgba\(/.test(c)&&parseFloat(c.split(',')[3])<.9)continue;
    sb.style.background=c;return;}}
/* Default / Together 탭: 모든 화면에서 같은 위치·같은 크기, 켜진 쪽만 굵게 */
function normTabs(scr){const ts=[...scr.querySelectorAll('.t')].filter(e=>/^(Default|Together)$/.test(e.textContent.trim()));if(ts.length<2)return;
  const lum=e=>{const m=getComputedStyle(e.querySelector('span')).color.match(/\d+/g).map(Number);return .299*m[0]+.587*m[1]+.114*m[2];};
  const on=ts.reduce((a,b)=>lum(a)<=lum(b)?a:b);const sr=stage.getBoundingClientRect(),k=sr.width/W;
  for(const e of ts){const x=e.textContent.trim()==='Default'?20:94;
    e.querySelectorAll('span').forEach(sp=>{sp.style.fontSize='16px';sp.style.lineHeight='20.8px';sp.style.fontWeight=e===on?'700':'400';});
    e.style.width='auto';e.querySelector('p').classList.add('nw');
    const r=e.getBoundingClientRect();e.style.translate=`${(x-(r.left-sr.left)/k).toFixed(1)}px ${(71.5-(r.top-sr.top)/k).toFixed(1)}px`;}}
/* on/off 변형 (Figma 변형 이름 기준) */
const VON={"2072:4628":1,"2072:4631":1,"2072:4634":1,"2072:4637":1,"2072:4640":1,"2072:4643":1};
const VOFF={"2072:4646":1,"2072:4649":1,"2072:4652":1,"2072:4655":1,"2072:4658":1,"2072:4661":1};
const OFFS={};
const VCACHE={};
function vurl(k){if(VCACHE[k])return VCACHE[k];const s=window.VS&&VS[k];
  if(s==='')return VCACHE[k]='none'; if(s==='@r')return VCACHE[k]=`url(vr/${k}.webp)`;
  return VCACHE[k]=s?`url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(s)}")`:`url(v/${k}.svg)`;}
const acts=e=>D.N[e&&e.dataset?e.dataset.r:e]||[];
const navAttr=s=>{const m=/data-r="([^"]+)"/.exec(s||'');return m?m[1]:null;};

/* 그라디언트 위 배경 블러: 투명한 쪽은 블러도 사라지게 */
function fadeBlur(e){const m=/linear-gradient\(([-\d.]+)deg,(rgba\([^)]*,\s*0\)|[^,]+?)\s+([-\d.]+)%/.exec(e.getAttribute('style'));
  if(!m||!/,\s*0\)$/.test(m[2]))return;const g=`linear-gradient(${m[1]}deg,transparent ${m[3]}%,#000)`;e.style.webkitMaskImage=g;e.style.maskImage=g;}

function expand(root){
  let n; while((n=root.querySelector('[data-t]:not([data-x])'))){n.setAttribute('data-x','');n.innerHTML=D.T[n.dataset.t]||'';}
  root.querySelectorAll('i.v[data-v]').forEach(i=>i.style.backgroundImage=vurl(i.dataset.v));
  /* 선(−,+ 같은 획)이 두께 0으로 내보내진 경우: SVG 자체 크기로 상자를 복원 (가운데 기준) */
  root.querySelectorAll('i.v[data-v]').forEach(i=>{const w=parseFloat(i.style.width),h=parseFloat(i.style.height);if(w>0&&h>0)return;const sv=window.VS&&VS[i.dataset.v];if(typeof sv!=='string')return;
    const m=/^<svg width="([\d.]+)" height="([\d.]+)"/.exec(sv);if(!m)return;const W2=+m[1],H2=+m[2];
    i.style.left=(parseFloat(i.style.left)-(W2-w)/2)+'px';i.style.top=(parseFloat(i.style.top)-(H2-h)/2)+'px';i.style.width=W2+'px';i.style.height=H2+'px';});
  /* 벡터 자체 투명도는 SVG 안에 이미 들어 있음 → 겉에 한 번 더 걸린 (반올림된) 투명도는 빼서 두 번 흐려지지 않게 */
  root.querySelectorAll('i.v[data-v]').forEach(i=>{const op=parseFloat(i.style.opacity);if(!(op>0&&op<1))return;const sv=window.VS&&VS[i.dataset.v];if(typeof sv!=='string'||sv.length<20)return;
    const m=/^<svg[^>]*>\s*<g opacity="([\d.]+)"/.exec(sv);if(m&&Math.abs(+m[1]-op)<=.06)i.style.opacity='';});
  /* 뒤집힌(좌우/상하 반전) 부모 안의 벡터 위치 보정 */
  root.querySelectorAll('i.v[data-v]').forEach(i=>{if(i.dataset.fx)return;let sx=1,sy=1;for(let p=i.parentElement;p&&p!==stage&&!p.classList.contains('scr');p=p.parentElement){const m=/matrix\(([^,]+),([^,]+),([^,]+),([^,]+)/.exec(p.style.transform||'');if(m){if(+m[1]<0)sx=-sx;if(+m[4]<0)sy=-sy;}}
    i.dataset.fx='1';if(sx<0)i.style.left=(-parseFloat(i.style.left)-parseFloat(i.style.width))+'px';if(sy<0)i.style.top=(-parseFloat(i.style.top)-parseFloat(i.style.height))+'px';});
  /* 유리(Glass) 효과 별: 별 모양 안쪽만 뒤를 흐리게 */
  root.querySelectorAll('i.v[data-id$=";2072:7358"]').forEach(i=>{const sv=(window.VS&&VS[i.dataset.v]||'').replace(/fill-opacity="[^"]*"/g,'').replace(/opacity="[^"]*"/g,'');const u=sv?`url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(sv)}")`:i.style.backgroundImage;i.style.webkitMaskImage=u;i.style.maskImage=u;i.style.webkitMaskSize='100% 100%';i.style.maskSize='100% 100%';i.style.backgroundImage='none';i.style.backgroundColor='rgba(255,246,212,.45)';i.style.backdropFilter='blur(10px)';i.style.webkitBackdropFilter='blur(10px)';});
  /* 온보딩1 위험도 그래픽: Figma 보정(채도 등)이 적용된 모습 그대로 */
  {const OBG={'2072:7224':'122','2072:7228':'122','2072:7232':'122','2072:7225':'123','2072:7229':'123','2072:7233':'123','2072:7226':'121','2072:7230':'121','2072:7234':'121'};
   [root,...root.querySelectorAll('[data-id]')].forEach(e=>{const k=e.dataset&&e.dataset.id&&OBG[e.dataset.id.split(';').pop()];if(k)e.style.background=`url(vr/ob_${k}.webp) center/100% 100% no-repeat`;});}
  /* 원형 체크 아이콘은 Figma에서 뽑은 그림 그대로(선 굵기·체크 크기 동일) */
  [root,...root.querySelectorAll('[data-c]')].filter(e=>e.dataset&&(e.dataset.c==='2072:4387'||e.dataset.c==='2072:4391')).forEach(e=>{e.style.background=`url(vr/ic${e.dataset.c.split(':')[1]}.webp) center/100% 100% no-repeat`;for(const c of e.children)c.style.visibility='hidden';});
  /* 스크롤 영역 맨 아래에 붙은 버튼(주문하기 등)은 고정 */
  root.querySelectorAll('[data-sc="V"]').forEach(e=>{const ch=parseFloat(e.style.height)||0;const er=parseFloat(e.style.top)||0;const outside=[...e.parentElement.children].some(o=>o!==e&&(parseFloat(o.style.top)||0)>=er+ch-140&&/주문|결제|담기/.test(o.textContent));if(outside)return;for(const c of e.children){const t=parseFloat(c.style.top),h=parseFloat(c.style.height);if(!c.dataset.fix&&!isNaN(t)&&t+h>=ch-1&&t>=ch-130&&h<=130)c.dataset.fix='F';}});
  /* 내용이 영역보다 클 때만 스크롤 (아니면 바깥 스크롤로 넘겨야 함) */
  const ext=(e,ax)=>{let m=0;for(const c of e.children){const a=parseFloat(ax==='V'?c.style.top:c.style.left)||0,b=parseFloat(ax==='V'?c.style.height:c.style.width)||0;m=Math.max(m,a+b);}return m;};
  root.querySelectorAll('[data-sc]').forEach(e=>{const d=e.dataset.sc;const sz=parseFloat(d==='H'?e.style.width:e.style.height)||0;if(d!=='B'&&ext(e,d)<=sz+1){delete e.dataset.sc;}});
  /* 화면 밖으로 넘친 가로 줄(카테고리 탭·필터 칩)은 가로 스크롤로 */
  root.querySelectorAll('[data-al^="H"]').forEach(c=>{const p=c.parentElement;if(!p||p.dataset.sc||p.closest('[data-sc="H"],.sh')||p.classList.contains('sh'))return;
    const l=parseFloat(c.style.left),w=parseFloat(c.style.width),h=parseFloat(c.style.height),pw=parseFloat(p.style.width);
    if(isNaN(l)||isNaN(w)||!(pw>=300)||h>80||c.style.transform)return;if(!(l<-4||l+w>pw+4))return;
    p.dataset.sc='H';if(l<0){c.style.left='0px';p.dataset.sl=String(-l);for(const s of p.children)if(s!==c&&!isNaN(parseFloat(s.style.left)))s.style.left=(parseFloat(s.style.left)-l)+'px';}});
  root.querySelectorAll('[data-sc]').forEach(e=>{const d=e.dataset.sc;e.classList.add(d==='H'?'sh':d==='V'?'sv':'sb2');if(d!=='V')dragScroll(e);if(e.querySelector('[data-fix]'))e.addEventListener('scroll',()=>pinFixed(e),{passive:true});});
  root.querySelectorAll('.t p.tr').forEach(p=>{const sp=p.querySelector('span');if(sp)p.style.fontSize=getComputedStyle(sp).fontSize;});
  root.querySelectorAll('[style*="backdrop-filter"][style*="linear-gradient"]').forEach(fadeBlur);
  /* 가게 화면의 '모두가 알러지 걱정 없이, 함께 주문하기' → 함께주문 홈 */
  root.querySelectorAll('.t').forEach(t=>{if(t.textContent.includes('함께 주문하기')&&t.textContent.includes('알러지')){const b=t.parentElement;if(b&&!b.dataset.r)b.dataset.r='x_tog';}});
  root.querySelectorAll('[data-c]').forEach(e=>{const k=e.dataset.cs+'|'+e.textContent.trim();if(VOFF[e.dataset.c]&&!OFFS[k])OFFS[k]=e.cloneNode(true);});
  root.querySelectorAll('[data-r]').forEach(e=>{if(acts(e).some(a=>a[0]!=='AFTER_TIMEOUT'))e.classList.add('tap');});
}
/* 스크롤 안에서 고정(FIXED)/스티키 레이어 */
function pinFixed(sc){const y=sc.scrollTop,x=sc.scrollLeft;
  sc.querySelectorAll(':scope>[data-fix]').forEach(e=>{
    if(e.dataset.fix==='F'){e.style.translate=`${x}px ${y}px`;}
    else{const t=parseFloat(e.style.top)||0;e.style.translate=`0 ${Math.max(0,y-t)}px`;}
  });}

/* 함께주문 첫 화면: 글자·버튼·탭·하단바는 피그마 크기 그대로, 남는 여백을 먼저 줄이고 그래도 부족하면 일러스트만 살짝 */
const TOGI={'2182:7273':{txt:'2182:7274',ill:['2448:10046','2448:10157'],nav:'2182:7317',gap:95},'2308:15149':{txt:'2308:15150',ill:['2319:6245','2322:6780'],nav:'2308:15193',gap:55}};
function togIntro(b,c,d){const q=x=>b.querySelector('[data-id="'+x+'"]');const nav=q(c.nav),txt=q(c.txt);
  if(nav)nav.style.top=(parseFloat(nav.style.top)+d)+'px';
  const cut=d<0?Math.min(-d,Math.max(0,c.gap-28)):0,up=d<0?-d-cut:-d/2;   /* 버튼~하단바 여백을 최소 28까지 먼저 줄임 */
  if(txt)txt.style.translate=`0 ${-up}px`;
  const top=114,bot=479,k=d<0?Math.max(.7,Math.min(1,(bot-up-top-(up>0?6:0))/(bot-top))):1;
  c.ill.forEach(x=>{const e=q(x);if(!e)return;const inT=txt&&txt.contains(e)&&e!==txt;const p=e.parentElement,pl=p===b?0:parseFloat(p.style.left)||0,pt=p===b?0:parseFloat(p.style.top)||0;
    const l=parseFloat(e.style.left),t=parseFloat(e.style.top);e.style.transformOrigin=`${201-pl-l}px ${top-pt-t}px`;e.style.scale=k;
    e.style.translate=`0 ${inT?up:(d<0?0:-up*2/3)}px`;});}
function frameEl(id){
  const f=D.F[id], el=document.createElement('div'); el.className='scr'; el.dataset.frame=id;
  el.style.cssText=f.bg; const b=document.createElement('div'); b.className='body'; b.innerHTML=f.h1; el.appendChild(b);
  if(f.fx){const x=document.createElement('div');x.className='fix';x.innerHTML=f.fx;el.appendChild(x);}
  const r=navAttr(f.nav); if(r) el.dataset.r=r;
  if(f.h>810) el.classList.add('nocut');

  if(f.sc==='V'){b.classList.add('sv');
    /* 화면 자체가 스크롤: 상태바 높이만큼 위로 올라간 사진도 보이도록 본문을 위까지 펼침 */
    b.style.top='0';b.style.height=H+'px';const w=document.createElement('div');w.className='inner';w.style.cssText='position:absolute;left:0;top:'+TOP+'px;width:402px;height:0';while(b.firstChild)w.appendChild(b.firstChild);b.appendChild(w);}
  {let n;while((n=el.querySelector('[data-t]:not([data-x])'))){n.setAttribute('data-x','');n.innerHTML=D.T[n.dataset.t]||'';}
   const ownBg=!f.sb&&f.bg&&!/^background:#f{3}(f{3})?;?$/i.test(f.bg.trim());
   /* 화면 자체 배경(그라데이션 등)이 있으면 상태바 자리도 그 배경이 그대로 이어지게(띠를 따로 칠하지 않음) */
   if(!el.classList.contains('nocut')&&!/^Onboarding/.test(f.n)&&!ownBg){const bg=f.sb||(window.SBAR&&SBAR[id])||f.bg||'background:#fff';if(bg){const sb=document.createElement('div');sb.className='sb';sb.style.background=bg.replace(/^background:|;$/g,'');el.appendChild(sb);}}
   const d=H-H0, base=el.classList.contains('nocut')?H0:H0-TOP;
   const still=f.sc!=='V'&&!b.querySelector('[data-sc="V"],[data-sc="B"]');
   for(const c of b.children){if(c.style.left==='1px'&&parseFloat(c.style.width)>=400)c.style.left='0px';} /* 404px 프레임의 1px 어긋남 → 왼쪽 흰 줄 제거 */
   if(/^Onboarding/.test(f.n)){el.classList.add('nocut');for(const c of b.children){const t=parseFloat(c.style.top);if(!isNaN(t))c.style.top=(t+TOP)+'px';}b.style.overflow='hidden';
     /* 아래 화살표 줄(Figma 기준 바닥 841px) 밑으로 홈바 영역만큼 여백을 남기고 맞춤 */
     const k=Math.min(1,(H-52)/841);if(k<1)fitScale(b,k,0,0);}
   else if(id==='2072:14657'&&d<0){b.style.overflow='hidden';const av=base+d;
     /* 원래 디자인: 아래 빈 공간을 먼저 쓰고, 안내 문구는 화면 바닥에 붙임. 그래도 모자라면 위 내용만 살짝 줄임 */
     const note=[...b.querySelectorAll(':scope>.t')].find(e=>/오류를 범할/.test(e.textContent));const k=Math.min(1,(av-82)/663);
     if(note)note.remove();if(k<1)fitScale(b,k,0,0);if(note){note.style.top=(av-20-parseFloat(note.style.height))+'px';b.appendChild(note);}}
   else if(FITALL.has(id)&&d<0){b.style.overflow='hidden';fitScale(b,(base+d)/base,0,0);} /* 스캔 과정 화면: 스크롤 없이 한 화면 */
   else if(TOGI[id])togIntro(b,TOGI[id],d);
   else if(still&&d<0)squeeze(b,base,d); else if(f.sc!=='V')adapt(b,base,d); const fx=el.querySelector(':scope>.fix'); if(fx)adapt(fx,base,d);}
  expand(el); return el;
}

function arm(root, scope){
  const list=[]; if(root.dataset.r) list.push(root); root.querySelectorAll('[data-r]').forEach(e=>list.push(e));
  for(const e of list) for(const a of acts(e)) if(a[0]==='AFTER_TIMEOUT'&&!(e.dataset.cs&&LINKED_CS.has(e.dataset.cs))){
    const t=setTimeout(()=>{ if(!e.isConnected) return; run(a,e); }, Math.max(0,a[1])*1000);
    (scope||timers).push(t);
  }
}
const clearT=()=>{timers.forEach(clearTimeout);timers=[];};

function anim(el, from, to, dur){return el.animate([from,to],{duration:dur,easing:EASE,fill:'both'}).finished.catch(()=>{});}
const OFF={LEFT:'translateX(100%)',RIGHT:'translateX(-100%)',TOP:'translateY(100%)',BOTTOM:'translateY(-100%)'};
const OUT={LEFT:'translateX(-100%)',RIGHT:'translateX(100%)',TOP:'translateY(-100%)',BOTTOM:'translateY(100%)'};
const REV={LEFT:'RIGHT',RIGHT:'LEFT',TOP:'BOTTOM',BOTTOM:'TOP'};

async function go(id, tt='', dur=.3, dir='', back=false){
  if(!D.F[id]){toast('이 화면은 이번 프로토타입 범위 밖이에요');return;}
  closeAll(true); clearT();
  const old=cur, nw=frameEl(id); stage.appendChild(nw); cur=nw; nw.querySelectorAll('[data-sl]').forEach(e=>e.scrollLeft=+e.dataset.sl); paintStrip(nw); normTabs(nw); if(id==='2072:9071')cartFar(nw); if(nw.querySelector('[data-cs="2072:7087"]')||/결제 금액/.test(nw.textContent))cartSync(nw);
  if(!back && old) hist.push({id:old.dataset.frame, tt, dur, dir});
  const ms=(dur===0?0:(dur||.3))*1000;
  if(window.startMotion) startMotion(nw);
  if(id==='2072:14539') nfcFx(nw);
  nfcAuto(nw,id);
  if(id==='2220:10940') tapHint(nw,'[data-id="2220:10941"]');
  if(id==='2072:14677') camFx(nw); else if(id==='2072:14703') scanFx(nw); else camStop();
  /* 카메라 스캔 결과: 원래 디자인 + 개선안의 'AI 예측 · 사진 기반' 태그와 점선 테두리만 */
  if(id==='2072:14657'&&!nw.querySelector('[data-id="5009:5141"]')){const src=frameEl('5009:4973').querySelector('[data-id="5009:5141"]');const ph=nw.querySelector('[data-id="2072:14658"]');
    if(src&&ph)ph.appendChild(src);const card=nw.querySelector('[data-id="2220:11371"]');if(card){card.style.boxShadow='none';card.style.border='1.5px dashed #b4e50d';card.style.boxSizing='border-box';}}
  /* 분석 화면 → 스캔 결과: 분석하던 사진 '그 자체'가 크기·위치·잘림을 바꾸며 결과 화면 사진이 됨(새 사진으로 바꿔 끼우지 않음) */
  if(old&&old.dataset.frame==='2072:14703'&&id==='2072:14657'){
    const aBox=old.querySelector('[data-id="2072:14709"]'),aClip=old.querySelector('[data-id="2072:14708"]'),aImg=old.querySelector('[data-id="2072:14710"]');
    const bBox=nw.querySelector('[data-id="2072:14658"]'),bImg=nw.querySelector('[data-id="2072:14659"]');
    if(CAM.shot&&bImg){bImg.style.background=`url(${CAM.shot}) center/cover no-repeat`;bImg.style.left='0';bImg.style.top='0';bImg.style.width='100%';bImg.style.height='100%';}
    if(aBox&&aImg&&bBox&&bImg){const sr=stage.getBoundingClientRect(),k=sr.width/W;const R=e=>{const r=e.getBoundingClientRect();return {x:(r.left-sr.left)/k,y:(r.top-sr.top)/k,w:r.width/k,h:r.height/k};};
      const a1=R(aBox),a2=R(aClip),A={x:Math.max(a1.x,a2.x),y:Math.max(a1.y,a2.y)};A.w=Math.min(a1.x+a1.w,a2.x+a2.w)-A.x;A.h=Math.min(a1.y+a1.h,a2.y+a2.h)-A.y;
      const B=R(bBox),AI=R(aImg),BI=R(bImg);
      const g=document.createElement('div');g.style.cssText=`left:${A.x}px;top:${A.y}px;width:${A.w}px;height:${A.h}px;overflow:hidden;z-index:60`;
      const im=document.createElement('div');im.style.cssText=`left:${AI.x-A.x}px;top:${AI.y-A.y}px;width:${AI.w}px;height:${AI.h}px;background:${getComputedStyle(aImg).backgroundImage} center/cover no-repeat`;g.appendChild(im);
      stage.appendChild(g);bBox.style.visibility='hidden';const ems=Math.max(ms,450),ez='cubic-bezier(.3,0,.2,1)';
      g.animate([{left:A.x+'px',top:A.y+'px',width:A.w+'px',height:A.h+'px',borderRadius:'0px'},{left:B.x+'px',top:B.y+'px',width:B.w+'px',height:B.h+'px',borderRadius:'24px'}],{duration:ems,easing:ez,fill:'forwards'});
      im.animate([{left:AI.x-A.x+'px',top:AI.y-A.y+'px',width:AI.w+'px',height:AI.h+'px'},{left:BI.x-B.x+'px',top:BI.y-B.y+'px',width:BI.w+'px',height:BI.h+'px'}],{duration:ems,easing:ez,fill:'forwards'})
        .finished.then(()=>{bBox.style.visibility='';g.remove();});
      await anim(nw,{opacity:0},{opacity:1},ms);old.remove();await new Promise(r=>setTimeout(r,ems-ms+20));tt='';}}
  if(old && tt && ms>0){
    if(tt==='MOVE_IN'){ anim(nw,{transform:OFF[dir]||OFF.LEFT},{transform:'none'},ms); await new Promise(r=>setTimeout(r,ms)); }
    else if(tt==='MOVE_OUT'){ stage.appendChild(old); await anim(old,{transform:'none'},{transform:OUT[dir]||OUT.LEFT},ms); }
    else if(tt==='PUSH'||tt==='SLIDE_IN'){ anim(old,{transform:'none'},{transform:OUT[dir]||OUT.LEFT},ms); await anim(nw,{transform:OFF[dir]||OFF.LEFT},{transform:'none'},ms); }
    else { await anim(nw,{opacity:0},{opacity:1},ms); }
  }
  if(old&&old.isConnected) old.remove();
  nw.getAnimations().forEach(a=>a.cancel());
  arm(nw); markJump(id);
  if(location.hash.slice(1)!==id) history.replaceState(null,'','#'+id);
}
function back(){
  if(ovs.length){closeTop();return;}
  const h=hist.pop(); if(!h) return;
  const tt=h.tt==='MOVE_IN'?'MOVE_OUT':h.tt==='MOVE_OUT'?'MOVE_IN':h.tt;
  go(h.id, tt, h.dur, REV[h.dir]||h.dir, true);
}

function overlay(id, tt, dur, dir){
  const f=D.F[id]; if(!f) return;
  const o=D.OV[id]||['C','rgba(0,0,0,.25)',1,0];
  const L=document.createElement('div'); L.className='ovl';
  const dim=document.createElement('div'); dim.className='dim'; dim.style.background=o[1]; L.appendChild(dim);
  const box=document.createElement('div'); box.className='box'; box.dataset.frame=id;
  const h=Math.min(f.h,H);
  box.style.cssText=`width:${f.w}px;height:${h}px;${f.bg};border-radius:${typeof o[3]==='number'?o[3]+'px':o[3]};`+
    (o[0]==='B'?`left:${(W-f.w)/2}px;bottom:0;`:o[0]==='T'?`left:0;top:0;`:`left:${(W-f.w)/2}px;top:${(H-h)/2}px;`)+
    (o[0]==='C'?'backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);':'');
  box.innerHTML=f.h1+(f.fx||''); const r=navAttr(f.nav); if(r) box.dataset.r=r;
  expand(box); L.appendChild(box); stage.appendChild(L);
  if(o[2]) dim.addEventListener('click',e=>{e.stopPropagation();closeTop();});
  const ms=(dur||.3)*1000;
  anim(dim,{opacity:0},{opacity:1},ms);
  if(tt==='MOVE_IN') anim(box,{transform:OFF[dir]||OFF.TOP},{transform:'none'},ms);
  else anim(box,{opacity:0,transform:o[0]==='C'?'scale(.96)':'none'},{opacity:1,transform:'none'},ms);
  const t=[]; ovs.push({L,box,dim,t,tt,dir,ms}); arm(box,t);
}
async function closeTop(instant){
  const o=ovs.pop(); if(!o) return; o.t.forEach(clearTimeout);
  if(!instant){
    anim(o.dim,{opacity:1},{opacity:0},220);
    await (o.tt==='MOVE_IN'?anim(o.box,{transform:'none'},{transform:OFF[o.dir]||OFF.TOP},240):anim(o.box,{opacity:1},{opacity:0},200));
  }
  o.L.remove();
}
function closeAll(instant){while(ovs.length)closeTop(instant);}

/* CHANGE_TO: 같은 컴포넌트 세트의 인스턴스를 찾아 변형 교체. 인스턴스 오버라이드가 있으면 그 인스턴스 전용 변환(IV) 사용 */
const STRIP=/(^|;)\s*(background|border-radius|box-shadow|overflow|border|border-width|box-sizing|backdrop-filter|width|height)\s*:[^;]*/g;
const ORIG={};
const FITALL=new Set(['2072:14539','2072:14677','2072:14703']);
/* 온보딩 2: 토글이 OFF/ON 에 닿는 순간 폰도 같이 바뀌도록 묶음(각자 타이머로 돌면 시간이 어긋남) */
const LINKED_CS=new Set(['2072:7263','2072:7222']);
const LINK={'2072:7349':['2072:7263','2072:7269',.4],'2072:7340':['2072:7263','2072:7264',.4],
  /* 온보딩 1: 음식이 바뀌는 순간 위험도 도형도 같이 */
  '2072:7236':['2072:7222','2072:7223',.45],'2072:7245':['2072:7222','2072:7227',.7],'2072:7254':['2072:7222','2072:7231',.7]};
/* 마지막→처음으로 되감기는 전환은 되돌아가는 움직임 대신 처음 장면이 다시 시작되듯 부드럽게 겹쳐 바뀜 */
const TTO={'2072:7236':['DISSOLVE',.45],'2072:7223':['DISSOLVE',.45]};
function swap(src, dest, tt, dur){
  if(TTO[dest]){tt=TTO[dest][0];dur=TTO[dest][1];}
  const v=D.V[dest]; if(!v) return;
  let inst=src.closest('[data-c]'); const want=v.cs;
  if(want){let e=src;inst=null;while(e&&e!==stage){if(e.dataset&&e.dataset.cs===want){inst=e;break;}e=e.parentElement;}}
  if(!inst){ if(want) return; inst=src.closest('[data-c]')||src; }
  if(!inst.isConnected) return;
  const key=inst.dataset.id; if(!ORIG[key]) ORIG[key]={c:inst.dataset.c,h:inst.outerHTML,w:parseFloat(inst.style.width),hh:parseFloat(inst.style.height)};
  const iv=D.IV[key+'|'+dest]; const V=iv||v; let nw, nh;
  if(dest===ORIG[key].c){ /* 처음 모습으로 돌아갈 때는 이 인스턴스의 원래 내용(가게 이름·주소 등)을 그대로 */
    const t=document.createElement('div');t.innerHTML=ORIG[key].h;nw=t.firstElementChild;nh=ORIG[key].hh;
    nw.style.left=inst.style.left;nw.style.top=inst.style.top;
  } else {
    nw=inst.cloneNode(false);
    /* 인스턴스 크기가 컴포넌트 원본과 다르면(아이콘을 줄여 쓴 경우 등) 크기를 유지하고 내용만 비율대로 */
    const iw=parseFloat(inst.style.width)||V.w, ih=parseFloat(inst.style.height)||V.h;
    const k=(!iv&&Math.abs(iw-V.w)>.5&&Math.abs(iw/V.w-ih/V.h)<.05)?iw/V.w:1;
    nh=k===1?V.h:ih;
    nw.setAttribute('style',(inst.getAttribute('style')||'').replace(STRIP,'')+`;width:${k===1?V.w:iw}px;height:${nh}px;`+V.bg+(k!==1?'border-radius:0;':''));
    nw.dataset.c=dest; nw.removeAttribute('data-t'); nw.removeAttribute('data-x'); nw.classList.remove('tap','sv','sh');
    const r=navAttr(V.nav); if(r) nw.dataset.r=r; else delete nw.dataset.r;
    nw.innerHTML=k===1?V.h1:`<div style="left:0;top:0;width:${V.w}px;height:${V.h}px;transform-origin:0 0;transform:scale(${k})">${V.h1}</div>`; expand(nw);
    if(nw.dataset.r && acts(nw).some(a=>a[0]!=='AFTER_TIMEOUT')) nw.classList.add('tap');
  }
  const oldH=parseFloat(inst.style.height)||0, dh=nh-oldH;
  const snap=tt==='SMART_ANIMATE'?snapTree(inst):null;
  inst.replaceWith(nw);
  /* on/off 탭: 하나를 켜면 같은 줄의 다른 '켜진' 탭은 꺼진 모습으로 */
  if(LINK[dest]){const [cs,to,du]=LINK[dest];const scr=nw.closest('.scr');const t=scr&&scr.querySelector(`[data-cs="${cs}"]`);if(t&&t.dataset.c!==to)swap(t,to,'SMART_ANIMATE',du);}
  if(VON[dest]){const par=nw.parentElement;if(par)for(const sib of [...par.children]){if(sib!==nw&&sib.dataset&&sib.dataset.cs===nw.dataset.cs&&VON[sib.dataset.c]&&OFFS[sib.dataset.cs+'|'+sib.textContent.trim()]){const o=OFFS[sib.dataset.cs+'|'+sib.textContent.trim()].cloneNode(true);o.style.left=sib.style.left;o.style.top=sib.style.top;o.classList.add('tap');sib.replaceWith(o);}}}
  if(Math.abs(dh)>.5) reflow(nw,dh);
  const ms=(dur===0?0:(dur||.3))*1000;
  if(tt==='SMART_ANIMATE'&&snap&&ms>0) smartAnim(snap,nw,ms,easeFor(dest));
  else if(tt==='DISSOLVE'){
    const ghost=inst.cloneNode(true); ghost.style.pointerEvents='none'; ghost.removeAttribute('data-r');
    nw.parentNode.insertBefore(ghost,nw.nextSibling);
    anim(nw,{opacity:0},{opacity:1},ms);
    anim(ghost,{opacity:1},{opacity:0},ms).then(()=>ghost.remove());
  }
  const scope=ovs.length&&ovs[ovs.length-1].box.contains(nw)?ovs[ovs.length-1].t:timers;
  /* Figma처럼 '지연 후' 동작은 앞 애니메이션이 끝난 뒤부터 시간을 잰다 */
  if(ms>0&&(tt==='SMART_ANIMATE'||tt==='DISSOLVE')){const t=setTimeout(()=>{if(nw.isConnected)arm(nw,scope);},ms);scope.push(t);} else arm(nw,scope);
}
/* Figma 스마트 애니메이트: 바뀌기 전/후 같은 자리(레이어 순서)의 요소끼리 위치·크기·색·투명도를 이어서 움직인다 */
const SA_PROPS=['left','top','width','height','opacity','backgroundColor','borderRadius','boxShadow','transform','backgroundSize','backgroundPosition'];
/* Figma 전환 곡선(목적지 변형별). 스프링은 실제 스프링 계산으로 곡선을 만든다 */
const EZ={"2072:4327":"EASE_IN","2072:4391":"EASE_IN","2072:4387":"EASE_IN","2072:4497":"BOUNCY","2072:4622":"EASE_IN","2072:4617":"EASE_IN","2072:4628":"EASE_IN","2072:4631":"EASE_IN","2072:4634":"EASE_IN","2072:4637":"EASE_IN","2072:4640":"EASE_IN","2072:4643":"EASE_IN","2072:4731":"EASE_IN","2072:4665":"EASE_IN","2072:4864":"EASE_IN","2072:4798":"EASE_IN","2072:4936":"EASE_IN_AND_OUT","2072:4934":"EASE_IN_AND_OUT","2072:4944":"EASE_IN","2072:4949":"EASE_IN","2072:4954":"EASE_IN","2072:4939":"EASE_IN","2072:4963":"SLOW","2072:4960":"SLOW","2072:4968":"EASE_IN","2072:4967":"EASE_IN","2072:4979":"EASE_IN","2072:4970":"EASE_IN","2072:4995":"EASE_IN","2072:5001":"EASE_IN","2072:4992":"EASE_IN","2072:4998":"EASE_IN","2072:5013":"EASE_IN","2072:5008":"BOUNCY","2072:5024":"EASE_IN_AND_OUT","2072:5019":"EASE_IN_AND_OUT","2072:5030":"EASE_IN_AND_OUT","2072:5042":"EASE_IN_AND_OUT","2072:5052":"EASE_IN_AND_OUT","2072:5037":"EASE_IN_AND_OUT","2072:5047":"EASE_IN_AND_OUT","2072:5063":"EASE_IN_AND_OUT","2072:5073":"EASE_IN_AND_OUT","2072:5058":"EASE_IN_AND_OUT","2072:5102":"EASE_IN","2072:5108":"EASE_IN","2072:5118":"EASE_IN","2072:5079":"EASE_IN","2072:5085":"EASE_IN","2072:5095":"EASE_IN","2072:5128":"BOUNCY","2072:5225":"SLOW","2072:5319":"SLOW","2072:5413":"SLOW","2072:5507":"SLOW","2072:5601":"SLOW","2072:5695":"SLOW","2072:5789":"SLOW","2072:5883":"SLOW","2072:5977":"SLOW","2072:6177":"EASE_IN","2072:6202":"EASE_IN","2072:6196":"EASE_IN","2072:6214":"EASE_IN","2072:6209":"EASE_IN","2072:6223":"BOUNCY","2072:6226":"SLOW","2072:6220":"SLOW","2072:6238":"SLOW","2072:6230":"SLOW","2072:6251":"SLOW","2072:6247":"SLOW","2072:6407":"SLOW","2072:6483":"SLOW","2072:6256":"SLOW","2072:6555":"SLOW","2072:6742":"SLOW","2072:6740":"SLOW","2072:6790":"BOUNCY","2072:6785":"GENTLE","2072:6745":"SLOW","2072:6782":"S:1,385,39.2","2072:6828":"GENTLE","2072:6799":"GENTLE","2072:7067":"EASE_IN_AND_OUT","2072:7077":"EASE_IN_AND_OUT","2072:6871":"EASE_IN_AND_OUT","2072:7072":"EASE_IN_AND_OUT","2072:7082":"EASE_IN_AND_OUT","2072:7098":"EASE_IN_AND_OUT","2072:7088":"EASE_IN_AND_OUT","2072:7108":"EASE_IN_AND_OUT","2072:7118":"EASE_IN_AND_OUT","2072:7128":"EASE_IN_AND_OUT","2072:7138":"EASE_IN_AND_OUT","2072:7148":"EASE_IN_AND_OUT","2072:7208":"EASE_IN","2072:7215":"EASE_IN","2072:7201":"EASE_IN","2072:7194":"EASE_IN","2072:7227":"QUICK","2072:7231":"QUICK","2072:7223":"QUICK","2072:7245":"S:1,268,18.6","2072:7254":"S:1,268,18.6","2072:7236":"S:1,268,18.6","2072:7269":"SLOW","2072:7264":"SLOW","2072:7285":"SLOW","2072:7297":"BOUNCY","2072:7275":"SLOW","2072:7321":"SLOW","2072:7310":"SLOW","2072:7343":"EASE_IN","2072:7337":"EASE_IN","2072:7349":"EASE_IN","2072:7340":"EASE_IN","2072:7352":"EASE_IN","2072:7346":"EASE_IN","2072:7422":"EASE_IN","2072:7417":"EASE_IN","2072:7433":"BOUNCY","2072:7428":"SLOW","2072:7489":"EASE_IN_AND_OUT","2072:7504":"EASE_IN_AND_OUT","2072:7518":"EASE_IN_AND_OUT","2072:7531":"EASE_IN_AND_OUT","2072:7543":"EASE_IN","2072:7580":"EASE_IN","2072:7565":"EASE_IN","2072:7560":"EASE_IN","2072:7575":"EASE_IN","2072:7570":"EASE_IN","2072:7555":"EASE_IN","2072:7592":"EASE_IN","2072:7598":"EASE_IN","2072:7589":"EASE_IN","2072:7595":"EASE_IN","2072:7611":"SLOW","2072:7605":"SLOW","2072:7620":"SLOW","2072:7675":"QUICK","2072:7623":"QUICK","2072:7701":"QUICK","2072:7727":"QUICK","2072:7753":"QUICK","2072:7779":"QUICK","2072:7805":"GENTLE","2072:7837":"SLOW","2072:7842":"SLOW","2072:7855":"SLOW","2072:7893":"SLOW","1992:11783":"SLOW","2072:7862":"SLOW","2072:7880":"SLOW","2072:7885":"SLOW","2072:7875":"SLOW","2072:7913":"SLOW","2072:7922":"SLOW","2072:7931":"SLOW","2072:7940":"SLOW","2072:7904":"SLOW","2299:11180":"EASE_IN","2299:11192":"EASE_IN","2299:11193":"EASE_IN"};
const SPR={GENTLE:[1,100,15],QUICK:[1,300,20],BOUNCY:[1,600,15],SLOW:[1,80,20]};
function springLin(m,k,c){const n=60,dt=1/240;let x=0,v=0,t=0;const pts=[];let T=0;
  /* 먼저 멈추는 시간(T) 계산 */
  {let xx=0,vv=0;for(let i=0;i<4800;i++){const a=(-k*(xx-1)-c*vv)/m;vv+=a*dt;xx+=vv*dt;if(Math.abs(xx-1)<.001&&Math.abs(vv)<.01){T=(i+1)*dt;break;}}if(!T)T=2;}
  for(let i=0;i<=n;i++){const tt=T*i/n;while(t<tt){const a=(-k*(x-1)-c*v)/m;v+=a*dt;x+=v*dt;t+=dt;}pts.push(+x.toFixed(4));}
  pts[n]=1;return 'linear('+pts.join(',')+')';}
function easeFor(dest){const z=easeFor0(dest);return (z.startsWith('linear(')&&!(window.CSS&&CSS.supports&&CSS.supports('transition-timing-function',z)))?'cubic-bezier(.34,1.4,.64,1)':z;} /* 구형 iOS: linear() 미지원이면 스프링 비슷한 곡선으로 */
function easeFor0(dest){const e=EZ[dest];if(!e)return 'cubic-bezier(.3,0,.2,1)';
  if(e==='EASE_IN')return 'cubic-bezier(.42,0,1,1)';if(e==='EASE_IN_AND_OUT')return 'cubic-bezier(.42,0,.58,1)';
  if(SPR[e])return springLin(...SPR[e]);if(e.startsWith('S:'))return springLin(...e.slice(2).split(',').map(Number));return 'ease-out';}
/* Figma처럼 레이어 이름으로 짝을 맞춘다(이름이 같으면 같은 순서끼리) */
const nmOf=el=>{const id=el.dataset&&el.dataset.id;if(!id)return null;const k=id.split(';').pop();return (window.NM&&NM[k])||null;};
function kidKeys(el){const cnt={};return [...el.children].filter(c=>!c.classList.contains('ghost')).map((c,i)=>{const n=nmOf(c);const b=n!==null?'n:'+n:'i:'+i;cnt[b]=(cnt[b]||0)+1;return [c,b+'#'+cnt[b]];});}
const lookOf=el=>el.dataset.v?vurl(el.dataset.v):'';
function snapTree(root){const m=new Map();(function walk(el,p){const cs=getComputedStyle(el);const o={el,tag:el.tagName,v:lookOf(el),txt:el.classList.contains('t')?el.textContent:'',bgi:cs.backgroundImage};
    for(const k of SA_PROPS)o[k]=cs[k];o.color=el.classList.contains('t')?(el.querySelector('span')?getComputedStyle(el.querySelector('span')).color:''):'';m.set(p,o);
    if(el.classList.contains('t'))return;for(const [c,k] of kidKeys(el))walk(c,p+'/'+k);})(root,'');return m;}
function smartAnim(snap,root,ms,ez){const opt={duration:ms,easing:ez||'cubic-bezier(.3,0,.2,1)'};const used=new Set();
  (function walk(el,p){const o=snap.get(p);
    if(!o||o.tag!==el.tagName){if(el!==root)el.animate([{opacity:0},{opacity:getComputedStyle(el).opacity}],opt);return;}
    used.add(p);
    const cs=getComputedStyle(el),from={},to={};
    for(const k of SA_PROPS){if(o[k]!==cs[k]){from[k]=o[k];to[k]=cs[k];}}
    const look=(o.v!==lookOf(el))||(o.txt!==(el.classList.contains('t')?el.textContent:''))||(o.v===''&&o.bgi!==cs.backgroundImage);
    if(look&&el!==root){const g=o.el.cloneNode(true);g.classList.add('ghost');g.style.pointerEvents='none';el.parentNode.insertBefore(g,el);
      g.animate([{left:o.left,top:o.top,width:o.width,height:o.height,transform:o.transform,opacity:o.opacity},{left:cs.left,top:cs.top,width:cs.width,height:cs.height,transform:cs.transform,opacity:0}],opt).finished.then(()=>g.remove()).catch(()=>g.remove());
      from.opacity=0;to.opacity=cs.opacity;}
    if(o.color&&el.classList.contains('t')){const sp=el.querySelectorAll('span'),c2=sp[0]&&getComputedStyle(sp[0]).color;if(c2&&c2!==o.color)sp.forEach(x=>x.animate([{color:o.color},{color:c2}],opt));}
    /* 바탕을 꽉 덮던 알약이 줄어드는 경우, 바탕색은 처음부터 바뀐 색으로(가려져 있던 색이 비치지 않게) */
    if(el===root&&from.backgroundColor){const ow=parseFloat(o.width)||1,oh=parseFloat(o.height)||1;
      const cover=[...snap.entries()].some(([q,x])=>q.split('/').length===2&&parseFloat(x.width)*parseFloat(x.height)>=ow*oh*.85);
      if(cover){el.animate([{backgroundColor:to.backgroundColor},{backgroundColor:to.backgroundColor}],{duration:ms});delete from.backgroundColor;delete to.backgroundColor;}}
    if(Object.keys(from).length)el.animate([from,to],opt);
    if(el.classList.contains('t'))return;for(const [c,k] of kidKeys(el))walk(c,p+'/'+k);})(root,'');
  /* 사라지는 레이어는 제자리에서 흐려지며 사라짐 */
  for(const [p,o] of snap){if(used.has(p)||!p)continue;const par=p.slice(0,p.lastIndexOf('/'));if(!used.has(par)&&par!=='')continue;
    const host=(function find(el,q){if(q===par)return el;for(const [c,k] of kidKeys(el)){const r=find(c,q+'/'+k);if(r)return r;}return null;})(root,'');
    if(!host||host.classList.contains('t'))continue;const g=o.el;g.classList.add('ghost');g.style.pointerEvents='none';host.appendChild(g);
    g.animate([{opacity:o.opacity},{opacity:0}],opt).finished.then(()=>g.remove()).catch(()=>g.remove());}}
/* 오토레이아웃 부모 안에서 크기가 바뀌면 뒤 형제들을 밀어준다 */
function reflow(el,dh){
  let e=el;
  while(e&&e.parentElement&&e.parentElement!==stage){
    const p=e.parentElement, al=p.dataset&&p.dataset.al; if(!al||al[0]!=='V') break;
    const top=parseFloat(e.style.top)||0;
    for(const s of p.children){ if(s===e||s.classList.contains('ghost')) continue; const t=parseFloat(s.style.top); if(!isNaN(t)&&t>top) s.style.top=(t+dh)+'px'; }
    const ph=parseFloat(p.style.height); if(!isNaN(ph)) p.style.height=(ph+dh)+'px';
    if(p.dataset.sc) break; e=p;
  }
}

function run(a, el){
  const [trig,,type,navi,dest,tt,dur,dir]=a;
  if(type==='BACK') return back();
  if(type==='CLOSE') return closeTop();
  if(type!=='NODE') return;
  if(navi==='NAVIGATE') return go(dest, tt, dur, dir);
  if(navi==='OVERLAY') return overlay(dest, tt, dur, dir);
  if(navi==='SWAP'){ closeTop(true); return overlay(dest, tt, dur, dir); }
  if(navi==='CHANGE_TO') return swap(el, dest, tt, dur);
}
stage.addEventListener('click',e=>{
  if(dragged){dragged=false;return;}
  let el=e.target.closest('[data-r]');
  /* 안쪽 아이콘(체크 등)과 바깥 줄이 둘 다 '변형 바꾸기'면 바깥 줄 하나로 처리 → 아이콘과 줄이 함께 바뀜 */
  {const isCh=x=>{const L=acts(x).filter(a=>a[0]==='ON_CLICK');return L.length&&L.every(a=>a[3]==='CHANGE_TO');};
   if(el&&isCh(el)){let p=el.parentElement&&el.parentElement.closest('[data-r]');while(p&&stage.contains(p)){if(isCh(p))el=p;else break;p=p.parentElement&&p.parentElement.closest('[data-r]');}}}
  while(el && stage.contains(el)){
    const L=acts(el).filter(a=>a[0]==='ON_CLICK'||a[0]==='ON_DRAG'||a[0]==='ON_PRESS');
    if(L.length){
      /* 여러 CHANGE_TO가 한 번에 걸리면 바깥 인스턴스부터 바꾸고, 그 안에 포함된 건 건너뜀 */
      const ch=L.filter(a=>a[3]==='CHANGE_TO'), other=L.filter(a=>a[3]!=='CHANGE_TO');
      const tgt=a=>{const v=D.V[a[4]];if(!v||!v.cs)return null;let x=el;while(x&&x!==stage){if(x.dataset&&x.dataset.cs===v.cs)return x;x=x.parentElement;}return null;};
      const T=ch.map(a=>[a,tgt(a)]).filter(z=>z[1]);
      T.sort((a,b)=>a[1].contains(b[1])?-1:b[1].contains(a[1])?1:0);
      const done=[];
      for(const [a,t] of T){ if(done.some(d=>d.contains(t))) continue; done.push(t); run(a,el); }
      other.forEach(a=>run(a,el));
      return;}
    el=el.parentElement&&el.parentElement.closest('[data-r]');
  }
});
/* 데스크톱 휠: 커서가 고정 헤더나 가로 스크롤 줄 위에 있어도, 클릭 없이 화면의 세로 스크롤이 바로 움직이게 */
stage.addEventListener('wheel',e=>{if(Math.abs(e.deltaY)<=Math.abs(e.deltaX))return;
  for(let el=e.target;el&&el!==stage;el=el.parentElement){const cs=getComputedStyle(el);if(/(auto|scroll)/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+1)return;}
  const scrs=[...stage.querySelectorAll('.scr')];const scr=scrs[scrs.length-1];if(!scr)return;
  const cand=[...scr.querySelectorAll('.sv,.body')].filter(el=>{const cs=getComputedStyle(el);return /(auto|scroll)/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+1;});
  if(!cand.length)return;const sc=cand.sort((a,b)=>b.clientHeight-a.clientHeight)[0];
  const k=stage.getBoundingClientRect().width/W||1;sc.scrollTop+=e.deltaY/k;e.preventDefault();},{passive:false});
function dragScroll(el){
  let sx=0,sl=0,down=false;
  el.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;down=true;sx=e.clientX;sl=el.scrollLeft;});
  addEventListener('pointermove',e=>{if(!down)return;const d=e.clientX-sx;if(Math.abs(d)>4)dragged=true;el.scrollLeft=sl-d/(stage.getBoundingClientRect().width/W);});
  addEventListener('pointerup',()=>{down=false;setTimeout(()=>dragged=false,0);});
}
function toast(m){const t=document.createElement('div');t.className='toast';t.textContent=m;stage.appendChild(t);setTimeout(()=>t.remove(),2200);}

function markJump(id){const g=(D.F[id]||{}).g||'';const k=g.startsWith('scan')?'2072:14632':g.startsWith('tog')?'2308:15149':'2072:9136';
  document.querySelectorAll('#jump button').forEach(b=>b.classList.toggle('on',b.dataset.go===k));}
document.querySelectorAll('#jump button').forEach(b=>b.onclick=()=>{hist=[];go(b.dataset.go);});
addEventListener('keydown',e=>{if(e.key==='Escape'||e.key==='Backspace')back();});
addEventListener('hashchange',()=>{const id=decodeURIComponent(location.hash.slice(1));if(D.F[id]&&(!cur||cur.dataset.frame!==id)){hist=[];go(id);}});
fit();
const start=decodeURIComponent(location.hash.slice(1));
go(D.F[start]?start:'2072:9136');
