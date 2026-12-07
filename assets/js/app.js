/* =========================================================================
   宁夏方言等级测试 · 增强版
   -------------------------------------------------------------------------
   相比原版新增：
   1. 题目与选项乱序（答案索引自动重映射）
   2. 双模式：完整 25 题 / 快测 10 题
   3. 断点续答（localStorage）
   4. 每题词源考据 + 通行区域标注 + 逐题解析
   5. 成绩海报（canvas 绘制，可下载 / 长按保存）
   6. 连对 10 题解锁隐藏称号、输入 klmc 触发彩蛋
   7. 真人录音缺失时用 speechSynthesis 兜底
   8. 历史最高分、无障碍与减少动效适配
   ========================================================================= */
(function () {
  'use strict';

  /* ===================== 题库 =====================
     reg  通行区域：全区 / 银吴（银川吴忠）/ 金灵 / 固原
     lvl  难度：1 基础 2 进阶 3 高手（快测按此配比抽题）
     note 词源考据   short 答完即时显示的一行短注
  ================================================= */
  const Q = [
    { t: '咥饭', q: '“咥饭”是什么意思？', o: ['慢慢品尝饭', '大口吃饭、干饭', '剩饭、凉饭', '给饭吹气'], a: 1, reg: '全区', lvl: 1,
      note: '「咥」读 dié，本义是咬。《易经·履卦》有「履虎尾，不咥人」，西北人把吃说成咥，一个古字用到了今天。',
      short: '咥读 dié，本义是咬，《易经》里就有' },
    { t: '日眼', q: '“日眼”是什么意思？', o: ['看着不顺眼、招人烦', '太阳照眼睛', '眼睛发炎', '眼神很好'], a: 0, reg: '全区', lvl: 1,
      note: '「日」是西北话里常见的粗话前缀，用来加强语气；日眼即看着扎眼、惹人烦。',
      short: '「日」是粗话前缀，日眼＝看着扎眼' },
    { t: '藤怂', q: '“藤怂”是什么意思？', o: ['藤蔓植物', '傻瓜，笨蛋', '勤快的人', '藤编袋子'], a: 1, reg: '全区', lvl: 2,
      note: '「怂」多写作「㞞」（sóng），本指精液，引申为骂人没本事；「藤」是记音字。',
      short: '怂本字作「㞞」，骂人没本事' },
    { t: '骚轻', q: '“骚轻”是什么意思？', o: ['身上发痒', '轻浮、爱显摆、闹腾爱招摇', '凉快清爽', '骑马'], a: 1, reg: '银吴', lvl: 2,
      note: '「骚」本有轻佻义（《说文》「骚，扰也」），「轻」即轻浮，两字叠用形容人爱显摆、坐不住。',
      short: '骚有轻佻义，叠用＝轻浮爱显摆' },
    { t: '不niao你', q: '“不niao你”里的 niao 是什么意思？', o: ['鸟', '理', '捏、揉', '绕路'], a: 1, reg: '全区', lvl: 2,
      note: '本字就是「尿」。尿作动词有「理睬」义，西北话说「不尿你」＝不理你，粗俗但极常用。',
      short: '本字是「尿」，作动词＝理睬' },
    { t: '胡日鬼', q: '“胡日鬼”是什么意思？', o: ['糊弄、瞎折腾、不务正业', '鬼怪', '晒太阳', '吹牛皮'], a: 0, reg: '全区', lvl: 1,
      note: '「胡」指胡乱，「日鬼」即搞鬼、折腾，整句＝瞎折腾、不务正业。',
      short: '日鬼＝搞鬼，整句指瞎折腾' },
    { t: '闹呢', q: '“闹呢”是什么意思？', o: ['吵闹打架', '干啥呢、咋回事', '闹肚子', '在那里'], a: 3, reg: '银吴', lvl: 2,
      note: '西北话「闹」不是吵闹，而是「干、做」（如「闹啥呢」＝干什么呢），兰银官话和中原官话里都通行。',
      short: '这里的「闹」是「干、做」，不是吵闹' },
    { t: '吼了', q: '“吼”了是什么意思？', o: ['小声说话', '生气', '等候', '小狗'], a: 1, reg: '全区', lvl: 1,
      note: '「吼」由大声喊引申出「发火、生气」，「吼了」＝恼了、急了。',
      short: '由「喊」引申为发火，吼了＝恼了' },
    { t: '扯沫', q: '“扯沫”是什么意思？', o: ['吐泡沫', '闲聊、扯闲话、唠嗑', '拖地', '洗衣服'], a: 1, reg: '银吴', lvl: 2,
      note: '「扯」是拉扯、闲扯，「沫」指唾沫星子，合起来就是磨嘴皮子唠嗑，画面感很强。',
      short: '扯＋唾沫星子＝磨嘴皮子唠嗑' },
    { t: '破烦的', q: '“破烦的”是什么意思？', o: ['东西破了', '烦躁、心烦、闹心', '破烂', '麻烦别人'], a: 1, reg: '全区', lvl: 1,
      note: '「破」在这里起加强作用（如「破命」），破烦＝烦得慌、闹心。',
      short: '「破」是加强语气，破烦＝烦得慌' },
    { t: '歹得很', q: '“歹得很”是什么意思？', o: ['很坏、凶狠', '特别厉害、很棒', '东西坏掉了', '路途凶险'], a: 1, reg: '固原', lvl: 3,
      note: '西北话「歹」是反训：不是坏，而是厉害、带劲。一说与藏语 bde（好）有关，尚无定论。',
      short: '「歹」是反训，指厉害、带劲' },
    { t: '心疼的', q: '“心疼的”是什么意思？', o: ['心里难受、心疼别人', '长得好看、惹人喜爱', '心脏疼', '可怜'], a: 1, reg: '全区', lvl: 1,
      note: '「心疼」由怜爱引申为「招人疼、长得俊」，陕甘宁都这么说，夸小孩好看最常用。',
      short: '由怜爱引申为「长得俊」' },
    { t: '么麻达', q: '“么麻达”是什么意思？', o: ['没有麻烦', '没问题、放心，可以', '没有麻绳', '达不到'], a: 1, reg: '全区', lvl: 2,
      note: '「么」＝没；「麻达」指麻烦、问题，一般认为是借词（一说来自维吾尔语）。么麻达＝没问题、放心。',
      short: '麻达＝麻烦，一般认为来自借词' },
    { t: '我滴光三', q: '“我滴光三”是什么意思？', o: ['我的三弟', '感叹词：我的天呐', '我的灯光', '我光着身子'], a: 1, reg: '银吴', lvl: 3,
      note: '记音词，本字待考，多用于表达惊讶，相当于「我的天」；「滴」是「的」的轻读。',
      short: '记音词，本字待考，相当于「我的天」' },
    { t: '囊怂', q: '“囊怂”是什么意思？', o: ['软弱没本事的人', '装东西的袋子', '胖胖的', '粮仓'], a: 0, reg: '全区', lvl: 2,
      note: '「囊」有窝囊、松软不中用义（如「囊包」），「怂」即㞞，合起来骂人软弱没本事。',
      short: '囊＝窝囊不中用，怂＝㞞' },
    { t: '攒劲', q: '“攒劲”是什么意思？', o: ['攒钱', '给力、厉害、能干、好看', '使劲攥着', '积攒力气'], a: 1, reg: '全区', lvl: 1,
      note: '「攒」读 cuán，积聚力气；攒劲＝使劲、给力。西北人夸东西好、人能干都用它。',
      short: '攒读 cuán，攒劲＝给力、能干' },
    { t: '日能', q: '“日能”是什么意思？', o: ['太阳能', '能干、本事大', '日子好过', '能力一般'], a: 1, reg: '全区', lvl: 2,
      note: '「能」指能耐，「日」为粗话前缀，合起来＝逞能、本事大，语气看场合可褒可贬。',
      short: '能＝能耐，语气可褒可贬' },
    { t: '拾掇', q: '“拾掇”是什么意思？', o: ['捡拾东西', '收拾、整理、修理', '采摘', '跺脚'], a: 1, reg: '全区', lvl: 1,
      note: '古白话词，元明小说里就写作「拾掇」，表示收拾、整理；普通话已少用，方言里还活着。',
      short: '元明白话就有，普通话已少用' },
    { t: '日弄', q: '“日弄”是什么意思？', o: ['捉弄、哄骗、耍人', '晒太阳', '干活', '摆弄物件'], a: 0, reg: '全区', lvl: 2,
      note: '「弄」是摆弄，「日」为粗话前缀，日弄＝捉弄、哄骗、耍人。',
      short: '弄＝摆弄，日弄＝捉弄哄骗' },
    { t: '果悄悄', q: '“果悄悄”是什么意思？', o: ['果子安静了', '安安静静、悄悄的', '偷偷摘果子', '小声吃水果'], a: 1, reg: '金灵', lvl: 3,
      note: '记音词，或作「圪悄悄」。西北话常用「圪」作前缀（圪蹴、圪塔），表示细小、短暂。',
      short: '或作「圪悄悄」，「圪」是西北常见前缀' },
    { t: 'hai', q: '“hai”（方言）是什么意思？', o: ['大海', '鞋', '害怕', '孩子'], a: 1, reg: '全区', lvl: 2,
      note: '就是「鞋」。中古「鞋」属匣母佳韵，拟音近 ɦai，普通话读 xié 是后来的文读，方言保留了古音。',
      short: '「鞋」的古音，普通话 xié 是文读' },
    { t: 'jue底板子', q: '“jue底板子”是什么意思？', o: ['靴子底子', '脚底板', '木板鞋', '踩板子'], a: 1, reg: '全区', lvl: 3,
      note: '「jue」就是「脚」。中古「脚」是入声字（kjak），西北话丢了塞音尾但韵母还在，所以听着像 jué。',
      short: '「脚」是入声字，韵母留到了今天' },
    { t: 'zua呢', q: '“zua呢”是什么意思？', o: ['坐着呢', '做啥呢、干什么呢', '抓人呢', '钻进去'], a: 1, reg: '全区', lvl: 2,
      note: '「zua」是「做啥」的合音（tsuɑ），一个音节吞掉两个字，在西北话里极典型。',
      short: '「做啥」的合音，一个音吞两个字' },
    { t: '吃yue', q: '“吃yue”是什么意思？', o: ['吃月饼', '吃恶心、想吐、反胃', '吃药', '吃饱了'], a: 2, reg: '全区', lvl: 3,
      note: '「yue」本字是「哕」（yuě），指干呕、反胃。吃哕了＝吃伤了、想吐。',
      short: '本字是「哕」yuě，指干呕' },
    { t: '克里马擦', q: '“克里马擦”是什么意思？', o: ['擦桌子', '快点、麻利一点、赶紧', '擦鞋子', '擦玻璃'], a: 1, reg: '全区', lvl: 1,
      note: '一般认为是蒙古语借词，意为快、利索。晋语、兰银官话、陕北话里都有，宁夏人说起来最带劲。',
      short: '一般认为源自蒙古语，意为快、利索' },
  ];

  const TIERS = [
    { min: 80, img: 'assets/img/img08.webp', title: '地道宁夏土著', desc: '宁夏方言拿捏死死的！地道宁夏味儿脱口就来，本地老乡直接认亲，出门跟大爷大妈唠嗑毫无障碍。', seal: '本地人认证' },
    { min: 60, img: 'assets/img/img09.webp', title: '资深宁夏爱好者', desc: '大半方言都听懂了，日常交流完全没问题，算是半个宁夏人。再多听听本地人聊天就能完全通关！', seal: '半个宁夏人' },
    { min: 32, img: 'assets/img/img10.webp', title: '入门萌新选手', desc: '只认识几句高频网红方言，复杂一点的就懵啦。有空多跟宁夏朋友摆摆龙门阵，慢慢进阶。', seal: '还在升级' },
    { min: 0, img: 'assets/img/img11.webp', title: '方言小白', desc: '宁夏方言对你相当于一门新外语！好多词闻所未闻，这份卷子就是你的入门课本，加油学习！', seal: '新手上路' },
  ];

  const BG_URLS = [
    'assets/img/img12.webp',
    'assets/img/img13.webp',
    'assets/img/img14.webp',
    'assets/img/img05.webp',
  ];
  const AUDIO_PATH = bankIdx => 'assets/audio/q' + String(bankIdx + 1).padStart(2, '0') + '.mp3';
  const LS_SESSION = 'nxq.session.v1';
  const LS_BEST = 'nxq.best.v1';
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = id => document.getElementById(id);

  /* ===================== 状态 ===================== */
  let state = {
    mode: 'full',
    order: [],
    i: 0,
    score: 0,
    locked: false,
    streak: 0,
    bestStreak: 0,
    sound: true,
    picks: [],
    unlocked: [],
  };
  let optMap = {};
  let advanceTimer = null;
  let canSkip = false;
  let verdictToken = 0;

  /* ===================== 工具 ===================== */
  function shuffle(arr) {
    const a = arr.slice();
    for (let n = a.length - 1; n > 0; n--) {
      const j = Math.floor(Math.random() * (n + 1));
      const t = a[n]; a[n] = a[j]; a[j] = t;
    }
    return a;
  }
  function replay(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
  }
  function stagger(sel, step) {
    document.querySelectorAll(sel).forEach((el, idx) => {
      el.style.animation = 'none';
      void el.offsetWidth;
      el.style.animation = 'fadeUp .62s cubic-bezier(.22,.9,.28,1) both';
      el.style.animationDelay = (idx * (step || 110)) + 'ms';
    });
  }
  let toastTimer = null;
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2100);
  }

  /* ===================== 音效（合成，不依赖素材） ===================== */
  let actx = null;
  function ac() {
    if (!actx) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      actx = new C();
    }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  }
  function drum(strength) {
    if (!state.sound) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(165, t);
    o.frequency.exponentialRampToValueAtTime(48, t + 0.22);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.22 * (strength || 1), t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + 0.36);
  }
  function buzz() {
    if (!state.sound) return;
    const c = ac(); if (!c) return;
    const t = c.currentTime;
    const o = c.createOscillator(), g = c.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(210, t);
    o.frequency.exponentialRampToValueAtTime(150, t + 0.16);
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + 0.28);
  }
  function fanfare() {
    if (!state.sound) return;
    const c = ac(); if (!c) return;
    const t0 = c.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, n) => {
      const t = t0 + n * 0.11;
      const o = c.createOscillator(), g = c.createGain();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(0.1, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      o.connect(g); g.connect(c.destination);
      o.start(t); o.stop(t + 0.44);
    });
  }

  /* ===================== 视图切换 ===================== */
  const viewList = Array.from(document.querySelectorAll('.view'));
  function show(id) {
    viewList.forEach(v => {
      if (v.id === id) {
        v.style.display = 'flex';
        requestAnimationFrame(() => requestAnimationFrame(() => v.classList.add('on')));
      } else if (v.classList.contains('on')) {
        v.classList.remove('on');
        setTimeout(() => { if (!v.classList.contains('on')) v.style.display = 'none'; }, 470);
      } else {
        v.style.display = 'none';
      }
    });
  }

  /* ===================== 组卷 ===================== */
  function allIdx() {
    return Q.map((q, i) => i);
  }
  function buildOrder(mode) {
    if (mode === 'quick') {
      const byLvl = n => shuffle(allIdx().filter(i => Q[i].lvl === n));
      const picked = byLvl(1).slice(0, 6).concat(byLvl(2).slice(0, 3), byLvl(3).slice(0, 1));
      if (picked.length < 10) {
        const rest = shuffle(allIdx().filter(i => picked.indexOf(i) < 0));
        while (picked.length < 10 && rest.length) picked.push(rest.pop());
      }
      return shuffle(picked);
    }
    return shuffle(allIdx());
  }
  function buildOptMap(bankIdx) {
    return shuffle([0, 1, 2, 3].slice(0, Q[bankIdx].o.length));
  }
  function perPoint() {
    return Math.round(100 / state.order.length);
  }

  /* ===================== 会话持久化 ===================== */
  function saveSession() {
    try {
      localStorage.setItem(LS_SESSION, JSON.stringify({
        v: 1, mode: state.mode, order: state.order, i: state.i,
        score: state.score, bestStreak: state.bestStreak,
        picks: state.picks, unlocked: state.unlocked, ts: Date.now(),
      }));
    } catch (e) { /* 隐私模式下静默失败 */ }
  }
  function loadSession() {
    try {
      const raw = localStorage.getItem(LS_SESSION);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s || s.v !== 1 || !Array.isArray(s.order) || !s.order.length) return null;
      if (typeof s.i !== 'number' || s.i <= 0 || s.i >= s.order.length) return null;
      return s;
    } catch (e) { return null; }
  }
  function clearSession() {
    try { localStorage.removeItem(LS_SESSION); } catch (e) {}
  }
  function getBest() {
    try { return parseInt(localStorage.getItem(LS_BEST) || '0', 10) || 0; } catch (e) { return 0; }
  }
  function setBest(v) {
    try { if (v > getBest()) localStorage.setItem(LS_BEST, String(v)); } catch (e) {}
  }

  /* ===================== 背景轮换 ===================== */
  const bgEls = Array.from(document.querySelectorAll('.qbgs i'));
  let bgIdx = 0;
  function setBG(n) {
    const el = bgEls[1 - bgIdx];
    el.style.backgroundImage = "url('" + BG_URLS[n % BG_URLS.length] + "')";
    el.classList.add('active');
    bgEls[bgIdx].classList.remove('active');
    bgIdx = 1 - bgIdx;
  }

  /* ===================== 渲染题目 ===================== */
  function renderQ() {
    const bankIdx = state.order[state.i];
    const q = Q[bankIdx];

    $('qnum').textContent = state.i + 1;
    $('qtotal').textContent = state.order.length;
    $('qtag').innerHTML = '第 ' + (state.i + 1) + ' 题 · 选出正确释义' +
      '<span class="reg">' + q.reg + '通行</span>';
    $('qterm').textContent = q.t;
    replay($('qterm'), 'stamp');
    $('qq').textContent = q.q;
    $('asTxt').textContent = '点这里听「' + q.t + '」的宁夏话';
    const slot = $('audioSlot');
    slot.dataset.src = AUDIO_PATH(bankIdx);
    slot.dataset.term = q.t;
    slot.classList.remove('playing');

    setBG(state.i);

    const perm = optMap[bankIdx] || (optMap[bankIdx] = buildOptMap(bankIdx));
    const opts = $('opts');
    opts.innerHTML = '';
    perm.forEach((origIdx, k) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.style.animationDelay = (k * 75) + 'ms';
      b.dataset.orig = origIdx;
      b.innerHTML = '<span class="badge">' + 'ABCD'[k] + '</span><span class="txt"></span><span class="mark"></span>';
      b.querySelector('.txt').textContent = q.o[origIdx];
      // 阻止冒泡：否则这一下会同时触发外层「点空白跳过」
      b.addEventListener('click', e => { e.stopPropagation(); choose(k, b); });
      opts.appendChild(b);
    });
    opts.classList.remove('swapOut');

    const card = $('qcard');
    card.classList.remove('swapOut');
    replay(card, 'in');

    $('mascot').src = (state.i % 2 === 0) ? 'assets/img/img06.webp' : 'assets/img/img04.webp';

    $('pfill').style.width = (state.i / state.order.length * 100) + '%';
    $('scoreNow').textContent = state.score;
  }

  /* ===================== 选择 ===================== */
  function choose(k, btn) {
    if (state.locked) return;
    state.locked = true;
    canSkip = false;

    const bankIdx = state.order[state.i];
    const q = Q[bankIdx];
    const origIdx = Number(btn.dataset.orig);
    const ok = (origIdx === q.a);
    state.picks[state.i] = { k: k, orig: origIdx, ok: ok };

    Array.prototype.forEach.call($('opts').children, b => {
      b.classList.add('done');
      const o = Number(b.dataset.orig);
      if (o === q.a) { b.classList.add('right'); b.querySelector('.mark').textContent = '✓'; }
      if (o === origIdx && !ok) { b.classList.add('wrong'); b.querySelector('.mark').textContent = '✕'; }
    });

    if (ok) {
      state.score += perPoint();
      state.streak += 1;
      if (state.streak > state.bestStreak) state.bestStreak = state.streak;
      drum(1);
      replay($('mascot'), 'hit');
      flyPlus(btn);
    } else {
      state.streak = 0;
      buzz();
    }
    if (navigator.vibrate) navigator.vibrate(ok ? 18 : [0, 22, 40, 22]);

    updateScore();
    $('pfill').style.width = ((state.i + 1) / state.order.length * 100) + '%';
    showVerdict(ok, q);
    if (state.streak >= 3) showStreak(state.streak);
    if (state.streak >= 10 && state.unlocked.indexOf('lv10') < 0) {
      state.unlocked.push('lv10');
      setTimeout(() => showEgg('隐藏成就', '宁夏话十级选手',
        '连对 10 题，中间一次都没卡壳。这已经不是听懂了，是能跟着唠了。'), 620);
    }

    saveSession();

    canSkip = true;
    clearTimeout(advanceTimer);
    advanceTimer = setTimeout(next, ok ? 1300 : 2400);
  }

  function updateScore() {
    const el = $('scoreNow');
    el.textContent = state.score;
    replay(el, 'pop');
  }

  function flyPlus(btn) {
    const rect = btn.getBoundingClientRect();
    const span = document.createElement('span');
    span.className = 'plus';
    span.textContent = '+' + perPoint();
    span.style.left = (rect.left + rect.width - 46) + 'px';
    span.style.top = (rect.top + 6) + 'px';
    span.style.position = 'fixed';
    document.body.appendChild(span);
    setTimeout(() => span.remove(), 820);
  }

  function showVerdict(ok, q) {
    const v = $('verdict');
    const token = ++verdictToken;
    v.className = 'verdict ' + (ok ? 'ok' : 'no');
    const perm = optMap[state.order[state.i]];
    v.innerHTML = (ok
      ? '<b>答对啦</b><span>+' + perPoint() + ' 分</span>'
      : '<b>差一点</b><span>正确答案 ' + 'ABCD'[perm.indexOf(q.a)] + '</span>')
      + '<em>' + q.short + '</em>';
    requestAnimationFrame(() => {
      // 若这一帧之前已经切题，就不要再把气泡点亮
      if (token === verdictToken) v.classList.add('show');
    });
  }

  function showStreak(n) {
    const el = $('streak');
    el.textContent = '连对 ' + n + ' 题 · 稳住！';
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 1600);
  }

  /* ===================== 下一题 / 结算 ===================== */
  function next() {
    clearTimeout(advanceTimer);
    canSkip = false;
    verdictToken += 1;
    $('verdict').classList.remove('show');
    if (state.i >= state.order.length - 1) { finish(); return; }
    const card = $('qcard'), opts = $('opts');
    card.classList.add('swapOut');
    opts.classList.add('swapOut');
    setTimeout(() => {
      state.i += 1;
      state.locked = false;
      renderQ();
      saveSession();
    }, 240);
  }

  function finish() {
    const s = state.score;
    const total = state.order.length;
    const correct = Math.round(s / perPoint());
    const tier = TIERS.find(t => s >= t.min) || TIERS[TIERS.length - 1];

    $('resPoster').src = tier.img;
    $('resCard').classList.add('compact');
    $('resTitle').textContent = tier.title;
    $('resDesc').textContent = tier.desc;
    $('resNum').textContent = '0';
    $('marker').style.left = s + '%';
    $('sheet').classList.remove('open');

    const extra = $('resExtra');
    extra.innerHTML = '';
    const chips = ['答对 ' + correct + ' / ' + total, '最高连对 ' + state.bestStreak + ' 题'];
    const best = getBest();
    if (best > 0 && best > s) chips.push('历史最高 ' + best + ' 分');
    chips.forEach(t => {
      const el = document.createElement('span');
      el.textContent = t;
      extra.appendChild(el);
    });
    if (state.unlocked.indexOf('lv10') >= 0) {
      const b = document.createElement('span');
      b.className = 'badge-unlock';
      b.textContent = '已解锁 · 宁夏话十级选手';
      extra.appendChild(b);
    }

    setBest(s);
    clearSession();
    state.locked = true;
    show('v-result');
    setTimeout(() => { countUp(s); confettiRain(); fanfare(); }, 420);
  }

  function countUp(target) {
    const el = $('resNum');
    const dur = 1300, t0 = performance.now();
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * e);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target;
    };
    requestAnimationFrame(step);
  }

  function confettiRain() {
    if (REDUCED) return;
    const box = $('confetti');
    box.innerHTML = '';
    const colors = ['#C8503A', '#E4A83C', '#2C7A6B', '#F0C06A', '#D96B4A', '#8FB96A', '#FFF0C8'];
    for (let n = 0; n < 26; n++) {
      const i = document.createElement('i');
      i.style.left = (Math.random() * 100) + '%';
      i.style.background = colors[n % colors.length];
      i.style.width = (5 + Math.random() * 8) + 'px';
      i.style.height = (5 + Math.random() * 10) + 'px';
      i.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      i.style.setProperty('--dx', (Math.random() * 60 - 30) + 'vw');
      i.style.animationDuration = (2.6 + Math.random() * 2.4) + 's';
      i.style.animationDelay = (Math.random() * 1.6) + 's';
      box.appendChild(i);
    }
  }

  function dustRain() {
    if (REDUCED) return;
    const box = $('dust');
    box.innerHTML = '';
    for (let n = 0; n < 16; n++) {
      const i = document.createElement('i');
      i.style.left = (Math.random() * 100) + '%';
      i.style.setProperty('--dx', (Math.random() * 30 - 15) + 'vw');
      i.style.animationDuration = (7 + Math.random() * 7) + 's';
      i.style.animationDelay = (-Math.random() * 8) + 's';
      i.style.opacity = (0.35 + Math.random() * 0.5);
      const sz = 3 + Math.random() * 4;
      i.style.width = sz + 'px';
      i.style.height = sz + 'px';
      box.appendChild(i);
    }
  }

  /* ===================== 逐题解析 ===================== */
  let sheetTab = 'wrong';
  function buildSheet(tab) {
    sheetTab = tab || sheetTab;
    const body = $('sheetBody');
    const rows = [];
    state.order.forEach((bankIdx, pos) => {
      const pick = state.picks[pos];
      if (sheetTab === 'wrong' && (!pick || pick.ok)) return;
      rows.push({ bankIdx: bankIdx, pos: pos, pick: pick });
    });

    if (!rows.length) {
      body.innerHTML = '<div class="empty">全对！没有错题，宁夏话说得比本地人还溜。</div>';
      return;
    }

    body.innerHTML = '';
    rows.forEach(r => {
      const q = Q[r.bankIdx];
      const div = document.createElement('div');
      div.className = 'wrong-item note-item' + (r.pick && r.pick.ok ? ' ok-mark' : '');

      const head = '第 ' + (r.pos + 1) + ' 题 <em>' + q.t + '</em><i class="ni-reg">' + q.reg + '</i>';
      let bodyHtml;
      if (r.pick && r.pick.ok) {
        bodyHtml = '你选了 <b>' + q.o[r.pick.orig] + '</b>　答对了';
      } else if (r.pick) {
        bodyHtml = '你选了 ' + q.o[r.pick.orig] + '<br>正解 <b>' + q.o[q.a] + '</b>';
      } else {
        bodyHtml = '这题没答<br>正解 <b>' + q.o[q.a] + '</b>';
      }
      div.innerHTML =
        '<div class="wi-top">' + head + '</div>' +
        '<div class="wi-body">' + bodyHtml + '</div>' +
        '<div class="ni-note"><b>词源</b>　' + q.note + '</div>';
      body.appendChild(div);
    });
  }

  /* ===================== 成绩海报 ===================== */
  function roundRect(c, x, y, w, h, r) {
    if (c.roundRect) { c.beginPath(); c.roundRect(x, y, w, h, r); return; }
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function drawSpaced(c, text, x, y, gap) {
    if ('letterSpacing' in c) {
      c.letterSpacing = gap + 'px';
      c.fillText(text, x, y);
      c.letterSpacing = '0px';
    } else {
      c.fillText(text, x, y);
    }
  }
  function wrapText(c, text, maxW) {
    const out = [];
    let line = '';
    for (const ch of text) {
      if (c.measureText(line + ch).width > maxW) { out.push(line); line = ch; }
      else line += ch;
    }
    if (line) out.push(line);
    return out;
  }

  function drawPoster() {
    const W = 1080;
    const SANS = '"Noto Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif';
    const SERIF = '"Noto Serif SC","Songti SC","SimSun",serif';

    const s = state.score;
    const total = state.order.length;
    const correct = Math.round(s / perPoint());
    const tier = TIERS.find(t => s >= t.min) || TIERS[TIERS.length - 1];

    // 先量一遍正文占几行，据此决定画布高度（避免底部大片留白）
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = '33px ' + SANS;
    const lines = wrapText(probe, tier.desc, 780);

    const eyebrowY = 150;
    const scoreY = 372;
    const titleY = 566;
    const descStart = 646;
    const descEnd = descStart + (lines.length - 1) * 50;
    const dividerY = descEnd + 70;
    const barY = dividerY + 58;
    const labelsY = barY + 52;
    const statsY = barY + 126;
    const capY = barY + 196;
    const chipY = barY + 240;
    const footY = barY + 318;
    const H = footY + 96;

    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const c = cv.getContext('2d');

    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#FFFDF6');
    g.addColorStop(1, '#F7E9CE');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);

    c.strokeStyle = 'rgba(176,96,56,.38)';
    c.lineWidth = 3;
    c.strokeRect(44, 44, W - 88, H - 88);
    c.strokeStyle = 'rgba(176,96,56,.18)';
    c.lineWidth = 1.5;
    c.strokeRect(60, 60, W - 120, H - 120);

    c.fillStyle = 'rgba(183,128,47,.55)';
    [[44, 44], [W - 44, 44], [44, H - 44], [W - 44, H - 44]].forEach(p => {
      c.beginPath(); c.arc(p[0], p[1], 7, 0, Math.PI * 2); c.fill();
    });

    c.textAlign = 'center';
    c.textBaseline = 'middle';

    c.fillStyle = '#9A6A44';
    c.font = '26px ' + SANS;
    drawSpaced(c, '宁 夏 方 言 · 成 绩 单', W / 2, eyebrowY, 6);

    // 分数 + 单位（按实际字宽定位，避免大数字时错位）
    c.font = 'bold 300px ' + SERIF;
    const numW = c.measureText(String(s)).width;
    c.fillStyle = '#A32C1E';
    c.fillText(String(s), W / 2 - 34, scoreY);
    c.textAlign = 'left';
    c.fillStyle = '#8E5A34';
    c.font = '44px ' + SANS;
    c.fillText('分', W / 2 - 34 + numW / 2 + 14, scoreY + 66);
    c.textAlign = 'center';

    c.fillStyle = '#8E2A1F';
    c.font = 'bold 62px ' + SANS;
    drawSpaced(c, tier.title, W / 2, titleY, 3);

    c.fillStyle = '#5E3D28';
    c.font = '33px ' + SANS;
    lines.forEach((line, n) => c.fillText(line, W / 2, descStart + n * 50));

    c.strokeStyle = 'rgba(176,96,56,.28)';
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(300, dividerY); c.lineTo(W - 300, dividerY); c.stroke();

    // 刻度条
    const barX = 140, barW = W - 280, barH = 16;
    const segs = [[0.32, '#C9D3DA'], [0.28, '#E9C072'], [0.20, '#DE8A4E'], [0.20, '#B63A2A']];
    roundRect(c, barX, barY, barW, barH, barH / 2);
    c.fillStyle = '#EFE1C6';
    c.fill();
    let sx = barX;
    segs.forEach(sg => {
      c.fillStyle = sg[1];
      c.fillRect(sx, barY, barW * sg[0], barH);
      sx += barW * sg[0];
    });

    c.fillStyle = '#8A6448';
    c.font = '24px ' + SANS;
    [[0, '0'], [0.32, '32'], [0.6, '60'], [0.8, '80'], [1, '100']].forEach(t => {
      c.fillText(t[1], barX + barW * t[0], labelsY);
    });

    const mx = barX + barW * (s / 100);
    c.beginPath();
    c.arc(mx, barY + barH / 2, 17, 0, Math.PI * 2);
    c.fillStyle = '#fff';
    c.fill();
    c.beginPath();
    c.arc(mx, barY + barH / 2, 12, 0, Math.PI * 2);
    c.fillStyle = '#E4A83C';
    c.fill();

    c.fillStyle = '#8A5A34';
    c.font = '30px ' + SANS;
    c.fillText('答对 ' + correct + ' / ' + total + ' 题　·　最高连对 ' + state.bestStreak + ' 题', W / 2, statsY);

    // 本卷关键词
    c.fillStyle = '#9A6A44';
    c.font = '24px ' + SANS;
    drawSpaced(c, '本 卷 关 键 词', W / 2, capY, 4);

    const words = state.order.slice(0, 4).map(i => Q[i].t);
    c.font = '30px ' + SANS;
    const padX = 26, gap = 16, chipH = 56;
    const widths = words.map(w => c.measureText(w).width + padX * 2);
    const rowW = widths.reduce((a, b) => a + b, 0) + gap * (words.length - 1);
    let cx = (W - rowW) / 2;
    words.forEach((w, n) => {
      roundRect(c, cx, chipY - chipH / 2, widths[n], chipH, chipH / 2);
      c.fillStyle = 'rgba(200,80,58,.07)';
      c.fill();
      c.strokeStyle = 'rgba(200,80,58,.22)';
      c.lineWidth = 1.5;
      c.stroke();
      c.fillStyle = '#8E2A1F';
      c.fillText(w, cx + widths[n] / 2, chipY + 1);
      cx += widths[n] + gap;
    });

    c.fillStyle = 'rgba(138,100,72,.72)';
    c.font = '26px ' + SANS;
    c.fillText('axc2004.github.io　·　宁夏方言小测', W / 2, footY + 24);

    // 印章
    c.save();
    c.translate(W - 168, 196);
    c.rotate(7 * Math.PI / 180);
    c.strokeStyle = 'rgba(165,45,30,.72)';
    c.lineWidth = 4;
    roundRect(c, -52, -52, 104, 104, 12);
    c.stroke();
    c.fillStyle = 'rgba(165,45,30,.82)';
    c.font = 'bold 34px ' + SERIF;
    c.fillText('宁', 0, -18);
    c.fillText('夏', 0, 20);
    c.restore();

    return cv;
  }

  function openPoster() {
    const cv = drawPoster();
    $('posterImg').src = cv.toDataURL('image/png');
    const modal = $('posterModal');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    if (cv.toBlob) {
      cv.toBlob(blob => {
        if (!blob) return;
        const a = $('btnDownload');
        a.href = URL.createObjectURL(blob);
        a.download = '宁夏方言成绩单-' + state.score + '分.png';
      }, 'image/png');
    }
  }
  function closePoster() {
    const modal = $('posterModal');
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  /* ===================== 彩蛋 ===================== */
  function showEgg(eyebrow, title, desc) {
    $('eggEyebrow').textContent = eyebrow;
    $('eggTitle').textContent = title;
    $('eggDesc').textContent = desc;
    const el = $('egg');
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    fanfare();
  }
  function closeEgg() {
    const el = $('egg');
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
  }

  /* ===================== 发音：真人录音 → TTS 兜底 ===================== */
  function speak(text) {
    if (!('speechSynthesis' in window)) return false;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN';
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }

  function playAudio() {
    const slot = $('audioSlot');
    if (slot.classList.contains('playing')) return;
    const src = slot.dataset.src;
    const term = slot.dataset.term;
    slot.classList.add('playing');

    const fallback = () => {
      slot.classList.remove('playing');
      if (speak(term)) toast('真人录音还在补，先听机器代读～');
      else toast('这道题的录音还在赶制中～');
    };

    const a = new Audio();
    a.preload = 'auto';
    a.src = src;
    a.addEventListener('ended', () => slot.classList.remove('playing'));
    a.addEventListener('error', fallback);
    const p = a.play();
    if (p && p.catch) p.catch(fallback);
  }
  $('audioSlot').addEventListener('click', playAudio);
  $('audioSlot').addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); playAudio(); }
  });

  /* ===================== 开局 / 续答 ===================== */
  function startGame(mode) {
    state = {
      mode: mode, order: buildOrder(mode), i: 0, score: 0, locked: false,
      streak: 0, bestStreak: 0, sound: state.sound, picks: [], unlocked: [],
    };
    optMap = {};
    state.order.forEach(idx => { optMap[idx] = buildOptMap(idx); });
    $('scoreNow').textContent = '0';
    $('pfill').style.width = '0%';
    $('verdict').classList.remove('show');
    $('resCard').classList.remove('compact');
    renderQ();
    show('v-quiz');
    saveSession();
  }

  function resumeGame(s) {
    state = {
      mode: s.mode || 'full', order: s.order, i: s.i, score: s.score || 0,
      locked: false, streak: 0, bestStreak: s.bestStreak || 0, sound: state.sound,
      picks: s.picks || [], unlocked: s.unlocked || [],
    };
    optMap = {};
    state.order.forEach(idx => { optMap[idx] = buildOptMap(idx); });
    renderQ();
    show('v-quiz');
    toast('接着上次，第 ' + (state.i + 1) + ' 题');
  }

  /* ===================== 返回 ===================== */
  function goHome(msg) {
    // 中途退出先把进度落盘，封面就会出现「接着答」
    if (state.order.length && state.i < state.order.length) saveSession();
    clearTimeout(advanceTimer);
    canSkip = false;
    state.locked = true;
    verdictToken += 1;
    $('verdict').classList.remove('show');
    $('streak').classList.remove('show');
    $('sheet').classList.remove('open');
    show('v-cover');
    initResume();
    if (msg) toast(msg);
  }

  /* ===================== 交互绑定 ===================== */
  $('btnStart').addEventListener('click', () => {
    drum(0.8);
    show('v-intro');
    setTimeout(() => stagger('.intro-scroll > *', 110), 120);
  });
  $('btnFull').addEventListener('click', () => { drum(0.8); startGame('full'); });
  $('btnQuick').addEventListener('click', () => { drum(0.8); startGame('quick'); });
  $('btnResume').addEventListener('click', () => {
    const s = loadSession();
    if (s) { drum(0.8); resumeGame(s); } else { toast('没找到上次的记录'); }
  });
  $('btnMute').addEventListener('click', () => {
    state.sound = !state.sound;
    $('btnMute').textContent = state.sound ? '🔔' : '🔕';
    $('btnMute').setAttribute('aria-pressed', String(!state.sound));
    if (state.sound) drum(0.5);
  });
  $('btnAgain').addEventListener('click', () => {
    $('confetti').innerHTML = '';
    startGame(state.mode);
  });
  $('btnReview').addEventListener('click', () => {
    setTab('wrong');
    buildSheet('wrong');
    $('sheet').classList.add('open');
  });
  $('btnCloseSheet').addEventListener('click', () => $('sheet').classList.remove('open'));
  $('btnBackQuiz').addEventListener('click', e => {
    e.stopPropagation();          // 别让这一下触发「点空白跳过」
    goHome('进度已存，随时可以接着答');
  });
  $('btnBackIntro').addEventListener('click', () => goHome());
  $('btnBackResult').addEventListener('click', () => goHome());
  $('btnPoster').addEventListener('click', openPoster);
  $('btnClosePoster').addEventListener('click', closePoster);
  $('btnCloseEgg').addEventListener('click', closeEgg);
  $('posterModal').addEventListener('click', e => { if (e.target.id === 'posterModal') closePoster(); });
  $('egg').addEventListener('click', e => { if (e.target.id === 'egg') closeEgg(); });

  function setTab(tab) {
    Array.prototype.forEach.call(document.querySelectorAll('.sheet-tabs .tab'), b => {
      b.classList.toggle('on', b.dataset.tab === tab);
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('.sheet-tabs .tab'), b => {
    b.addEventListener('click', () => {
      setTab(b.dataset.tab);
      buildSheet(b.dataset.tab);
    });
  });

  /* 点空白处跳过等待 */
  $('v-quiz').addEventListener('click', e => {
    if (!canSkip) return;
    if (e.target.closest('.audio-slot')) return;
    if (e.target.closest('.mute')) return;
    if (e.target.closest('.opt')) return;
    next();
  });

  /* ===================== 键盘 ===================== */
  const eggBuffer = [];
  document.addEventListener('keydown', e => {
    if (e.key && e.key.length === 1) {
      eggBuffer.push(e.key.toLowerCase());
      if (eggBuffer.length > 8) eggBuffer.shift();
      if (eggBuffer.join('').indexOf('klmc') >= 0) {
        eggBuffer.length = 0;
        showEgg('口令彩蛋', '克里马擦！', '你打出了「克里马擦」——宁夏话里最利索的一个词，意思是快点、麻利点。');
      }
    }

    if (e.key === 'Escape') {
      closePoster();
      closeEgg();
      $('sheet').classList.remove('open');
      return;
    }

    if (!$('v-quiz').classList.contains('on')) return;

    if (e.key === 'Enter' || e.key === ' ') {
      if (canSkip) { e.preventDefault(); next(); }
      return;
    }

    const map = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
    const k = String(e.key).toLowerCase();
    if (k in map) {
      const btns = $('opts').children;
      if (btns[map[k]]) btns[map[k]].click();
    }
  });

  /* 连点小人 7 次 */
  let mascotTap = 0, mascotTimer = null;
  $('mascot').style.pointerEvents = 'auto';
  $('mascot').addEventListener('click', () => {
    mascotTap += 1;
    clearTimeout(mascotTimer);
    mascotTimer = setTimeout(() => { mascotTap = 0; }, 2600);
    if (mascotTap >= 7) {
      mascotTap = 0;
      showEgg('隐藏成就', '你把它点烦了', '老爷爷说：再点我就用宁夏话给你唱一段花儿。');
    }
  });

  /* ===================== 初始化 ===================== */
  function fitCover() {
    const W = Math.min(window.innerWidth, window.innerHeight * 0.5625);
    const H = W * 1920 / 1080;
    const gap = (window.innerHeight - H) / 2;
    document.querySelector('.cover').classList.toggle('cover-tall', gap > 44);
  }
  window.addEventListener('resize', fitCover);

  function initResume() {
    const s = loadSession();
    if (!s) return;
    $('resumeAt').textContent = s.i + 1;
    $('btnResume').hidden = false;
  }

  function registerSW() {
    if (!('serviceWorker' in navigator)) return;
    if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    });
  }

  fitCover();
  dustRain();
  initResume();
  registerSW();
  show('v-cover');
  document.addEventListener('gesturestart', e => e.preventDefault());

  window.addEventListener('pagehide', () => {
    if (state.order.length && state.i < state.order.length) saveSession();
  });
})();
