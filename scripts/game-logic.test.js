const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const from = html.indexOf('function parseLRC(');
const to = html.indexOf('function markSections(', from);
assert.ok(from >= 0 && to > from, 'pure lyric/sorting helpers must remain extractable');
const logic = {};
vm.runInNewContext(html.slice(from, to), logic);

const pairs = rows => Array.from(rows, row => [row.t, row.text]);

test('Japanese parallax uses a short glyph instead of duplicating a whole lyric line', () => {
  const from = html.indexOf('function backdropKey(');
  const to = html.indexOf('function textMetrics(', from);
  const state = {};
  vm.runInNewContext(html.slice(from, to), state);
  assert.equal(state.backdropKey('豪華なシャンデリアとは裏腹に'), '豪華');
  assert.equal(state.backdropKey('the quiet shadow'), 'shadow');
  assert.ok(html.includes('key:backdropKey(ln.text)'));
});

test('map rotation continues from vertical into a 180-degree reversed horizontal run', () => {
  const from = html.indexOf('function nextInvertedHeading(');
  const to = html.indexOf('function textMetrics(', from);
  const state = { Math };
  vm.runInNewContext(html.slice(from, to), state);
  assert.equal(state.nextInvertedHeading(-Math.PI / 2), -Math.PI);
  assert.equal(state.nextInvertedHeading(Math.PI / 2), Math.PI);
  assert.equal(state.nextInvertedHeading(Math.PI), 0);
  assert.equal(state.nextInvertedHeading(0), null);
  assert.ok(html.includes('continuation=nextInvertedHeading(cur)'));
  assert.ok(html.includes("'HORIZONTAL ←'"));
});

