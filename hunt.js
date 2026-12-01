(() => {
  'use strict';

  const photos = JSON.parse(document.getElementById('initial-photos').textContent);
  const storageKey = 'holly-mart:christmas-photo-hunt:v1';
  const stashes = [
    { prop: '圣诞树', photo: 0, clue: '最高的那颗星星下，松针间夹着一小块白边。', line: '最低的树枝垂得有点沉，好像挂了两份礼物。', act: '摇一摇树枝', mark: '松枝上的第一颗星', effect: 'snow', colors: ['#234b42','#3a8260','#89bd77','#f9d578','#bb5052'], art: ['.....4.....','....444....','.....2.....','....232....','...22232...','....222....','...25232...','..2222222..','...22232...','..2325222..','.222222222.','....11.....','....11.....'] },
    { prop: '小铜铃', photo: 1, clue: '货架上有一样东西，风一吹就会唱歌。', line: '铃舌旁边藏着一个小纸卷，摇一摇就能听见它。', act: '轻轻摇铃', mark: '叮咚，拍照啦', effect: 'swing', colors: ['#684a3b','#bc8445','#e0ac56','#ffdc81','#f3ae95'], art: ['....111....','...13431...','....131....','...23432...','..2344332..','..2433332..','..2433332..','.234333332.','.234333332.','12333333321','.444444444.','....22.....','....11.....'] },
    { prop: '落雪的窗', photo: 2, clue: '窗外在下雪，玻璃上有一小块雾气一直没散。', line: '有人在起雾的窗上画了一个小相框，里面还看不清。', act: '擦开玻璃', mark: '雾里的秘密', effect: 'frost', colors: ['#705143','#b9875e','#648698','#aecbd2','#ffdc8b'], art: ['11111111111','12222222221','12343133421','12333143321','12433133321','12334133421','12222222221','12433143321','12343133421','12333143321','12343133321','12222222221','22222222222'] },
    { prop: '旧相机', photo: 4, clue: '有个小方盒，也许正等着你替它按下快门。', line: '取景框里亮着一盏小灯。咔嚓一下，会拍到什么？', act: '按下快门', mark: '一声小小的快门', effect: 'flash', colors: ['#253b3e','#496665','#90a5a0','#e3c797','#e39a64'], art: ['...........','....444....','.22.313..2.','13333333331','14522222441','12113331121','12213431221','12213131221','12213331221','12221112221','11111111111','...........','...........'] },
    { prop: '红信箱', photo: 9, clue: '有一封信不用贴邮票，收件人已经站在店里。', line: '投信口露出了一角信封。这回收件人只写了一个“你”。', act: '拉出信封', mark: '寄给你的角楼', effect: 'lift', colors: ['#742e38','#a34445','#d26459','#f1ba86','#f7dbb1'], art: ['....1111...','...122221..','..12333221.','.1233332221','.1244444421','.1211111121','.1233332221','.1225555221','.1225555221','.1222222221','.1111111111','.....22....','.....11....'] },
    { prop: '热可可', photo: 6, clue: '最暖和的地方在冒热气，杯底似乎垫了张东西。', line: '可可还热着。把杯子捧起来，看看下面垫的是什么。', act: '捧起热可可', mark: '杯底的一点阳光', effect: 'steam', colors: ['#713f39','#a75246','#cd7560','#f7d3a6','#fff0d2'], art: ['....4..4...','...4..4....','....4..4...','...........','.44444444..','.411551141.','.2333322241','.2334322212','.2334422212','.2333322241','..2333221..','...11111...','.444444444.'] },
    { prop: '红围巾', photo: 5, clue: '有样暖乎乎的东西垂在衣架上，流苏打了个结。', line: '围巾的流苏绕成了蝴蝶结，把它松开一点。', act: '解开蝴蝶结', mark: '冬天的蝴蝶结', effect: 'unwind', colors: ['#82383a','#b34746','#d86c5c','#e8b78c','#f4d4a1'], art: ['..1111111..','.122333221.','.122222221.','..1233321..','...22221...','...24442...','...22222...','...233222..','...2223322.','...2444222.','...2322444.','...2.2.232.','.......2.2.'] },
    { prop: '礼物盒', photo: 7, clue: '最大的红丝带下面，盒盖还留着一条小缝。', line: '丝带只系了活结，有人很想让你第一个打开。', act: '抽开丝带', mark: '给你的花开了', effect: 'burst', colors: ['#643832','#af4846','#d96855','#dfab57','#ffe097'], art: ['..44...44..','.4554.4554.','.44.444.44.','...44444...','12222442221','13333443331','11111441111','.233344322.','.233344322.','.233344322.','.233344322.','.222244222.','.111111111.'] },
    { prop: '旧书堆', photo: 8, clue: '翻旧的书里夹着一样薄薄的东西，比书签宽一些。', line: '书页里露出一片细长的柳叶，像是在给你指路。', act: '翻开有书签的一页', mark: '夹在书里的春天', effect: 'page', colors: ['#3c5b53','#558075','#a85449','#e5c295','#f8deb5'], art: ['...........','..333333331','.3444444431','.3555555531','..333333331','1111111111.','14444444421','15555555521','1111111111.','.3333333331','.3444435531','.3555535531','.3333333331'] },
    { prop: '门口地毯', photo: 3, clue: '回头看看脚下，地毯有一角卷了起来。', line: '翘起来的一角，在灯下露出一点银色的闪光。', act: '掀起地毯角', mark: '藏在脚边的小星光', effect: 'flip', colors: ['#743b3e','#a54f48','#cd7259','#e3b27e','#f7d7a7'], art: ['...........','.4.4.4.4.4.','.122222221.','.144444441.','.142232241.','.142343241.','.143454341.','.142343241.','.142232241.','.144444451.','.12222451..','.4.4.41....','...........'] }
  ];
  const total = stashes.length;
  const found = new Set();
  const two = n => String(n).padStart(2, '0');
  const valid = i => Number.isInteger(i) && i >= 0 && i < total;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let pending = null;
  let entryFocus = null;
  let clueIndex = -1;
  let dialogState = '';

  function absorb(saved) {
    if (Array.isArray(saved)) saved.filter(valid).forEach(i => found.add(i));
  }

  function readSaved() {
    try { absorb(JSON.parse(localStorage.getItem(storageKey))); } catch { /* Plays in memory when storage is unavailable. */ }
  }

  function progress() {
    const count = two(found.size) + ' / ' + two(total);
    document.querySelectorAll('[data-hunt-count]').forEach(el => { el.textContent = count; });
    document.querySelectorAll('[data-hunt-pips]').forEach(el => {
      if (!el.childElementCount) stashes.forEach(() => el.append(document.createElement('i')));
      [...el.children].forEach((pip, index) => {
        pip.classList.toggle('filled', found.has(index));
        pip.classList.toggle('is-found', found.has(index));
      });
      el.setAttribute('aria-hidden', 'true');
    });
    window.dispatchEvent(new CustomEvent('shop:progress', { detail: {found: [...found]} }));
  }

  function setClue(value) {
    const el = document.querySelector('#hunt-clue');
    if (el) el.textContent = value;
  }

  function hint() {
    if (found.size === total) { ending(); return; }
    for (let n = 0; n < total; n++) {
      clueIndex = (clueIndex + 1) % total;
      if (!found.has(clueIndex)) break;
    }
    setClue(stashes[clueIndex].clue);
    window.dispatchEvent(new CustomEvent('shop:hint', {detail:{index:clueIndex}}));
  }

  const dialog = document.createElement('dialog');
  dialog.className = 'hunt-dialog';
  dialog.setAttribute('aria-labelledby', 'hunt-dialog-title');
  document.body.append(dialog);
  const dismiss = () => dialog.close();
  function el(tag, cls, content) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content !== undefined) node.textContent = content;
    return node;
  }
  function action(label, fn, secondary = false) {
    const node = el('button', secondary ? 'hunt-secondary' : 'hunt-action', label);
    node.type = 'button';
    node.addEventListener('click', fn);
    return node;
  }
  function start(state, title, eyebrow) {
    clearTimeout(pending);
    pending = null;
    dialogState = state;
    const heading = el('h2', 'hunt-heading', title);
    heading.id = 'hunt-dialog-title';
    heading.tabIndex = -1;
    const brow = el('p','hunt-brow',eyebrow);
    const close = el('button','hunt-x','×');
    close.type = 'button';
    close.setAttribute('aria-label', '关闭');
    close.addEventListener('click', dismiss);
    const content = el('div','hunt-body');
    const head = el('header','hunt-head');
    head.append(brow,heading);
    content.append(head);
    dialog.dataset.view = state;
    dialog.replaceChildren(content,close);
    if (!dialog.open) {
      entryFocus = document.activeElement;
      dialog.showModal();
    }
    dialog.scrollTop = 0;
    heading.focus({preventScroll:true});
    return content;
  }
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dismiss();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    clearTimeout(pending);
    pending = null;
    dialogState = '';
    if (entryFocus && entryFocus !== document.body && entryFocus.isConnected) entryFocus.focus({preventScroll:true});
    else document.getElementById('walk-map')?.focus({preventScroll:true});
  });

  function pixelArt(stash) {
    const canvas = el('canvas', 'hunt-object');
    canvas.width = 11;
    canvas.height = 13;
    canvas.setAttribute('aria-hidden','true');
    const ctx = canvas.getContext('2d');
    stash.art.forEach((row,y) => [...row].forEach((color,x) => {
      if (color === '.') return;
      ctx.fillStyle = stash.colors[Number(color) - 1];
      ctx.fillRect(x,y,1,1);
    }));
    return canvas;
  }

  function stageFor(stash) {
    const stage = el('div','hunt-stage');
    stage.setAttribute('aria-hidden','true');
    stage.dataset.effect = stash.effect;
    stage.append(el('span','hunt-halo'),pixelArt(stash));
    const particles = el('span','hunt-particles');
    for (let i = 0; i < 9; i++) {
      const particle = el('i');
      const angle = (-170 + i * 20) * Math.PI / 180;
      const reach = 46 + (i % 3) * 14;
      particle.style.setProperty('--px',Math.cos(angle)*reach + 'px');
      particle.style.setProperty('--py',Math.sin(angle)*reach - 14 + 'px');
      particles.append(particle);
    }
    stage.append(particles);
    return stage;
  }

  // The frost is a small transparent canvas; brushing removes it along the pointer's path.
  function frostedWindow(stage, reveal) {
    const pane = el('div','hunt-window-pane');
    const glass = el('canvas','hunt-window-frost');
    glass.width = 144;
    glass.height = 84;
    const ctx = glass.getContext('2d', {willReadFrequently:true});
    const postcard = el('span','hunt-window-postcard');
    const photo = el('img');
    photo.src = photos[stashes[2].photo].src;
    photo.alt = '';
    postcard.append(photo);
    pane.append(postcard,glass);
    stage.append(pane,el('span','hunt-scratch-label','用鼠标或手指擦开窗霜'));
    ctx.fillStyle = '#bfd4d5';
    ctx.fillRect(0,0,144,84);
    for (let y = 0; y < 84; y += 2) {
      for (let x = 0; x < 144; x += 2) {
        const n = (x * 29 + y * 13 + x * y * 7) % 41;
        ctx.fillStyle = n < 10 ? '#c8dcdd' : n < 19 ? '#b3ccd3' : '#c0d5d7';
        ctx.fillRect(x,y,2,2);
      }
    }
    [[19,19],[71,50],[125,15],[117,67],[25,69],[80,15]].forEach(([x,y],ix) => {
      ctx.fillStyle = '#deedeb';
      const r = ix % 3 + 4;
      ctx.fillRect(x-r,y,2*r+1,1);
      ctx.fillRect(x,y-r,1,2*r+1);
      for (let k = -3; k <= 3; k++) {
        ctx.fillRect(x+k,y+k,1,1);
        ctx.fillRect(x-k,y+k,1,1);
      }
    });
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineWidth = 23;
    let previous = null;
    let pointer = null;
    const point = event => {
      const box = glass.getBoundingClientRect();
      return [(event.clientX-box.left)*glass.width/box.width,(event.clientY-box.top)*glass.height/box.height];
    };
    function wipe(event) {
      const p = point(event);
      ctx.beginPath();
      if (previous) {
        ctx.moveTo(...previous);
        ctx.lineTo(...p);
        ctx.stroke();
      } else {
        ctx.arc(p[0],p[1],11.5,0,2*Math.PI);
        ctx.fill();
      }
      previous = p;
      // Sample every fourth pixel rather than requiring precise tracing.
      const pixels = ctx.getImageData(0,0,144,84).data;
      let cleared = 0;
      for (let y=2; y<84; y+=4) {
        for (let x=2; x<144; x+=4) {
          if (pixels[(y*144+x)*4+3] < 64) cleared++;
        }
      }
      if (cleared >= 158) reveal();
    }
    glass.addEventListener('pointerdown',event => {
      if (pointer !== null || event.button !== 0 || stage.classList.contains('is-opening')) return;
      pointer = event.pointerId;
      glass.setPointerCapture(pointer);
      wipe(event);
    });
    glass.addEventListener('pointermove',event => {
      if (pointer === event.pointerId && !stage.classList.contains('is-opening')) wipe(event);
    });
    glass.addEventListener('lostpointercapture',() => { previous = null; pointer = null; });
  }

  function stashView(i) {
    const stash = stashes[i];
    const body = start('stash', stash.prop, '发现藏物');
    const stage = stageFor(stash);
    const button = action(stash.act, unwrap);
    function unwrap() {
      if (pending !== null || !dialog.open) return;
      button.disabled = true;
      stage.classList.add('is-opening');
      window.dispatchEvent(new CustomEvent('shop:unwrap', {detail:{index:i}}));
      pending = window.setTimeout(() => {
        if (!dialog.open || dialogState !== 'stash') return;
        readSaved();
        found.add(i);
        try { localStorage.setItem(storageKey, JSON.stringify([...found])); } catch { /* In-memory collection remains playable. */ }
        progress();
        setClue(found.size === total ? '十张相片都找到了。你的信，也到了。' : '又一张相片收好了。想要线索的话，可以再翻一张提示。');
        photoView(i, 'discovery');
      }, reduceMotion.matches ? 0 : 730);
    }
    if (stash.effect === 'frost') {
      frostedWindow(stage,unwrap);
    }
    if (stash.effect === 'flash') {
      stage.removeAttribute('aria-hidden');
      const shutter = el('button','hunt-shutter');
      shutter.type = 'button';
      shutter.setAttribute('aria-label','按相机快门');
      shutter.title = '按下快门';
      shutter.addEventListener('click',unwrap);
      shutter.append(stage.querySelector('.hunt-object'));
      const print = el('span','hunt-tiny-print');
      print.setAttribute('aria-hidden','true');
      stage.append(print,shutter);
    }
    if (stash.effect === 'steam') {
      const steam = el('span','hunt-heart-steam');
      steam.setAttribute('aria-hidden','true');
      for (let n=0;n<3;n++) steam.append(el('i','','♥'));
      stage.append(steam);
    }
    body.append(stage,el('p','hunt-prose',stash.line),button);
  }

  function photoView(i, origin) {
    const stash = stashes[i], photo = photos[stash.photo];
    const body = start('photo', photo.title, origin === 'discovery' ? '找到一张相片' : '口袋里的相片');
    const layout = el('div','hunt-photo-layout');
    const frame = el('figure','hunt-print');
    const img = el('img');
    img.src = photo.src; img.alt = photo.title;
    frame.append(img,el('figcaption','',stash.mark));
    const note = el('div','hunt-note');
    note.append(el('p','hunt-brow','照片背面'),el('p','hunt-hand',photo.note));
    const actions = el('div','hunt-actions');
    if (found.size === total && origin === 'discovery') actions.append(action('拆开最后一封信',ending));
    else if (origin === 'album') actions.append(action('回到相册',() => album(i)));
    else actions.append(action('收好，继续找',dismiss));
    note.append(actions);
    layout.append(frame,note);
    body.append(layout);
  }

  function album(focusIndex) {
    const body = start('album','口袋相册', two(found.size) + ' / ' + two(total) + ' 张已找到');
    const grid = el('div','hunt-album-grid');
    stashes.forEach((stash,i) => {
      const photo = photos[stash.photo];
      if (!found.has(i)) {
        const slot = el('div','hunt-unknown');
        slot.setAttribute('aria-label','相片 ' + (i+1) + '，尚未找到');
        const motif = el('span','','✧');
        motif.setAttribute('aria-hidden','true');
        slot.append(motif,el('small','','未发现'));
        grid.append(slot);
        return;
      }
      const card = el('button','hunt-thumb');
      card.type = 'button'; card.dataset.index = i;
      const image = el('img'); image.src = photo.src; image.alt = ''; image.loading = 'lazy';
      card.append(image,el('span','',photo.title));
      card.addEventListener('click',() => photoView(i, 'album'));
      grid.append(card);
    });
    body.append(grid);
    if (valid(focusIndex)) grid.querySelector('[data-index="' + focusIndex + '"]')?.focus({preventScroll:true});
    body.append(found.size === total ? action('读圣诞来信',ending) : action('回到小店',dismiss));
  }

  function ending() {
    if (found.size !== total) return;
    const body = start('letter','圣诞快乐！','写给找到最后一张相片的你');
    const letter = el('article','hunt-letter');
    letter.append(el('span','hunt-seal','✦'),
      el('p','','地毯底下那张，本来是我最得意的藏法。藏完才发现，小人一进门就踩在上面了。'),
      el('p','','你在树下比着两个耶，还翘着一只脚的那张，我一直很喜欢。明明看过好多次了，每次翻到，还是想多看你一眼。'),
      el('p','','谢谢你来逛这间小店。柜台上那杯热可可喝不到，希望你今天能喝上一杯真的，多加两颗棉花糖。'),
      el('p','','希望明年的相册里，还有很多很多张你。'),
      el('p','hunt-sign','雪夜杂货铺的临时店主'));
    body.append(letter,action('再翻翻相册',() => album()));
  }

  readSaved();
  window.addEventListener('shop:inspect', e => {
    const i = e.detail?.index;
    if (!valid(i) || dialog.open) return;
    if (found.has(i)) photoView(i,'revisit'); else stashView(i);
  });
  window.addEventListener('storage', e => {
    if (e.key !== storageKey) return;
    readSaved(); progress();
    if (dialog.open && dialogState === 'album') album();
  });
  document.querySelectorAll('[data-hunt-album]').forEach(button => button.addEventListener('click', () => album()));
  document.querySelectorAll('[data-hunt-hint]').forEach(button => button.addEventListener('click', hint));
  progress();
  if (found.size === total) {
    setClue('十张都在口袋里了。打开相册，还可以再读一遍来信。');
  } else if (found.size > 0) {
    setClue(stashes[stashes.findIndex((_,i) => !found.has(i))].clue);
  }
})();
