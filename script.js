/* ============================================================
   ANÁLISIS NUMÉRICO — MÉTODOS DE BÚSQUEDA DE RAÍCES
   Capítulo 6 — Chapra & Canale
   Lógica matemática intacta · Diseño visual actualizado
   ============================================================ */
'use strict';

// ─── Utilidades ──────────────────────────────────────────────
const fmt  = (v, d=8) => { if (v===null||v===undefined) return '—'; if (!isFinite(v)) return '±∞'; return parseFloat(v.toFixed(d)).toString(); };
const pct  = v => (v===null||v===undefined||!isFinite(v)) ? '—' : fmt(v,6)+'%';

// ─── Plotly tema claro ───────────────────────────────────────
const PL = (title, xl='x', yl='f(x)') => ({
  title: { text: title, font: { color:'#1e3260', family:'Montserrat, sans-serif', size:13 } },
  paper_bgcolor: '#ffffff',
  plot_bgcolor:  '#f8fafc',
  font: { color:'#475569', family:'JetBrains Mono, monospace', size:11 },
  xaxis: { title:{text:xl,font:{color:'#3d4f6e'}}, gridcolor:'#e2e8f0', zerolinecolor:'#94a3b8', zerolinewidth:2, color:'#475569', tickfont:{color:'#475569'} },
  yaxis: { title:{text:yl,font:{color:'#3d4f6e'}}, gridcolor:'#e2e8f0', zerolinecolor:'#94a3b8', zerolinewidth:2, color:'#475569', tickfont:{color:'#475569'} },
  legend: { font:{color:'#3d4f6e'}, bgcolor:'rgba(255,255,255,0.85)', bordercolor:'#dde3ed', borderwidth:1 },
  margin: { l:58, r:28, t:48, b:52 }, autosize:true
});
const PC = { responsive:true, displaylogo:false, modeBarButtonsToRemove:['sendDataToCloud','toImage'] };

// Paleta de colores para curvas
const C = { blue:'#2563eb', green:'#059669', amber:'#d97706', violet:'#7c3aed', rose:'#e11d48', cyan:'#0891b2', slate:'#475569' };

function linspace(a,b,n){ const r=[]; for(let i=0;i<n;i++) r.push(a+(b-a)*i/(n-1)); return r; }

// ─── Métodos Numéricos ────────────────────────────────────────
function fixedPoint(g,f,x0,tol,maxIter=200){
  const rows=[]; rows.push({n:0,x:x0,fx:f(x0),ea:null,stop:'—'});
  let xp=x0;
  for(let i=1;i<=maxIter;i++){
    const xn=g(xp), ea=Math.abs((xn-xp)/xn)*100, ok=ea<=tol;
    rows.push({n:i,x:xn,fx:f(xn),ea,stop:pct(ea),converged:ok});
    if(ok) break; xp=xn;
  }
  return rows;
}

function fixedPointFixed(g,f,x0,n){
  const rows=[]; rows.push({n:0,x:x0,fx:f(x0),ea:null,stop:'—'}); let x=x0;
  for(let i=1;i<=n;i++){ const xn=g(x),ea=Math.abs((xn-x)/xn)*100; rows.push({n:i,x:xn,fx:f(xn),ea,stop:pct(ea),converged:i===n}); x=xn; }
  return rows;
}

function newtonRaphson(f,df,x0,tol,maxIter=80,fixedN=false){
  const rows=[]; rows.push({n:0,x:x0,fx:f(x0),dfx:df(x0),ea:null,stop:'—'}); let x=x0;
  for(let i=1;i<=maxIter;i++){
    const dv=df(x);
    if(Math.abs(dv)<1e-15){ rows.push({n:i,x,fx:f(x),dfx:dv,ea:null,stop:"⚠ f'=0",diverged:true}); break; }
    const xn=x-f(x)/dv, ea=Math.abs((xn-x)/xn)*100, ok=!fixedN&&tol!==null&&ea<=tol;
    rows.push({n:i,x:xn,fx:f(xn),dfx:df(xn),ea,stop:pct(ea),converged:ok,diverged:!isFinite(xn)||Math.abs(xn)>1e9});
    if(!isFinite(xn)||Math.abs(xn)>1e9){ rows[rows.length-1].diverged=true; break; }
    if(ok) break; x=xn;
  }
  return rows;
}

function newtonFixed(f,df,x0,n){
  const rows=[]; rows.push({n:0,x:x0,fx:f(x0),dfx:df(x0),ea:null,stop:'—'}); let x=x0;
  for(let i=1;i<=n;i++){ const dv=df(x),xn=x-f(x)/dv,ea=Math.abs((xn-x)/xn)*100; rows.push({n:i,x:xn,fx:f(xn),dfx:df(xn),ea,stop:pct(ea),converged:i===n}); x=xn; }
  return rows;
}

