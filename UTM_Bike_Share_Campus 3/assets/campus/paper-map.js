(() => {
  const atlas = window.UTMCampus;
  const radians = degrees => degrees * Math.PI / 180;
  const lerp = (a, b, t) => a + (b - a) * t;
  const blend = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const LIGHT = '#f4e6bf';
  const SHADE = '#233a32';
  const tones = new Map();

  function tint(hex, amount) {
    const key = hex + amount;
    if (tones.has(key)) return tones.get(key);
    const toward = amount < 0 ? SHADE : LIGHT;
    const rgb = [1, 3, 5].map(i => Math.round(lerp(
      Number.parseInt(hex.slice(i, i + 2), 16), Number.parseInt(toward.slice(i, i + 2), 16), Math.abs(amount)
    )));
    const color = 'rgb(' + rgb.join(',') + ')';
    tones.set(key, color);
    return color;
  }

  function randomSeed(seed) {
    return () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function inside(point, outline) {
    const [x, y] = point;
    let intersects = false;
    for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
      const [ax, ay] = outline[i], [bx, by] = outline[j];
      if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) intersects = !intersects;
    }
    return intersects;
  }

  function rectangle(x, y, w, d, angle = 0) {
    const a = radians(angle), c = Math.cos(a), s = Math.sin(a);
    const toWorld = (u, v) => [x + u*c - v*s, y + u*s + v*c];
    return {
      outline: [[-w/2, -d/2], [w/2, -d/2], [w/2, d/2], [-w/2, d/2]].map(([u, v]) => toWorld(u, v)),
      toWorld
    };
  }

  function segmentDistance(point, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const t = clamp(((point[0] - a[0])*dx + (point[1] - a[1])*dy) / (dx*dx + dy*dy), 0, 1);
    return Math.hypot(point[0] - (a[0] + t*dx), point[1] - (a[1] + t*dy));
  }

  function makeForest() {
    const random = randomSeed(991);
    const trees = [];
    const lanes = atlas.roads.flatMap(road => road.points.slice(1).map((p, i) => [road.points[i], p]));
    const river = [atlas.stream, atlas.streamSouth].flatMap(points => points.slice(1).map((p, i) => [points[i], p]));
    const nearby = (p, lines, distance) => lines.some(([a, b]) => segmentDistance(p, a, b) < distance);
    const occupied = p => atlas.buildings.some(b => b.mass.some(([dx, dy, w, d]) =>
      Math.abs(b.xy[0] + dx - p[0]) < w/2 + 13 && Math.abs(b.xy[1] + dy - p[1]) < d/2 + 13));
    const tones = ['#70865c', '#82945f', '#567653', '#a3a158', '#5b795c', '#789174', '#919757', '#aca161', '#68845b'];
    for (let i = 0; i < 1350 && trees.length < 330; i++) {
      const point = [-66 + random()*1100, -106 + random()*1100];
      if (!inside(point, atlas.board) || !atlas.woods.some(w => inside(point, w)) ||
          nearby(point, lanes, 14) || nearby(point, river, 35) || occupied(point) ||
          inside(point, atlas.mainPond) || inside(point, atlas.marsh) || inside(point, atlas.field) ||
          trees.some(t => Math.hypot(t.x - point[0], t.y - point[1]) < 13)) continue;
      trees.push({ x: point[0], y: point[1], size: 10 + random()*19,
        tone: tones[Math.floor(random()*tones.length)], fir: random() < .41, angle: random()*4 });
    }
    const plantings = [[305, 105], [349, 118], [381, 151], [462, 221], [469, 274], [472, 300], [536, 296],
      [552, 318], [575, 323], [575, 349], [630, 380], [649, 410], [649, 441], [583, 457], [536, 440],
      [473, 428], [464, 469], [374, 456], [366, 481], [392, 483], [386, 524], [402, 543], [425, 557],
      [378, 592], [449, 594], [559, 579], [673, 584], [583, 618], [353, 622], [330, 580], [253, 506],
      [271, 464], [300, 423], [311, 395], [289, 386], [254, 275], [260, 200], [287, 206], [176, 325], [71, 344]];
    for (const [x, y] of plantings) {
      trees.push({ x, y, size: 11 + random()*13, tone: tones[Math.floor(random()*tones.length)], fir: random()<.26, angle: random()*3 });
    }
    return trees;
  }

  const forest = makeForest();
  const masses = atlas.buildings.flatMap(b => b.mass.map(([dx, dy, w, d, h, angle, style]) => {
    const x = b.xy[0] + dx, y = b.xy[1] + dy;
    return { ...rectangle(x, y, w, d, angle), b, x, y, w, d, h, style };
  }));
  const styles = {
    copper: ['#adb0a0', 0, 2], terracotta: ['#9c8f7d', 0, 3], terraFins: ['#d4cbb7', 0, 2],
    glass: ['#a9b3a9', 1, 4], silver: ['#d2d1bd', 0, 3], ribbon: ['#a9a99a', 0, 3],
    concrete: ['#a7a38f', 0, 2], green: ['#849469', 0, 2], solar: ['#a5a79a', 0, 4],
    brick: ['#928776', 0, 2], wood: ['#a6a094', 0, 2], oculus: ['#a3aa9c', 0, 1],
    greenhouse: ['#c3d4bf', 0, 1], gable: [null, 0, 1], town: ['#6e6757', 0, 2],
    townDark: ['#655c50', 0, 2]
  };
  const isPitched = style => ['gable', 'town', 'townDark', 'greenhouse'].includes(style);

  class PaperMap {
    constructor(canvas, onSelect, onFrame, walk = null) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.onSelect = onSelect;
      this.onFrame = onFrame;
      this.walk = walk;
      this.active = walk ? null : 'ib';
      this.allowed = null;
      this.zoom = 1;
      this.shift = [0, 0];
      this.view = 'paper';
      this.theta = -.31;
      this.tilt = walk ? .72 : .66;
      this.flat = walk ? 1 : .05;
      this.frame = 0;
      this.hit = [];
      this.touches = new Map();
      this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
      this.grain = this.makeGrain();
      this.observer = new ResizeObserver(() => this.resize());
      this.observer.observe(canvas);
      if (!walk) this.bind();
      this.resize();
      if (!walk) this.animate('paper', true);
    }

    makeGrain() {
      const tile = document.createElement('canvas');
      tile.width = tile.height = 112;
      const ctx = tile.getContext('2d'), random = randomSeed(414);
      const pixels = ctx.createImageData(tile.width, tile.height);
      for (let i = 0; i < pixels.data.length; i += 4) {
        const light = random() > .48 ? 255 : 37;
        pixels.data[i] = light;
        pixels.data[i + 1] = light;
        pixels.data[i + 2] = light;
        pixels.data[i + 3] = Math.floor(random()*35);
      }
      ctx.putImageData(pixels, 0, 0);
      return this.ctx.createPattern(tile, 'repeat');
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      this.w = rect.width;
      this.h = rect.height;
      if (!this.w || !this.h) return;
      this.dpr = Math.min(devicePixelRatio || 1, this.walk ? 1.6 : 2);
      this.canvas.width = Math.round(this.w * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      this.schedule();
    }

    raw(x, y) {
      const c = Math.cos(this.theta), s = Math.sin(this.theta);
      return [x*c - y*s, (x*s + y*c)*this.tilt];
    }

    beginProjection() {
      if (this.walk) {
        const { camera, room } = this.walk;
        if (room) {
          this.scale = Math.max(.35, Math.min((this.w - 26)/325, (this.h - 117)/270, 2.9));
          this.mid = this.raw(0, 4);
          this.shift = [0, Math.min(49, this.h*.075)];
        } else {
          this.scale = clamp(Math.min(this.w*.0055, this.h*.0035), .99, 2.5);
          this.mid = this.raw(...camera);
          this.shift = [0, this.h*.065];
        }
        return;
      }
      const p = atlas.board.map(([x, y]) => this.raw(x, y));
      const minX = Math.min(...p.map(a => a[0])), maxX = Math.max(...p.map(a => a[0]));
      const minY = Math.min(...p.map(a => a[1])), maxY = Math.max(...p.map(a => a[1]));
      const margin = this.w < 480 ? 30 : 42;
      this.scale = this.zoom * Math.min((this.w - margin)/(maxX - minX), (this.h - 58)/(maxY - minY));
      this.mid = [(minX + maxX)/2, (minY + maxY)/2];
    }

    project(x, y, height = 0) {
      const p = this.raw(x, y);
      return [this.w/2 + this.shift[0] + (p[0] - this.mid[0])*this.scale,
        this.h/2 + this.shift[1] + (p[1] - this.mid[1] - height*this.flat)*this.scale];
    }

    groundAt(x, y) {
      const rx = (x - this.w/2 - this.shift[0])/this.scale + this.mid[0];
      const ry = ((y - this.h/2 - this.shift[1])/this.scale + this.mid[1])/this.tilt;
      const c = Math.cos(this.theta), s = Math.sin(this.theta);
      return [rx*c + ry*s, -rx*s + ry*c];
    }

    schedule() {
      if (this.frame) return;
      this.frame = requestAnimationFrame(() => {
        this.frame = 0;
        this.draw();
      });
    }

    animate(view, initial = false) {
      this.view = view;
      cancelAnimationFrame(this.motion);
      const start = [this.theta, this.tilt, this.flat];
      const target = view === 'paper' ? [-.31, .66, 1] : [0, 1, 0];
      if (this.reducedMotion.matches) {
        [this.theta, this.tilt, this.flat] = target;
        this.schedule();
        return;
      }
      const startTime = performance.now(), duration = initial ? 900 : 520;
      const frame = now => {
        const t = clamp((now - startTime)/duration, 0, 1);
        const e = 1 - Math.pow(1 - t, 3);
        [this.theta, this.tilt, this.flat] = target.map((n, i) => lerp(start[i], n, e));
        this.schedule();
        if (t < 1) this.motion = requestAnimationFrame(frame);
      };
      this.motion = requestAnimationFrame(frame);
    }

    select(id, focus = false) {
      this.active = id;
      if (focus) {
        const b = atlas.buildings.find(item => item.id === id);
        if (b && (this.zoom > 1.15 || this.w < 650)) {
          this.beginProjection();
          const point = this.project(...b.xy);
          if (point[0] < 47 || point[0] > this.w - 47 || point[1] < 45 || point[1] > this.h - 55) {
            this.shift[0] += this.w/2 - point[0];
            this.shift[1] += this.h/2 - point[1];
          }
        }
      }
      this.schedule();
    }

    filter(ids) { this.allowed = ids; this.schedule(); }

    zoomAt(factor, point = [this.w/2, this.h/2]) {
      const previous = this.zoom;
      this.zoom = clamp(this.zoom * factor, .74, 3.6);
      const relative = this.zoom/previous;
      this.shift = this.shift.map((value, i) => {
        const centre = (i ? this.h : this.w)/2;
        return point[i] - centre - (point[i] - centre - value)*relative;
      });
      this.constrainPan();
      this.schedule();
    }

    constrainPan() {
      const limit = Math.max(this.w, this.h) * (.22 + .60*this.zoom);
      this.shift = this.shift.map(n => clamp(n, -limit, limit));
    }

    reset() { this.zoom = 1; this.shift = [0, 0]; this.schedule(); }

    bind() {
      const canvas = this.canvas;
      const point = e => {
        const bounds = canvas.getBoundingClientRect();
        return [e.clientX - bounds.left, e.clientY - bounds.top];
      };
      const picked = p => this.hit.findLast(face => inside(p, face.outline))?.id;
      canvas.addEventListener('wheel', e => {
        e.preventDefault();
        this.zoomAt(Math.exp(clamp(-e.deltaY*.002, -.45, .45)), point(e));
      }, { passive: false });
      canvas.addEventListener('pointerdown', e => {
        if (e.button > 0) return;
        canvas.setPointerCapture(e.pointerId);
        const p = point(e);
        this.touches.set(e.pointerId, { p, start: p });
        if (this.touches.size === 1) this.didDrag = false;
        else this.didDrag = true;
      });
      canvas.addEventListener('pointermove', e => {
        const p = point(e), pointer = this.touches.get(e.pointerId);
        if (!pointer) {
          canvas.classList.toggle('building-hover', Boolean(picked(p)));
          return;
        }
        const delta = [p[0] - pointer.p[0], p[1] - pointer.p[1]];
        if (Math.hypot(p[0] - pointer.start[0], p[1] - pointer.start[1]) > 4) this.didDrag = true;
        if (this.touches.size === 2) {
          const other = Array.from(this.touches.values()).find(t => t !== pointer).p;
          const distance = Math.hypot(pointer.p[0] - other[0], pointer.p[1] - other[1]);
          const next = Math.hypot(p[0] - other[0], p[1] - other[1]);
          if (distance > 5) this.zoomAt(next/distance, blend(p, other, .5));
        }
        if (this.didDrag) {
          const share = this.touches.size === 2 ? .5 : 1;
          this.shift[0] += delta[0]*share;
          this.shift[1] += delta[1]*share;
          this.constrainPan();
          canvas.classList.add('dragging');
          this.schedule();
        }
        pointer.p = p;
      });
      const release = (e, pick) => {
        if (!this.touches.delete(e.pointerId)) return;
        if (pick && !this.didDrag && this.touches.size === 0) {
          const id = picked(point(e));
          if (id) this.onSelect(id);
        }
        if (!this.touches.size) canvas.classList.remove('dragging');
      };
      canvas.addEventListener('pointerup', e => release(e, true));
      canvas.addEventListener('pointercancel', e => release(e, false));
      canvas.addEventListener('lostpointercapture', e => release(e, false));
      canvas.addEventListener('keydown', e => {
        const directions = { ArrowUp: [0, 32], ArrowDown: [0, -32], ArrowLeft: [32, 0], ArrowRight: [-32, 0] };
        if (e.key === '+' || e.key === '=') this.zoomAt(1.28);
        else if (e.key === '-') this.zoomAt(1/1.28);
        else if (e.key === 'Home') this.reset();
        else if (directions[e.key]) {
          this.shift = this.shift.map((n, i) => n + directions[e.key][i]);
          this.constrainPan();
          this.schedule();
        } else return;
        e.preventDefault();
      });
    }

    trace(points, close = true, smooth = false) {
      const ctx = this.ctx;
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      if (smooth) {
        for (let i = 1; i < points.length - (close ? 0 : 1); i++) {
          ctx.quadraticCurveTo(...points[i], ...blend(points[i], points[(i + 1) % points.length], .5));
        }
        if (close) ctx.quadraticCurveTo(...points[0], ...points[0]);
        else ctx.lineTo(...points.at(-1));
      } else for (let i = 1; i < points.length; i++) ctx.lineTo(...points[i]);
      if (close) ctx.closePath();
    }

    polygon(points, fill, stroke, width = 1, smooth = false) {
      this.trace(points, true, smooth);
      if (fill) { this.ctx.fillStyle = fill; this.ctx.fill(); }
      if (stroke) { this.ctx.strokeStyle = stroke; this.ctx.lineWidth = width; this.ctx.stroke(); }
    }

    flatPolygon(points, fill, stroke, width = 1, z = 0, smooth = false) {
      this.polygon(points.map(([x,y]) => this.project(x, y, z)), fill, stroke, width, smooth);
    }

    line(points, color, width, smooth = false, dash = []) {
      const ctx = this.ctx;
      this.trace(points, false, smooth);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.setLineDash(dash);
      ctx.stroke();
      if (dash.length) ctx.setLineDash([]);
    }

    mapLine(points, color, width, smooth = true, dash = []) {
      this.line(points.map(([x, y]) => this.project(x, y)), color, width*this.scale, smooth, dash.map(n => n*this.scale));
    }

    drawBoard() {
      const ctx = this.ctx, outline = atlas.board.map(([x,y]) => this.project(x,y));
      const layers = ['#9baa90', '#becab2', '#adbf9f', '#d4dec8'];
      ctx.save();
      ctx.shadowColor = '#273a3055';
      ctx.shadowBlur = 26 * this.zoom;
      ctx.shadowOffsetY = 13 * this.zoom;
      this.polygon(outline.map(([x,y]) => [x, y + 15*this.scale]), '#aaa489');
      ctx.restore();
      layers.forEach((fill, i) => this.polygon(outline.map(([x,y]) => [x, y + (4-i)*4*this.scale]), fill, '#747c6450', .65));
      ctx.save();
      this.polygon(outline, '#c7cd9f', '#f4e6bf', 2);
      ctx.clip();
      const wash = ctx.createLinearGradient(0, 0, this.w, this.h);
      wash.addColorStop(0, '#e9ecdb');
      wash.addColorStop(.51, '#d3e0c5');
      wash.addColorStop(1, '#c4d8bd');
      ctx.fillStyle = wash;
      ctx.fillRect(0, 0, this.w, this.h);
      for (const wood of atlas.woods) this.flatPolygon(wood, '#849b72', '#dfe0ab85', 2*this.scale, 0, true);

      this.mapLine(atlas.stream, '#8fa598', 64);
      this.mapLine(atlas.stream, '#659794', 53);
      this.mapLine(atlas.stream, '#86b0a7', 36);
      this.mapLine(atlas.streamSouth, '#90a78d', 59);
      this.mapLine(atlas.streamSouth, '#729e9a', 45);
      this.mapLine(atlas.streamSouth, '#96b7a7', 25);
      this.mapLine(atlas.stream.map(([x,y]) => [x-9,y+4]), '#c4d1b9a0', 1.3);
      this.mapLine(atlas.streamSouth.map(([x,y]) => [x-7,y-3]), '#c4d1b9a0', 1.3);
      this.mapLine([[-83, 803], [27, 854], [81, 891], [115, 964], [156, 1015]], '#80a6a0', 17);

      for (const water of [atlas.mainPond, atlas.marsh]) {
        this.flatPolygon(water.map(([x,y]) => [x+1,y+3]), '#82977d', '#adbc8c', 5*this.scale, 0, true);
        this.flatPolygon(water, '#78a5a1', '#5f8e8e', .95*this.scale, .4, true);
        const middle = water.slice(2, 6).map(([x,y]) => [x-5,y+10]);
        this.mapLine(middle, '#b9cdb287', 1.5);
      }

      for (const [x, y, w, d, a] of atlas.lots) {
        const lot = rectangle(x,y,w,d,a);
        this.flatPolygon(lot.outline, '#b6b5a0', '#ebe0bc', 2*this.scale, 0);
        for (let i = -w/2 + 6; i < w/2 - 2; i += 7) {
          for (const end of [-1, 1]) this.mapLine([lot.toWorld(i,end*(d/2 - 2)), lot.toWorld(i,end*d/4)], '#efe5c4aa', .9, false);
        }
      }
      for (const road of atlas.roads) {
        const width = road.kind === 'arterial' ? 28 : road.kind === 'loop' ? 15 : 9;
        this.mapLine(road.points, '#9d9f82', width + 3);
        this.mapLine(road.points, road.kind === 'arterial' ? '#e4e2d4' : '#f9f8f0', width);
        if (road.kind === 'arterial') this.mapLine(road.points, '#f6ebca', 1.2, true, [8, 7]);
      }
      for (const [i, path] of atlas.paths.entries()) {
        const trail = i >= atlas.paths.length - 3;
        this.mapLine(path, trail ? '#e3d2a0' : '#a4ae8f', trail ? 3 : 4, true, trail ? [4, 2.4] : []);
        if (!trail) this.mapLine(path, '#eadcbd', 2.25);
      }

      this.drawField();
      for (const [x,y,a,word] of atlas.roadLabels) this.drawLabel(x, y, a, word);
      ctx.restore();
      this.polygon(outline, null, '#f6ecc8b0', .9);
    }

    drawField() {
      const f = atlas.field, ctx = this.ctx;
      this.flatPolygon(f, '#92a86f', '#e2ddb1', 2.2*this.scale);
      const at = (u,v) => blend(blend(f[0], f[1], u), blend(f[3], f[2], u), v);
      for (let i = 0; i < 8; i++) {
        const u = i/8, next = (i+1)/8;
        if (i % 2) this.flatPolygon([at(u,0), at(next,0), at(next,1), at(u,1)], '#a0b17b');
      }
      this.flatPolygon([at(.04,.06), at(.96,.06), at(.96,.94), at(.04,.94)], null, '#e2dfb6aa', .7*this.scale);
      this.mapLine([at(.5,.06), at(.5,.94)], '#e2dfb6aa', 1, false);
      const circle = Array.from({length: 24}, (_, i) => at(.5 + .071*Math.cos(i*Math.PI/12), .5 + .12*Math.sin(i*Math.PI/12)));
      this.flatPolygon(circle, null, '#e2dfb6aa', .7*this.scale);
      const [x,y] = this.project(...at(.43,.6));
      ctx.save();
      ctx.translate(x,y);
      ctx.font = '700 ' + Math.max(6, 10*this.scale) + 'px system-ui';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#314d3c';
      ctx.rotate(.32);
      ctx.fillText('NORTH FIELD', 0, 0);
      ctx.restore();
    }

    drawLabel(x, y, angle, text) {
      if (this.scale < .42) return;
      const p = this.project(x,y), ahead = this.project(x+Math.cos(radians(angle))*12, y+Math.sin(radians(angle))*12);
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(...p);
      ctx.rotate(Math.atan2(ahead[1]-p[1],ahead[0]-p[0]));
      ctx.font = '700 ' + clamp(9*this.scale, 6, 14) + 'px system-ui';
      ctx.textAlign = 'center';
      ctx.letterSpacing = '.65px';
      ctx.fillStyle = '#3f5648';
      ctx.fillText(text, 0, -3*this.scale);
      ctx.restore();
    }

    drawTree(t, shadow = false) {
      const { x, y, size, tone, fir } = t;
      const base = this.project(x, y);
      const ctx = this.ctx;
      const k = this.scale, lift = this.flat;
      const width = size*k*.42;
      if (shadow) {
        const end = this.project(x+size*.38*lift, y+size*.43*lift, 0);
        ctx.fillStyle = '#324b3731';
        ctx.beginPath();
        ctx.ellipse(...end, width*.88, width*.35, -.2, 0, Math.PI*2);
        ctx.fill();
        return;
      }
      if (lift < .12) {
        ctx.beginPath();
        ctx.arc(...base, width*.74, 0, Math.PI*2);
        ctx.fillStyle = tone;
        ctx.fill();
        return;
      }
      const [bx, by] = base;
      const top = this.project(x, y, size);
      const height = by - top[1];
      this.line([[bx,by],[bx,by-height*.44]], '#715d42', Math.max(.68, width*.13));
      const leftTone = tint(tone, .15), rightTone = tint(tone, -.26), edge = tint(tone, -.42);
      if (fir) {
        for (const j of [2,1,0]) {
          const high = top[1] + height*j*.19;
          const low = top[1] + height*(.50 + j*.19);
          const span = width*(.65 + j*.16);
          this.polygon([[bx-span,low-1], [bx,high], [bx+span,low], [bx,low+height*.08]], leftTone, edge, .48*k);
          this.polygon([[bx,high],[bx+span,low],[bx,low+height*.08]], rightTone);
        }
      } else {
        const shift = Math.sin(t.angle)*width*.30;
        const cx = bx + shift, y0 = top[1];
        const outline = [[cx,y0], [cx+width*.74,y0+height*.13], [cx+width,y0+height*.40],
          [cx+width*.69,y0+height*.63], [cx,y0+height*.78], [cx-width*.94,y0+height*.55], [cx-width*.81,y0+height*.22]];
        this.polygon(outline, leftTone, edge, .43*k);
        this.polygon([outline[0],outline[1],outline[2],outline[3],outline[4],[cx+width*.04,y0+height*.40]], rightTone);
        this.line([[cx,y0+height*.19],[cx,y0+height*.72]], tint(tone,.35), .44*k);
      }
    }

    drawShadow(m) {
      const drop = m.h*this.flat;
      this.flatPolygon(m.outline.map(([x,y]) => [x+drop*.38, y+drop*.44]), '#31443d3b', null, 0, 0);
      this.flatPolygon(m.outline.map(([x,y]) => [x+2,y+3]), '#424e3d42', null, 0, 0);
    }

    drawFace(m, baseA, baseB, topA, topB, edge) {
      const style = m.style, palette = m.b.colors, k = this.scale;
      const glass = style === 'glass' || style === 'greenhouse';
      const warmCladding = style === 'terraFins' || style === 'terracotta' || style === 'wood';
      const far = Math.abs(topB[0]-topA[0]) < Math.abs(topB[1]-topA[1])*1.27;
      const surface = styles[style][1] ? palette[1] : palette[0];
      const shaded = tint(surface, far ? -.22 : .07);
      this.polygon([baseA, baseB, topB, topA], shaded, tint(surface, -.45), .62*k);
      const width = Math.hypot(topA[0]-topB[0], topA[1]-topB[1]);
      const tall = Math.abs(baseA[1]-topA[1]);
      if (tall < 3 || width < 4) return;
      const at = (u,v) => blend(blend(topA,topB,u), blend(baseA,baseB,u),v);
      const strip = (u,v,w,d,color) => this.polygon([at(u,v),at(u+w,v),at(u+w,v+d),at(u,v+d)],color);
      const window = warmCladding ? palette[2] : glass ? palette[2] : palette[1];
      const cap = tint(surface, .43);
      const bays = Math.max(2, Math.min(15, Math.round(width/(7*k))));
      const levelCount = Math.max(1, Math.min(styles[style][2], Math.floor(tall/3.8)));
      const isFin = ['silver','copper','terraFins','terracotta','wood'].includes(style);
      if (style === 'ribbon') {
        for (let i = 0; i < levelCount; i++) strip(.025, .18+(i/levelCount)*.70, .95, .38/levelCount, tint(window, far ? -.31 : -.13));
      } else if (glass) {
        strip(.03, .12, .94, .81, tint(surface, far ? -.07 : .27));
      } else if (isFin) {
        strip(.02, .2, .96, .66, tint(window, -.08));
        for (let i = 0; i < bays; i++) {
          const rowColor = style === 'terraFins' && (i + edge) % 3 === 0 ? palette[1] : surface;
          strip(i/bays, .04, (style === 'copper' ? .93 : .64)/bays, .90, tint(rowColor, far ? -.18 : ((i + edge)%3)*.12));
        }
      } else {
        for (let i = 0; i < levelCount; i++) {
          for (let j = 0; j < bays; j++) {
            const cladding = style === 'town' && i === 0;
            const color = style === 'brick' ? palette[2] : style === 'concrete' ? palette[1] : cladding ? palette[1] : palette[2];
            strip((j + .19)/bays, .15+(i/levelCount)*.7, (cladding ? .81 : .52)/bays, .38/levelCount, tint(color, far ? -.22 : .02));
          }
        }
      }
      if (glass || style === 'ribbon' || isFin) {
        for (let i = 1; i < bays; i++) this.line([at(i/bays,.15),at(i/bays,.92)], tint(window, -.35), .55*k);
        for (let i = 0; i < levelCount; i++) this.line([at(0,.13+i*.77/levelCount),at(1,.13+i*.77/levelCount)], cap, .73*k);
      } else {
        this.line([at(.03,.63),at(.98,.63)], tint(surface, -.14), .6*k);
      }
      this.line([topA,topB], cap, .9*k);
      this.line([baseA,baseB], tint(surface, -.48), .8*k);
    }

    drawRoof(m, roof, z) {
      const style = m.style, color = styles[style][0] || m.b.colors[1], k = this.scale, coord = m.toWorld;
      const whiteLine = '#eee2c2';
      const piece = (corners, fill, stroke, w = .7) => this.flatPolygon(corners.map(([u,v]) => coord(u,v)), fill, stroke, w*k, z+.8);
      if (isPitched(style)) {
        const pitch = (style === 'greenhouse' ? 5 : 7) * this.flat;
        const a = this.project(...coord(-m.w/2,0),z+pitch/Math.max(.08,this.flat));
        const b = this.project(...coord(m.w/2,0),z+pitch/Math.max(.08,this.flat));
        const roofTone = style === 'greenhouse' ? '#c6d8c0' : color;
        this.polygon([roof[0],roof[1],b,a], tint(roofTone, .24), whiteLine, .7*k);
        this.polygon([a,b,roof[2],roof[3]], tint(roofTone, -.12), tint(roofTone, -.28), .75*k);
        this.line([a,b],whiteLine, .88*k);
        if (style === 'greenhouse') for (let i = 1; i < 5; i++) {
          const t = i/5, mid = blend(a,b,t);
          this.line([blend(roof[0],roof[1],t),mid,blend(roof[3],roof[2],t)],'#819d88', .57*k);
        }
        if (m.b.id === 'c6' && m.h > 12) {
          const chimney = rectangle(m.x, m.y, 5, 5, 0).outline;
          this.flatPolygon(chimney, '#9e654e', '#634c3e', k*.55, z+12);
          this.line([this.project(m.x, m.y, z+4),this.project(m.x,m.y,z+12)],'#7f503f',3*k);
        }
        return;
      }
      this.polygon(roof, tint(color, .17), tint(color, -.30), .77*k);
      const w = m.w, d = m.d;
      const inset = [[-w*.47,-d*.43],[w*.47,-d*.43],[w*.47,d*.43],[-w*.47,d*.43]];
      piece(inset, null, '#f2e8c5b0', .75);
      if (style === 'solar') {
        for (const v of [-.26,.0]) for (let i=0;i<6;i++) {
          const u = -.40 + i*.133;
          piece([[w*u,d*v],[w*(u+.11),d*v],[w*(u+.11),d*(v+.20)],[w*u,d*(v+.20)]], '#516c72', '#9caaa0', .52);
        }
      } else if (style === 'oculus') {
        const opening = Array.from({length: 23}, (_,i) => [w*.13 + Math.cos(i*Math.PI*2/23)*8,-d*.08 + Math.sin(i*Math.PI*2/23)*8]);
        piece(opening, '#788776','#f5ebd0',1.55);
      } else if (style === 'green' || style === 'terraFins') {
        for (const range of [-.34,.07]) piece([
          [w*range,-d*.30], [w*(range+.23),-d*.30], [w*(range+.23),d*.27], [w*range,d*.27]
        ], '#81956d', '#bbc39a', .68);
      } else if (w > 32 && d > 24) {
        const vent = [[-w*.25,-d*.14],[-w*.01,-d*.14],[-w*.01,d*.12],[-w*.25,d*.12]];
        piece(vent,'#b7b2a1','#ede4c2', .68);
        for (const j of [-.15,.06,.26]) {
          this.line([this.project(...coord(w*j,-d*.37),z+.8),this.project(...coord(w*j,d*.37),z+.8)], '#707c6f41', .7*k);
        }
      }
    }

    drawMass(m) {
      const ctx = this.ctx, z = m.h, base = m.outline.map(p => this.project(...p));
      const roof = m.outline.map(p => this.project(...p, z)), id = m.b.id;
      const enabled = !this.allowed || this.allowed.has(id);
      ctx.save();
      if (!enabled) ctx.globalAlpha = .42;
      if (this.flat > .035) {
        for (let i = 0; i < 4; i++) {
          const j = (i+1)%4;
          if (base[j][0] - base[i][0] > .15) continue;
          this.drawFace(m,base[i],base[j],roof[i],roof[j],i);
          if (enabled) this.hit.push({id, outline:[base[i],base[j],roof[j],roof[i]]});
        }
      }
      this.drawRoof(m, roof, z);
      if (enabled) this.hit.push({id, outline: roof});
      if (id === this.active) this.polygon(roof, null, '#fff5cd', 1.65);
      ctx.restore();
    }

    anchor(building) {
      const high = Math.max(...building.mass.map(m => m[4]));
      return this.project(...building.xy, high*.90);
    }

    draw() {
      if (this.w < 1 || this.h < 1 || (this.walk && !this.walk.active)) return;
      const ctx = this.ctx;
      ctx.setTransform(this.dpr,0,0,this.dpr,0,0);
      this.beginProjection();
      const back = ctx.createLinearGradient(0,0,this.w,this.h);
      back.addColorStop(0,'#f8f8f0');
      back.addColorStop(1,'#e3ebd9');
      ctx.fillStyle = back;
      ctx.fillRect(0,0,this.w,this.h);
      for (let x=13;x<this.w;x+=16) for (let y=13;y<this.h;y+=16) {
        ctx.fillStyle = '#627e6427';
        ctx.fillRect(x,y,1,1);
      }
      if (this.walk?.room) {
        this.walk.drawRoom(this);
        this.onFrame(this);
        return;
      }
      this.drawBoard();

      const outline = atlas.board.map(p => this.project(...p));
      ctx.save();
      this.trace(outline);
      ctx.clip();
      const onScreen = (x,y,pad) => {
        const [px,py] = this.project(x,y);
        return px >= -pad && py >= -pad && px <= this.w+pad && py <= this.h+pad;
      };
      const trees = this.walk ? forest.filter(t => onScreen(t.x,t.y,45*this.scale)) : forest;
      const buildings = this.walk ? masses.filter(m => onScreen(m.x,m.y,(m.w+m.d+m.h)*this.scale)) : masses;
      for (const t of trees) this.drawTree(t, true);
      for (const m of buildings) this.drawShadow(m);
      if (this.walk) this.walk.drawOutsideGround(this);
      this.hit = [];
      const actors = [
        ...trees.map(t => ({ depth: this.raw(t.x,t.y)[1], tree: t })),
        ...buildings.map(m => ({
          depth: Math.max(...m.outline.map(p => this.raw(...p)[1]))-(m.h*.04),
          mass: m
        }))
      ];
      if (this.walk) {
        for (const station of window.UTMBikeShare.stations) {
          if (onScreen(...station.position,45*this.scale)) {
            actors.push({ depth: this.raw(...station.position)[1], station });
          }
        }
        actors.push({ depth: this.raw(...this.walk.player.position)[1], player: true });
      }
      actors.sort((a,b) => a.depth - b.depth);
      for (const actor of actors) {
        if (actor.tree) this.drawTree(actor.tree);
        else if (actor.mass) this.drawMass(actor.mass);
        else if (actor.station) this.walk.drawStation(this, actor.station);
        else this.walk.drawPlayer(this);
      }
      if (this.grain) {
        ctx.globalAlpha = .62;
        ctx.fillStyle = this.grain;
        ctx.fillRect(0,0,this.w,this.h);
      }
      ctx.restore();
      this.onFrame(this);
    }
  }
  window.PaperMap = PaperMap;
})();
