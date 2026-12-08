(() => {
  const { buildings, context } = window.UTMCampus;
  const { stations, pickup, dropoff } = window.UTMBikeShare;
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const create = (tag, className, label) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (label) element.textContent = label;
    return element;
  };
  const link = (label, href) => {
    const a = create('a', null, label);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  };

  const strings = {
    instructions:'Drag to move · Scroll to zoom', touch:'Drag to move · Pinch to zoom', startHere:'Walk from here',
    academic:'Academic', campus:'Campus life', residence:'Housing',
    officialMap:'Official UTM campus map',
    sourceExterior:'Exterior reference', sourceOfficial:'UTM building page', sourceAcademic:'UTM academic buildings', sourceAutumn:'UTM 2026 map', sourceStyle:'Papercraft inspiration', approx:'Approximate palette'
  };

  const isTouch = matchMedia('(pointer: coarse)');
  const isSmall = matchMedia('(max-width: 720px)');
  const byId = new Map(buildings.map(b => [b.id,b]));
  // Put the most recognizable landmarks where they can be reached without scrolling.
  const rank = ['ib','mn','dh','hm','cc','dv','hb','sb','kn','ic','ra','c12'];
  const directory = [...new Set([...rank, ...buildings.map(b => b.id)])].map(id => byId.get(id));
  const rows = new Map();
  const pins = new Map();
  const stationPins = new Map();
  let selected = 'ib';
  let filter = 'all';
  let labels = true;
  let visible = new Set(buildings.map(b => b.id));
  let gameOpener;
  const t = key => strings[key];

  function addDirectory() {
    const list = $('#building-list'), markers = $('#markers');
    for (const b of directory) {
      const item = create('li');
      const row = create('button','building-row');
      const code = create('span','row-code',b.code);
      const name = create('span','row-name');
      row.type = 'button';
      row.append(code,name);
      item.append(row);
      list.append(item);
      row.addEventListener('click', () => select(b.id,'directory'));
      rows.set(b.id,{ item,row,name });

      const pin = create('button','map-pin',b.code);
      pin.type = 'button';
      pin.hidden = true;
      pin.style.setProperty('--pin-color', b.colors[0]);
      pin.addEventListener('click', () => select(b.id,'map'));
      markers.append(pin);
      pins.set(b.id,pin);
    }
  }

  function pinLayout(map) {
    const stage = $('#map-stage');
    stage.style.setProperty('--bearing', Math.atan2(Math.sin(map.theta), Math.cos(map.theta)*map.tilt)*180/Math.PI + 'deg');
    const placed = [];
    for (const station of stations) {
      const pin = stationPins.get(station.id);
      const [x,y] = map.project(...station.position,4);
      pin.hidden = x < 54 || x > map.w - 54 || y < 34 || y > map.h - 12;
      if (pin.hidden) continue;
      pin.style.left = x + 'px';
      pin.style.top = y + 'px';
      placed.push([x,y,104]);
    }
    const prioritized = [...new Set([selected, ...rank, ...directory.map(b => b.id)])].filter(Boolean);
    for (const id of prioritized) {
      const building = byId.get(id), pin = pins.get(id);
      if (!pin) continue;
      if (!labels || !visible.has(id) ||
          (!building.lead && id !== selected && filter === 'all' && map.zoom < 1.34 && !$('#building-search').value.trim())) {
        pin.hidden = true;
        continue;
      }
      const [x, y] = map.anchor(building);
      const size = 20 + (building.code.length*6);
      if (x < 21 || x > map.w-21 || y < 24 || y > map.h-12 ||
          placed.some(([a,b,n]) => Math.abs(a-x) < (size + n)/2 + 5 && Math.abs(b-y) < 22) ||
          (x<65 && y<74) || (x>map.w-58 && y>map.h-132)) {
        pin.hidden = true;
        continue;
      }
      placed.push([x,y,size]);
      pin.hidden = false;
      pin.style.left = x.toFixed(1) + 'px';
      pin.style.top = y.toFixed(1) + 'px';
    }
  }

  function renderDetail() {
    const detail = $('#building-detail');
    const b = byId.get(selected);
    detail.replaceChildren();
    detail.hidden = !b || !visible.has(b.id);
    if (detail.hidden) return;
    const summary = create('p','detail-eyebrow');
    summary.append(create('span','detail-code',b.code), create('span',null,t(b.kind)));
    if (b.approximate) summary.append(create('span',null,'· ' + t('approx')));
    const headline = create('h3',null,b.name);
    const description = create('p','detail-copy',b.description);
    const swatches = create('div','swatches');
    b.colors.forEach((color, index) => {
      const swatch = create('span','swatch');
      const name = b.materials?.[index];
      swatch.style.background = color;
      swatch.title = name || color;
      swatch.setAttribute('aria-label', name || color);
      swatch.setAttribute('role', 'img');
      swatches.append(swatch);
    });
    const links = create('div','detail-links');
    links.append(link(t('sourceExterior'), b.source[1]));
    if (b.official !== b.source[1]) links.append(link(t('sourceOfficial'), b.official));
    const visit = create('button','visit-button',t('startHere'));
    visit.type = 'button';
    visit.addEventListener('click', () => openGame(visit, b.id));
    links.append(visit);
    detail.append(summary, headline, description, swatches, links);
  }

  function select(id, origin) {
    if (!visible.has(id)) return;
    selected = id;
    for (const [key, {row}] of rows) row.setAttribute('aria-current', String(key === id));
    for (const [key, pin] of pins) pin.setAttribute('aria-current', String(key === id));
    map.select(id, origin === 'directory');
    renderDetail();
    const scroll = $('.directory-body');
    if (origin) scroll.scrollTop = 0;
    if (origin === 'map' && isSmall.matches) {
      $('#directory').scrollIntoView({ block:'start', behavior:map.reducedMotion.matches ? 'instant' : 'smooth' });
    }
  }

  function applyFilters() {
    const terms = $('#building-search').value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    visible = new Set();
    for (const b of directory) {
      const content = [b.name,b.short,b.code,b.search].filter(Boolean).join(' ').toLowerCase();
      const result = (filter === 'all' || b.kind === filter) && terms.every(word => content.includes(word));
      rows.get(b.id).item.hidden = !result;
      if (result) visible.add(b.id);
    }
    $('#building-count').textContent = visible.size;
    $('#empty-search').hidden = visible.size > 0;
    for (const button of all('[data-filter]')) button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    if (!visible.has(selected)) {
      selected = null;
      for (const {row} of rows.values()) row.setAttribute('aria-current','false');
      for (const pin of pins.values()) pin.setAttribute('aria-current','false');
      map.select(null);
    }
    map.filter(visible.size === buildings.length ? null : visible);
    renderDetail();
    $('.directory-body').scrollTop = 0;
  }

  function sourceList() {
    const links = $('#map-refs'), refs = $('#exterior-refs');
    links.replaceChildren(
      link(t('officialMap'),context.campusMap), link(t('sourceAutumn'),context.autumnMap),
      link(t('sourceAcademic'),context.academic), link(t('sourceStyle'),context.style)
    );
    refs.replaceChildren();
    for (const b of directory) {
      const item = create('li');
      item.append(create('span',null,b.name),link(b.source[0],b.source[1]));
      refs.append(item);
    }
  }

  function initializeDirectory() {
    $('#map-instructions').textContent = t(isTouch.matches ? 'touch' : 'instructions');
    for (const b of directory) {
      const name = b.short || b.name;
      rows.get(b.id).name.textContent = name;
      const pin = pins.get(b.id);
      pin.setAttribute('aria-label', name + ' · ' + b.code);
      pin.title = name;
    }
    sourceList();
  }

  addDirectory();
  const map = new window.PaperMap($('#paper-canvas'), id => select(id,'map'), pinLayout);
  const game = new window.CampusWalk($('#campus-game'),
    () => (gameOpener.isConnected&&!gameOpener.hidden?gameOpener:$('#enter-game')).focus({preventScroll:true}),
    renderRide);
  function openGame(opener, id, station) {
    gameOpener = opener;
    game.open(id, station);
  }
  for (const station of stations) {
    const pin = create('button','map-pin bike-station-pin',station===pickup?'Bike pickup':'Return docks');
    pin.type = 'button';
    pin.hidden = true;
    pin.addEventListener('click', () => openGame(pin, null, station));
    $('#markers').append(pin);
    stationPins.set(station.id,pin);
  }
  function renderRide() {
    const ride = game.ride;
    $('#pickup-count').textContent = ride.availability(pickup);
    $('#return-count').textContent = ride.availability(dropoff);
    $('#enter-game').textContent = ride.riding?'Resume ride':'Play bike-share demo';
    $('#demo-status').textContent = ride.riding?'Return required at the UTM campus hub.':
      !ride.docks?'Both return docks are filled. Reset the demo to ride again.':
      ride.returned?'Bike returned at the UTM campus hub.':
      'Start on foot near the residential pickup station.';
    $('#reset-demo').hidden = ride.riding||!ride.returned;
    for (const station of stations) {
      const text = station.name + ' · ' + ride.availability(station);
      const pin = stationPins.get(station.id);
      pin.title = text;
      pin.setAttribute('aria-label',text);
    }
  }
  $('#enter-game').addEventListener('click', event => openGame(event.currentTarget, null, game.ride.riding ? null : pickup));
  $('#reset-demo').addEventListener('click', () => {
    game.resetRide();
    $('#enter-game').focus({preventScroll:true});
  });
  renderRide();
  initializeDirectory();
  applyFilters();
  select(selected);

  const setView = view => {
    if (map.view === view) return;
    map.animate(view);
    $('#view-paper').setAttribute('aria-pressed', String(view === 'paper'));
    $('#view-plan').setAttribute('aria-pressed', String(view === 'plan'));
  };
  $('#view-paper').addEventListener('click', () => setView('paper'));
  $('#view-plan').addEventListener('click', () => setView('plan'));
  $('#zoom-in').addEventListener('click', () => map.zoomAt(1.28));
  $('#zoom-out').addEventListener('click', () => map.zoomAt(1/1.28));
  $('#map-reset').addEventListener('click', () => map.reset());
  $('#toggle-labels').addEventListener('click', event => {
    labels = !labels;
    event.currentTarget.setAttribute('aria-pressed',String(labels));
    map.schedule();
  });
  $('#building-search').addEventListener('input', applyFilters);
  $('#building-search').addEventListener('keydown', event => {
    if (event.key !== 'Enter' || !visible.size) return;
    event.preventDefault();
    select(visible.values().next().value, 'directory');
  });
  for (const button of all('[data-filter]')) button.addEventListener('click', () => {
    filter = button.dataset.filter;
    applyFilters();
  });
  const dialog = $('#sources-dialog');
  $('#open-sources').addEventListener('click', () => dialog.showModal());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  });
})();