function secant(f,x0,x1,tol,maxIter=80){
  const rows=[]; rows.push({n:0,x:x0,fx:f(x0),ea:null,stop:'—'}); rows.push({n:1,x:x1,fx:f(x1),ea:null,stop:'—'});
  let xp=x0,xc=x1;
  for(let i=2;i<=maxIter+1;i++){
    const fp=f(xp),fc=f(xc),den=fc-fp;
    if(Math.abs(den)<1e-15){ rows.push({n:i,x:xc,fx:fc,ea:null,stop:'⚠ f(xi)=f(xi-1)',diverged:true}); break; }
    const xn=xc-fc*(xc-xp)/den, ea=Math.abs((xn-xc)/xn)*100, ok=tol!==null&&ea<=tol;
    rows.push({n:i,x:xn,fx:f(xn),ea,stop:pct(ea),converged:ok,diverged:!isFinite(xn)});
    if(!isFinite(xn)||Math.abs(xn)>1e9){ rows[rows.length-1].diverged=true; break; }
    if(ok) break; xp=xc; xc=xn;
  }
  return rows;
}

function secantFixed(f,x0,x1,n){
  const rows=[]; rows.push({n:0,x:x0,fx:f(x0),ea:null,stop:'—'}); rows.push({n:1,x:x1,fx:f(x1),ea:null,stop:'—'});
  let xp=x0,xc=x1;
  for(let i=2;i<=n+1;i++){
    const fc=f(xc),fp=f(xp),xn=xc-fc*(xc-xp)/(fc-fp),ea=Math.abs((xn-xc)/xn)*100;
    rows.push({n:i,x:xn,fx:f(xn),ea,stop:pct(ea),converged:i===n+1}); xp=xc; xc=xn; if(i-1>=n) break;
  }
  return rows;
}

function modSecant(f,x0,delta,tol,maxIter=80){
  const rows=[]; rows.push({n:0,x:x0,fx:f(x0),ea:null,stop:'—'}); let x=x0;
  for(let i=1;i<=maxIter;i++){
    const fx=f(x),fxd=f(x+delta*x),den=fxd-fx;
    if(Math.abs(den)<1e-15){ rows.push({n:i,x,fx,ea:null,stop:'⚠ den=0',diverged:true}); break; }
    const xn=x-(delta*x*fx)/den, ea=Math.abs((xn-x)/xn)*100, ok=tol!==null&&ea<=tol;
    rows.push({n:i,x:xn,fx:f(xn),ea,stop:pct(ea),converged:ok}); if(ok) break; x=xn;
  }
  return rows;
}

function modSecantFixed(f,x0,delta,n){
  const rows=[]; rows.push({n:0,x:x0,fx:f(x0),ea:null,stop:'—'}); let x=x0;
  for(let i=1;i<=n;i++){ const fx=f(x),fxd=f(x+delta*x),xn=x-(delta*x*fx)/(fxd-fx),ea=Math.abs((xn-x)/xn)*100; rows.push({n:i,x:xn,fx:f(xn),ea,stop:pct(ea),converged:i===n}); x=xn; }
  return rows;
}

function findRootsNR(f,df,guesses){
  return guesses.map(x0=>{ let x=x0; for(let i=0;i<200;i++){ const d=df(x); if(Math.abs(d)<1e-12) break; const xn=x-f(x)/d; if(Math.abs(xn-x)<1e-12){x=xn;break;} x=xn; } return x; });
}

function findRoot(f,a,b,tol=1e-12){ if(f(a)*f(b)>0) return a; for(let i=0;i<300;i++){ const m=(a+b)/2; if(Math.abs(b-a)<tol) return m; f(m)*f(a)<0?b=m:a=m; } return (a+b)/2; }

// ─── Construcción de Tablas ───────────────────────────────────
function buildTable(rows,cols){
  const ths=cols.map(c=>`<th>${c.label}</th>`).join('');
  const trs=rows.map((r,idx)=>{
    const cls=r.diverged?'diverge-row':r.converged?'converged':idx===rows.length-1?'highlight-row':'';
    const tds=cols.map(c=>{
      let v=r[c.key], d;
      if(c.key==='n') d=v;
      else if(c.key==='stop') d=v||'—';
      else if(c.key==='ea'&&(v===null||v===undefined)) d='—';
      else d=fmt(v,c.dec||8);
      const cc=(r.diverged&&c.key!=='n')?'warning-cell':'';
      return `<td class="${cc}">${d}</td>`;
    }).join('');
    return `<tr class="${cls}">${tds}</tr>`;
  }).join('');
  return `<table><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>`;
}

