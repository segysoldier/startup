// Orthographic drafting view. Geometry and dimensions are in millimetres.
(() => {
  const canvas = document.querySelector("#model");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const controls = document.querySelector(".model-controls");
  const rotate = document.querySelector("#rotate");
  const explode = document.querySelector("#explode");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let yaw = -0.58;
  let targetYaw = yaw;
  let lift = 0;
  let targetLift = 0;
  let width, height, scale;
  let frame = 0;
  let previous = 0;
  let drag = null;

  function project([x, y, z]) {
    const lateral = x * Math.cos(yaw) + z * Math.sin(yaw);
    const depth = z * Math.cos(yaw) - x * Math.sin(yaw);
    return [width / 2 + lateral * scale, height * .72 + (depth * .42 - y * .91) * scale, depth * .91 + y * .42];
  }
  function path(points, close = false) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    if (close) ctx.closePath();
  }
  function line(a, b, color) {
    path([project(a), project(b)]);
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  const sides = [[0,1,5,4], [1,2,6,5], [2,3,7,6], [3,0,4,7], [4,5,6,7]];
  const timber = ["#a26941","#9d5a35","#c28a59","#80462f","#e6ac78"];
  const steel = ["#535d63","#343d45","#7b8586","#434b54","#b5bdba"];
  function block(faces, x, y, z, w, h, d, colors, grain = false) {
    const base = [[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d]];
    const vertices = [...base, ...base.map(([px,py,pz]) => [px,py+h,pz])];
    sides.forEach((indices, index) => {
      const points = indices.map(i => project(vertices[i]));
      faces.push({points, depth: points.reduce((sum,p) => sum+p[2],0)/4,
        color: colors[index], grain: grain && index === 4 ? {x,y:y+h,z,w,d} : null});
    });
  }
  function draw() {
    ctx.clearRect(0,0,width,height);
    ctx.save();
    ctx.lineWidth = .7;
    for (let k=-1200; k<=1200; k+=100) {
      line([k,0,-700],[k,0,700],"#a6afac21");
      line([-1200,0,k],[1200,0,k],"#a6afac21");
    }
    ctx.fillStyle = "#080c11a8";
    ctx.shadowColor = "#090c11";
    ctx.shadowBlur = 15;
    path([[-558,0,-162],[558,0,-162],[558,0,162],[-558,0,162]].map(project),true);
    ctx.fill(); ctx.shadowBlur = 0;
    const faces = [];
    for (const x of [-504,468]) {
      for (const z of [-145,113]) block(faces,x,0,z,36,402,32,steel);
      block(faces,x,382,-145,36,24,290,steel);
      block(faces,x,0,-145,36,22,290,steel);
    }
    block(faces,-504,367,-12,1008,36,24,steel);
    for (let i=0;i<6;i++) block(faces,-600,406+lift,-180+i*61,1200,44,55,timber,true);
    faces.sort((a,b)=>a.depth-b.depth);
    for (const face of faces) {
      path(face.points,true);
      ctx.fillStyle=face.color; ctx.fill();
      ctx.strokeStyle="#231b2059"; ctx.stroke();
      if (face.grain) {
        const {x,y,z,w,d}=face.grain;
        for (const t of [.22,.46,.74]) line([x+4,y,z+d*t],[x+w-4,y,z+d*t+3],"#7f4a2f50");
      }
    }
    const rail = 285;
    line([-600,0,rail],[600,0,rail],"#ffd6a9a8");
    for (const x of [-600,600]) line([x,-16,rail],[x,16,rail],"#ffd6a9");
    const [dx,dy] = project([0,0,rail]);
    ctx.font="12px ui-monospace, monospace"; ctx.textAlign="center";
    ctx.fillStyle="#ffdfba"; ctx.fillText("1,200 mm",dx,dy+18);
    ctx.restore();
  }
  function animate(now) {
    const step = reduced.matches ? 1 : 1-Math.exp(-Math.min(now-previous,60)/110);
    previous=now;
    yaw += (targetYaw-yaw)*step;
    lift += (targetLift-lift)*step;
    draw();
    frame = Math.abs(targetYaw-yaw)>.001 || Math.abs(targetLift-lift)>.15 ? requestAnimationFrame(animate) : 0;
  }
  function update() {
    if (!frame) { previous=performance.now(); frame=requestAnimationFrame(animate); }
  }
  function resize() {
    width=canvas.clientWidth; height=canvas.clientHeight;
    const ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(width*ratio); canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    scale=Math.min(width/1460,height/930);
    draw();
  }
  rotate.addEventListener("click",()=>{targetYaw+=Math.PI/4; update();});
  explode.addEventListener("click",()=>{
    targetLift=targetLift ? 0 : 175;
    explode.setAttribute("aria-pressed",String(Boolean(targetLift))); update();
  });
  canvas.addEventListener("pointerdown",e=>{
    if (!e.isPrimary || e.button!==0) return;
    drag={x:e.clientX,yaw:targetYaw,id:e.pointerId}; canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove",e=>{
    if (!drag || drag.id!==e.pointerId) return;
    targetYaw=drag.yaw+(e.clientX-drag.x)*.009; update();
  });
  canvas.addEventListener("lostpointercapture",()=>{drag=null;});
  controls.hidden=false;
  new ResizeObserver(resize).observe(canvas);
  resize();
  if (!reduced.matches) { yaw-=.42; update(); }
})();
