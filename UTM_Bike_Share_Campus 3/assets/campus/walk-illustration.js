(() => {
  const atlas=window.UTMCampus;
  const {rooms,portalById}=window.UTMWalkWorld;
  const {stations,pickup,dropoff}=window.UTMBikeShare;
  const rect=(x,y,w,d)=>[[x-w/2,y-d/2],[x+w/2,y-d/2],[x+w/2,y+d/2],[x-w/2,y+d/2]];
  const swatches=['#b47c5c','#789c8b','#cab482','#a99b68','#9d6252','#73909b'];

  function paperBox(map,x,y,w,d,top,side,base=0,high=10){
    const footprint=rect(x,y,w,d);
    const ground=footprint.map(p=>map.project(...p,base));
    const roof=footprint.map(p=>map.project(...p,base+high));
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      if(ground[j][0]-ground[i][0]>.01) continue;
      map.polygon([ground[i],ground[j],roof[j],roof[i]],side,'#554d3e66',.7);
    }
    map.polygon(roof,top,'#f6ecd075',.8);
  }

  function ellipse(ctx,x,y,w,h,fill){
    ctx.beginPath();
    ctx.ellipse(x,y,w,h,0,0,Math.PI*2);
    ctx.fillStyle=fill;
    ctx.fill();
  }

  function ring(map,[x,y],radius,color,width=1){
    const circle=Array.from({length:28},(_,i)=>{
      const t=i*Math.PI/14;
      return [x+radius*Math.cos(t),y+radius*Math.sin(t)];
    });
    map.flatPolygon(circle,null,color,width*map.scale,.1);
  }

  function bike(ctx, facing=1) {
    ctx.save();
    ctx.scale(facing,1);
    const line=(points,colour,width)=>{
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for(const point of points.slice(1)) ctx.lineTo(...point);
      ctx.strokeStyle=colour;
      ctx.lineWidth=width;
      ctx.stroke();
    };
    for(const x of [-9.5,9.5]){
      ellipse(ctx,x,-4.6,4.7,4.8,'#173729');
      ellipse(ctx,x,-4.6,3.35,3.45,'#eef2e6');
      ellipse(ctx,x,-4.6,.9,.9,'#244636');
    }
    line([[-9.5,-4.6],[-3.6,-12.2],[.4,-5.3],[-9.5,-4.6]],'#28533d',1.45);
    line([[-3.6,-12.2],[7,-12.2],[.4,-5.3]],'#28533d',1.45);
    line([[9.5,-4.6],[6.2,-16],[8.5,-16]],'#244636',1.4);
    line([[-6,-13],[-2,-13]],'#244636',1.4);
    ctx.restore();
  }

  function drawStation(map,station,ride){
    const [x,y]=station.position;
    const ctx=map.ctx, [px,py]=map.project(x,y);
    ring(map,station.position,14,ride.riding&&station===dropoff?'#f4df98':'#28533d',1.5);
    paperBox(map,x,y,33,10,'#e3ebd9','#496957',0,3);
    ctx.save();
    ctx.translate(px,py);
    ctx.scale(map.scale,map.scale);
    for(const offset of station===pickup?[-11,0,11]:[-6,6]){
      ctx.beginPath();
      ctx.moveTo(offset-3.1,-2);
      ctx.lineTo(offset-3.1,-8);
      ctx.quadraticCurveTo(offset,-14,offset+3.1,-8);
      ctx.lineTo(offset+3.1,-2);
      ctx.strokeStyle='#244636';
      ctx.lineWidth=1.45;
      ctx.stroke();
    }
    if(station===pickup){
      for(let i=0;i<ride.bikes;i++){
        ctx.save();
        ctx.translate(6*i-10,2);
        ctx.scale(.57,.57);
        bike(ctx);
        ctx.restore();
      }
    }else{
      for(let i=0;i<ride.returned;i++){
        ctx.save();
        ctx.translate(12*i-6,2);
        ctx.scale(.62,.62);
        bike(ctx);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function drawPlayer(map, player, riding=false){
    const [x,y]=map.project(...player.position);
    const ctx=map.ctx,k=map.scale;
    const stride=player.walking&&!riding?Math.sin(player.phase)*3.65:0;
    const bob=player.walking?Math.abs(Math.sin(player.phase))*.85:0;
    const direction=player.facing[0]>.14 ? 1 : player.facing[0]<-.14 ? -1 : 0;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(k,k);
    ellipse(ctx,2,1.2,riding?15:8.8,3.6,'#273a3453');
    if(riding){
      bike(ctx,direction||1);
      ctx.translate(direction*1.4,-5.7);
    }
    const outline=(pts,fill,stroke='#263c345d',w=.5)=>map.polygon(pts,fill,stroke,w);
    const leg=(offset,step,color)=>{
      const px=offset+direction*step*.4,py=-1.1+step*.46;
      outline([[offset-1.5,-10],[offset+1.8,-10],[px+1.3,py-2.1],[px-1.45,py-1]],color);
      outline([[px-1.5,py-2.7],[px+1.6,py-2.7],[px+2.4,py+.1],[px-2.4,py+.65]],'#30342c');
    };
    if(riding){
      const pedal=player.walking?Math.sin(player.phase)*1.2:0;
      const front=direction||1;
      outline([[-2,-12],[2,-11],[4*front,-7+pedal],[1.7*front,-2+pedal],[-1*front,-3+pedal],[0,-7]],'#394c54');
    }else{
      leg(-2.15,-stride,'#394c54');
      leg(2.2,stride,'#566474');
    }
    ctx.translate(0,-bob);
    outline([[-4.4,-20.6],[3.8,-20.9],[6.5,-12.7],[2.8,-10.1],[-4.3,-11.4],[-6.3,-15.5]],'#426650');
    outline([[1.5,-20.6],[3.8,-20.9],[6.5,-12.7],[2.8,-10.1]],'#315046');
    outline([[-6,-19.6],[-3.1,-19.3],[-3.8-stride*.3,-13],[-6.5-stride*.3,-13]],'#557a61');
    outline([[4,-19.5],[6,-19.1],[6.6+stride*.3,-12.8],[4.4+stride*.3,-12.6]],'#3d5c4d');
    const back=player.facing[1]<-.28;
    if (back||direction) {
      const bx=back?0:(direction>0?-2:2),bw=back?5.8:4.6;
      outline([[bx-bw/2,-19.5],[bx+bw/2,-19.2],[bx+bw/2+.35,-12.4],[bx-bw/2,-12.5]],'#c68e4d','#825930',.56);
      map.line([[bx-bw/2,-15.9],[bx+bw/2,-15.7]],'#f1c77d',.55);
    } else {
      map.line([[-2.2,-19],[-1.7,-13]],'#acbc94',.7);
      map.line([[2.4,-19],[2,-13]],'#acbc94',.7);
    }
    const nose=direction*1.7;
    outline([[-3.2,-26.2],[3.7,-26.5],[4.5+nose*.45,-24.3],[3.2+nose*.3,-20.8],[-1.7,-20.4],[-3.3,-22.5]],
      back?'#815842':'#d8a16f');
    if(!back){
      const ctx=map.ctx;
      ctx.fillStyle='#493c30';
      ctx.fillRect(nose-1.32,-23.35,.63,.71);
      if (!direction) ctx.fillRect(1.1,-23.35,.63,.71);
    }
    outline([[-3.8,-27.3],[-2.1,-29.2],[2,-29.65],[4.1,-28.4],[4.6,-26.1],[-4.4,-25.7]],'#e1b274','#805f40');
    outline([[-5.25,-26.2],[4.9+nose,-26.5],[5.2+nose,-25.32],[-4.9,-24.94]],'#f0d8a4','#966d43');
    ctx.restore();
  }

  function drawOutsideGround(map,game){
    if (game.route.length) {
      const steps=[game.player.position,...game.route].map(p=>map.project(...p,.14));
      map.line(steps,'#fff8e8',5,true);
      map.line(steps,'#28533d',2.6,true,[6,5]);
    }
    if(game.ride.riding) return;
    for (const room of rooms) {
      const {position}=portalById.get(room.id);
      const target=room.id===game.target;
      const near=game.near?.id===room.id;
      if(!target&&!near) continue;
      ring(map,position,near?9:7,target?'#b35e3d':'#fff5c8',1.6);
      const [x,y]=map.project(...position,0);
      const high=map.project(...position,14)[1];
      map.line([[x,y],[x,high]],'#65553d',1.2*map.scale);
      map.polygon([[x,high],[x+10*map.scale,high+3],[x,high+6]],'#d69362','#f1d7aa',.8);
    }
  }

  function line3(map,a,b,color,w=.8){
    map.line([map.project(...a),map.project(...b)],color,w*map.scale);
  }

  function prop(map,o,colors){
    const {type,x,y,w,d}=o;
    const [floor,wall,shade,accent]=colors;
    const box=(w0,d0,top,side,z,h,ox=0,oy=0)=>paperBox(map,x+ox,y+oy,w0,d0,top,side,z,h);
    const shadow=rect(x+3,y+4,w+1,d+2);
    map.flatPolygon(shadow,'#514d3a3b',null,0,.05);
    if(type==='plant'){
      box(10,10,'#9b765b','#78594a',0,7);
      map.drawTree({x,y:y+.5,size:24,tone:'#728d65',fir:false,angle:1.3});
    }else if(type==='desk'||type==='bench'){
      const h=type==='bench'?9:15;
      for(const dx of [-w*.38,w*.38]) for(const dy of [-d*.30,d*.30]) box(3,3,wall,shade,0,h,dx,dy);
      box(w,d,type==='bench'?'#c09b79':'#ddc6a2',shade,h,2.5);
      if(type==='desk'){
        box(10,6,accent,'#795b47',h+2.5,1.4,-w*.27,0);
        box(8,5,'#f6eacc','#a19780',h+2.5,1.0,w*.22,d*.16);
      }
    }else if(type==='screen'){
      box(7,8,shade,shade,0,24,-w*.39,0);
      box(7,8,shade,shade,0,24,w*.39,0);
      box(w,d,wall,wall,30,2.5);
      const front=y+d/2+.2;
      const panel=(l,r,lift,high)=>[[x+l,front,lift],[x+r,front,lift],[x+r,front,high],[x+l,front,high]].map(p=>map.project(...p));
      map.polygon(panel(-w/2,w/2,9,32),'#426461','#efe1b7',1.4);
      map.polygon(panel(-w*.43,w*.43,12,29),'#719b87');
      const p=map.project(x-w*.3,front,24);
      map.ctx.fillStyle='#f4e6ba';
      map.ctx.font='700 '+Math.max(6,8*map.scale)+'px system-ui';
      map.ctx.fillText('UTM',...p);
      for(let i=0;i<3;i++) line3(map,[x-9,front,22-i*3.5],[x+w*.32,front,22-i*3.5],'#dcdfb0',.65);
    }else if(type==='shelf'){
      box(w,d,'#c3a67e',shade,0,29);
      const alongX=w>d;
      const count=Math.floor(Math.max(w,d)/4.1);
      for(let j=0;j<count;j++){
        const offset=(j-(count-1)/2)*4.13;
        box(alongX?3.3:8,alongX?8:3.3,swatches[j%swatches.length],swatches[(j+2)%swatches.length],28,5+j%3,alongX?offset:0,alongX?0:offset);
      }
      for(const height of [7,16,25]) {
        line3(map,[x-w/2,y+d/2+.09,height],[x+w/2,y+d/2+.09,height],floor);
        line3(map,[x+w/2,y-d/2,height],[x+w/2,y+d/2,height],floor);
      }
    }else if(type==='stamp'){
      box(17,13,wall,shade,0,16);
      box(w,d,'#e0c799',shade,15,3.5);
      box(10,7,'#fff3d3','#a28055',18.5,1.2,-2,0);
      box(4,4,accent,'#6f5c46',19.5,4,5,-2);
    }
  }

  function wallPanel(map,corners,fill){
    map.polygon(corners.map(p=>map.project(...p)),fill,'#eddbb28a',1.2);
  }

  function drawRoom(map,game){
    const {room,player}=game;
    const ctx=map.ctx, scale=map.scale;
    const [floor,wall,shade,accent]=room.colors;
    const outline=rect(0,4,250,187);
    ctx.save();
    ctx.shadowColor='#32453860';
    ctx.shadowOffsetY=12;
    ctx.shadowBlur=25;
    map.flatPolygon(outline,'#a8a486',null,0,-7);
    ctx.restore();
    map.flatPolygon(outline,'#a8a486','#8c8e76',1,-7);
    map.flatPolygon(outline,floor,'#eee1b9',2);
    for(let y=-79;y<92;y+=9) line3(map,[-123,y,.05],[123,y,.05],'#f4e7c05e',.62);
    for(let y=-76;y<85;y+=18) for(let x=-110;x<=119;x+=34){
      line3(map,[x+(y%5),y,.06],[x+(y%5),y+6,.06],'#866f5240',.55);
    }
    map.flatPolygon(rect(0,-6,26,130),'#ede3c570','#ffedce66',.6,.1);
    map.flatPolygon(rect(0,82,33,16),'#9a795b','#e3bd91',1,.12);
    map.flatPolygon(rect(0,98,37,11),'#c3ad87','#ede1be',.8,-2);
    if(game.route.length){
      const pts=[player.position,...game.route].map(p=>map.project(...p,.2));
      map.line(pts,'#fff6d3bd',2,true,[5,5]);
    }

    wallPanel(map,[[-125,-89,0],[125,-89,0],[125,-89,48],[-125,-89,48]],wall);
    wallPanel(map,[[-125,-89,0],[-125,66,0],[-125,66,31],[-125,-89,48]],shade);
    wallPanel(map,[[125,-89,0],[125,-47,0],[125,-47,22],[125,-89,48]],shade);
    for(const [x0,x1] of [[-114,-84],[-73,-43],[43,73],[84,114]]){
      wallPanel(map,[[x0,-88.7,21],[x1,-88.7,21],[x1,-88.7,42],[x0,-88.7,42]],'#c8ded1');
      line3(map,[(x0+x1)/2,-88.5,21],[(x0+x1)/2,-88.5,42],shade,.6);
    }
    const plaque=map.project(0,-88.6,39);
    ctx.save();
    ctx.fillStyle='#fff0cb';
    ctx.font='800 '+Math.max(10,10*scale)+'px system-ui';
    ctx.textAlign='center';
    ctx.fillText(game.roomTitle(), ...plaque);
    ctx.restore();

    const entities=room.furniture.map(o=>({depth:map.raw(o.x,o.y+o.d*.48)[1],prop:o}));
    entities.push({depth:map.raw(...player.position)[1],player:true});
    if(game.near?.type==='stamp' && !game.stamps.has(room.id)) ring(map,room.stamp,9,'#ad6240',1.3);
    if(game.near?.type==='exit') ring(map,room.exit,9,'#f8e6b0',1.4);
    for(const actor of entities.sort((a,b)=>a.depth-b.depth)){
      if(actor.player) drawPlayer(map,player);
      else prop(map,actor.prop,room.colors);
    }
    if(map.grain){
      ctx.save();
      map.trace(outline.map(p=>map.project(...p)));
      ctx.clip();
      ctx.globalAlpha=.52;
      ctx.fillStyle=map.grain;
      ctx.fillRect(0,0,map.w,map.h);
      ctx.restore();
    }
  }

  function drawMinimap(canvas,game){
    const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);
    const k=Math.min((w-24)/1100,(h-10)/1110);
    const p=([x,y])=>[(x-470)*k+w/2,(y-445)*k+h/2];
    const trace=(line,closed=false)=>{
      const q=line.map(p); ctx.beginPath(); ctx.moveTo(...q[0]);
      for(const pt of q.slice(1))ctx.lineTo(...pt);
      if(closed)ctx.closePath();
    };
    trace(atlas.board,true);ctx.fillStyle='#d6dcba';ctx.fill();
    for(const pond of [atlas.mainPond,atlas.marsh]){
      trace(pond,true);ctx.fillStyle='#82a8a1';ctx.fill();
    }
    for(const road of atlas.roads){
      trace(road.points);ctx.strokeStyle='#faf1d6';ctx.lineWidth=road.kind==='arterial'?2.6:1.7;ctx.stroke();
    }
    for(const room of rooms){
      const [x,y]=p(portalById.get(room.id).position);
      ellipse(ctx,x,y,game.target===room.id?4.9:3.3,game.target===room.id?4.9:3.3,
        game.stamps.has(room.id)?'#719774':'#aa6247');
    }
    for(const station of stations){
      const [x,y]=p(station.position);
      ellipse(ctx,x,y,5,5,'#244636');
      ellipse(ctx,x,y,2.1,2.1,'#f4df98');
    }
    const [x,y]=p(game.player.position);
    ellipse(ctx,x,y,5.4,5.4,'#fff8e3');
    ellipse(ctx,x,y,3.6,3.6,'#284a39');
    ctx.fillStyle='#486854';ctx.font='700 11px system-ui';ctx.fillText('N',w-17,16);
  }

  window.UTMWalkArt={drawStation,drawPlayer,drawRoom,drawOutsideGround,drawMinimap};
})();