const CB = [{key:'n',label:'n'},{key:'x',label:'xₙ',dec:8},{key:'fx',label:'f(xₙ)',dec:8},{key:'ea',label:'εa (%)',dec:6},{key:'stop',label:'Criterio'}];
const CNR= [{key:'n',label:'n'},{key:'x',label:'xₙ',dec:8},{key:'fx',label:'f(xₙ)',dec:8},{key:'dfx',label:"f'(xₙ)",dec:8},{key:'ea',label:'εa (%)',dec:6},{key:'stop',label:'Criterio'}];

// ─── Result Box ───────────────────────────────────────────────
function buildResult(rows,label,extra=''){
  const last=rows[rows.length-1];
  const ok=last.converged||(!last.diverged);
  const statusHTML=last.diverged
    ?`<span style="color:#dc2626;font-weight:700">⚠ No convergió / Divergió</span>`
    :`<span style="color:#065f46;font-weight:700">✓ Convergió</span>`;
  return `<div class="result-box">
    <span class="r-label">${label}</span>
    <div class="r-value">x* ≈ ${fmt(last.x,10)}</div>
    <div class="r-detail">f(x*) = ${fmt(last.fx,8)} &nbsp;·&nbsp; Iteraciones: ${last.n} &nbsp;·&nbsp; ${statusHTML}${last.ea!==null?` &nbsp;·&nbsp; εa = ${pct(last.ea)}`:''}
    </div>${extra?`<div class="r-extra">${extra}</div>`:''}
  </div>`;
}

// ─── Toggle / Tabs ────────────────────────────────────────────
window.toggleCard=id=>{
  const b=document.getElementById('body-'+id), h=document.querySelector(`#${id} .ex-header`);
  if(!b) return; b.classList.toggle('hidden'); h.classList.toggle('collapsed');
};
window.showTab=(exId,tab)=>{
  document.querySelectorAll(`#ex${exId} .tab-content`).forEach(el=>el.classList.remove('active'));
  document.querySelectorAll(`#ex${exId} .tab-btn`).forEach(el=>el.classList.remove('active'));
  const c=document.getElementById(`tab${exId}-${tab}`); if(c) c.classList.add('active');
  const map={a:0,b:1,c:2,d:3,e:4};
  const btns=document.querySelectorAll(`#ex${exId} .tab-btn`);
  if(btns[map[tab]]) btns[map[tab]].classList.add('active');
};

// ════════════════════════════════════════════════════
// EJERCICIO 6.1
// ════════════════════════════════════════════════════
function setupEx61(){
  const f=x=>Math.sin(Math.sqrt(x))-x, g=x=>Math.sin(Math.sqrt(x)), gp=x=>Math.cos(Math.sqrt(x))/(2*Math.sqrt(x));
  const rows=fixedPoint(g,f,0.5,0.01,200);
  document.getElementById('table61').innerHTML=buildTable(rows,CB);
  const cRows=[]; for(let i=2;i<rows.length;i++) if(rows[i].ea&&rows[i-1].ea) cRows.push({n:rows[i].n,ea:rows[i].ea,ratio:rows[i].ea/rows[i-1].ea});
  document.getElementById('conv61').innerHTML=buildTable(cRows.slice(0,14),[{key:'n',label:'n'},{key:'ea',label:'εa (%)',dec:6},{key:'ratio',label:'εa(n)/εa(n-1)',dec:4}]);
  const root=rows[rows.length-1].x;
  document.getElementById('result61').innerHTML=buildResult(rows,'Raíz aproximada — Punto Fijo',`Convergencia <strong>lineal</strong>: ratio → |g'(x*)| ≈ ${fmt(Math.abs(gp(root)),4)}`);
  const xs=linspace(0.01,1.5,400);
  Plotly.newPlot('plot61',[
    {x:xs,y:xs.map(f),mode:'lines',name:'f(x)=sin(√x)−x',line:{color:C.blue,width:2.5}},
    {x:xs,y:xs.map(g),mode:'lines',name:'g(x)=sin(√x)',line:{color:C.amber,width:2,dash:'dash'}},
    {x:[0,1.5],y:[0,0],mode:'lines',showlegend:false,line:{color:'#94a3b8',width:1}},
    {x:[root],y:[f(root)],mode:'markers',name:`Raíz≈${fmt(root,6)}`,marker:{color:C.green,size:12,symbol:'circle-open',line:{width:3}}}
  ],PL('f(x)=sin(√x)−x y g(x)=sin(√x)'),PC);
}

