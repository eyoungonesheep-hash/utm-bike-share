(() => {
  const world=window.UTMWalkWorld, art=window.UTMWalkArt;
  const {distance, campusOpen, roomOpen, route, nearestOpen, rooms, portals, roomById, portalById}=world;
  const {BikeShareRide, stations, pickup, dropoff, start, range}=window.UTMBikeShare;
  const vectors={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  const keys={KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'};
  const words={
    title:'Campus explorer',
    outside:'UTM outdoors',next:'Next stop',remaining:'Look for a gold doorway',
    indoorNext:'Inside the paper room',goStamp:'Find the stamp table',all:'All five stamps collected',
    enter:'Enter',look:'Look at',leave:'Go outside',collect:'Collect stamp',collected:'Stamp collected',
    journalIntro:'Walk to the flagged entrances and find a stamp inside each paper room.',
    guide:'Set destination',
    clearPath:'Try a nearby path.',bonus:'Five stamps collected. The campus is yours to explore.',
    indoor:'Interactive UTM campus',
    routeSet:'Destination marked'
  };

  class CampusWalk {
    constructor(root,onClose,onRideChange){
      this.root=root;
      this.onClose=onClose;
      this.onRideChange=onRideChange;
      this.ride=new BikeShareRide();
      this.lastUsedStation=null;
      this.get=id=>root.querySelector('#'+id);
      this.canvas=this.get('walk-canvas');
      this.minimap=this.get('walk-minimap');
      this.journal=this.get('walk-journal-dialog');
      this.buildingInfo=this.get('walk-building-dialog');
      this.player={position:start.slice(),facing:[0,1],phase:0,walking:false};
      this.camera=this.player.position.slice();
      this.route=[];
      this.stamps=new Set();
      try {
        const saved=JSON.parse(localStorage.getItem('utm-paper-stamps')||'[]');
        if(Array.isArray(saved)) for(const id of saved) if(roomById.has(id)) this.stamps.add(id);
      } catch {}
      this.target=this.closestUnvisited();
      this.down=new Map();
      this.flags=new Map();
      this.stationFlags=new Map();
      this.active=false;
      this.room=null;
      this.touch=matchMedia('(pointer: coarse), (max-width: 590px)');
      this.addFlags();
      this.bind();
    }

    t(key){ return words[key]; }
    buildingName(building){
      return building.short||building.name;
    }
    roomTitle(){ return this.room.title; }

    initializeHud(){
      this.canvas.setAttribute('aria-label',this.t('indoor'));
      for(const [id,flag] of this.flags) flag.textContent=this.buildingName(portalById.get(id).building);
      this.exitFlag.textContent=this.t('leave');
      this.updateHud();
      this.renderJournal();
    }

    addFlags(){
      const parent=this.get('walk-doorways');
      const make=onClick=>{
        const button=document.createElement('button');
        button.className='walk-doorway';
        button.type='button';
        button.hidden=true;
        button.addEventListener('click',onClick);
        parent.append(button);
        return button;
      };
      for(const room of rooms){
        const p=portalById.get(room.id);
        this.flags.set(room.id,make(()=>{
          this.setTarget(p.id);
          if(distance(p.position,this.player.position)<=21){
            this.near={...p,type:'entry'};
            this.interact();
          }else this.walkTo(p.position);
        }));
      }
      for(const station of stations){
        const flag=make(()=>this.approachStation(station));
        flag.classList.add('walk-station');
        flag.dataset.station=station.id;
        this.stationFlags.set(station.id,flag);
      }
      this.stampFlag=make(()=>{
        if(this.near?.type==='stamp') this.interact();
        else this.walkTo(this.room.stamp);
      });
      this.exitFlag=make(()=>{
        if(this.near?.type==='exit') this.interact();
        else this.walkTo(this.room.exit);
      });
    }

    bind(){
      this.get('exit-game').addEventListener('click',()=>this.close());
      this.get('ride-route').addEventListener('click',()=>{
        if(!this.room) this.approachStation(this.ride.riding?dropoff:pickup,false);
      });
      this.get('open-journal').addEventListener('click',()=>this.openJournal());
      this.get('walk-action').addEventListener('click',()=>this.interact());
      for(const dialog of [this.journal,this.buildingInfo]) dialog.addEventListener('close',()=>{
        if(this.active) this.canvas.focus({preventScroll:true});
      });
      this.canvas.addEventListener('pointerup',event=>{
        if(!this.active||this.blocked()||event.button>0||!this.map.scale) return;
        const box=this.canvas.getBoundingClientRect();
        this.walkTo(this.map.groundAt(event.clientX-box.left,event.clientY-box.top));
        this.canvas.focus({preventScroll:true});
      });
      document.addEventListener('keydown',event=>{
        if(!this.active||this.blocked()||event.altKey||event.ctrlKey||event.metaKey) return;
        const code=event.code||event.key;
        if(keys[code]){
          event.preventDefault();
          this.down.set(code,keys[code]);
          this.route=[];
          this.wake();
        }else if(code==='ShiftLeft'||code==='ShiftRight'){
          this.down.set(code,'run');
        }else if(!event.repeat&&(code==='KeyE'||event.key==='e'||event.key==='E')){
          event.preventDefault();this.interact();
        }else if(!event.repeat&&(code==='KeyJ'||event.key==='j'||event.key==='J')){
          event.preventDefault();this.openJournal();
        }else if(code==='Escape'){
          event.preventDefault();this.close();
        }
      });
      document.addEventListener('keyup',event=>this.down.delete(event.code||event.key));
      window.addEventListener('blur',()=>this.stopInput());
      document.addEventListener('visibilitychange',()=>{ if(document.hidden) this.stopInput(); });
      for(const button of this.root.querySelectorAll('[data-motion]')){
        const up=event=>this.down.delete(event.pointerId);
        button.addEventListener('pointerdown',event=>{
          event.preventDefault();
          button.setPointerCapture(event.pointerId);
          this.down.set(event.pointerId,button.dataset.motion);
          this.route=[];
          this.wake();
        });
        button.addEventListener('pointerup',up);
        button.addEventListener('pointercancel',up);
        button.addEventListener('lostpointercapture',up);
      }
    }

    stopInput(){
      this.down.clear();this.route=[];
      if(this.player.walking){
        this.player.walking=false;
        this.map?.schedule();
      }
    }

    open(id=null,station=null){
      if(this.active) return;
      const portal=portalById.get(id);
      if(portal&&!this.ride.riding){
        this.room=null;
        this.near=null;
        this.player.position=portal.position.slice();
        this.camera=portal.position.slice();
        this.setTarget(roomById.has(id)?id:this.closestUnvisited());
      }
      this.active=true;
      this.root.hidden=false;
      document.body.classList.add('game-open');
      for(const node of document.querySelectorAll('.site-header, .mobile-nav, #main, .site-footer, .skip-link')) node.inert=true;
      if(!this.map) this.map=new window.PaperMap(this.canvas,null,map=>this.frame(map),this);
      this.map.resize();
      this.initializeHud();
      this.updateNearby();
      this.canvas.focus({preventScroll:true});
      this.map.schedule();
      if(station){
        if(this.room){
          this.near={type:'exit'};
          this.interact();
        }
        this.approachStation(station,false);
      }
    }

    resetRide(){
      this.stopInput();
      this.ride.reset();
      this.lastUsedStation=null;
      this.room=null;
      this.player.position=start.slice();
      this.player.facing=[0,1];
      this.camera=start.slice();
      this.target=this.closestUnvisited();
      this.near=null;
      this.onRideChange();
    }

    approachStation(station, interactWhenNear=true){
      if(distance(station.position,this.player.position)<=range){
        this.updateNearby();
        if(interactWhenNear){
          this.near={...station,type:'station',station};
          this.interact();
        }else{
          this.get('walk-action').focus({preventScroll:true});
        }
      }else{
        this.walkTo(station.position);
        this.canvas.focus({preventScroll:true});
      }
    }

    close(){
      if(!this.active) return;
      this.active=false;
      this.stopInput();
      this.player.walking=false;
      clearTimeout(this.messageTimer);
      this.get('walk-message').hidden=true;
      for(const dialog of [this.journal,this.buildingInfo]) if(dialog.open)dialog.close();
      this.root.hidden=true;
      document.body.classList.remove('game-open');
      for(const node of document.querySelectorAll('.site-header, .mobile-nav, #main, .site-footer, .skip-link')) node.inert=false;
      this.onClose();
    }

    blocked(){ return this.journal.open||this.buildingInfo.open; }

    pass(point){ return this.room?roomOpen(this.room,point):campusOpen(point); }

    walkTo(point){
      const limits=this.room?world.indoorLimits:world.campusLimits;
      this.route=route(this.player.position,point,p=>this.pass(p),limits);
      if(!this.route.length) this.message(this.t('clearPath'));
      this.map.schedule();
      this.wake();
    }

    move(vector,speed,dt){
      const p=this.player.position;
      const dx=vector[0]*speed*dt, dy=vector[1]*speed*dt;
      if(this.pass([p[0]+dx,p[1]+dy])){
        this.player.position=[p[0]+dx,p[1]+dy];
      }else{
        const x=this.pass([p[0]+dx,p[1]])?p[0]+dx:p[0];
        const y=this.pass([x,p[1]+dy])?p[1]+dy:p[1];
        this.player.position=[x,y];
      }
      return distance(this.player.position,p);
    }

    wake(){
      if(!this.active||this.raf) return;
      this.previousTime=0;
      this.raf=requestAnimationFrame(time=>this.step(time));
    }

    step(time){
      this.raf=0;
      if(!this.active||this.blocked()) return;
      const dt=this.previousTime?Math.min(.036,(time-this.previousTime)/1000):1/60;
      this.previousTime=time;
      let sx=0,sy=0;
      const pressed=new Set(this.down.values());
      for(const direction of pressed) if(vectors[direction]){
        const [dx,dy]=vectors[direction];
        sx+=dx;sy+=dy;
      }
      let moved=0;
      const speed=this.room?68:this.ride.riding?194:(pressed.has('run')?151:108);
      if(sx||sy){
        const [c,s]=[Math.cos(this.map.theta),Math.sin(this.map.theta)];
        const dy=sy/this.map.tilt;
        const v=[sx*c+dy*s,-sx*s+dy*c];
        const len=Math.hypot(...v);
        const screenLen=Math.hypot(sx,sy);
        this.player.facing=[sx/screenLen,sy/screenLen];
        moved=this.move(v.map(n=>n/len),speed,dt);
      }else if(this.route.length){
        const p=this.player.position,target=this.route[0],d=distance(p,target);
        if(d<=speed*dt&&this.pass(target)){
          this.player.position=target;this.route.shift();moved=d;
        }else if(d>0){
          const v=[(target[0]-p[0])/d,(target[1]-p[1])/d];
          moved=this.move(v,speed,dt);
          const direction=this.map.raw(...v);
          this.player.facing=direction.map(n=>n/Math.hypot(...direction));
          if(moved<.03) this.route=[];
        }else this.route.shift();
      }
      const changed=this.player.walking!==(moved>.025);
      this.player.walking=moved>.025;
      if(moved>.025){
        this.player.phase+=moved*.44;
        this.updateNearby();
      }
      let following=false;
      if(!this.room && distance(this.camera,this.player.position)>.14){
        const fraction=this.map.reducedMotion.matches?1:1-Math.pow(.002,dt);
        this.camera=world.mix(this.camera,this.player.position,fraction);
        following=true;
      }
      if(moved||changed||following) this.map.schedule();
      if(pressed.size||this.route.length||following) this.raf=requestAnimationFrame(next=>this.step(next));
    }

    closestUnvisited(){
      const remaining=rooms.filter(r=>!this.stamps.has(r.id));
      let best=null,score=Infinity;
      for(const r of remaining){
        const d=distance(portalById.get(r.id).position,this.player.position);
        if(d<score){best=r.id;score=d;}
      }
      return best;
    }

    setTarget(id){
      this.target=id;
      this.updateHud();
      this.map?.schedule();
    }

    updateNearby(){
      const previous=this.near?.id||this.near?.type;
      this.near=null;
      if(this.room){
        const r=this.room, p=this.player.position;
        if(distance(p,r.stamp)<=16) this.near={type:'stamp'};
        else if(distance(p,r.exit)<=13) this.near={type:'exit'};
      }else{
        const station=stations.find(hub=>distance(this.player.position,hub.position)<=range);
        if(station){
          this.near={...station,type:'station',station};
        }else if(!this.ride.riding){
          let best=21.5;
          for(const portal of portals){
            const d=distance(this.player.position,portal.position);
            if(d<best){best=d;this.near={...portal,type:roomById.has(portal.id)?'entry':'look'};}
          }
        }
      }
      if(previous!==(this.near?.id||this.near?.type)) this.updateHud();
    }

    updateHud(){
      const location=this.get('walk-location');
      location.textContent=this.room?this.roomTitle():this.t('outside');
      this.get('stamp-count').textContent=this.stamps.size+'/'+rooms.length;
      const label=this.get('walk-target-name'),objective=this.get('walk-objective');
      if(this.room){
        objective.textContent=this.t('indoorNext');
        label.textContent=this.t(this.stamps.has(this.room.id)?'collected':'goStamp');
      }else if(this.ride.riding){
        objective.textContent='Return destination';
        label.textContent=dropoff.name;
      }else if(this.target){
        objective.textContent=this.t('next');
        label.textContent=this.buildingName(portalById.get(this.target).building);
      }else{
        objective.textContent=this.t('title');
        label.textContent=this.t(this.stamps.size===rooms.length?'all':'remaining');
      }
      const prompt=this.ride.riding?'Riding · Return required':
        this.lastUsedStation===dropoff?'Bike returned · On foot':'On foot';
      const status=this.get('ride-status');
      if(status.textContent!==prompt) status.textContent=prompt;
      const ridePanel=status.closest('.ride-panel');
      ridePanel.hidden=Boolean(this.room);
      ridePanel.dataset.riding=String(this.ride.riding);
      const routeButton=this.get('ride-route');
      routeButton.textContent=this.ride.riding?'Go to return docks':'Go to pickup hub';
      routeButton.hidden=!this.ride.riding&&(!this.ride.docks||!this.ride.bikes);
      this.get('walk-controls').textContent=this.touch.matches
        ? `Use the pad or tap to ${this.ride.riding?'ride':'walk'}`
        : `WASD, arrows or click to ${this.ride.riding?'ride':'walk'} · E to interact`;

      const action=this.get('walk-action');
      action.hidden=!this.near||(this.near.type==='stamp'&&this.stamps.has(this.room.id));
      if(!action.hidden){
        const {type,building,station}=this.near;
        const text=this.get('walk-action-text');
        if(station){
          const canUse=station===pickup
            ? !this.ride.riding&&this.ride.bikes>0&&this.ride.docks>0
            : this.ride.riding&&this.ride.docks>0;
          text.textContent=canUse?station.action:'Check station';
        }else{
          text.textContent=building?this.t(type==='entry'?'enter':'look')+' '+this.buildingName(building):
            this.t(type==='exit'?'leave':'collect');
        }
      }
    }

    frame(map){
      const place=(node,point,z,visible)=>{
        const [x,y]=map.project(...point,z);
        node.hidden=!visible||x<32||x>map.w-32||y<67||y>map.h-35;
        if(!node.hidden){node.style.left=x+'px';node.style.top=y+'px';}
      };
      const guide=this.get('walk-target'), angle=this.root.querySelector('.walk-bearing');
      this.minimap.hidden=Boolean(this.room);
      if(!this.room){
        const target=this.ride.riding?dropoff.position:this.target&&portalById.get(this.target).position;
        angle.hidden=!target;
        if(target){
          const here=map.project(...this.player.position);
          const there=map.project(...target);
          guide.style.setProperty('--heading',Math.atan2(there[0]-here[0],here[1]-there[1])*180/Math.PI+'deg');
        }
        art.drawMinimap(this.minimap,this);
      }else angle.hidden=true;
      for(const [id,node] of this.flags){
        const point=portalById.get(id).position;
        node.dataset.target=String(id===this.target);
        node.dataset.collected=String(this.stamps.has(id));
        place(node,point,13,!this.room&&!this.ride.riding&&distance(point,this.player.position)<360);
      }
      for(const station of stations){
        const node=this.stationFlags.get(station.id);
        const text=`${station===pickup?'Bike pickup':'Return docks'} · ${this.ride.availability(station)}`;
        if(node.textContent!==text) node.textContent=text;
        node.setAttribute('aria-label',`${station.name}. ${this.ride.availability(station)}`);
        place(node,station.position,20,!this.room);
      }
      this.stampFlag.textContent=this.t(this.room&&this.stamps.has(this.room.id)?'collected':'collect');
      this.stampFlag.dataset.collected=String(this.room&&this.stamps.has(this.room.id));
      place(this.stampFlag,this.room?.stamp||[0,0],13,Boolean(this.room));
      place(this.exitFlag,this.room?.exit||[0,0],0,Boolean(this.room));
    }

    interact(){
      if(!this.near||this.blocked()) return;
      const hit=this.near;
      if(hit.type==='station'){
        if(distance(hit.position,this.player.position)>range) return;
        const wasRiding=this.ride.riding;
        this.stopInput();
        this.message(this.ride.interact(hit.station));
        if(wasRiding!==this.ride.riding){
          this.lastUsedStation=hit.station;
          if(!this.ride.riding) this.target=this.closestUnvisited();
          this.onRideChange();
        }
        this.updateHud();
        this.map.schedule();
      }else if(hit.type==='entry'){
        this.stopInput();
        this.lastDoor=hit;
        this.room=roomById.get(hit.id);
        this.player.position=this.room.entrance.slice();
        this.player.facing=[0,-1];
        this.player.walking=false;
        this.target=hit.id;
        this.near=null;
        this.updateNearby();
        this.updateHud();
        this.map.schedule();
      }else if(hit.type==='exit'){
        this.stopInput();
        this.room=null;
        const [x,y]=this.lastDoor.position;
        this.player.position=nearestOpen([x+1,y+12],campusOpen)||this.lastDoor.position.slice();
        this.camera=this.player.position.slice();
        this.player.facing=[0,1];
        this.player.walking=false;
        if(this.stamps.has(this.lastDoor.id)&&this.target===this.lastDoor.id) this.target=this.closestUnvisited();
        this.near=null;
        this.updateNearby();
        this.updateHud();
        this.map.schedule();
      }else if(hit.type==='stamp'){
        if(this.stamps.has(this.room.id)) return;
        this.stamps.add(this.room.id);
        try{localStorage.setItem('utm-paper-stamps',JSON.stringify([...this.stamps]));}catch{}
        this.message(this.stamps.size===rooms.length?this.t('bonus'):this.t('collected')+' · '+portalById.get(this.room.id).building.code);
        this.updateHud();
        this.renderJournal();
        this.map.schedule();
      }else{
        this.stopInput();
        const b=hit.building;
        this.get('walk-building-name').textContent=this.buildingName(b);
        this.get('walk-building-copy').textContent=b.description;
        const link=this.get('walk-building-source');
        link.href=b.source[1];
        const palette=this.get('walk-building-colors');
        palette.replaceChildren();
        for(const color of b.colors){
          const chip=document.createElement('span');
          chip.className='swatch';chip.style.background=color;chip.title=color;
          palette.append(chip);
        }
        this.buildingInfo.showModal();
      }
      if(!this.blocked()) this.canvas.focus({preventScroll:true});
    }

    message(text){
      const node=this.get('walk-message');
      clearTimeout(this.messageTimer);
      node.textContent=text;node.hidden=false;
      this.messageTimer=setTimeout(()=>{ node.hidden=true; },2700);
    }

    renderJournal(){
      const list=this.get('stamp-list');
      list.replaceChildren();
      for(const room of rooms){
        const building=portalById.get(room.id).building;
        const item=document.createElement('li'),stamp=document.createElement('span'),title=document.createElement('span');
        item.className='stamp-row';
        item.dataset.collected=String(this.stamps.has(room.id));
        stamp.className='stamp-code';
        stamp.textContent=this.stamps.has(room.id)?'✓ '+building.code:building.code;
        title.className='stamp-name';title.textContent=this.buildingName(building);
        const guide=document.createElement('button');
        guide.type='button';guide.textContent=this.t('guide');
        guide.addEventListener('click',()=>{
          this.setTarget(room.id);this.journal.close();
          this.message(this.t('routeSet')+' · '+this.buildingName(building));
        });
        item.append(stamp,title,guide);list.append(item);
      }
      this.get('walk-journal-intro').textContent=this.stamps.size===rooms.length?this.t('bonus'):this.t('journalIntro');
    }

    openJournal(){
      if(this.blocked()) return;
      this.stopInput();
      this.renderJournal();
      this.journal.showModal();
    }

    drawPlayer(map){ art.drawPlayer(map,this.player,this.ride.riding); }
    drawRoom(map){ art.drawRoom(map,this); }
    drawStation(map,station){ art.drawStation(map,station,this.ride); }
    drawOutsideGround(map){ art.drawOutsideGround(map,this); }
  }
  window.CampusWalk=CampusWalk;
})();
