// Draws the before/after maps of the map scale decision from window.MAP_SCALE.
(function(){
  const D=window.MAP_SCALE,host=document.getElementById('map-scale-maps'),tip=document.getElementById('tip');
  if(!D||!host) return;
  const RAMP=['#cce3fd','#84b9f3','#338ced','#1b64be','#0e3d7e'].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
  function colour(t){
    const x=Math.min(1,Math.max(0,t))*(RAMP.length-1),i=Math.min(RAMP.length-2,Math.floor(x)),f=x-i;
    return 'rgb('+RAMP[i].map((a,k)=>Math.round(a+(RAMP[i+1][k]-a)*f)).join(',')+')';
  }
  const NS='http://www.w3.org/2000/svg',N=D.n,C=16,L=30,T=6,B=26,W=L+N*C+6,H=T+N*C+B;
  function el(name,attrs,parent){const e=document.createElementNS(NS,name);for(const k in attrs) e.setAttribute(k,attrs[k]);if(parent) parent.appendChild(e);return e;}
  const fmt=v=>Number.isInteger(v)?String(v):v.toFixed(v<10?3:1);
  for(const p of D.panels){
    const box=document.createElement('div');box.className='panel';
    const zeros=Math.round(p.zeros*100);
    box.innerHTML='<h4>'+p.title+'</h4><div class="sub">scale '+p.scale+' · '+p.levels+' distinct values'+(p.margin!==undefined?' · source stands '+p.margin.toFixed(1)+' spreads above the rest':' · '+zeros+'% exactly zero')+'</div>';
    const nz=p.v.filter(v=>v!==0),lo=Math.min(...nz),hi=Math.max(...nz); // colour spans each map's own range
    const svg=el('svg',{viewBox:'0 0 '+W+' '+H,role:'img','aria-label':p.title+', map over azimuth and elevation'});
    p.v.forEach((v,i)=>{
      const a=Math.floor(i/N),e=i%N; // azimuth outer, elevation inner
      const r=el('rect',{x:L+a*C,y:T+(N-1-e)*C,width:C-1,height:C-1,fill:v===0?'var(--zero)':colour(hi>lo?(v-lo)/(hi-lo):1)},svg);
      r.addEventListener('mousemove',ev=>{
        tip.textContent='az '+(D.az0+a*D.step)+'°, el '+(D.el0+e*D.step)+'° · value '+fmt(v);
        tip.style.display='block';tip.style.left=(ev.clientX+12)+'px';tip.style.top=(ev.clientY+12)+'px';
      });
      r.addEventListener('mouseleave',()=>{tip.style.display='none';});
    });
    const cx=az=>L+((az-D.az0)/D.step)*C+(C-1)/2,cy=e=>T+(N-1-(e-D.el0)/D.step)*C+(C-1)/2;
    el('circle',{cx:cx(D.truth[0]),cy:cy(D.truth[1]),r:9,fill:'none',stroke:'var(--mark)','stroke-width':2,'pointer-events':'none'},svg);
    if(p.peak!==undefined){
      const a=Math.floor(p.peak/N),e=p.peak%N;
      el('rect',{x:L+a*C-2,y:T+(N-1-e)*C-2,width:C+3,height:C+3,fill:'none',stroke:'var(--mark)','stroke-width':2,'pointer-events':'none'},svg);
    }
    for(const d of [-30,-15,0,15,30]){
      el('text',{x:cx(d),y:T+N*C+13,'text-anchor':'middle',class:'axis'},svg).textContent=d+'°';
      el('text',{x:L-5,y:cy(d)+4,'text-anchor':'end',class:'axis'},svg).textContent=d+'°';
    }
    el('text',{x:L+N*C/2,y:H-1,'text-anchor':'middle',class:'axis'},svg).textContent='azimuth';
    box.appendChild(svg);host.appendChild(box);
  }
  // Source margin before against after, one dot per trial.
  const sh=document.getElementById('map-scale-scatter');
  if(sh&&D.trials){
    const S=380,M={l:46,r:14,t:12,b:40},mx=Math.ceil(Math.max(...D.trials.map(r=>Math.max(r[0],r[1])))/2)*2;
    const X=v=>M.l+v/mx*(S-M.l-M.r),Y=v=>S-M.b-v/mx*(S-M.t-M.b);
    const svg=el('svg',{viewBox:'0 0 '+S+' '+S,role:'img','aria-label':'Source margin at scale 40 against scale 32, one dot per trial'},sh);
    for(let g=0;g<=mx;g+=2){
      el('line',{x1:X(g),y1:Y(0),x2:X(g),y2:Y(mx),stroke:'var(--line)'},svg);el('line',{x1:X(0),y1:Y(g),x2:X(mx),y2:Y(g),stroke:'var(--line)'},svg);
      el('text',{x:X(g),y:Y(0)+14,'text-anchor':'middle',class:'axis'},svg).textContent=g;
      el('text',{x:X(0)-6,y:Y(g)+4,'text-anchor':'end',class:'axis'},svg).textContent=g;
    }
    el('line',{x1:X(0),y1:Y(0),x2:X(mx),y2:Y(mx),stroke:'var(--muted)','stroke-dasharray':'4 4'},svg);
    el('text',{x:X(mx)-2,y:Y(mx*0.8),'text-anchor':'end',class:'axis'},svg).textContent='dashed: no change';
    el('text',{x:(X(0)+X(mx))/2,y:S-6,'text-anchor':'middle',class:'axis'},svg).textContent='margin at scale 32';
    const yl=el('text',{x:12,y:(Y(0)+Y(mx))/2,'text-anchor':'middle',class:'axis',transform:'rotate(-90 12 '+(Y(0)+Y(mx))/2+')'},svg);yl.textContent='margin at scale 40';
    D.trials.forEach((r,i)=>{
      const shown=i===D.trial;
      const c=el('circle',{cx:X(r[0]),cy:Y(r[1]),r:shown?6:4.5,fill:'#257de0',stroke:shown?'var(--mark)':'var(--surface)','stroke-width':2},svg);
      c.addEventListener('mousemove',ev=>{
        tip.textContent='trial '+i+(shown?' (shown above)':'')+' · '+r[0].toFixed(1)+' → '+r[1].toFixed(1);
        tip.style.display='block';tip.style.left=(ev.clientX+12)+'px';tip.style.top=(ev.clientY+12)+'px';
      });
      c.addEventListener('mouseleave',()=>{tip.style.display='none';});
    });
  }
  const row=(id,vals)=>{const e=document.getElementById(id);if(e) e.textContent=vals.join(', ');};
  row('cell32',D.cell32);row('cell40',D.cell40);
})();