// ════════════════════════════════════════════════════
// EJERCICIO 6.2
// ════════════════════════════════════════════════════
function setupEx62(){
  const f=x=>2*x**3-11.7*x**2+17.7*x-5, df=x=>6*x**2-23.4*x+17.7;
  const g=x=>(5+11.7*x**2-2*x**3)/17.7, gp=x=>(23.4*x-6*x**2)/17.7;
  const xs=linspace(-0.5,5,500), roots=findRootsNR(f,df,[0.3,2.0,3.6]);
  Plotly.newPlot('plot62a',[
    {x:xs,y:xs.map(f),mode:'lines',name:'f(x)=2x³−11.7x²+17.7x−5',line:{color:C.blue,width:2.5}},
    {x:[-0.5,5],y:[0,0],mode:'lines',showlegend:false,line:{color:'#94a3b8',width:1}},
    {x:roots,y:roots.map(r=>f(r)),mode:'markers',name:'Raíces',marker:{color:C.green,size:12,symbol:'circle-open',line:{width:3}},text:roots.map(r=>`x≈${fmt(r,6)}`),hoverinfo:'text+x+y'}
  ],PL('f(x)=2x³−11.7x²+17.7x−5'),PC);
  const rowsPF=fixedPointFixed(g,f,3,3);
  document.getElementById('table62b').innerHTML=buildTable(rowsPF,CB);
  document.getElementById('result62b').innerHTML=buildResult(rowsPF,'Punto Fijo (3 iteraciones)',`g'(x₀=3)=${fmt(gp(3),4)} → |g'|<1, converge`);
  const rowsNR=newtonFixed(f,df,3,3);
  document.getElementById('table62c').innerHTML=buildTable(rowsNR,CNR);
  document.getElementById('result62c').innerHTML=buildResult(rowsNR,'Newton-Raphson (3 iteraciones)');
  const rowsSE=secantFixed(f,3,4,3);
  document.getElementById('table62d').innerHTML=buildTable(rowsSE,CB);
  document.getElementById('result62d').innerHTML=buildResult(rowsSE,'Secante (3 iteraciones)');
  const rowsSM=modSecantFixed(f,3,0.01,3);
  document.getElementById('table62e').innerHTML=buildTable(rowsSM,CB);
  document.getElementById('result62e').innerHTML=buildResult(rowsSM,'Secante Modificada (3 iteraciones)');
}

// ════════════════════════════════════════════════════
// EJERCICIO 6.3
// ════════════════════════════════════════════════════
function setupEx63(){
  const f=x=>-0.9*x**2+1.7*x+2.5, df=x=>-1.8*x+1.7;
  const g=x=>Math.sqrt((1.7*x+2.5)/0.9), gp=x=>0.85/Math.sqrt(0.9*(1.7*x+2.5));
  const rowsPF=fixedPoint(g,f,5,0.01,200);
  document.getElementById('table63a').innerHTML=buildTable(rowsPF,CB);
  document.getElementById('result63a').innerHTML=buildResult(rowsPF,'Punto Fijo',`|g'(x*)|≈${fmt(Math.abs(gp(rowsPF[rowsPF.length-1].x)),4)}<1 → converge`);
  const rowsNR=newtonRaphson(f,df,5,0.01);
  document.getElementById('table63b').innerHTML=buildTable(rowsNR,CNR);
  const root=rowsNR[rowsNR.length-1].x;
  document.getElementById('result63b').innerHTML=buildResult(rowsNR,'Newton-Raphson',`Comprobación: f(${fmt(root,6)})=${fmt(f(root),10)}`);
  const xs=linspace(-2,6,400);
  Plotly.newPlot('plot63',[
    {x:xs,y:xs.map(f),mode:'lines',name:'f(x)=−0.9x²+1.7x+2.5',line:{color:C.violet,width:2.5}},
    {x:[-2,6],y:[0,0],mode:'lines',showlegend:false,line:{color:'#94a3b8',width:1}},
    {x:[root,-0.971],y:[f(root),f(-0.971)],mode:'markers',name:'Raíces',marker:{color:C.green,size:12,symbol:'circle-open',line:{width:3}}}
  ],PL('f(x)=−0.9x²+1.7x+2.5'),PC);
}

