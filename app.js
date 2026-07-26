/* vaked.dev subdomain hub — data + render
   Ported from the Vaked Subdomain Hub design (DCLogic.renderVals). */

const KIND = {
  runtime:      { b: '#7c3aed', r: '#6d28d9', i: '⚡' },
  mesh:         { b: '#dc2626', r: '#b91c1c', i: '🕸' },
  ingress:      { b: '#1e40af', r: '#1e3a8a', i: '🚪' },
  schema:       { b: '#7c3aed', r: '#6d28d9', i: '📋' },
  fiber:        { b: '#ea580c', r: '#c2410c', i: '🔧' },
  surface:      { b: '#16a34a', r: '#15803d', i: '🖥' },
  workflow:     { b: '#ca8a04', r: '#a16207', i: '🔀' },
  stream:       { b: '#2563eb', r: '#1d4ed8', i: '〰' },
  capability:   { b: '#db2777', r: '#be185d', i: '🔑' },
  mediapipeline:{ b: '#65a30d', r: '#4d7c0f', i: '🎬' },
  memory:       { b: '#4f46e5', r: '#4338ca', i: '🧠' },
  parallel:     { b: '#d97706', r: '#b45309', i: '⧖' },
  index:        { b: '#0d9488', r: '#0f766e', i: '📚' },
  budget:       { b: '#0284c7', r: '#0369a1', i: '💰' },
  engine:       { b: '#831843', r: '#701a75', i: '🔩' },
  catalog:      { b: '#0891b2', r: '#0e7490', i: '📂' },
  external:     { b: '#374151', r: '#1f2937', i: '◇' },
};

const STATUS = {
  live:    { i: '◉', c: '#16a34a' },
  private: { i: '○', c: '#6b7280' },
  wip:     { i: '⚠', c: '#fbbf24' },
};

// [ name, url, desc, kind, backend, status, icon ]
const RAW = [
  { title: 'core · infra', sites: [
    ['vaked',    'vaked.dev',           'flake-native capability-graph language · home', 'runtime', 'pages',            'live',    '⚡'],
    ['pond',     'pond.vaked.dev',      'staging mirror of the root site',               'mesh',    'pages',            'live',    '💧'],
    ['genesis',  'genesis.vaked.dev',   'tailscale origin dev server',                   'ingress', 'tailscale',        'private', '🌱'],
    ['protocol', 'protocol.vaked.dev',  'protocol spec & api reference',                 'schema',  'pages',            'live',    '📜'],
    ['kompress', 'kompress.vaked.dev',  'kompress compression project',                  'fiber',   'gh-pages',         'live',    '🗜'],
  ]},
  { title: 'agents · comms', sites: [
    ['chat',   'chat.vaked.dev',   'claude-backed chat surface',              'surface',    'pages',             'live', '💬'],
    ['inbox',  'inbox.vaked.dev',  'agentic inbox · task & message triage',   'workflow',   'worker · agentic',  'live', '📥'],
    ['bridge', 'bridge.vaked.dev', 'protocol bridge / webhook relay',         'stream',     'worker · kompress', 'live', '🌉'],
    ['us',     'us.vaked.dev',     'team & contact',                          'capability', 'worker · kompress', 'live', '👥'],
  ]},
  { title: 'audio · music', sites: [
    ['beat',  'beat.vaked.dev',  'beat sequencer / drum machine', 'mediapipeline', 'pages',             'live', '🥁'],
    ['jam',   'jam.vaked.dev',   'collaborative jam session',     'mediapipeline', 'worker · kompress', 'live', '🎸'],
    ['music', 'music.vaked.dev', 'music player & library',        'mediapipeline', 'pages',             'live', '🎵'],
    ['radio', 'radio.vaked.dev', 'internet radio stream',         'stream',        'worker · kompress', 'live', '📻'],
    ['riva',  'riva.vaked.dev',  'voice interface',               'surface',       'worker · kompress', 'live', '🎙'],
  ]},
  { title: 'visual · generative', sites: [
    ['art',       'art.vaked.dev',       'generative node-graph gallery', 'surface',  'pages',             'live', '🎨'],
    ['blackhole', 'blackhole.vaked.dev', 'data sink / link drop',         'memory',   'pages',             'live', '🕳'],
    ['ocean',     'ocean.vaked.dev',     'ambient generative visuals',    'parallel', 'worker · kompress', 'live', '🌊'],
    ['garden',    'garden.vaked.dev',    'digital garden · notes',        'index',    'worker · kompress', 'live', '🌿'],
  ]},
  { title: 'ambient · wellness', sites: [
    ['breath', 'breath.vaked.dev', 'breathing / focus timer',   'budget',   'worker · kompress', 'live', '🫁'],
    ['walk',   'walk.vaked.dev',   'ambient movement tracker',  'parallel', 'worker · kompress', 'live', '🚶'],
  ]},
  { title: 'lab · misc', sites: [
    ['lab',      'lab.vaked.dev',      'experiments scratchpad', 'engine',  'worker · kompress', 'live', '🧪'],
    ['proposal', 'proposal.vaked.dev', 'pitch & proposal deck',  'catalog', 'pages',             'live', '📝'],
    ['pocoo',    'pocoo.vaked.dev',    'technical blog — loops, compilers, agents','external','pages',    'live', '✍'],
  ]},
  { title: 'pipeline · the product', sites: [
    ['attestal',  'attestal.ai',              'verified BYOC LLM fine-tuning · proof, not claims', 'engine',  'pages',        'live', '🛡'],
    ['peetpedro', 'huggingface.co/PeetPedro', 'models & quantum games on hugging face',            'catalog', 'hugging face', 'live', '🤗'],
  ]},
];

