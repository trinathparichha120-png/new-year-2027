// Canvas coordinates are CSS pixels. Motion follows elapsed time, even on slow phones.
window.createSky = function createSky(canvas) {
  const ctx = canvas.getContext("2d");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const random = (lo, hi) => lo + Math.random() * (hi - lo);
  const gold = ["#fffad6", "#ffd069", "#ffb055", "#fff0c1"];
  const palettes = [gold, ["#ff9873","#ffb8a0","#ffce8e","#ff677f"], ["#a8cfff","#d4fff7","#90cbff","#fffcec"]];
  let w, h, stars, motes, lanterns;
  let launches = [], time = 0, last = 0, next = .55, side = 1, raf = 0;
  let paused = reduced.matches, sleeping = false;

  function resize() {
    const scale = Math.min(devicePixelRatio || 1, 2, Math.sqrt(4600000 / (innerWidth * innerHeight)));
    w = innerWidth;
    h = innerHeight;
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    stars = Array.from({length:Math.min(200,Math.ceil(w*h / 7100))},(_,i)=>({
      x:random(0,w), y:random(0,h*.71), r:random(.45,1.33), phase:random(0,6), point:i%13===0
    }));
    motes = Array.from({length:Math.min(78,Math.ceil(w/17))},()=>({
      x:random(0,w), y:random(0,1), speed:random(.018,.061), r:random(.5,1.65)
    }));
    lanterns = (w/h<=.8 ?
      [[.07,.62,.45],[.88,.71,.66],[.94,.66,.32],[.22,.77,.27]] :
      [[.102,.604,.88],[.18,.52,.43],[.229,.64,.33],[.82,.625,.55],[.91,.54,.89],[.882,.49,.28]]
    ).map(([x,y,s],i)=>({x:x*w,y:y*h,s:s*Math.min(1.5,h/850),p:i*2.1}));
    draw();
  }

  function glow(x,y,r,color,a) {
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);
    g.addColorStop(1,color+"00");
    ctx.globalAlpha=a;
    ctx.fillStyle=g;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  function sparkle(x,y,r) {
    ctx.beginPath();
    ctx.moveTo(x,y-r);
    ctx.quadraticCurveTo(x+.04*r,y-.06*r,x+.72*r,y);
    ctx.quadraticCurveTo(x+.04*r,y+.06*r,x,y+r);
    ctx.quadraticCurveTo(x-.04*r,y+.06*r,x-.72*r,y);
    ctx.quadraticCurveTo(x-.04*r,y-.06*r,x,y-r);
    ctx.fill();
  }
  function lantern(l) {
    const t = l.p+time*.57;
    ctx.save();
    ctx.translate(l.x+Math.sin(t*.65)*12, l.y+Math.cos(t*.63)*14);
    ctx.scale(l.s,l.s);
    ctx.rotate(.13*Math.cos(t));
    glow(0,0,52,"#ff7315",.32+.06*Math.cos(time*4+l.p));
    ctx.globalAlpha=.97;
    const paper=ctx.createLinearGradient(0,-16,0,17);
    paper.addColorStop(0,"#e85621");
    paper.addColorStop(.6,"#ffac27");
    paper.addColorStop(.84,"#ffef86");
    paper.addColorStop(1,"#ff6e27");
    ctx.fillStyle=paper;
    ctx.beginPath();
    ctx.moveTo(-8,12);
    ctx.lineTo(-11,-10);
    ctx.quadraticCurveTo(-9,-19,10,-14);
    ctx.quadraticCurveTo(13,-11,8,12);
    ctx.quadraticCurveTo(0,16,-8,12);
    ctx.fill();
    ctx.fillStyle="#bf300b59";
    ctx.beginPath(); ctx.moveTo(-7,12);ctx.lineTo(-11,-11);ctx.lineTo(-6,-15);ctx.lineTo(-4,12);ctx.fill();
    ctx.fillStyle="#ed672b";ctx.beginPath();ctx.ellipse(0,12,8,2,0,0,Math.PI*2);ctx.fill();
    glow(0,9,9,"#fffed2",1);
    ctx.fillStyle="#fffeb9"; ctx.beginPath();ctx.ellipse(0,10,2,4,0,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }

  function fire(x,y,user=false) {
    if(paused) return;
    const colors=palettes[Math.floor(Math.random()*palettes.length)];
    const radius=Math.min(w,h)*random(.094,.17)*(user ? 1.21 : 1);
    const count=w<620?68:108;
    const sparks=Array.from({length:count},(_,i)=>{
      const angle=(Math.PI*2*i/count)+random(-.04,.04);
      const v=radius*(i%3===0?random(.29,.78):random(.72,1.13));
      return {dx:Math.cos(angle)*v,dy:Math.sin(angle)*v,color:colors[i%4],glitter:random(.3,1),life:random(.85,1.83)};
    });
    const phone=w/h<=.8;
    const drift=phone && !user ? (x<w/2 ? w*.025-x : w*.975-x) : random(-.12,.12)*w;
    launches.push({x,y,sparks,radius,born:time,climb:user ? .55 : .95,drift,base:Math.max(y+45,h*(phone ? .85 : .78)),user});
    if(launches.length>7) launches.shift();
  }

  function fireworks(b) {
    const age=time-b.born-b.climb;
    if(age<0) {
      for(let i=0;i<22;i++) {
        const u=Math.min(1,-age/b.climb+i*.011);
        const x=b.x+b.drift*u*u, y=b.y+(b.base-b.y)*(u*.46+u*u*.54);
        const opacity=!b.user && w/h<=.8 && y>h*.3 ? .14 : .84;
        ctx.globalAlpha=(1-i/22)*opacity;ctx.fillStyle=gold[i%4];
        ctx.fillRect(x+Math.sin(i*15)*i*.16,y,1.7,2.4);
        if(!i) glow(x,y,8,"#ffbe51",opacity);
      }
      return;
    }
    if(age<.36) glow(b.x,b.y,b.radius*.72,"#ffd482",.58*(1-age/.36));
    const distance=t=>1-Math.exp(-2.45*t);
    const now=distance(age);
    const trail=Math.max(age-.105,0);
    const prev=distance(trail);
    const drop=b.radius*.23;
    for(const p of b.sparks) {
      if(age>p.life) continue;
      const a=Math.min(1,(p.life-age)*1.6)*p.glitter;
      const x=b.x+p.dx*now, y=b.y+p.dy*now+age*age*drop;
      ctx.strokeStyle=p.color;
      ctx.lineWidth=b.user?1.65:1.15;
      ctx.globalAlpha=a*(b.user?1:.82);
      ctx.beginPath();ctx.moveTo(b.x+p.dx*prev,b.y+p.dy*prev+trail*trail*drop);
      ctx.lineTo(x,y);ctx.stroke();
      if(Math.sin(age*32+p.dx)>.12) {
        ctx.fillStyle=p.color;
        ctx.globalAlpha=a;
        ctx.fillRect(x-1,y-1,2,2);
        if(p.glitter>.97) sparkle(x,y,4);
      }
    }
  }
  function draw() {
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle="#ffe3ab";
    for(const s of stars) {
      ctx.globalAlpha=.13+.65*(.5+.5*Math.sin(time*(.72+s.r)+s.phase));
      if(s.point) sparkle(s.x,s.y,4+s.r*2);
      else { ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill() }
    }
    if(!paused) {
      ctx.fillStyle="#ffce74";
      for(const m of motes) {
        const pos=(m.y+time*m.speed)%1;
        if(m.x>w*.27 && m.x<w*.73 && pos>.13) continue;
        ctx.globalAlpha=.93*Math.sin(pos*Math.PI);
        ctx.beginPath();ctx.arc(m.x+Math.sin(pos*8+m.y*50)*17,h*(.83-pos*.55),m.r,0,Math.PI*2);ctx.fill();
      }
    }
    for(const l of lanterns) lantern(l);
    ctx.globalCompositeOperation="lighter";
    if(!paused) launches.forEach(fireworks);
    ctx.globalCompositeOperation="source-over";
    ctx.globalAlpha=1;
  }
  function tick(stamp) {
    raf=requestAnimationFrame(tick);
    if(stamp-last<1000/40) return;
    time+=Math.min(.06,(stamp-last)/1000);
    last=stamp;
    if(time>=next) {
      const phone=w/h<=.8;
      const pos=phone?random(.07,.25):random(.07,.24);
      fire(w*(side>0?pos:1-pos),h*(phone?random(.105,.235):random(.165,.5)));
      side*=-1;
      next=time+random(1.4,2.8);
    }
    launches=launches.filter(b=>time-b.born<3);
    draw();
  }
  function sync() {
    cancelAnimationFrame(raf);
    if(!paused && !document.hidden && !sleeping) {
      last=performance.now();
      raf=requestAnimationFrame(tick);
    } else if(paused) { launches=[]; draw() }
  }
  addEventListener("resize",resize);
  document.addEventListener("visibilitychange",sync);
  resize();
  sync();
  return {fire, get paused(){return paused}, pause(on){paused=on;sync()}, rest(on){sleeping=on;sync()}};
};