// ════════════════════════════════════════════════════
// EJERCICIO 6.4
// ════════════════════════════════════════════════════
function setupEx64(){
  const f=x=>-1+5.5*x-4*x**2+0.5*x**3, df=x=>5.5-8*x+1.5*x**2;
  const xs=linspace(-0.5,8,500), roots=findRootsNR(f,df,[0.2,3.0,6.0]);
  Plotly.newPlot('plot64a',[
    {x:xs,y:xs.map(f),mode:'lines',name:'f(x)=0.5x³−4x²+5.5x−1',line:{color:C.green,width:2.5}},
    {x:[-0.5,8],y:[0,0],mode:'lines',showlegend:false,line:{color:'#94a3b8',width:1}},
    {x:roots,y:roots.map(r=>f(r)),mode:'markers',name:'Raíces',marker:{color:C.amber,size:12,symbol:'circle-open',line:{width:3}},text:roots.map(r=>`x≈${fmt(r,6)}`),hoverinfo:'text+x+y'}
  ],PL('f(x)=0.5x³−4x²+5.5x−1'),PC);
  [[0.2,'r1'],[3.0,'r2'],[6.0,'r3']].forEach(([x0,id])=>{
    const rows=newtonRaphson(f,df,x0,0.01);
    document.getElementById(`table64${id}`).innerHTML=`<p style="padding:0.5rem 0.8rem;font-size:0.8rem;font-family:var(--font-mono);color:var(--text-3)">Raíz con x₀=${x0}</p>`+buildTable(rows,CNR);
  });
  document.getElementById('result64').innerHTML=`<div class="result-box"><span class="r-label">Raíces reales de f(x)=0.5x³−4x²+5.5x−1</span>${roots.map((r,i)=>`<div class="r-value" style="font-size:1.1rem">x${i+1} ≈ ${fmt(r,10)}</div>`).join('')}<div class="r-detail">Verificación: f(x₁)=${fmt(f(roots[0]),6)}, f(x₂)=${fmt(f(roots[1]),6)}, f(x₃)=${fmt(f(roots[2]),6)}</div></div>`;
}

// ════════════════════════════════════════════════════
// EJERCICIO 6.5
// ════════════════════════════════════════════════════
function setupEx65(){
  const f=x=>-1+5.5*x-4*x**2+0.5*x**3, df=x=>5.5-8*x+1.5*x**2;
  const disc=64-4*1.5*5.5, xc2=(8+Math.sqrt(disc))/3;
  const rows452=newtonRaphson(f,df,4.52,0.01,30), rows454=newtonRaphson(f,df,4.54,0.01,30);
  document.getElementById('table65a').innerHTML=buildTable(rows452,CNR);
  document.getElementById('table65b').innerHTML=buildTable(rows454,CNR);
  const l452=rows452[rows452.length-1], l454=rows454[rows454.length-1];
  document.getElementById('result65a').innerHTML=`<div class="result-box"><span class="r-label">x₀=4.52 → resultado</span><div class="r-value">x*≈${fmt(l452.x,8)}</div><div class="r-detail">f(x*)=${fmt(l452.fx,8)} · Iter:${l452.n} · f'(x₀)=${fmt(df(4.52),8)}</div></div>`;
  document.getElementById('result65b').innerHTML=`<div class="result-box"><span class="r-label">x₀=4.54 → resultado</span><div class="r-value">x*≈${fmt(l454.x,8)}</div><div class="r-detail">f(x*)=${fmt(l454.fx,8)} · Iter:${l454.n} · f'(x₀)=${fmt(df(4.54),8)}</div></div>`;
  const xs=linspace(-0.5,8,600);
  Plotly.newPlot('plot65',[
    {x:xs,y:xs.map(f),mode:'lines',name:'f(x)',line:{color:C.green,width:2.5}},
    {x:xs,y:xs.map(df),mode:'lines',name:"f'(x)",line:{color:C.amber,width:1.5,dash:'dash'}},
    {x:[-0.5,8],y:[0,0],mode:'lines',showlegend:false,line:{color:'#94a3b8',width:1}},
    {x:[xc2],y:[0],mode:'markers',name:`Punto crítico x≈${fmt(xc2,4)}`,marker:{color:C.rose,size:11,symbol:'x',line:{width:3}}},
    {x:[4.52,4.54],y:[f(4.52),f(4.54)],mode:'markers',name:'x₀ iniciales',marker:{color:C.violet,size:10,symbol:'diamond',line:{width:2}}}
  ],PL("Peculiaridad NR cerca de f'(x)=0"),PC);
  document.getElementById('explain65').innerHTML=`<div class="explanation-card"><h4>⚠️ Explicación de la Peculiaridad</h4><p>La función tiene un punto crítico en <strong>x*≈${fmt(xc2,6)}</strong> donde f'(x)=0.</p><p>Con <strong>x₀=4.52</strong>: f'(4.52)=${fmt(df(4.52),6)}. El denominador es muy pequeño, el salto de NR es enorme y puede converger a una raíz distante o divergir.</p><p>Con <strong>x₀=4.54</strong>: f'(4.54)=${fmt(df(4.54),6)}. El salto lleva hacia x₃≈${fmt(l454.x,6)}.</p><p>Esta <em>sensibilidad a la condición inicial</em> es característica de NR cuando f'(x₀)≈0.</p></div>`;
}

