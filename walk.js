(() => {
  'use strict';

  const map = document.getElementById('walk-map');
  const status = document.getElementById('walk-status');
  if (!map) return;

  // Positions are percentages of the illustrated room. The last pair marks
  // where the explorer stands to reach the object, measured at their feet.
  const stashes = [
    ['圣诞树', 15, 26, 18, 40],
    ['柜上的铃铛', 36, 23, 35, 36],
    ['结霜的窗户', 51, 20, 51, 35],
    ['老相机', 69, 26, 69, 40],
    ['圣诞信箱', 87, 26, 87, 38],
    ['热可可杯', 12, 49, 22, 55],
    ['红围巾', 88, 49, 78, 55],
    ['礼物盒', 14, 72, 21, 74],
    ['书堆', 87, 72, 78, 74],
    ['地毯的一角', 50, 78, 50, 81],
  ].map(([name, x, y, stopX, stopY]) => ({name, x, y, stop: {x: stopX, y: stopY}}));

  const point = (x, y) => ({x, y});
  const distance = (a, b) => Math.hypot((a.x - b.x) * 1.5, a.y - b.y);
  const nearEnough = 8;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  // Obstacles are the furniture footprints on the illustrated plank floor.
  // The rug stays walkable. Coordinates include a little space for the boots.
  const obstacles = [
    [5, 24, 0, 37], [60, 78, 0, 37.5], [80, 94, 0, 35],
    [2, 21, 45, 62.5], [79, 97, 41, 62.5],
    [6, 20, 67, 78.5], [79, 97, 64, 82.5],
    [0, 7, 85, 94], [93, 100, 85, 94],
  ];
  function canStand({x, y}) {
    return x >= 3 && x <= 97 && y >= 34 && y <= 95 &&
      !obstacles.some(([left, right, top, bottom]) =>
        x >= left && x <= right && y >= top && y <= bottom);
  }

  function clearLine(a, b) {
    const steps = Math.ceil(distance(a, b));
    for (let i = 1; i <= steps; i++) {
      if (!canStand(point(a.x + (b.x - a.x) * i / steps, a.y + (b.y - a.y) * i / steps))) return false;
    }
    return true;
  }

  // Route long clicks around the side counters via a small navigation grid.
  const grid = [];
  const cell = (x, y) => y * 100 + x;
  for (let y = 34; y <= 94; y += 2) {
    for (let x = 4; x <= 96; x += 2) {
      if (canStand(point(x, y))) grid[cell(x, y)] = point(x, y);
    }
  }
  const nodes = Object.keys(grid).map(Number);
  function nearestNode(p) {
    let best = nodes[0];
    let min = Infinity;
    for (const key of nodes) {
      const d = distance(p, grid[key]);
      if (d < min) { best = key; min = d; }
    }
    return best;
  }

  function route(from, target) {
    const end = nearestNode(target);
    const dest = canStand(target) ? target : grid[end];
    if (clearLine(from, dest)) return [dest];
    const start = nearestNode(from);
    const queue = [start];
    const parent = new Map([[start, null]]);
    for (let i = 0; i < queue.length && !parent.has(end); i++) {
      const key = queue[i];
      for (const offset of [-200, 200, -2, 2]) {
        const next = key + offset;
        if (!grid[next] || parent.has(next) || !clearLine(grid[key], grid[next])) continue;
        parent.set(next, key);
        queue.push(next);
      }
    }
    if (!parent.has(end)) return [];
    const path = [];
    for (let id = end; id !== null; id = parent.get(id)) path.push(grid[id]);
    path.reverse();
    path.push(dest);
    const corners = [];
    let anchor = from;
    for (let i = 0; i < path.length; i++) {
      if (i + 1 < path.length && clearLine(anchor, path[i + 1])) continue;
      corners.push(path[i]);
      anchor = path[i];
    }
    return corners;
  }

  map.tabIndex = 0;
  if (!map.hasAttribute('role')) map.setAttribute('role', 'group');
  if (!map.hasAttribute('aria-label')) map.setAttribute('aria-label', '圣诞小店探索地图');
  const player = document.createElement('div');
  player.className = 'walk-player';
  player.setAttribute('aria-hidden', 'true');
  const sprite = document.createElement('span');
  sprite.className = 'walk-sprite';
  player.append(sprite);
  const marker = document.createElement('span');
  marker.className = 'walk-marker';
  marker.setAttribute('aria-hidden', 'true');
  marker.hidden = true;
  const hotspots = stashes.map((s, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'walk-stash';
    button.dataset.stash = index;
    button.setAttribute('aria-label', '查看' + s.name);
    button.style.left = s.x + '%';
    button.style.top = s.y + '%';
    button.style.setProperty('--glint-delay', -(index * 1.71) + 's');
    const label = document.createElement('span');
    label.className = 'walk-label';
    label.textContent = s.name;
    button.append(label);
    map.append(button);
    return button;
  });
  map.append(marker, player);

  let pos = point(50, 85);
  let itinerary = [];
  let destinationStash = null;
  let nearby = null;
  let frame = 0;
  let lastTime = 0;
  let stride = 0;
  let direction = 0;
  let hintTimer;
  let markerTimer;
  const held = new Set();
  const found = new Set();
  const keyVectors = {
    ArrowUp: [0,-1], KeyW: [0,-1], ArrowDown: [0,1], KeyS: [0,1],
    ArrowLeft: [-1,0], KeyA: [-1,0], ArrowRight: [1,0], KeyD: [1,0],
  };
  const say = message => { if (status && status.textContent !== message) status.textContent = message; };

  function draw(leg = 0) {
    player.style.left = pos.x + '%';
    player.style.top = pos.y + '%';
    sprite.style.backgroundPosition = (leg * 50) + '% ' + (direction * 100 / 3) + '%';
  }

  function turn(dx, dy) {
    if (Math.abs(dx) > Math.abs(dy)) direction = dx < 0 ? 1 : 2;
    else if (dy) direction = dy < 0 ? 3 : 0;
  }

  function refreshNearby(announce = true) {
    let best = null;
    let min = nearEnough;
    stashes.forEach((s, i) => {
      const d = distance(pos, s.stop);
      if (d < min) { min = d; best = i; }
    });
    if (nearby === best) return;
    if (nearby !== null) hotspots[nearby].classList.remove('walk-near');
    nearby = best;
    if (nearby !== null && announce) hotspots[nearby].classList.add('walk-near');
    if (!announce || destinationStash !== null) return;
    if (best === null) say('点击店内物件，或用方向键走过去。');
    else say(stashes[best].name + '就在手边。点它或按空格查看。');
  }

  function clearTarget() {
    if (destinationStash !== null) hotspots[destinationStash].classList.remove('walk-target');
    destinationStash = null;
    itinerary = [];
  }

  function halt() {
    held.clear();
    clearTarget();
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = 0;
    draw();
  }

  function inspect(index) {
    const s = stashes[index];
    turn((s.x - pos.x) * 1.5, s.y - pos.y);
    halt();
    marker.hidden = true;
    hotspots[index].classList.add('walk-inspecting');
    setTimeout(() => hotspots[index].classList.remove('walk-inspecting'), 850);
    say((found.has(index) ? '重访' : '正在查看') + s.name + '。');
    window.dispatchEvent(new CustomEvent('shop:inspect', {detail: {index}}));
  }

  function schedule() {
    if (!frame) {
      lastTime = 0;
      frame = requestAnimationFrame(tick);
    }
  }

  function tick(time) {
    const dt = lastTime ? Math.min((time - lastTime) / 1000, 0.055) : 0;
    lastTime = time;
    frame = 0;
    if (document.querySelector('dialog[open]') || document.hidden) { halt(); return; }
    const before = pos;
    if (held.size) {
      let dx = 0, dy = 0;
      for (const k of held) { dx += keyVectors[k][0]; dy += keyVectors[k][1]; }
      const length = Math.hypot(dx, dy);
      if (length) {
        turn(dx, dy);
        const scale = 43 * dt / length;
        const px = point(pos.x + dx * scale / 1.5, pos.y);
        if (clearLine(pos, px)) pos = px;
        const py = point(pos.x, pos.y + dy * scale);
        if (clearLine(pos, py)) pos = py;
      }
    } else if (itinerary.length) {
      let remaining = 46 * dt;
      while (itinerary.length && remaining > 0) {
        const next = itinerary[0];
        const d = distance(pos, next);
        turn((next.x - pos.x) * 1.5, next.y - pos.y);
        if (d <= remaining) { pos = next; remaining -= d; itinerary.shift(); }
        else {
          pos = point(pos.x + (next.x - pos.x) * remaining / d, pos.y + (next.y - pos.y) * remaining / d);
          remaining = 0;
        }
      }
    }
    const walked = distance(before, pos);
    stride += walked;
    draw(walked > 0 && !reducedMotion.matches ? 1 + (Math.floor(stride / 2.8) % 2) : 0);
    refreshNearby();
    if (!itinerary.length && !held.size) {
      marker.hidden = true;
      if (destinationStash !== null) inspect(destinationStash);
      else draw();
      return;
    }
    frame = requestAnimationFrame(tick);
  }

  function go(target, index) {
    held.clear();
    clearTarget();
    itinerary = route(pos, target);
    if (!itinerary.length) return;
    destinationStash = index;
    if (index !== null) {
      hotspots[index].classList.add('walk-target');
      say('走向' + stashes[index].name + '……');
    }
    const end = itinerary[itinerary.length - 1];
    marker.style.left = end.x + '%';
    marker.style.top = end.y + '%';
    marker.hidden = false;
    clearTimeout(markerTimer);
    markerTimer = setTimeout(() => { marker.hidden = true; }, 1300);
    if (reducedMotion.matches) {
      pos = end;
      itinerary = [];
      refreshNearby();
      if (index !== null) inspect(index);
      else { halt(); marker.hidden = true; }
      return;
    }
    schedule();
  }

  map.addEventListener('click', event => {
    if (document.querySelector('dialog[open]')) return;
    const button = event.target.closest('.walk-stash');
    if (button) {
      const index = Number(button.dataset.stash);
      go(stashes[index].stop, index);
      return;
    }
    map.focus({preventScroll: true});
    const r = map.getBoundingClientRect();
    go(point((event.clientX - r.left) / r.width * 100, (event.clientY - r.top) / r.height * 100), null);
  });

  map.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey || document.querySelector('dialog[open]')) return;
    if (keyVectors[event.code]) {
      event.preventDefault();
      if (event.repeat) return;
      clearTarget();
      marker.hidden = true;
      map.focus({preventScroll: true});
      held.add(event.code);
      schedule();
    } else if ((event.code === 'Space' || event.code === 'Enter') && !event.target.closest('button')) {
      event.preventDefault();
      if (event.repeat) return;
      if (nearby !== null) inspect(nearby);
      else say('再靠近一点，留意柜子、窗边和地上的小物件。');
    }
  });
  window.addEventListener('keyup', event => held.delete(event.code));
  map.addEventListener('focusout', event => {
    if (held.size && !map.contains(event.relatedTarget)) halt();
  });
  window.addEventListener('blur', halt);
  document.addEventListener('visibilitychange', () => { if (document.hidden) halt(); });
  window.addEventListener('shop:progress', event => {
    const indices = event.detail?.found;
    if (!Array.isArray(indices)) return;
    found.clear();
    indices.forEach(i => found.add(i));
    hotspots.forEach((el, i) => {
      el.classList.toggle('walk-found', found.has(i));
      el.setAttribute('aria-label', (found.has(i) ? '重访' : '查看') + stashes[i].name);
    });
  });
  window.addEventListener('shop:hint', event => {
    const i = event.detail?.index;
    if (!hotspots[i]) return;
    clearTimeout(hintTimer);
    hotspots.forEach(el => el.classList.remove('walk-hint'));
    hotspots[i].classList.add('walk-hint');
    hintTimer = setTimeout(() => hotspots[i].classList.remove('walk-hint'), 5000);
  });
  draw();
  refreshNearby(false);
})();
