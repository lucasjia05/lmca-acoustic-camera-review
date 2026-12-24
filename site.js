(function(){
'use strict';
const D=window.SITE_DATA||{};
const NS='http://www.w3.org/2000/svg';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

/* ---------- files (summaries only: the design repo is private) ---------- */
const REPO='https://github.com/EasonLi292/lmco-acoustic-camera-algorithm/blob/main/hw/';
const FILES={
rtl:[
 {g:'Chip'},
 {f:'lmca_chip.sv',p:'asic/rtl/lmca_chip.sv',n:134,b:['sync','scancfg'],d:'Chip top. Pin synchronizers, reset, <code>mic_clk</code> divider, registered outputs, and <code>lmca_scan_config</code>, which loads the two dividers through the scan pins.'},
 {f:'top.sv',p:'asic/rtl/top.sv',n:141,b:['top'],d:'Camera top: wires the decimator, serializer, core, UART transmitter and the request decoder together; sets every parameter from the frozen config.'},
 {g:'Signal path'},
 {f:'lmca_pdm_decimator.sv',p:'asic/rtl/lmca_pdm_decimator.sv',n:268,b:['dec','ser'],d:'Third-order CIC, ÷16, two lanes for 32 mics, state in clock-gated rings at the minimum exact width (14 bits). Also <code>lmca_pcm_serializer</code>: hands the 32 samples to the core one at a time.'},
 {f:'lmca_compact_core.sv',p:'asic/rtl/lmca_compact_core.sv',n:722,b:['win','cmac','ring','pow','phase','geo','ctrl'],d:'The core. Windowing, the shared complex multiplier (DFT two bins per clock, then delay and sum), the two spectrum rings, steering phases, power and normalization, mic-position and bin registers, and the controller.'},
 {f:'lmca_compact_trig.sv',p:'asic/rtl/lmca_compact_trig.sv',n:16,b:['trig'],d:'Sine/cosine from a quarter-wave table, 10-bit phase in, 18-bit coefficients out.'},
 {f:'lmca_compact_math.svh',p:'asic/rtl/lmca_compact_math.svh',n:37,b:['cmac','pow'],d:'Shared rounding and saturation functions.'},
 {g:'Interfaces'},
 {f:'lmca_uart_map_tx.sv',p:'asic/rtl/lmca_uart_map_tx.sv',n:106,b:['utx'],d:'Map packetizer: header, 441 × 6-byte power words, status byte, CRC-16; then the 8-N-1 byte transmitter.'},
 {f:'lmca_uart_rx.sv',p:'asic/rtl/lmca_uart_rx.sv',n:209,b:['urx'],d:'UART receiver and frame decoder for position and bin requests: start byte, CRC-8, 4-byte timeout, accepted/rejected counters.'},
 {f:'lmca_clock_gate.sv',p:'asic/rtl/lmca_clock_gate.sv',n:26,b:['cg'],d:'Wrapper for the library clock-gating cell; <code>test_mode</code> forces it open for scan.'},
 {g:'Generated tables'},
 {f:'lmca_rom_core.svh',p:'asic/rtl/lmca_rom_core.svh',n:1959,b:['win','geo','phase'],d:'Written by <code>freeze.py</code>: Hann window, default bins, default positions, direction vectors, as constant logic.'},
 {f:'lmca_rom_quarter.svh',p:'asic/rtl/lmca_rom_quarter.svh',n:260,b:['trig'],d:'Quarter-wave sine table (generated).'},
 {f:'lmca_rom_fir.svh',p:'asic/rtl/lmca_rom_fir.svh',n:4,b:['dec'],d:'One-tap FIR after the CIC (identity; generated).'},
],
tb:[
 {g:'Chip level'},
 {f:'tb_chip_pins.sv',p:'asic/tb/tb_chip_pins.sv',n:130,d:'Pins only, so the same bench runs on RTL and on gate-level netlists. Models the microphones, decodes <code>uart_tx</code>, and requires the first packet byte for byte, CRC included. Plusargs load the dividers or send noise on the scan pins.'},
 {f:'tb_chip.sv',p:'tests/tb_chip.sv',n:100,d:'Chip with internal checks: every PCM vector against the golden PCM, contiguous frames, exact map; PDM data skewed 3 and 10 clocks.'},
 {f:'tb_chip_scan.sv',p:'asic/flow/tb_chip_scan.sv',n:47,d:'Scan on the 65 nm netlist: shift a pattern through the chain, then capture and unload.'},
 {f:'tb_chip_state.sv',p:'asic/flow/tb_chip_state.sv',n:51,d:'Scan state: load, run on, and read back the chip state through the chain.'},
 {g:'Blocks'},
 {f:'tb_pipeline.sv',p:'tests/tb_pipeline.sv',n:135,d:'Core pipeline: PCM, window values, every DFT accumulator, steering phases, map values and stall stability against the model.'},
 {f:'tb_live.sv',p:'tests/tb_live.sv',n:86,d:'Live capture: a PDM word every 32 clocks that never waits; frames must be the N vectors after each start.'},
 {f:'tb_uart.sv',p:'tests/tb_uart.sv',n:107,d:'Decodes every UART byte: headers, sequence numbers, flags.'},
 {f:'tb_coord_decoder.sv',p:'tests/tb_coord_decoder.sv',n:293,d:'Request decoder alone: valid, corrupted, truncated, out-of-range and back-to-back frames.'},
 {f:'tb_coord_upload.sv',p:'tests/tb_coord_upload.sv',n:388,d:'Whole chip with live microphones: uploads in 31 scenarios, written values and counters checked.'},
 {g:'Model and runner'},
 {f:'reference.py',p:'tests/reference.py',n:124,d:'Independent integer model of the DSP and a NumPy FFT cross-check.'},
 {f:'generate.py',p:'tests/generate.py',n:380,d:'Builds each case: config checks (including the accumulator overflow bound), stimulus and expected values.'},
 {f:'run.py',p:'tests/run.py',n:260,d:'Runs the suites on Icarus or Verilator, plus the deliberately broken RTL variants that must fail.'},
 {f:'noise_robustness.py',p:'tests/noise_robustness.py',n:577,d:'Detection studies: targets and noise environments through the bit-exact model.'},
],
flow:[
 {g:'Synthesis'},
 {f:'dc.tcl',p:'asic/flow/dc.tcl',n:134,d:'Design Compiler: read the frozen RTL, compile with scan flops, insert one chain, check, write the netlist.'},
 {f:'lmca_chip.sdc',p:'asic/constraints/lmca_chip.sdc',n:32,d:'98.304 MHz clock, input/output max delays; scan variants in <code>*_scan.sdc</code>.'},
 {g:'Place and route'},
 {f:'pnr_setup.tcl',p:'asic/flow/pnr_setup.tcl',n:64,d:'Libraries, netlist, pads and seal ring for Innovus. Kit paths redacted here.'},
 {f:'pnr2.tcl',p:'asic/flow/pnr2.tcl',n:203,d:'Floorplan with the 48-pad ring, power rings and stripes, placement, clock tree, routing, decap and filler, metal fill, GDS and LVS netlist out.'},
 {f:'lmca_chip.io',p:'asic/io_files/lmca_chip.io',n:86,d:'Pad order around the die.'},
 {f:'lmca_chip_driver.v',p:'asic/io_files/lmca_chip_driver.v',n:89,d:'Pad wrapper: the core plus one pad cell per pin and the supply pads.'},
 {g:'Finish and check'},
 {f:'finish_chip.sh',p:'asic/flow/finish_chip.sh',n:24,d:'Poly/diffusion fill with the foundry deck (edited in place on the server), then merge.'},
 {f:'merge_fill.tcl',p:'asic/flow/merge_fill.tcl',n:20,d:'Merges the fill cell into the chip GDS (last year\'s procedure).'},
 {f:'calibre2.csh',p:'asic/flow/calibre2.csh',n:142,d:'Netlist conversion, then DRC, antenna, wire-bond and LVS runs.'},
 {f:'sim.csh',p:'asic/flow/sim.csh',n:25,d:'Gate-level and scan simulation on the server.'},
]};
function sidebar(kind,el,info){
  if(!el)return;
  let h='';
  FILES[kind].forEach((x,i)=>{
    if(x.g){h+=`<h4>${esc(x.g)}</h4>`;return;}
    h+=`<button class="file" data-i="${i}">${esc(x.f)}<small>${x.n.toLocaleString()} lines</small></button>`;
  });
  h+=`<span class="repo">Source in the team's private repo.</span>`;
  el.innerHTML=h;
  el.addEventListener('click',e=>{
    const b=e.target.closest('.file');if(!b)return;
    const x=FILES[kind][+b.dataset.i],on=b.classList.contains('on');
    el.querySelectorAll('.file').forEach(o=>o.classList.remove('on'));
    document.querySelectorAll('.bd .blk').forEach(o=>o.classList.remove('on'));
    if(on){info.classList.remove('show');return;}
    b.classList.add('on');
    info.innerHTML=`<b>${esc(x.f)}</b> <span class="meta">· ${esc(x.p)} · ${x.n.toLocaleString()} lines · <a href="${REPO+x.p}" target="_blank" rel="noopener">repo</a></span><div>${x.d}</div>`;
    info.classList.add('show');
    (x.b||[]).forEach(id=>{const g=document.querySelector(`#bd-wrap .blk[data-id="${id}"]`);if(g)g.classList.add('on');});
  });
}

/* ---------- block diagram ---------- */
const BLK={
 mics:{t:'32 PDM mics',s:['2 per pin'],x:6,y:96,w:96,h:58,ext:1,i:'Microphones on the board, two per data pin: one answers while <code>mic_clk</code> is high, the other while it is low.'},
 host:{t:'FPGA / host',s:['clock, reset, UART'],x:6,y:470,w:124,h:58,ext:1,i:'A Zynq board gives the 98.304 MHz clock and reset, sends requests and reads the map packets.'},
 sync:{t:'Pin sync + mic clock',s:['lmca_chip.sv','2-flop syncs, ÷32 divider'],x:164,y:96,w:150,h:70,i:'Every input goes through a 2-flop synchronizer (reset through 3). <code>mic_clk</code> is the chip clock ÷ 32 = 3.072 MHz; PDM data is read 12 clocks after each edge.'},
 scancfg:{t:'Divider load',s:['lmca_scan_config','16 bits on scan pins'],x:164,y:372,w:150,h:64,i:'Outside a scan test, 16 bits shifted in on <code>scan_in</code>/<code>scan_clk</code> set the mic clock and UART dividers. Reset restores ÷32 and ÷107.'},
 dec:{t:'PDM decimator',s:['CIC order 3, ÷16, 2 lanes'],x:352,y:96,w:160,h:58,i:'Turns each 1-bit 3.072 MHz stream into 16-bit samples at 192 kS/s. Two lanes share the work for 32 mics (17 of every 32 clocks).'},
 ser:{t:'PCM serializer',s:['32 samples, one per clock'],x:352,y:190,w:160,h:52,i:'Holds one sample from every microphone and hands them to the core in order.'},
 win:{t:'Window',s:['Hann, 18-bit'],x:548,y:96,w:120,h:52,i:'Multiplies each sample by the Hann value for its position in the 512-sample frame.'},
 cmac:{t:'Shared complex multiply',s:['DFT: 2 bins/clock','DAS: 1 term/2 clocks'],x:700,y:96,w:168,h:64,i:'The only big multiplier. During capture it adds each windowed sample × e<sup>−jωn</sup> into two bins per clock (352 of 512 clocks per sample vector). After the frame it sums phase-shifted spectra for each direction.'},
 pow:{t:'Power + normalize',s:['|Σ|², ÷ 32²·gain'],x:900,y:96,w:132,h:64,i:'Squares the steered sum per bin, adds the 18 bins and scales by a serial divider: one 48-bit value per direction.'},
 trig:{t:'Sin / cos',s:['lmca_compact_trig'],x:548,y:200,w:120,h:52,i:'Quarter-wave table: 10-bit phase in, 18-bit sine and cosine out.'},
 ring:{t:'Spectrum rings',s:['2 × 576 words × 23 bits','clock-gated shift registers'],x:700,y:200,w:168,h:64,i:'32 mics × 18 bins of complex sums (26,496 bits, ~59% of the area). Shift rings with no read or write selectors: the next value needed is always at the head.'},
 phase:{t:'Steering phase',s:['mic · direction · f'],x:900,y:200,w:132,h:64,i:'For each direction, microphone and bin: phase = 2π f (r·u)/c, formed once per microphone and reused across bins.'},
 geo:{t:'Positions + bins',s:['loadable registers'],x:900,y:296,w:132,h:56,i:'32 microphone (x, y) positions and 18 bin numbers. Reset loads the defaults; UART requests overwrite them between maps.'},
 ctrl:{t:'Controller',s:['capture → DAS → send'],x:548,y:296,w:120,h:56,i:'Sequences one frame: capture 512 sample vectors, then delay-and-sum over the 441 directions while the UART sends.'},
 urx:{t:'UART RX + decoder',s:['positions, bins; CRC-8'],x:352,y:372,w:170,h:64,i:'Takes framed requests (start byte 0xA5, command, payload, CRC-8). Anything damaged, late or out of range is dropped and counted.'},
 utx:{t:'Map packetizer + UART TX',s:['2,657 B/map, CRC-16','921.6 kbaud'],x:760,y:372,w:200,h:64,i:'Header "LMC", sequence, 441 × 6-byte powers, status byte (request counters, clipping, overrun), CRC-16. The UART is what sets the ~32 maps/s.'},
 cg:{t:'10 clock gates',s:['lmca_clock_gate'],x:548,y:470,w:150,h:46,i:'Rings only clock when they move. <code>test_mode</code> forces every gate open so all flops are reachable by scan.'},
 top:{hide:1}
};
const WIRES=[ // path, label, label x, label y, dashed
 ['M102 116 H164','pdm_in',106,111],
 ['M164 146 H102','mic_clk',106,141,1],
 ['M314 125 H352'],
 ['M432 154 V190'],
 ['M512 216 H530 V122 H548'],
 ['M668 122 H700'],
 ['M668 226 H684 V150 H700'],
 ['M776 160 V200'],['M792 200 V160'],
 ['M868 128 H900'],
 ['M930 264 V280 H608 V252','phase',700,276],
 ['M990 296 V264'],
 ['M1032 128 H1042 V404 H960','map',1046,260],
 ['M860 436 V552 H68 V528','uart_tx',600,547],
 ['M130 486 H340 V418 H352','uart_rx',236,481],
 ['M440 372 V360 H880 V324 H900','requests',700,356,1],
 ['M130 500 H239 V436','scan_in, scan_clk',140,495],
 ['M130 514 H142 V156 H164','clk, rst_n',146,300],
 ['M239 372 V166','dividers',244,300,1],
];
function bdSVG(){
  let s=`<svg class="bd" viewBox="0 0 1080 580" xmlns="${NS}"><defs>
  <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="#5a6f86"/></marker>
  <marker id="ahc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0L10,5L0,10z" fill="#a493d8"/></marker></defs>`;
  s+=`<rect class="frame" x="148" y="40" width="920" height="528" rx="8"/><text class="flab m" x="160" y="60">lmca_chip.sv</text>`;
  s+=`<rect class="frame" x="336" y="72" width="716" height="456" rx="8"/><text class="flab m" x="348" y="90">top.sv</text>`;
  s+=`<rect class="frame core" x="534" y="76" width="512" height="290" rx="8"/><text class="flab m" x="1036" y="94" text-anchor="end">lmca_compact_core.sv</text>`;
  WIRES.forEach(([d,l,lx,ly,c])=>{
    s+=`<path class="w${c?' c':''}" d="${d}" marker-end="url(#${c?'ahc':'ah'})"/>`;
    if(l)s+=`<text class="pin" x="${lx}" y="${ly}">${l}</text>`;
  });
  for(const [id,b] of Object.entries(BLK)){
    if(b.hide)continue;
    s+=`<g class="blk${b.ext?' ext':''}" data-id="${id}"><rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="5"/>`;
    s+=`<text x="${b.x+10}" y="${b.y+20}">${esc(b.t)}</text>`;
    b.s.forEach((t,k)=>{s+=`<text class="s" x="${b.x+10}" y="${b.y+36+k*14}">${esc(t)}</text>`;});
    s+='</g>';
  }
  s+=`<text class="wl" x="1068" y="26" text-anchor="end">solid: data · dashed: control · clock gates sit on every ring</text></svg>`;
  return s;
}
function initDiagram(){
  const w=$('#bd-wrap');if(!w)return;
  w.innerHTML=bdSVG();
  const info=$('#blkinfo'),side=$('#side-rtl'),fi=$('#info-rtl');
  w.addEventListener('click',e=>{
    const g=e.target.closest('.blk');if(!g)return;
    const id=g.dataset.id,b=BLK[id];
    w.querySelectorAll('.blk').forEach(o=>o.classList.toggle('on',o===g));
    info.innerHTML=`<b>${esc(b.t)}.</b> ${b.i}`;
    side.querySelectorAll('.file').forEach(o=>{const x=FILES.rtl[+o.dataset.i];o.classList.toggle('on',!!(x.b&&x.b.includes(id)));});
    fi.classList.remove('show');
  });
  const ov=$('#ov-bd');if(ov)ov.innerHTML=bdSVG().replace('class="bd"','class="bd" style="min-width:0;pointer-events:none"');
}

/* ---------- small svg helpers ---------- */
function svg(w,h,inner,cls){return `<svg viewBox="0 0 ${w} ${h}" class="${cls||''}" xmlns="${NS}">${inner}</svg>`;}
function poly(pts,color,wd){return `<polyline fill="none" stroke="${color}" stroke-width="${wd||1.3}" points="${pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ')}"/>`;}

function wavePDM(el){
  if(!el||!D.mic0_pdm)return;
  const W=1000,H=236,L=70,R=10,n=D.mic0_pdm.length,dx=(W-L-R)/n;
  let s='';
  // analog input
  const ga=40/Math.max(...D.mic0_in.map(Math.abs)),gp=40/Math.max(...D.mic0_pcm.map(Math.abs)),yin=v=>48-v*ga;
  s+=`<text x="4" y="48">sound</text>`+poly(D.mic0_in.map((v,i)=>[L+i*dx,yin(v)]),'#b7b3c4',1.4);
  // pdm bits
  let d='',y0=124,y1=100;
  D.mic0_pdm.forEach((b,i)=>{const y=b?y1:y0;d+=(i?'L':'M')+(L+i*dx).toFixed(1)+' '+y+' L'+(L+(i+1)*dx).toFixed(1)+' '+y+' ';});
  s+=`<text x="4" y="116">pdm</text><path d="${d}" fill="none" stroke="#5847d6" stroke-width="1"/>`;
  // pcm samples, one per 16 bits
  const yp=v=>186-v*gp,m=Math.floor(n/16);
  let st='';for(let k=0;k<m;k++){const v=D.mic0_pcm[k];const x=L+(k+1)*16*dx;st+=`<line x1="${x}" x2="${x}" y1="186" y2="${yp(v)}" stroke="#1f8a83" stroke-width="1.4"/><circle cx="${x}" cy="${yp(v)}" r="2.6" fill="#1f8a83"/>`;}
  s+=`<text x="4" y="189">pcm</text><line class="ax" x1="${L}" x2="${W-R}" y1="186" y2="186"/>`+st;
  s+=`<text x="${W-R}" y="12" text-anchor="end">${n} PDM bits = ${(n/3.072).toFixed(0)} µs · ${m} samples</text>`;
  el.innerHTML=svg(W,H,s,'wv');
}
function waveSpec(el){
  if(!el||!D.spectrum_db)return;
  const W=480,H=220,L=36,R=8,T=10,B=30,sp=D.spectrum_db,k0=40,k1=120;
  const x=k=>L+(k-k0)/(k1-k0)*(W-L-R),lo=-110,hi=-20,y=v=>T+(hi-Math.max(lo,Math.min(hi,v)))/(hi-lo)*(H-T-B);
  let s='';
  D.bins.forEach(k=>{s+=`<rect x="${x(k)-1.6}" y="${T}" width="3.2" height="${H-T-B}" fill="#eeebfd"/>`;});
  const pts=[];for(let k=k0;k<=k1;k++)pts.push([x(k),y(sp[k])]);
  s+=poly(pts,'#b7b3c4',1.1);
  D.bins.forEach(k=>{s+=`<circle cx="${x(k)}" cy="${y(sp[k])}" r="2.8" fill="#5847d6"/>`;});
  [20,25,30,35,40,45].forEach(f=>{const k=f*1000/D.bin_hz;s+=`<text x="${x(k)}" y="${H-12}" text-anchor="middle">${f}</text>`;});
  s+=`<text x="${W-R}" y="${H-1}" text-anchor="end">kHz</text><text x="2" y="${T+8}">dB</text>`;
  el.innerHTML=svg(W,H,s,'wv');
}
function color(t){ // dark violet -> pink -> cream
  const stops=[[13,11,31],[59,42,140],[122,79,216],[212,127,192],[255,224,168]];
  t=Math.max(0,Math.min(1,t))*(stops.length-1);const i=Math.min(stops.length-2,Math.floor(t)),f=t-i;
  return 'rgb('+stops[i].map((a,j)=>Math.round(a+(stops[i+1][j]-a)*f)).join(',')+')';
}
function mapSVG(size,labels){
  if(!D.map)return '';
  const g=D.map,n=21,mx=Math.max(...g.flat()),mn=Math.min(...g.flat()),L=labels?34:0,B=labels?26:0,c=(size-L)/n;
  let s='';
  for(let a=0;a<n;a++)for(let e=0;e<n;e++){
    const t=(g[a][e]-mn)/(mx-mn);
    s+=`<rect x="${L+a*c}" y="${(n-1-e)*c}" width="${c+.3}" height="${c+.3}" fill="${color(t)}"/>`;
  }
  const sa=(D.source_deg[0]+30)/3,se=(D.source_deg[1]+30)/3;
  s+=`<circle cx="${L+(sa+.5)*c}" cy="${(n-1-se+.5)*c}" r="${c*1.3}" fill="none" stroke="#fff" stroke-width="1.6"/>`;
  if(labels){[-30,0,30].forEach(v=>{const p=(v+30)/3;s+=`<text x="${L+(p+.5)*c}" y="${n*c+16}" text-anchor="middle">${v}°</text><text x="${L-4}" y="${(n-1-p+.5)*c+4}" text-anchor="end">${v}°</text>`;});
    s+=`<text x="${L+n*c/2}" y="${n*c+B}" text-anchor="middle">azimuth</text>`;}
  return svg(size,size-L+B,s,'wv');
}
function initMap(el){if(el)el.innerHTML=`<div class="mapgrid"><div style="flex:1;min-width:220px">${mapSVG(330,1)}</div><div class="small muted"><div class="legend-ramp"></div><div style="display:flex;justify-content:space-between;width:160px"><span>lowest</span><span>peak</span></div><p>Peak at (${D.source_deg[0]}°, ${D.source_deg[1]}°), on the source.</p></div></div>`;}
function micsSVG(){
  if(!D.mics_mm)return '';
  const W=260,c=W/2,sc=(W/2-16)/110;
  let s=`<circle cx="${c}" cy="${c}" r="${100*sc}" fill="none" stroke="#e6e4ec" stroke-dasharray="3 3"/>`;
  D.mics_mm.forEach(([x,y])=>{s+=`<circle cx="${c+x*sc}" cy="${c-y*sc}" r="4.2" fill="#5847d6"/>`;});
  s+=`<text x="${c}" y="${W-2}" text-anchor="middle" style="font:11px system-ui;fill:#6c6878">0.20 m</text>`;
  return svg(W,W,s);
}
function miniWave(){
  if(!D.mic0_pdm)return '';
  const W=420,H=150,n=320,dx=(W-10)/n,gm=34/Math.max(...D.mic0_pcm.map(Math.abs));let d='';
  D.mic0_pdm.slice(0,n).forEach((b,i)=>{const y=b?24:44;d+=(i?'L':'M')+(5+i*dx).toFixed(1)+' '+y+' L'+(5+(i+1)*dx).toFixed(1)+' '+y+' ';});
  let st='';for(let k=0;k<n/16;k++){const v=D.mic0_pcm[k],x=5+(k+1)*16*dx,y=112-v*gm;st+=`<line x1="${x}" x2="${x}" y1="112" y2="${y}" stroke="#1f8a83" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="3" fill="#1f8a83"/>`;}
  return svg(W,H,`<path d="${d}" fill="none" stroke="#5847d6" stroke-width="1"/><line x1="5" x2="${W-5}" y1="112" y2="112" stroke="#e6e4ec"/>${st}`);
}

/* ---------- layout pictures ---------- */
const SW=c=>`<span style="display:inline-block;width:9px;height:9px;background:${c};margin:0 3px 0 8px;border-radius:2px"></span>`;
const SHOTS=[
 {src:'assets/site/layout-routed.png?v=8',hero:1,cap:'Finished chip in Innovus: 1 × 1 mm, 48 pads, seal ring, routed core with metal fill.'},
 {src:'assets/site/layout-modules.png?v=8',cap:'Cells coloured by RTL block.',html:`Cells coloured by RTL block:${SW('#2030ff')}spectrum rings${SW('#ff2020')}DFT/DAS arithmetic, control${SW('#1a8a1a')}positions, bins${SW('#e8e800')}decimator${SW('#ff00ff')}UART${SW('#00e0e0')}serializer, divider load`},
 {pads:1,cap:'Pad ring, from the placed pads in the final database.',html:`Pad ring, drawn from the placed pads in the final database:${SW('#1f8a83')}input${SW('#7a4fd8')}output${SW('#c9832b')}core supply${SW('#8a6a4a')}IO supply`},
 {src:'assets/site/layout-closeup.png?v=8',cap:'Close-up of placed cells and routing in the middle of the core (about 40 µm across).'},
];
function initShots(){
  const el=$('#shots'),hero=$('#hero-img'),ovl=$('#ov-layout');
  if(SHOTS.length){
    el.innerHTML=SHOTS.map(x=>`<figure class="shot">${x.pads?`<div class="padring">${padRingSVG()}</div>`:`<img src="${x.src}" alt="${esc(x.cap)}" loading="lazy">`}<figcaption>${x.html||esc(x.cap)}</figcaption></figure>`).join('');
    const h=SHOTS.find(x=>x.hero)||SHOTS[0];
    hero.innerHTML=`<img src="${h.src}" alt="${esc(h.cap)}">`;ovl.innerHTML=`<img src="${SHOTS[1].src}" alt="">`;
  }else{
    const f=floorplanSVG();el.innerHTML=`<figure class="shot" style="grid-column:1/-1"><div style="background:#111">${f}</div><figcaption>Floorplan, drawn to scale: 1 × 1 mm die, 48 pads, seal ring, 658.8 µm core.</figcaption></figure>`;
    hero.innerHTML=f;ovl.innerHTML=f;
  }
}

function padRingSVG(){
  const P=window.SITE_PADS||[],H=1000;
  const col={in:'#1f8a83',out:'#7a4fd8',corner:'#2a2638'};
  let s=`<rect width="1000" height="1000" fill="#0f0d17"/><rect x="4" y="4" width="992" height="992" fill="none" stroke="#c0392b" stroke-width="5"/>`;
  s+=`<rect x="170.6" y="170.6" width="658.8" height="658.8" fill="#1c1830" stroke="#7a4fd8" stroke-width="2"/>`;
  s+=`<text x="500" y="490" text-anchor="middle" fill="#cfc6f5" style="font:600 30px system-ui">core</text><text x="500" y="526" text-anchor="middle" fill="#8f86b8" style="font:20px system-ui">658.8 µm × 658.8 µm</text>`;
  P.forEach(p=>{
    const [x0,y0,x1,y1]=p.b,w=x1-x0,h=y1-y0,y=H-y1;
    const fill=p.d==='pwr'?(p.s.endsWith('IO')?'#8a6a4a':'#c9832b'):col[p.d];
    s+=`<rect x="${x0}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="2"/>`;
    if(p.d==='corner')return;
    const cx=x0+w/2,cy=y+h/2,lab=p.s.replace('pdm_in','pdm');
    const rot=w<h?' rotate(-90)':'';
    s+=`<text transform="translate(${cx} ${cy})${rot}" text-anchor="middle" dominant-baseline="central" fill="#fff" style="font:${rot?400:600} 15px Consolas,monospace">${esc(lab)}</text>`;
  });
  return svg(1000,1000,s);
}
function floorplanSVG(){
  const S=1000,core=658.8,off=(S-core)/2;let s=`<rect width="${S}" height="${S}" fill="#0f0d17"/><rect x="6" y="6" width="${S-12}" height="${S-12}" fill="none" stroke="#3b3550" stroke-width="10"/>`;
  const pw=60,pl=110,n=12,step=(S-2*pl)/n;
  for(let i=0;i<n;i++){const p=pl+i*step+step*.1,w=step*.8;
    s+=`<rect x="${p}" y="20" width="${w}" height="${pl-30}" fill="#3a5a7a"/><rect x="${p}" y="${S-pl+10}" width="${w}" height="${pl-30}" fill="#3a5a7a"/>`;
    s+=`<rect x="20" y="${p}" width="${pl-30}" height="${w}" fill="#3a5a7a"/><rect x="${S-pl+10}" y="${p}" width="${pl-30}" height="${w}" fill="#3a5a7a"/>`;}
  s+=`<rect x="${off}" y="${off}" width="${core}" height="${core}" fill="#2a2140" stroke="#7a4fd8" stroke-width="3"/>`;
  for(let i=0;i<14;i++){const x=off+20+i*(core-40)/13;s+=`<line x1="${x}" x2="${x}" y1="${off}" y2="${off+core}" stroke="#c99a3c" stroke-opacity=".35" stroke-width="3"/>`;}
  s+=`<text x="${S/2}" y="${S/2}" text-anchor="middle" fill="#cfc6f5" style="font:600 34px system-ui">core</text>`;
  return svg(S,S,s);
}

/* ---------- history ---------- */
const HIST=[
 ['2026-12-23','Final layout run','Metal 2 and 3 filled closer to the wires (density errors gone, DRC back to last year\'s 613), 0.1 ns hold margin, router keeps the wide clock rule.'],
 ['2026-12-23','Clock pad moved','clk now sits between a VDD and a VSS pad, away from rst_n (mentor review).'],
 ['2026-12-23','Bins evenly spaced','Bin 63 replaces 62: no measurement shows the assumed 24 kHz motor whine, and the drone is unknown.'],
 ['2026-12-22','Default array kept','Layout study (15 layouts × 6 sizes, then the bit-exact model): the 0.20 m spiral stays; the best alternative gained only 0.2–0.7 dB.'],
 ['2026-12-19','Full chip finished','Seal ring, decap, metal and poly fill; DRC, antenna, wire-bond and LVS runs; first GDS uploaded.'],
 ['2026-12-17','Pads','Place and route with the 48-pad ring on the 1 × 1 mm die.'],
 ['2026-12-16','Scan chain','One chain through every flip-flop on its own pins; the read-only debug taps are removed. Dividers load through the scan pins; the chip makes <code>mic_clk</code> itself.'],
 ['2026-12-14','Scan through clock gates','<code>test_mode</code> holds the 10 clock gates open so the 32,817 gated flops join the chain.'],
 ['2026-12-12','Bins uploadable','Frequency bins become registers, loadable over UART (+9k NAND2).'],
 ['2026-12-11','Tape-out fixes','Map scale 32 → 40 fraction bits; PDM read 12 clocks after the edge instead of 8; CRC-16 on map packets; uploads framed with CRC-8, timeout and counters.'],
 ['2026-12-10','32 mics, N = 512','From 30 mics and 256-sample frames, still under the 260k NAND2 budget; accumulators 24 → 23 bits.'],
 ['2026-12-09','Decimation on chip','The chip reads the microphones directly; output becomes UART maps only (the 4-mode SPI goes); clock 98.304 MHz.'],
 ['2026-12-06','Two bins per clock','<code>dual_bin</code> lets 18 bins keep up with live microphones; frozen tape-out RTL package.'],
 ['2026-12-04','Baseline locked','30 mics, 256 samples, 18 Hann bins; Zynq-7020 board as the companion FPGA.'],
 ['2026-12-03','Clock-gated rings','Spectrum, CIC and positions in clock-gated shift rings; minimum CIC width; chip top with a 16-pin PDM link.'],
 ['2026-12-02','Position uploads','Microphone coordinates updatable over UART.'],
 ['2026-11-15','Rotating storage','Spectrum storage rotates instead of being indexed: Fourier storage 144k → 76k NAND2, all bits kept.'],
 ['2026-11-12','First compact RTL','Parameterized DFT-DAS core with UART output; first gate-count studies.'],
 ['2026-11','Ultrasound','Target moves from voice (1–4 kHz) to partial discharge ultrasound (20–40 kHz).',1],
 ['2026-10-21','Frequency-domain DAS','Architecture proposed: selected-bin DFT, then phase-steered delay and sum.'],
 ['2026-10-16','Start','Three algorithms prototyped in Python: time-domain DAS, GCC-PHAT, frequency-domain beamforming; 16-mic 4 × 4 array, 0.5–4 kHz.',1],
];
function initHist(){const el=$('#hist');if(el)el.innerHTML=HIST.map(([d,t,w,m])=>`<li class="${m?'minor':''}"><span class="d">${d}</span><b>${t}</b><span class="w">${w}</span></li>`).join('');}


/* ---------- rows with an explanation expand on click ---------- */
function expandRows(){
  document.querySelectorAll('table tr').forEach(tr=>{
    const d=tr.querySelector('details');if(!d)return;
    const body=d.querySelector('div').innerHTML;d.remove();
    const why=document.createElement('tr');why.className='why';why.hidden=true;
    why.innerHTML=`<td colspan="${tr.children.length}">${body}</td>`;
    tr.after(why);tr.classList.add('exp');
    tr.addEventListener('click',()=>{why.hidden=!why.hidden;tr.classList.toggle('open',!why.hidden);});
  });
}

/* ---------- router, lightbox ---------- */
function router(){
  const pages=[...document.querySelectorAll('section.page')],tabs=[...document.querySelectorAll('nav.tabs a[data-page]')];
  function show(){
    const id=location.hash.slice(1),page=pages.find(p=>p.id===id)||pages[0];
    pages.forEach(p=>{p.hidden=p!==page;});
    tabs.forEach(a=>a.classList.toggle('on',a.dataset.page===page.id));
    window.scrollTo(0,0);
  }
  window.addEventListener('hashchange',show);show();
}
function lightbox(){
  const lb=$('#lightbox'),im=lb.querySelector('img');
  document.addEventListener('click',e=>{
    const t=e.target;
    const pr=t.closest('.padring');
    if(pr){im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(pr.innerHTML);lb.classList.add('show');}
    else if(t.matches('.shot img,.fig img')){im.src=t.src;lb.classList.add('show');}
    else if(t.closest('#lightbox'))lb.classList.remove('show');
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')lb.classList.remove('show');});
}

expandRows();
sidebar('rtl',$('#side-rtl'),$('#info-rtl'));
sidebar('tb',$('#side-tb'),$('#info-tb'));
sidebar('flow',$('#side-flow'),$('#info-flow'));
initDiagram();
wavePDM($('#wv-pdm'));waveSpec($('#wv-spec'));initMap($('#wv-map'));
const om=$('#ov-mics');if(om)om.innerHTML=micsSVG();
const ow=$('#ov-wave');if(ow)ow.innerHTML=miniWave();
initShots();initHist();router();lightbox();
const tb=$('#theme');if(tb)tb.addEventListener('click',()=>{const r=document.documentElement,m=r.dataset.theme==='dark'?'light':'dark';r.dataset.theme=m;try{localStorage.setItem('lmca-theme',m);}catch(e){}});
})();