// ════════════════════════════════════════════════════
// EJERCICIO 6.6
// ════════════════════════════════════════════════════
function setupEx66(){
  const f=x=>-12-21*x+18*x**2-2.4*x**3, df=x=>-21+36*x-7.2*x**2;
  const xs=linspace(-1.5,8,600), roots=findRootsNR(f,df,[-0.4,2.2,5.5]);
  Plotly.newPlot('plot66a',[
    {x:xs,y:xs.map(f),mode:'lines',name:'f(x)=−2.4x³+18x²−21x−12',line:{color:C.rose,width:2.5}},
    {x:[-1.5,8],y:[0,0],mode:'lines',showlegend:false,line:{color:'#94a3b8',width:1}},
    {x:roots,y:roots.map(r=>f(r)),mode:'markers',name:'Raíces',marker:{color:C.green,size:12,symbol:'circle-open',line:{width:3}},text:roots.map(r=>`x≈${fmt(r,6)}`),hoverinfo:'text+x+y'}
  ],PL('f(x)=−2.4x³+18x²−21x−12'),PC);
  const rows=secant(f,-1,0,0.05,30);
  document.getElementById('table66b').innerHTML=buildTable(rows,CB);
  document.getElementById('result66b').innerHTML=buildResult(rows,'Secante — Raíz más pequeña (3 cifras sig.)',`Raíces: x₁≈${fmt(roots[0],6)}, x₂≈${fmt(roots[1],6)}, x₃≈${fmt(roots[2],6)}`);
}

// ════════════════════════════════════════════════════
// EJERCICIO 6.7
// ════════════════════════════════════════════════════
function setupEx67(){
  const f=x=>Math.sin(x)+Math.cos(1+x**2)-1;
  [{a:1.0,b:3.0,k:'a'},{a:1.5,b:2.5,k:'b'},{a:1.5,b:2.25,k:'c'}].forEach(({a,b,k})=>{
    const rows=secantFixed(f,a,b,4);
    document.getElementById(`table67${k}`).innerHTML=buildTable(rows,CB);
    document.getElementById(`result67${k}`).innerHTML=buildResult(rows,`Secante (${a}, ${b}) — 4 iteraciones`);
  });
  const xs=linspace(0,5,1000), root=findRoot(f,0.1,2.0);
  Plotly.newPlot('plot67',[
    {x:xs,y:xs.map(f),mode:'lines',name:'f(x)=sin(x)+cos(1+x²)−1',line:{color:C.amber,width:2.5}},
    {x:[0,5],y:[0,0],mode:'lines',showlegend:false,line:{color:'#94a3b8',width:1}},
    {x:[root],y:[f(root)],mode:'markers',name:`Primera raíz≈${fmt(root,6)}`,marker:{color:C.green,size:12,symbol:'circle-open',line:{width:3}}}
  ],PL('f(x)=sin(x)+cos(1+x²)−1'),PC);
  document.getElementById('explain67').innerHTML=`<div class="explanation-card"><h4>Análisis de la convergencia</h4><p>La función es oscilante. Dependiendo de los valores iniciales, el método puede converger a distintas raíces o divergir. La <strong>primera raíz positiva</strong> se encuentra en x≈${fmt(root,6)}. Los diferentes pares de valores iniciales producen resultados distintos por la naturaleza oscilante de la función.</p></div>`;
}

// ════════════════════════════════════════════════════
// EJERCICIO 6.8
// ════════════════════════════════════════════════════
function setupEx68(){
  const f=x=>Math.pow(x,3.5)-80;
  const rows=modSecant(f,3.5,0.01,0.1);
  document.getElementById('table68').innerHTML=buildTable(rows,CB);
  const root=rows[rows.length-1].x;
  document.getElementById('result68').innerHTML=buildResult(rows,'Secante Modificada — x^3.5=80',`Verificación: ${fmt(root,8)}^3.5=${fmt(Math.pow(root,3.5),8)} ≈ 80`);
  const xs=linspace(2,5,400);
  Plotly.newPlot('plot68',[
    {x:xs,y:xs.map(f),mode:'lines',name:'f(x)=x^3.5−80',line:{color:C.violet,width:2.5}},
    {x:[2,5],y:[0,0],mode:'lines',showlegend:false,line:{color:'#94a3b8',width:1}},
    {x:[root],y:[f(root)],mode:'markers',name:`Raíz≈${fmt(root,6)}`,marker:{color:C.amber,size:12,symbol:'circle-open',line:{width:3}}}
  ],PL('f(x)=x^3.5−80'),PC);
}

