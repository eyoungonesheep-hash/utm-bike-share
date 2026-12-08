(() => {
  const { buildings, board, mainPond, marsh, stream, streamSouth } = window.UTMCampus;
  const RADIUS = 4.1;
  const distance = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1]);
  const mix = (a,b,t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t];

  function inPolygon([x,y], polygon) {
    let inside = false;
    for (let i=0,j=polygon.length-1;i<polygon.length;j=i++) {
      const [ax,ay] = polygon[i], [bx,by] = polygon[j];
      if ((ay > y) !== (by > y) && x < (bx-ax)*(y-ay)/(by-ay)+ax) inside = !inside;
    }
    return inside;
  }

  function edgeDistance(p,a,b) {
    const dx=b[0]-a[0], dy=b[1]-a[1];
    const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)));
    return distance(p, [a[0]+dx*t,a[1]+dy*t]);
  }

  const edges = points => points.slice(1).map((p,i) => [points[i],p]);
  const closedEdges = points => edges([...points,points[0]]);
  const rivers = [...edges(stream), ...edges(streamSouth)];
  const ponds = [mainPond,marsh].map(poly=>({poly,between:closedEdges(poly)}));
  const border = closedEdges(board);
  const buildingsSolid = buildings.flatMap(b=>b.mass.map(([dx,dy,w,d,,angle]) => {
    const a=angle*Math.PI/180;
    return [b.xy[0]+dx,b.xy[1]+dy,w/2,d/2,Math.cos(a),Math.sin(a)];
  }));

  function overlaps([x,y],[bx,by,w,h,c,s]) {
    const dx=x-bx,dy=y-by;
    if (Math.abs(dx)>w+h+RADIUS || Math.abs(dy)>w+h+RADIUS) return false;
    const a=Math.max(Math.abs(dx*c+dy*s)-w,0), b=Math.max(Math.abs(-dx*s+dy*c)-h,0);
    return a*a+b*b < RADIUS*RADIUS;
  }

  function campusOpen(point) {
    return inPolygon(point,board) &&
      !border.some(([a,b])=>edgeDistance(point,a,b)<RADIUS) &&
      !buildingsSolid.some(rect=>overlaps(point,rect)) &&
      !ponds.some(({poly,between})=>inPolygon(point,poly)||between.some(([a,b])=>edgeDistance(point,a,b)<RADIUS)) &&
      !rivers.some(([a,b])=>edgeDistance(point,a,b)<26+RADIUS);
  }

  function nearestOpen(point, pass, max=48) {
    if (pass(point)) return point.slice();
    for (let r=4;r<=max;r+=4) {
      for (let i=0;i<20;i++) {
        const a=Math.PI/2+i*Math.PI/10;
        const next=[point[0]+r*Math.cos(a), point[1]+r*Math.sin(a)];
        if(pass(next)) return next;
      }
    }
    return null;
  }

  const doors = {
    ib:[405,149], mn:[257,203], hm:[467,252], cc:[450,378], dv:[483,510]
  };
  const portals = buildings.map(b=>{
    const preferred=doors[b.id] || [b.xy[0],b.xy[1]+25];
    const position=nearestOpen(preferred,campusOpen,124);
    return { id:b.id, building:b, position };
  }).filter(p=>p.position);

  const room = (id, title, colors, props, table=[63,-50]) => ({
    id,title,colors,
    furniture:[...props, { type:'stamp', x:table[0], y:table[1], w:23, d:16 }],
    stamp:[table[0],table[1]+14],
    entrance:[0,66], exit:[0,82]
  });
  const object = (type,x,y,w,d) => ({type,x,y,w,d});
  const rooms = [
    room('ib','Copper lecture hall',['#bdbc9d','#658d82','#3d6459','#c57c46'],[
      object('screen',0,-72,88,5),object('bench',-53,-37,60,9),object('bench',-53,-17,60,9),
      object('bench',-53,4,60,9),object('bench',-53,25,60,9),object('bench',-53,46,60,9),
      object('desk',65,6,40,19),object('plant',99,-65,13,13),object('plant',-102,62,13,13)
    ]),
    room('hm','Library reading room',['#d9c398','#a46d54','#644d40','#658777'],[
      object('shelf',-96,-35,17,64),object('shelf',-60,-35,17,64),object('shelf',-24,-35,17,64),
      object('desk',40,18,48,25),object('desk',-43,38,53,25),object('bench',85,-64,35,12),
      object('plant',100,60,14,14),object('plant',-104,57,13,13)
    ],[63,-56]),
    room('mn','Terracotta study hall',['#d4baa1','#a27963','#654a41','#74917b'],[
      object('desk',-57,-45,55,23),object('desk',-57,-8,55,23),object('desk',-57,31,55,23),
      object('shelf',67,20,53,12),object('plant',104,-63,15,15),object('plant',101,54,15,15),
      object('plant',-103,52,15,15)
    ],[58,-53]),
    room('cc','Media studio',['#c1cabd','#799097','#45646f','#b46f53'],[
      object('screen',-24,-69,91,6),object('desk',-54,-29,53,19),object('desk',-54,7,53,19),
      object('desk',-54,43,53,19),object('bench',62,21,44,12),object('plant',98,53,13,13)
    ]),
    room('dv','Davis atrium',['#ded0aa','#afa38a','#655f50','#a15f40'],[
      object('bench',-42,-36,52,13),object('bench',-42,10,52,13),object('bench',59,25,52,13),
      object('plant',-94,-52,16,16),object('plant',-97,37,16,16),object('plant',96,-65,15,15),
      object('desk',-26,-64,63,12)
    ])
  ];
  const roomById = new Map(rooms.map(r=>[r.id,r]));
  const portalById = new Map(portals.map(p=>[p.id,p]));
  const campusLimits = { left:-73, top:-111, right:1023, bottom:997 };
  const indoorLimits = { left:-119, top:-82, right:119, bottom:92 };
  const roomOpen = (room,[x,y]) => x>indoorLimits.left+RADIUS && x<indoorLimits.right-RADIUS &&
    y>indoorLimits.top+RADIUS && y<indoorLimits.bottom-RADIUS &&
    !room.furniture.some(o=>overlaps([x,y],[o.x,o.y,o.w/2,o.d/2,1,0]));

  function clearLine(a,b,pass) {
    const steps=Math.max(1,Math.ceil(distance(a,b)/4));
    for (let i=1;i<=steps;i++) if(!pass(mix(a,b,i/steps))) return false;
    return true;
  }

  function route(start,target,pass,limits) {
    const goal=nearestOpen(target,pass,40);
    if(!goal) return [];
    if(clearLine(start,goal,pass)) return [goal];

    const step=10;
    const columns=Math.ceil((limits.right-limits.left)/step)+1;
    const rows=Math.ceil((limits.bottom-limits.top)/step)+1;
    const world=(x,y)=>[limits.left+x*step,limits.top+y*step];
    const validCells=new Map();
    const cellOpen=(x,y)=>{
      if(x<0||x>=columns||y<0||y>=rows) return false;
      const key=y*columns+x;
      if(!validCells.has(key)) validCells.set(key,pass(world(x,y)));
      return validCells.get(key);
    };
    const grid=(p)=>{
      const x=Math.round((p[0]-limits.left)/step),y=Math.round((p[1]-limits.top)/step);
      for(let r=0;r<=3;r++){
        for(let dx=-r;dx<=r;dx++) for(let dy=-r;dy<=r;dy++){
          if(Math.max(Math.abs(dx),Math.abs(dy))!==r) continue;
          if(cellOpen(x+dx,y+dy)&&clearLine(p,world(x+dx,y+dy),pass)) return [x+dx,y+dy];
        }
      }
      return null;
    };
    const origin=grid(start), end=grid(goal);
    if(!origin||!end) return [];
    const key=(x,y)=>y*columns+x;
    const heuristic=(x,y)=>Math.hypot(end[0]-x,end[1]-y);
    const initial={x:origin[0],y:origin[1],cost:0,score:heuristic(...origin),previous:null};
    const open=[initial], visited=new Map([[key(...origin),initial]]);
    const choices=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
    while(open.length){
      let best=0;
      for(let i=1;i<open.length;i++) if(open[i].score<open[best].score) best=i;
      const [node]=open.splice(best,1);
      if(visited.get(key(node.x,node.y))!==node) continue;
      if(node.x===end[0]&&node.y===end[1]){
        const points=[goal];
        for(let p=node;p;p=p.previous) points.push(world(p.x,p.y));
        points.reverse();
        const smooth=[];
        let point=start,i=0;
        while(i<points.length){
          let next=i;
          for(let j=i+1;j<points.length&&clearLine(point,points[j],pass);j++) next=j;
          point=points[next];
          smooth.push(point);
          i=next+1;
        }
        return smooth;
      }
      for(const [dx,dy] of choices){
        const x=node.x+dx,y=node.y+dy;
        if(!cellOpen(x,y)||(dx&&dy&&(!cellOpen(node.x+dx,node.y)||!cellOpen(node.x,node.y+dy)))) continue;
        if(!clearLine(world(node.x,node.y),world(x,y),pass)) continue;
        const cost=node.cost+Math.hypot(dx,dy), index=key(x,y);
        if(visited.has(index)&&visited.get(index).cost<=cost) continue;
        const candidate={x,y,cost,score:cost+heuristic(x,y),previous:node};
        visited.set(index,candidate);
        open.push(candidate);
      }
    }
    return [];
  }

  window.UTMWalkWorld={
    distance,mix,campusOpen,roomOpen,nearestOpen,route,campusLimits,indoorLimits,rooms,portals,roomById,portalById
  };
})();
