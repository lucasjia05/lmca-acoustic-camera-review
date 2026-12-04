(() => {
  const wave = document.getElementById('dft-wave');
  if (!wave) return;
  const spectrum = document.getElementById('dft-spectrum');
  const N = 96, fs = 192000, frequencies = [24, 30, 36];
  const samples = Array.from({length:N}, (_,n) => .8*Math.cos(2*Math.PI*24000*n/fs+Math.PI/6)+.45*Math.cos(2*Math.PI*36000*n/fs-50*Math.PI/180));
  const components = frequencies.map(k => {
    let real=0,imag=0;
    samples.forEach((x,n) => { const angle=2*Math.PI*k*1000*n/fs; real+=x*Math.cos(angle); imag-=x*Math.sin(angle); });
    return {frequency:k,real:2*real/N,imag:2*imag/N,amplitude:2*Math.hypot(real,imag)/N,phase:Math.atan2(imag,real)*180/Math.PI};
  });
  const line = (values,scale) => values.map((x,n) => `${n?'L':'M'}${(42+n*450/(N-1)).toFixed(2)},${(93-x*scale).toFixed(2)}`).join(' ');
  const text=(x,y,t,extra='')=>`<text x="${x}" y="${y}" fill="#5b7075" font-family="Segoe UI,Arial,sans-serif" font-size="13" ${extra}>${t}</text>`;
  function draw(k) {
    const c=components.find(x=>x.frequency===k);
    wave.innerHTML=`<path d="M42 20V165H492M42 93H492" fill="none" stroke="#d4e0e2"/>${text(42,189,'0')}${text(492,189,'Time → 0.5 ms','text-anchor="end"')}${text(42,14,'Relative amplitude')}<path d="${line(samples,48)}" fill="none" stroke="#087e83" stroke-width="2"/><path d="${line(samples.map((_,n)=>Math.cos(2*Math.PI*k*1000*n/fs)),48)}" fill="none" stroke="#bd6a32" stroke-width="1.6" stroke-dasharray="5 4"/>`;
    spectrum.innerHTML=`<path d="M42 20V165H492" fill="none" stroke="#d4e0e2"/>${text(42,14,'Relative amplitude')} `+components.map((x,i)=>{const left=104+i*145,h=125*x.amplitude;return `<rect x="${left}" y="${165-Math.max(h,2)}" width="50" height="${Math.max(h,2)}" fill="${x.frequency===k?'#087e83':'#a8c7c9'}" rx="3"/>${text(left+25,151-h,x.amplitude.toFixed(2),'text-anchor="middle"')}${text(left+25,189,x.frequency+' kHz','text-anchor="middle"')}`;}).join('');
    document.querySelectorAll('[data-dft-frequency]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.dftFrequency)===k)));
    document.getElementById('dft-result').textContent=c.amplitude<1e-10
      ? '30 kHz is absent. Over this recording, the positive and negative contributions cancel in both comparisons, giving essentially zero strength.'
      : `${k} kHz is present. The two comparisons leave a net contribution: strength ${c.amplitude.toFixed(2)}, phase ${Math.round(c.phase)}°. Phase describes the wave’s offset within its cycle; it is not the source direction.`;
  }
  document.querySelectorAll('[data-dft-frequency]').forEach(b=>b.addEventListener('click',()=>draw(Number(b.dataset.dftFrequency))));
  draw(24);
})();