// ════════════════════════════════════════════════════
// EJERCICIO 6.9
// ════════════════════════════════════════════════════
function setupEx69(){
  const f=x=>x**3-6*x**2+11*x-6.1, df=x=>3*x**2-12*x+11;
  const xs=linspace(0,4.5,500), roots=findRootsNR(f,df,[1.0,2.0,3.3]);
  Plotly.newPlot('plot69a',[
    {x:xs,y:xs.map(f),mode:'lines',name:'f(x)=x³−6x²+11x−6.1',line:{color:C.cyan,width:2.5}},
    {x:[0,4.5],y:[0,0],mode:'lines',showlegend:false,line:{color:'#94a3b8',width:1}},
    {x:roots,y:roots.map(r=>f(r)),mode:'markers',name:'Raíces',marker:{color:C.amber,size:12,symbol:'circle-open',line:{width:3}},text:roots.map(r=>`x≈${fmt(r,6)}`),hoverinfo:'text+x+y'}
  ],PL('f(x)=x³−6x²+11x−6.1'),PC);
  const rNR=newtonFixed(f,df,3.5,3); document.getElementById('table69b').innerHTML=buildTable(rNR,CNR); document.getElementById('result69b').innerHTML=buildResult(rNR,'Newton-Raphson (3 iteraciones)');
  const rSE=secantFixed(f,2.5,3.5,3); document.getElementById('table69c').innerHTML=buildTable(rSE,CB); document.getElementById('result69c').innerHTML=buildResult(rSE,'Secante (3 iteraciones)');
  const rSM=modSecantFixed(f,3.5,0.01,3); document.getElementById('table69d').innerHTML=buildTable(rSM,CB); document.getElementById('result69d').innerHTML=buildResult(rSM,'Secante Modificada (3 iteraciones)');
}

// ════════════════════════════════════════════════════
// EJERCICIO 6.10
// ════════════════════════════════════════════════════
function setupEx610(){
  const f=x=>7*Math.sin(x)*Math.exp(x)-1, df=x=>7*Math.exp(x)*(Math.sin(x)+Math.cos(x));
  const xs=linspace(0,4,500), root=findRoot(f,0.01,0.5);
  Plotly.newPlot('plot610a',[
    {x:xs,y:xs.map(f),mode:'lines',name:'f(x)=7sin(x)eˣ−1',line:{color:C.rose,width:2.5}},
    {x:[0,4],y:[0,0],mode:'lines',showlegend:false,line:{color:'#94a3b8',width:1}},
    {x:[root],y:[f(root)],mode:'markers',name:`Raíz≈${fmt(root,6)}`,marker:{color:C.green,size:12,symbol:'circle-open',line:{width:3}}}
  ],PL('f(x)=7sin(x)eˣ−1'),PC);
  const rNR=newtonFixed(f,df,0.3,3); document.getElementById('table610b').innerHTML=buildTable(rNR,CNR); document.getElementById('result610b').innerHTML=buildResult(rNR,'Newton-Raphson (3 iteraciones)');
  const rSE=secantFixed(f,0.5,0.4,5); document.getElementById('table610c').innerHTML=buildTable(rSE,CB); document.getElementById('result610c').innerHTML=buildResult(rSE,'Secante (5 iteraciones)');
}