function computeModel() {
  let live = 0, priv = 0, wip = 0;
  const groups = RAW.map(g => ({
    title: g.title,
    count: g.sites.length,
    sites: g.sites.map(([n, url, desc, kind, backend, status, icon]) => {
      const k = KIND[kind] || KIND.external;
      const st = STATUS[status] || STATUS.live;
      if (status === 'live') live++; else if (status === 'private') priv++; else wip++;
      return {
        n, url, desc, kind, backend, status,
        icon: icon || k.i, kindBg: k.b, kindBorder: k.r,
        statusIcon: st.i, statusColor: st.c,
        href: status === 'private' ? '#' : `https://${url}`,
      };
    }),
  }));
  const total = groups.reduce((a, g) => a + g.count, 0);
  return { groups, total, trackCount: groups.length, liveCount: live, privateCount: priv, wipCount: wip };
}

/* ── render helpers ─────────────────────────────────────────────────── */
const el = (tag, attrs = {}, ...kids) => {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k === 'style') node.setAttribute('style', v);
    else if (k in node) node[k] = v;
    else node.setAttribute(k, v);
  }
  for (const kid of kids) node.append(kid);
  return node;
};

function cardEl(s) {
  const kindChip = el('span', { class: 'card__kind', style: `background:${s.kindBg}; border:1px solid ${s.kindBorder};` }, s.kind);

  const front = el('div', { class: 'card__face card__front' },
    el('div', { class: 'card__thumb' },
      el('span', { class: 'card__icon', style: `color:${s.kindBg};` }, s.icon),
      el('span', { class: 'card__status', style: `color:${s.statusColor};` }, s.statusIcon),
    ),
    el('div', { class: 'card__body' },
      el('div', { class: 'card__titlerow' }, el('span', { class: 'card__name' }, s.n), kindChip),
      el('div', { class: 'card__url' }, s.url),
      el('div', { class: 'card__desc' }, s.desc),
      el('div', { class: 'card__backend' }, s.backend),
    ),
  );

  const back = el('div', { class: 'card__face card__back' },
    el('div', { class: 'card__qr' },
      el('img', { src: `assets/qr/${s.n}.svg`, alt: `QR code for ${s.url}`, loading: 'lazy', width: 92, height: 92 }),
    ),
    el('div', { class: 'card__back-name' }, s.url),
    el('div', { class: 'card__back-hint' }, s.status === 'private' ? 'private surface' : 'scan to visit'),
  );

  return el('a', {
    class: 'card', href: s.href,
    ...(s.href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {}),
    'aria-label': `${s.n} — ${s.url}`,
  }, el('div', { class: 'card__inner' }, front, back));
}

function groupEl(g) {
  const grid = el('div', { class: 'grid' });
  g.sites.forEach(s => grid.append(cardEl(s)));
  return el('div', {},
    el('div', { class: 'group__head' },
      el('h3', {}, g.title),
      el('span', { class: 'group__count' }, `${g.count} surfaces`),
      el('span', { class: 'group__rule' }),
    ),
    grid,
  );
}

function render() {
  const m = computeModel();

  document.querySelectorAll('[data-total]').forEach(n => (n.textContent = m.total));
  const meta = document.getElementById('surfaces-meta');
  if (meta) meta.textContent = `${m.total} · ${m.trackCount} tracks`;
  const legend = document.getElementById('surfaces-legend');
  if (legend) {
    legend.innerHTML = '';
    legend.append(
      el('span', { class: 'legend--live' }, `◉ ${m.liveCount} live`),
      el('span', { class: 'legend--private' }, `○ ${m.privateCount} private`),
      el('span', { class: 'legend--wip' }, `⚠ ${m.wipCount} wip`),
    );
  }

  const host = document.getElementById('groups');
  host.innerHTML = '';
  m.groups.forEach(g => host.append(groupEl(g)));
}

document.addEventListener('DOMContentLoaded', render);