test('jump height responds to hold duration and releasing early cuts upward speed', () => {
  const from = html.indexOf('function jumpGravityScale(');
  const to = html.indexOf('/* ===================================================================== actualización */', from);
  const state = {};
  vm.runInNewContext(html.slice(from, to), state);
  assert.equal(state.jumpGravityScale(true, .2, -500), .28);
  assert.equal(state.jumpGravityScale(false, .2, -500), 1);
  assert.equal(state.jumpGravityScale(true, 0, -500), 1);
  assert.equal(state.jumpGravityScale(true, .2, 500), 1);
  assert.ok(Math.abs(state.jumpReleaseVelocity(-800, .2, 900) + 495) < 1e-9);
  assert.equal(state.jumpReleaseVelocity(-300, .2, 900), -300);
  assert.equal(state.jumpReleaseVelocity(-800, 0, 900), -800);
  assert.match(html, /jumpHoldT=\.3/);
  assert.match(html, /pointerup',releaseJump/);
  assert.match(html, /keyup',e=>\{if\(e\.key===' '.*releaseJump\(\)/);
});

test('glyph geometry uses actual ascent and descent for CJK text', () => {
  const from = html.indexOf('function textMetrics(');
  const to = html.indexOf('function lyricTrapToken(', from);
  const state = {
    fontAt: px => `font ${px}`,
    mctx: { font: '', measureText: text => ({ width: text.length * 40,
      actualBoundingBoxAscent: /[\u3040-\u30ff\u3400-\u9fff]/.test(text) ? 54 : 42,
      actualBoundingBoxDescent: /[\u3040-\u30ff\u3400-\u9fff]/.test(text) ? 4 : 12 }) }
  };
  vm.runInNewContext(html.slice(from, to), state);
  const latin = state.textMetrics('g', 58), japanese = state.textMetrics('日', 58);
  assert.equal(latin.ascent, 42);
  assert.equal(japanese.ascent, 54);
  assert.equal(japanese.descent, 4);
  assert.ok(japanese.ascent + japanese.descent > latin.ascent + latin.descent);
  assert.ok(html.includes('ascent:tm[k].ascent*scale'));
  assert.ok(html.includes("textBaseline='alphabetic'"));
  assert.ok(html.includes('g.translate(gx,gy);g.rotate(ang);g.scale(sc,sc);g.translate(-gx,-gy)'));
  assert.match(html, /floor0=word\.y,endX=x\+w\*ca/);
});

test('false platforms reuse real lyric fragments but place them far from their sung time', () => {
  const from = html.indexOf('function lyricTrapToken(');
  const to = html.indexOf('function textW(', from);
  const state = {};
  vm.runInNewContext(html.slice(from, to), state);
  const japaneseWords = [{ text: '豪華なシャンデリア', t: 2 }, { text: '裏腹に', t: 24 }];
  const jpTrap = state.lyricTrapToken(japaneseWords, 12, () => 0);
  assert.equal(jpTrap.text, '豪華な');
  assert.equal(jpTrap.sourceT, 2);
  assert.ok(Math.abs(jpTrap.sourceT - 12) > 6);
  const englishTrap = state.lyricTrapToken([{ text: 'shadow', t: 1 }, { text: 'fall', t: 23 }], 12, () => 0);
  assert.equal(englishTrap.text, 'shadow');
  assert.ok(html.includes('fakeWords.push(word)'));
  assert.match(html, /trap=lyricTrapToken\(words,targetT,rnd\)/);
  assert.match(html, /pathForTraps=segs\.filter\(s=>s\.type==='bridge'\|\|s\.type==='text'\)/);
  assert.match(html, /gap<\.27\*v\|\|gap>\.82\*v/);
  assert.match(html, /const x=\(a\.x1\+b\.x0-w\)\*\.5/);
  assert.match(html, /x0:x,x1:x\+w,y,y0:y,y1:y,type:'fake'/);
  assert.match(html, /seg\.type==='fake'&&seg\.breakAt===undefined/);
  assert.match(html, /PALABRA FALSA · ¡SALTA!/);
  assert.match(html, /seg\.type!=='fake'&&beatDist<\.105/);
  assert.match(html, /sg\.type!=='fake'&&sg\.x1>ball\.x/);
});

test('LRC parser supports offsets, repeated tags, decimals and inline karaoke markup', () => {
  const rows = logic.parseLRC('[ar:Demo]\n[offset:-250]\n[00:01.25][00:03.5] Hola <00:01.80> mundo\n[00:04:005]Fin');
  assert.deepEqual(pairs(rows), [[1, 'Hola mundo'], [3.25, 'Hola mundo'], [3.755, 'Fin']]);
});

test('LRC parser merges near-simultaneous repeated timestamps with different lyrics', () => {
  const parsed = logic.parseLRC('[00:03.000]one\n[00:03.002]two');
  assert.equal(parsed.length, 1);
  assert.equal(parsed[0].text, 'one two');
});

test('LRC parser ignores metadata and empty lines and removes duplicate entries', () => {
  const rows = logic.parseLRC('[ti:Título]\n[00:01.00]\n[00:01.00]Verso\n[00:01.00]Verso');
  assert.deepEqual(pairs(rows), [[1, 'Verso']]);
  assert.equal(logic.parseLRC('[ar:Artista]\ntexto sin marcas'), null);
});

test('plain-lyric estimation is ordered, weighted, and stays inside the audio duration', () => {
  const rows = logic.estimateLineTimes(['Inicio', '', 'una línea con muchas palabras para cantar', 'Final.'], 90);
  const times = Array.from(rows, row => row.t);
  assert.equal(rows.length, 3);
  assert.ok(times[0] >= 0 && times[0] < times[1] && times[1] < times[2]);
  assert.ok(times.at(-1) < 90);
  const short = logic.estimateLineTimes(['A', 'B'], 1);
  assert.ok(Array.from(short, row => row.t).every(t => t >= 0 && t < 1));
});

test('audio envelope onsets refine text-weighted lyric estimates', () => {
  const samples = new Float32Array(12000).fill(0.04);
  for (let i = 6200; i < 6320; i++) samples[i] = 0.9;
  const audioBuffer = { numberOfChannels: 1, length: samples.length, sampleRate: 1000, duration: 12, getChannelData: () => samples };
  const state = { clamp: (x, lo, hi) => Math.max(lo, Math.min(hi, x)) };
  const from = html.indexOf('function estimateLineTimes(');
  const to = html.indexOf('function lowerBoundX(', from);
  vm.runInNewContext(html.slice(from, to), state);
  const textOnly = state.estimateLineTimes(['A', 'B', 'C', 'D'], 12);
  const analyzed = state.estimateLineTimes(['A', 'B', 'C', 'D'], 12, audioBuffer);
  assert.ok(analyzed[2].t > textOnly[2].t, `${analyzed[2].t} should move toward the transient after ${textOnly[2].t}`);
  assert.ok(analyzed.every((row, i) => row.t >= 0 && (!i || row.t > analyzed[i - 1].t)));
});

test('binary searches start at the first visible object and latest active lyric line', () => {
  const objects = [{ x: 2 }, { x: 5 }, { x: 9 }, { x: 12 }];
  const lines = [{ t: 0 }, { t: 3.5 }, { t: 8 }];
  assert.equal(logic.lowerBoundX(objects, 6), 2);
  assert.equal(logic.lowerBoundX(objects, 20), objects.length);
  assert.equal(logic.upperBoundT(lines, 5), 2);
  assert.equal(logic.upperBoundT(lines, -1), 0);
});

test('gravity-current zones only affect the ball inside their announced horizontal span', () => {
  const fields = [{ x0: 12, x1: 24, force: -720 }, { x0: 40, x1: 50, force: 900 }];
  assert.equal(logic.fieldAt(fields, 8), null);
  assert.equal(logic.fieldAt(fields, 18), fields[0]);
  assert.equal(logic.fieldAt(fields, 45), fields[1]);
  assert.match(html, /activeField\?activeField\.force:0/);
  assert.match(html, /fields:LV\.fields\.map\(f=>f\.seen\)/);
});

test('life-loss respawn seeks the audio clock and the map to the same checkpoint', () => {
  assert.equal(logic.respawnSongTime(1320, 440, 2.8), 3);
  const now = 20, target = 5.5, debt = 0.4;
  const anchor = logic.audioAnchorAt(now, target, debt);
  assert.equal(now - anchor - debt, target);
  const from = html.indexOf('function loseLife(');
  const to = html.indexOf('function setMult(', from);
  const respawn = html.slice(from, to);
  assert.match(respawn, /xBoost=0/);
  assert.match(respawn, /audioSrc\.start\(now,Math\.min\(targetT/);
  assert.match(respawn, /startSynthPlayback\(song,targetT\)/);
  assert.match(respawn, /updateKaraoke\(targetT\)/);
});

test('master audio clock compensates output latency with a bounded fallback', () => {
  const from = html.indexOf('function audioClockNow(');
  const to = html.indexOf('function scheduleSongAt(', from);
  const state = { AC: { currentTime: 10, outputLatency: 0.06, baseLatency: 0.03 }, clamp: (x, lo, hi) => Math.max(lo, Math.min(hi, x)) };
  vm.runInNewContext(html.slice(from, to), state);
  assert.equal(state.audioClockNow(), 9.94);
  state.AC.outputLatency = 1;
  assert.equal(state.audioClockNow(), 9.85);
  state.AC = null;
  assert.equal(state.audioClockNow(), 0);
});

test('imported lyric text is escaped before entering the karaoke markup', () => {
  const from = html.indexOf('function escapeHTML(');
  const to = html.indexOf('function updateKaraoke(', from);
  const state = {};
  vm.runInNewContext(html.slice(from, to), state);
  assert.equal(state.escapeHTML('<img src=x onerror=alert(1)> &'), '&lt;img src=x onerror=alert(1)&gt; &amp;');
});

test('karaoke rendering is keyed to the audio timeline rather than ball contact', () => {
  assert.match(html, /function updateKaraoke\(t=gt\)/);
  assert.match(html, /upperBoundT\(LV\.lines,t\)/);
  assert.match(html, /LV\.words\[mid\]\.t<=t/);
  assert.match(html, /gt=isFinite\(a\)\?Math\.max\(prev,a\):prev/);
});

test('karaoke highlights the timed word and safely renders imported text', () => {
  const from = html.indexOf('function escapeHTML(');
  const to = html.indexOf('let rewindHistory=', from);
  const nodes = { kLine: { innerHTML: '' }, kNext: { textContent: '' } };
  const state = {
    clamp: (x, lo, hi) => Math.max(lo, Math.min(hi, x)),
    upperBoundT: logic.upperBoundT,
    LV: { lines: [{ t: 2, wordStart: 0, wordEnd: 2 }, { t: 4, wordStart: 2, wordEnd: 3, text: 'siguiente' }],
      words: [{ t: 2.1, text: '<uno>' }, { t: 2.8, text: 'dos' }, { t: 4.1, text: 'tres' }] },
    karaokeLine: -1, karaokeWi: -1, $: id => nodes[id]
  };
  vm.runInNewContext(html.slice(from, to), state);
  state.updateKaraoke(2.5);
  assert.match(nodes.kLine.innerHTML, /&lt;uno&gt;/);
  assert.match(nodes.kLine.innerHTML, /kw done now/);
  state.updateKaraoke(3);
  assert.match(nodes.kLine.innerHTML, /dos<\/span>/);
  state.updateKaraoke(4.2);
  assert.equal(nodes.kNext.textContent, '');
});

test('optional route notes complete once and cannot overfill the reward counter', () => {
  const from = html.indexOf('function collectRouteNote(');
  const to = html.indexOf('function dash(', from);
  const state = {};
  vm.runInNewContext(html.slice(from, to), state);
  const route = { got: 0, total: 3, claimed: false };
  assert.equal(state.collectRouteNote(route), false);
  assert.equal(state.collectRouteNote(route), false);
  assert.equal(state.collectRouteNote(route), true);
  assert.equal(state.collectRouteNote(route), false);
  assert.deepEqual([route.got, route.claimed], [3, true]);
});

test('route platforms are generated as optional elevated segments with three bonus notes', () => {
  assert.match(html, /type:'branch',lit:0,tA:x0\/v-LEAD,routeId:id/);
  assert.match(html, /for\(let k=0;k<3;k\+\+\)\{const x=x0\+\(x1-x0\)\*\(\.17\+k\*\.33\);orbs\.push\(\{x,y:y-R-27,type:'route',routeId:id,got:0\}\)\}/);
  assert.match(html, /route=LV\.routes\[o\.routeId\],completed=collectRouteNote\(route\)/);
});

test('near-miss distance rewards close passes without treating collisions as near misses', () => {
  const from = html.indexOf('function hazardClearance(');
  const to = html.indexOf('\nlet LV=', from);
  const state = { R: 16, Math };
  vm.runInNewContext(html.slice(from, to), state);
  const floor = { x: 10, y: 100, h: 30 };
  assert.equal(state.hazardClearance({ x: 10, y: 52 }, floor, 100), 2);
  assert.ok(state.hazardClearance({ x: 10, y: 0 }, floor, 100) > 48);
  assert.equal(state.hazardClearance({ x: 10, y: 100 }, floor, 100), 0);
});

test('rewind state packs mutable object fields compactly and restores undefined values', () => {
  const from = html.indexOf('function packFields(');
  const to = html.indexOf('function recordRewindSnapshot(', from);
  const state = {};
  vm.runInNewContext(html.slice(from, to), state);
  const objects = [{ lit: 1.25, miss: false }, { lit: 0, miss: true, pop: 1 }];
  const packed = state.packFields(objects, ['lit', 'miss', 'pop']);
  objects[0].lit = 7;
  objects[0].miss = true;
  objects[0].pop = 1;
  state.unpackFields(objects, ['lit', 'miss', 'pop'], packed);
  assert.equal(objects[0].lit, 1.25);
  assert.equal(objects[0].miss, 0);
  assert.equal('pop' in objects[0], false);
  assert.equal(objects[1].miss, 1);
  assert.equal(objects[1].pop, 1);
});