// ════════════════════════════════════════════════════
// EJERCICIO 6.11
// ════════════════════════════════════════════════════
function setupEx611(){
  const f=x=>Math.exp(-0.5*x)*(4-x)-2, df=x=>Math.exp(-0.5*x)*(0.5*x-3);
  [[2,'a'],[6,'b'],[8,'c']].forEach(([x0,k])=>{
    const rows=newtonRaphson(f,df,x0,0.01,50);
    document.getElementById(`table611${k}`).innerHTML=buildTable(rows,CNR);
    const last=rows[rows.length-1];
    let extra='';
    if(x0===6) extra=`<strong style="color:#dc2626">f'(6)=e⁻³·(3−3)=0 → división por cero.</strong> El método falla porque la tangente es horizontal.`;
    else if(x0===8) extra=`f'(8)=${fmt(df(8),8)} (muy pequeño), f(8)=${fmt(f(8),6)} (grande). El cociente f/f' produce un salto enorme → diverge.`;
    else extra='Con x₀=2 el método converge normalmente a la raíz.';
    document.getElementById(`result611${k}`).innerHTML=`<div class="result-box"><span class="r-label">x₀=${x0} → resultado</span>${last.diverged?`<div class="r-value" style="color:#dc2626;font-size:1rem">⚠ No convergió / Divergió</div>`:`<div class="r-value">x*≈${fmt(last.x,8)}</div>`}<div class="r-extra">${extra}</div></div>`;
  });
  const xs=linspace(-1,12,500), root=findRoot(f,0,2);
  Plotly.newPlot('plot611',[
    {x:xs,y:xs.map(f),mode:'lines',name:'f(x)=e^{−0.5x}(4−x)−2',line:{color:C.blue,width:2.5}},
    {x:xs,y:xs.map(df),mode:'lines',name:"f'(x)=e^{−0.5x}(0.5x−3)",line:{color:C.amber,width:1.5,dash:'dash'}},
    {x:[-1,12],y:[0,0],mode:'lines',showlegend:false,line:{color:'#94a3b8',width:1}},
    {x:[6],y:[df(6)],mode:'markers',name:"f'(6)=0",marker:{color:C.rose,size:12,symbol:'x',line:{width:3}}},
    {x:[root],y:[f(root)],mode:'markers',name:`Raíz≈${fmt(root,6)}`,marker:{color:C.green,size:12,symbol:'circle-open',line:{width:3}}},
    {x:[2,8],y:[f(2),f(8)],mode:'markers',name:'x₀ iniciales',marker:{color:C.violet,size:10,symbol:'diamond-open',line:{width:2}},text:['x₀=2','x₀=8'],hoverinfo:'text'}
  ],PL("f(x)=e^{−0.5x}(4−x)−2 y f'(x)"),PC);
  document.getElementById('explain611').innerHTML=`<div class="explanation-card"><h4>Explicación de los Resultados</h4><p><strong>x₀=2:</strong> Converge normalmente. Derivada negativa y distinta de cero permite la iteración sin problemas.</p><p><strong>x₀=6:</strong> <em style="color:#dc2626">Falla catastrófico.</em> f'(6)=e⁻³·(0.5·6−3)=0. La tangente es horizontal → <strong>división por cero</strong>. El método no puede continuar.</p><p><strong>x₀=8:</strong> <em style="color:#dc2626">Diverge.</em> f'(8)=${fmt(df(8),6)} (muy pequeño), f(8)=${fmt(f(8),6)} (grande). El cociente f(8)/f'(8)=${fmt(f(8)/df(8),2)} produce un salto gigante que aleja la iteración de la raíz.</p></div>`;
}

// ─── KaTeX ────────────────────────────────────────────────────
window.renderMathInPage=()=>{
  if(typeof renderMathInElement!=='undefined'){
    renderMathInElement(document.body,{
      delimiters:[{left:'\\(',right:'\\)',display:false},{left:'\\[',right:'\\]',display:true},{left:'$',right:'$',display:false}],
      throwOnError:false
    });
  }
};

// ─── Topbar active link ───────────────────────────────────────
function setupObserver(){
  if(!('IntersectionObserver' in window)) return;
  const obs=new IntersectionObserver(entries=>{
    entries.forEach(e=>{ if(e.isIntersecting){
      document.querySelectorAll('.tn').forEach(l=>l.classList.remove('active'));
      const l=document.querySelector(`.tn[href="#${e.target.id}"]`); if(l) l.classList.add('active');
      document.querySelectorAll('.nav-link').forEach(l=>l.classList.remove('active'));
      const nl=document.querySelector(`.nav-link[href="#${e.target.id}"]`); if(nl) nl.classList.add('active');
    }});
  },{threshold:0.15,rootMargin:'-52px 0px -55% 0px'});
  document.querySelectorAll('.ex-card').forEach(s=>obs.observe(s));
}

// ─── INIT ─────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded',()=>{
  [setupEx61,setupEx62,setupEx63,setupEx64,setupEx65,setupEx66,
   setupEx67,setupEx68,setupEx69,setupEx610,setupEx611
  ].forEach((fn,i)=>{ try{fn();}catch(e){console.error(`Ex ${i+1}:`,e);} });
  setupObserver();
  if(window.katex&&typeof renderMathInElement!=='undefined') renderMathInPage();
});
