// Universal Personal Context: the site. No dependencies; the page reads the same without this file.
// Everything shown in the board, the thread, the ask box and the terminal is made up for the page.

(function () {
  "use strict";

  var root = document.documentElement;
  var query = new URLSearchParams(location.search);
  // ?t=seconds draws one frame of the hero and holds it (for pictures of the page)
  var still = query.has("t");
  var reduced = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  var dotRing = function () {};   // set further down: sends a ring through a section's dot grid
  var calm = still || reduced;
  if (still) root.classList.add("still");

  var $ = function (id) { return document.getElementById(id); };
  var each = function (sel, fn, from) { Array.prototype.forEach.call((from || document).querySelectorAll(sel), fn); };
  var said = $("said");

  // ---- the copy buttons on the install line
  function select(el) {
    var range = document.createRange();
    range.selectNodeContents(el);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }
  each(".cmd", function (cmd) {
    var text = cmd.querySelector(".cmd-text");
    var button = cmd.querySelector(".cmd-copy");
    var timer = 0;
    if (!text || !button) return;
    function done() {
      button.classList.add("is-done");
      if (said) said.textContent = "Copied";
      clearTimeout(timer);
      timer = setTimeout(function () {
        button.classList.remove("is-done");
        if (said) said.textContent = "";
      }, 1600);
    }
    // Where the clipboard cannot be written, the old command is tried on the
    // selected line; if that fails too the line stays selected, ready for ⌘C.
    function byHand() {
      select(text);
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      if (ok) done();
    }
    button.addEventListener("click", function () {
      var line = text.textContent.trim();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(line).then(done, byHand);
      } else {
        byHand();
      }
    });
  });

  // ---- small effects, played with the Web Animations API so they never fight the CSS
  var EASE = "cubic-bezier(.2,.8,.2,1)";
  var FX = {
    ping: [[
      { outline: "2px solid rgba(255,217,160,.95)", outlineOffset: "0px", transform: "scale(1.035)" },
      { outline: "2px solid rgba(255,217,160,0)", outlineOffset: "12px", transform: "scale(1)" }
    ], 1000],
    glow: [[
      { filter: "brightness(1)", transform: "translateY(0)" },
      { filter: "brightness(1.55)", transform: "translateY(-3px)", offset: 0.3 },
      { filter: "brightness(1)", transform: "translateY(0)" }
    ], 1500],
    beat: [[
      { transform: "scale(1)", boxShadow: "0 0 0 0 rgba(63,207,142,0)" },
      { transform: "scale(1.9)", boxShadow: "0 0 0 6px rgba(63,207,142,.25)", offset: 0.4 },
      { transform: "scale(1)", boxShadow: "0 0 0 0 rgba(63,207,142,0)" }
    ], 700],
    tick: [[
      { opacity: 0, transform: "translateY(8px)" },
      { opacity: 1, transform: "translateY(0)" }
    ], 500],
    // (the counter is never gone, not even for a moment)
    recount: [[
      { opacity: .55, transform: "translateY(5px)" },
      { opacity: 1, transform: "translateY(0)" }
    ], 500]
  };
  function fx(el, name, at) {
    if (!el || !el.animate) return;
    var a = el.animate(FX[name][0], { duration: FX[name][1], easing: EASE });
    if (at !== undefined) { a.pause(); a.currentTime = at * 1000; }
    return a;
  }

  // ---- the headline falls in letter by letter; a screen reader gets it as one sentence
  var h1 = document.querySelector("h1");
  if (h1 && !reduced) {
    h1.setAttribute("aria-label", h1.textContent.replace(/\s+/g, " ").trim() + ".");
    var at = 0;
    each("h1 .ln > span", function (line) {
      Array.prototype.slice.call(line.childNodes).forEach(function (node) {
        if (node.nodeType !== 3) return;
        var into = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function (word) {
          if (!word) return;
          if (/^\s+$/.test(word)) { into.appendChild(document.createTextNode(" ")); at += 1; return; }
          var w = document.createElement("span");
          w.className = "wd";
          for (var n = 0; n < word.length; n++) {
            var c = document.createElement("span");
            c.className = "ch"; c.style.setProperty("--i", at++); c.textContent = word.charAt(n);
            w.appendChild(c);
          }
          into.appendChild(w);
        });
        line.replaceChild(into, node);
      });
      line.setAttribute("aria-hidden", "true");
    });
    h1.classList.add("split");
  }

  // ---- the hero: things done turn into acorns, the squirrel puts them in the ground,
  // and on Thursday hands them back. One pure function of time draws every frame.
  var scene = $("scene");
  if (scene) (function () {
    var svg = scene.querySelector("svg");
    var mv = $("mv"), mv2 = $("mv2"), tail = $("sqTail"), stripe = $("sqStripe"), all = $("sqAll"), allTop = $("sqAllTop"), body = $("sqUp"), bodyTop = $("sqUpTop");
    var armN = $("sqArmN"), armNo = $("sqArmNo"), armF = $("sqArmF"), pawN = $("sqPawN"), pawF = $("sqPawF");
    var head = $("sqHead"), ear = $("sqEar"), earF = $("sqEarF"), whisk = $("sqWh"), nose = $("sqNose"), eye = $("sqEye"), glint = $("sqGlint"), smile = $("sqSmile");
    var NS = "http://www.w3.org/2000/svg", bits = [], stars = [];
    (function () {
      var n, el;
      for (n = 0; n < 30; n++) { el = document.createElementNS(NS, "circle"); el.setAttribute("opacity", "0"); $("dirt").appendChild(el); bits.push(el); }
      for (n = 0; n < 4; n++) {
        el = document.createElementNS(NS, "path");
        el.setAttribute("d", "M0 -7 L1.7 -1.7 L7 0 L1.7 1.7 L0 7 L-1.7 1.7 L-7 0 L-1.7 -1.7Z"); el.setAttribute("opacity", "0");
        $("spark").appendChild(el); stars.push(el);
      }
    })();
    var chip = $("chip"), wait = $("chipWait"), ansA = $("ansA"), ansRest = $("ansRest"), upd = $("upd"), count = $("count");
    var hero = $("top"), under = $("look"), runner = $("courier"), stash = 412;
    var rec = $("rec") ? $("rec").querySelector("i") : null;
    var tags = [$("tag0"), $("tag1")];

    var clamp = function (x, a, b) { return x < a ? a : x > b ? b : x; };
    var seg = function (t, a, b) { return clamp((t - a) / (b - a), 0, 1); };
    var sm = function (x) { return x * x * (3 - 2 * x); };
    var eo = function (x) { return 1 - Math.pow(1 - x, 3); };
    var ei = function (x) { return x * x * x; };
    var lerp = function (a, b, k) { return a + (b - a) * k; };
    var bump = function (x) { return Math.sin(Math.PI * clamp(x, 0, 1)); };
    var back = function (x) { var y = x - 1; return 1 + 2.70158 * y * y * y + 1.70158 * y * y; };

    // places, in the drawing's own 640 by 520 box
    var START = { x: 122, y: 184, arc: 44 }, HOLE = { x: 234, y: 478 };
    var CHIP = { x: 170, y: 150 };
    var EV = [
      { t: 1.3, tag: 0, card: "c-miami", upd: "11:14" },
      { t: 4.4, tag: 1, card: "c-miami", upd: "11:16" }
    ];
    var ASK = 7.7, LOOP = 14.6;
    var CUES = [];
    EV.forEach(function (e) {
      // the acorn goes into the ground at 2.2 s, travels to its card, and the card rings when it arrives
      CUES.push({ t: e.t + 2.2, el: $(e.card), fx: "run" }, { t: e.t + 2.9, el: $(e.card), fx: "ping" }, { t: e.t + 2.9, el: rec, fx: "beat" },
        { t: e.t + 2.9, el: upd, fx: "tick", text: e.upd }, { t: e.t + 2.2, el: count, fx: "recount", add: 1 });
    });
    CUES.push({ t: ASK + 0.9, el: $("c-miami"), fx: "glow" });

    var geo = { ox: 0, oy: 0, k: 1 };
    function layout() {
      var a = scene.getBoundingClientRect();
      if (!a.width) return;
      // on a phone the notes and the bubble go above the squirrel, in room made for them
      var narrow = a.width < 480, k = a.width / 640;
      scene.style.paddingTop = narrow ? Math.max(70, chip.offsetHeight + 12 - Math.round(84 * k)) + "px" : "";
      a = scene.getBoundingClientRect();
      var b = svg.getBoundingClientRect();
      geo.k = b.width / 640; geo.ox = b.left - a.left; geo.oy = b.top - a.top;
      START.x = narrow ? 112 : 122; START.y = narrow ? 150 : 184; START.arc = narrow ? 74 : 44;
      // beside the squirrel the notes sit above its ears and are sized with the drawing, so they keep clear of it at every width
      tags.forEach(function (el) {
        el.style.fontSize = narrow ? "" : Math.max(11, 13 * geo.k).toFixed(2) + "px";
        el.style.left = Math.round(geo.ox + (narrow ? 0 : 22 * geo.k)) + "px";
        el.style.top = Math.max(0, Math.round(geo.oy + (narrow ? 96 : 136) * geo.k - el.offsetHeight)) + "px";
      });
      // the agent's bubble sits above the tail, at the right
      var top = narrow ? 0 : Math.round(geo.oy + 78 * geo.k - chip.offsetHeight);
      var left = Math.max(0, Math.round(geo.ox + 626 * geo.k - chip.offsetWidth));
      chip.style.left = left + "px";
      chip.style.top = top + "px";
      CHIP.x = (left - geo.ox + chip.offsetWidth * 0.45) / geo.k;
      CHIP.y = (top + chip.offsetHeight - geo.oy) / geo.k - 26;
    }

    // under the ground: from where the acorn went in to the card it belongs to
    FX.run = [null, 700];
    function run(card, at) {
      if (!runner || !card || !runner.animate || card.offsetParent === null) return;
      var u = under.getBoundingClientRect(), b = svg.getBoundingClientRect(), r = card.getBoundingClientRect();
      var x0 = b.left - u.left + HOLE.x * geo.k - 13, y0 = 34;
      var x1 = clamp(r.left + r.width / 2, 24, u.width - 24) - u.left - 13, y1 = r.top - u.top + 10;
      var pose = function (x, y, turn, size) { return "translate(" + x.toFixed(1) + "px," + y.toFixed(1) + "px) rotate(" + turn + "deg) scale(" + size + ")"; };
      var a = runner.animate([
        { opacity: 1, transform: pose(x0, y0, 0, 1) },
        { opacity: 1, transform: pose(lerp(x0, x1, 0.12), lerp(y0, y1, 0.55), 200, 0.95), offset: 0.42 },
        { opacity: 1, transform: pose(lerp(x0, x1, 0.9), lerp(y0, y1, 0.97), 430, 0.8), offset: 0.9 },
        { opacity: 0, transform: pose(x1, y1, 480, 0.5) }
      ], { duration: FX.run[1], easing: "cubic-bezier(.45,.05,.4,1)" });
      if (at !== undefined) { a.pause(); a.currentTime = at * 1000; }
    }
    function play1(c, at) { if (c.fx === "run") run(c.el, at); else fx(c.el, c.fx, at); }

    var look = { x: 0, y: 0, tx: 0, ty: 0 }, hopAt = -9, lastT = -1;

    // ---- the squirrel is a small puppet: a tail that bends, a body that leans from the hip, a head on a neck,
    // two arms that reach for a point. What it does is written as keys over time, one list per moving part.
    var HIP = [38.5, 54], NECK = [41, 29.5], SH_NEAR = [45.6, 38.4], SH_FAR = [47.2, 38.1], ARM = 12.4, REST = [51.6, 42.6];
    var turn = function (p, c, deg) {
      var a = deg * Math.PI / 180, s = Math.sin(a), k = Math.cos(a), x = p[0] - c[0], y = p[1] - c[1];
      return [c[0] + x * k - y * s, c[1] + x * s + y * k];
    };
    // a track is a list of [time, value]; the curve through them is smooth, rests at each turning point and never overshoots
    function slopes(track) {
      var n = track.length, d = [], m = [], i;
      for (i = 0; i < n - 1; i++) d[i] = (track[i + 1][1] - track[i][1]) / (track[i + 1][0] - track[i][0]);
      m[0] = m[n - 1] = 0;
      for (i = 1; i < n - 1; i++) {
        if (d[i - 1] * d[i] <= 0) { m[i] = 0; continue; }
        var h0 = track[i][0] - track[i - 1][0], h1 = track[i + 1][0] - track[i][0], w0 = 2 * h1 + h0, w1 = h1 + 2 * h0;
        m[i] = (w0 + w1) / (w0 / d[i - 1] + w1 / d[i]);
      }
      return m;
    }
    function key(track, at) {
      var n = track.length, m = track.m || (track.m = slopes(track));
      if (at <= track[0][0]) return track[0][1];
      for (var i = 1; i < n; i++) {
        if (at < track[i][0]) {
          var a = track[i - 1], b = track[i], h = b[0] - a[0], u = (at - a[0]) / h, u2 = u * u, u3 = u2 * u;
          return (2 * u3 - 3 * u2 + 1) * a[1] + (u3 - 2 * u2 + u) * h * m[i - 1] + (3 * u2 - 2 * u3) * b[1] + (u3 - u2) * h * m[i];
        }
      }
      return track[n - 1][1];
    }
    // a paw's keys are [time, x, y]: one track for x and one for y
    function paws(list) {
      return { x: list.map(function (k) { return [k[0], k[1]]; }), y: list.map(function (k) { return [k[0], k[2]]; }) };
    }

    // one thing done, from the note appearing to the soil patted flat, 2.7 s:
    // it sees the note, wants the acorn, reaches, catches it, smells it, pushes it into the ground and pats twice
    var STASH = {
      lean: [[0, 0], [0.26, -2.6], [0.6, -2.2], [0.74, 1.5], [0.88, -1], [1.3, 6.5], [1.38, 6.5], [1.48, -3], [1.64, 1], [1.8, 1.5], [1.92, -3], [2.1, 23], [2.18, 21.5], [2.27, 23.5], [2.35, 22], [2.43, 23], [2.58, -3], [2.7, 0]],
      nod: [[0, 0], [0.2, -11], [0.6, -11], [0.85, -9], [1.38, 6], [1.47, 13], [1.6, 15], [1.8, 14], [1.92, 4], [2.1, -12], [2.43, -11], [2.58, -6], [2.7, 0]],
      st: [[0, 0], [0.2, -0.5], [0.5, -0.4], [0.62, 0.8], [0.76, -0.5], [0.9, 0], [1.3, -0.8], [1.38, -0.8], [1.46, 1.1], [1.64, 0], [1.8, 0], [1.92, -0.7], [2.1, 0.5], [2.43, 0.5], [2.56, -0.6], [2.7, 0]],
      paw: paws([[0, 51.6, 42.6], [0.28, 52.2, 41.2], [0.6, 52.2, 41.2], [0.8, 54.2, 35.5], [0.9, 54.2, 35.5], [1.3, 57, 32.6], [1.38, 57, 32.8], [1.47, 53.6, 37.4], [1.62, 55, 32.2], [1.8, 55, 32], [1.92, 54.6, 30.4], [2.1, 57.6, 52], [2.46, 57.6, 52], [2.62, 51.6, 41.4], [2.7, 51.6, 42.6]]),
      gx: [[0, 0], [0.12, 0.6], [0.85, 0.6], [1.38, 0.7], [1.8, 0.75], [1.92, 0.5], [2.46, 0.45], [2.64, 0]],
      gy: [[0, 0], [0.12, -0.55], [0.85, -0.5], [1.38, 0.25], [1.6, 0.5], [1.8, 0.5], [1.92, 0.75], [2.46, 0.7], [2.64, 0]],
      wide: [[0, 0], [0.14, 0.8], [0.45, 0.3], [0.54, 1], [0.85, 0.6], [1.38, 0.7], [1.5, 0], [2.7, 0]],
      joy: [[1.52, 0], [1.58, 1], [1.78, 1], [1.84, 0]],
      perk: [[0, 0], [0.1, 1], [0.7, 0.6], [1.38, 0.4], [1.46, -1], [1.62, 0.2], [1.92, 0.5], [2.1, -0.9], [2.46, -0.6], [2.6, 0.6], [2.7, 0]],
      tb: [[0, 0], [0.2, 2], [0.6, 1], [1.3, -2], [1.46, 4], [1.64, -1], [1.8, 0], [1.92, 2], [2.1, -4], [2.46, -3], [2.6, 3], [2.7, 0]],
      wag: [[0.48, 0], [0.56, 1], [0.8, 1], [0.92, 0]],
      sniff: [[1.54, 0], [1.6, 1], [1.76, 1], [1.82, 0]]
    };
    // an agent asks, 3.6 s: it hears it and looks up, dives, digs fast, pulls the acorn out, looks at it, winds up, throws it up to the agent and is pleased
    var ANSWER = {
      lean: [[0, 0], [0.22, -2.6], [0.46, -2.6], [0.56, -3.5], [0.72, 28], [1.24, 29], [1.3, 30], [1.52, -4], [1.66, 0], [1.9, 0], [2.03, 7], [2.14, -3.5], [2.3, -1.5], [2.5, 0], [3.4, -2], [3.6, 0]],
      nod: [[0, 0], [0.2, -13], [0.46, -12], [0.56, -6], [0.72, -12], [1.24, -10], [1.52, 8], [1.7, 10], [1.9, -4], [2.03, 8], [2.14, -14], [2.44, -14], [2.9, -12], [3.3, -10], [3.6, 0]],
      st: [[0, 0], [0.18, -0.7], [0.46, -0.4], [0.56, -0.9], [0.72, 0.5], [1.24, 0.5], [1.3, 0.9], [1.5, -0.9], [1.66, 0], [1.9, 0], [2.03, 1.3], [2.13, -1.4], [2.34, 0], [3.6, 0]],
      paw: paws([[0, 51.6, 42.6], [0.2, 52.2, 40.6], [0.46, 52.2, 40.6], [0.56, 53.6, 36], [0.72, 57.6, 52.2], [1.24, 57.6, 52.6], [1.3, 57.6, 53], [1.52, 55.6, 31], [1.66, 56, 33], [1.9, 55.6, 33.6], [2.03, 54.4, 42.4], [2.13, 53.6, 28.4], [2.26, 52.8, 28], [2.46, 53.4, 36.5], [2.52, 53.4, 36.5], [2.64, 55, 30.4], [2.9, 55, 30.8], [3.1, 51.6, 42.6]]),
      gx: [[0, 0], [0.12, 0.4], [0.46, 0.4], [0.56, 0.5], [1.3, 0.5], [1.52, 0.7], [1.8, 0.7], [1.92, 0.4], [2.03, 0.6], [2.14, 0.3], [2.44, 0.3], [3.3, 0.3], [3.6, 0]],
      gy: [[0, 0], [0.12, -0.7], [0.46, -0.7], [0.58, 0.6], [1.3, 0.7], [1.52, 0.3], [1.8, 0.3], [1.92, -0.6], [2.03, 0.5], [2.14, -0.7], [2.44, -0.7], [3.3, -0.5], [3.6, 0]],
      wide: [[0, 0], [0.12, 1], [0.46, 0.6], [0.6, 0], [1.3, 0], [1.5, 0.9], [1.9, 0.5], [2.44, 0.6], [2.5, 0]],
      joy: [[2.5, 0], [2.56, 1], [3.2, 1], [3.3, 0]],
      perk: [[0, 0], [0.1, 1], [0.46, 0.8], [0.58, 1], [0.72, -1], [1.24, -0.8], [1.5, 0.8], [2.03, -0.5], [2.14, 1], [2.9, 0.8], [3.6, 0]],
      tb: [[0, 0], [0.18, 3], [0.46, 0], [0.58, 2], [0.72, -4], [1.24, -3], [1.52, 4], [1.66, -1], [2.03, -3], [2.14, 1], [2.34, -2], [2.5, 0]],
      wag: [[2.5, 0], [2.56, 1], [3.0, 1], [3.2, 0]]
    };
    function fill(p, keys, at) {
      for (var k in keys) {
        if (k === "paw") { p.px = key(keys.paw.x, at); p.py = key(keys.paw.y, at); }
        else p[k] = key(keys[k], at);
      }
    }
    var wrap = function (T) { return ((T % LOOP) + LOOP) % LOOP; };
    // everything about the squirrel at one moment. T is the place in the loop, t the clock that never wraps
    function pose(T, t) {
      var p = { lean: 0, nod: 0, st: 0, px: REST[0], py: REST[1], nx: 0, ny: 0, fx: 0, fy: 0, gx: 0, gy: 0, wide: 0, joy: 0, perk: 0, tb: 0, wag: 0, sniff: 0, hop: 0, busy: 0 };
      var n, d, q = T - ASK;
      for (n = 0; n < EV.length; n++) {
        d = T - EV[n].t;
        if (d >= 0 && d < 2.7) {
          fill(p, STASH, d);
          // the two paws pat the soil down, one after the other
          p.ny = -2.6 * (bump(seg(d, 2.14, 2.26)) + bump(seg(d, 2.3, 2.42)));
          p.fy = -2.6 * (bump(seg(d, 2.21, 2.33)) + 0.7 * bump(seg(d, 2.37, 2.47)));
          p.busy = sm(seg(d, 0, 0.15)) * (1 - sm(seg(d, 2.5, 2.7)));
        }
      }
      if (q >= 0 && q < 3.6) {
        fill(p, ANSWER, q);
        // digging: the paws scratch in turn, and the body shakes with them
        var dug = sm(seg(q, 0.72, 0.8)) * (1 - sm(seg(q, 1.18, 1.26))), ph = (q - 0.72) * 50;
        p.nx = 1.5 * dug * Math.cos(ph); p.ny = -1.8 * dug * Math.max(0, Math.sin(ph));
        p.fx = -1.5 * dug * Math.cos(ph); p.fy = -1.8 * dug * Math.max(0, -Math.sin(ph));
        p.lean += 1.2 * dug * Math.sin(2 * ph); p.tb += 2 * dug * Math.sin(ph);
        // pleased: a hop with both paws up, and it lands soft
        p.hop = 0.7 * bump(seg(q, 2.5, 2.92));
        p.st += 0.8 * bump(seg(q, 2.88, 3.1));
        p.fx += 1.6 * bump(seg(q, 2.52, 3.02)); p.fy += 1.2 * bump(seg(q, 2.52, 3.02));
        p.busy = sm(seg(q, 0, 0.12)) * (1 - sm(seg(q, 3.3, 3.6)));
      }
      // it is never quite still: it breathes, sways a little, and its paws ride on the breath
      p.lean += 0.9 * Math.sin(t * 0.55);
      p.nod += 1.4 * Math.sin(t * 0.8 + 1);
      p.st += 0.18 * Math.sin(t * 2.1);
      p.py += 0.22 * Math.sin(t * 2.1 + 0.4);
      return p;
    }
    // an arm from its shoulder to where the paw should be, both in the leaning body's own space
    function reach(shoulder, want, lean) {
      var to = turn(want, HIP, -lean), dx = to[0] - shoulder[0], dy = to[1] - shoulder[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
      if (len > ARM) { to = [shoulder[0] + dx * ARM / len, shoulder[1] + dy * ARM / len]; dx = to[0] - shoulder[0]; dy = to[1] - shoulder[1]; len = ARM; }
      var drop = 0.38 * Math.sqrt(Math.max(0, ARM * ARM - len * len));
      var ex = (shoulder[0] + to[0]) / 2 - dy / len * drop, ey = (shoulder[1] + to[1]) / 2 + dx / len * drop;
      return { d: "M" + shoulder[0] + " " + shoulder[1] + " Q" + ex.toFixed(2) + " " + ey.toFixed(2) + " " + to[0].toFixed(2) + " " + to[1].toFixed(2), end: to };
    }
    var nearPaw = function (p) { return [p.px + p.nx, p.py + p.ny]; };
    var farPaw = function (p) { return [p.px - 1.5 + p.fx, p.py + 1 + p.fy]; };
    // from the squirrel's own space to the drawing's 640 by 520 box (it is drawn mirrored, 7.4 times its size)
    function onScreen(pt, st, up) {
      var x = 40 + (pt[0] - 40) * (1 + 0.03 * st), y = 56 + (pt[1] - 56) * (1 - 0.045 * st) - up;
      return { x: 211 - 7.4 * (x - 61), y: 73.1 + 7.4 * (y + 2.5) };
    }
    // where an acorn sits when the paws hold it
    function held(p, up) {
      var e = turn(reach(SH_NEAR, nearPaw(p), p.lean).end, HIP, p.lean);
      return onScreen([e[0] + 1, e[1] - 2.5], p.st, up);
    }

    // the tail bends instead of turning stiffly: the higher a point, the further it leans, and the tip lags behind
    var lean = function (x, y, by, tip) { var h = (56 - y) / 50; return (x + by * Math.pow(h, 1.7) + tip * Math.pow(h, 4)).toFixed(2) + " " + y; };
    function tailPath(by, tip) {
      var p = function (x, y) { return lean(x, y, by, tip); };
      return "M30 56 C16 56 " + p(6, 47) + " " + p(6, 34) + " C" + p(6, 25) + " " + p(12, 22) + " " + p(12, 15) +
        " C" + p(12, 10) + " " + p(9, 8.5) + " " + p(6, 8.5) + " C" + p(10, 2.5) + " " + p(22, 2) + " " + p(27, 9) +
        " C" + p(31, 15) + " " + p(26, 22) + " " + p(23.5, 28) + " C" + p(21, 35) + " " + p(23, 46) + " 30 52 Z";
    }
    function stripePath(by, tip) {
      var p = function (x, y) { return lean(x, y, by, tip); };
      return "M26 51.5 C" + p(17, 50) + " " + p(10.6, 43) + " " + p(10.6, 34) + " C" + p(10.6, 27) + " " + p(16, 22.5) + " " + p(16.8, 15.5) +
        " C" + p(17.2, 12) + " " + p(15.6, 9.4) + " " + p(12.6, 8) + " C" + p(17, 7.6) + " " + p(20.6, 10.6) + " " + p(20.4, 15.6) +
        " C" + p(20, 23) + " " + p(14.6, 28) + " " + p(14.6, 34) + " C" + p(14.6, 41) + " " + p(18.5, 46.5) + " 26 49.5 Z";
    }
    // soil thrown up where an acorn goes in or comes out; the same numbers every time
    var SOIL = [[-1.0, 1.0, 6.4], [-0.5, 1.4, 4.6], [-0.14, 1.12, 7.2], [0.22, 1.5, 4.4], [0.6, 1.18, 6.6], [1.05, 0.92, 5]];
    function puff(slot, u, size) {
      for (var n = 0; n < 6; n++) {
        var b = bits[slot * 6 + n], v = SOIL[n];
        if (u <= 0 || u >= 1) { b.setAttribute("opacity", "0"); continue; }
        b.setAttribute("cx", (HOLE.x + v[0] * 46 * u * size).toFixed(1));
        b.setAttribute("cy", (500 - (v[1] * 150 * u - 190 * u * u) * size).toFixed(1));
        b.setAttribute("r", (v[2] * size * (1 - 0.5 * u)).toFixed(2));
        b.setAttribute("opacity", (u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3).toFixed(2));
      }
    }

    function render(t) {
      var T = wrap(t);
      var m = { o: 0, x: 0, y: 0, s: 1, r: 0 }, m2 = { o: 0, x: 0, y: 0, s: 1, r: 0 };
      var P = pose(T, t), P1 = pose(wrap(T - 0.09), t - 0.09), P2 = pose(wrap(T - 0.18), t - 0.18);
      var click = bump(seg(t - hopAt, 0, 0.42));
      var up = 5 * (click + P.hop), st = P.st + 0.9 * bump(seg(t - hopAt, 0.38, 0.6));
      var hand = held(P, up), c, g;
      var heldAt = function (T1) { return held(pose(T1, t + T1 - T), 0); };

      EV.forEach(function (e) {
        var d = T - e.t, el = tags[e.tag];
        var a = sm(seg(d, 0, 0.35)) * (1 - sm(seg(d, 2.25, 2.6)));
        el.style.opacity = a.toFixed(3);
        el.style.transform = "translateY(" + lerp(10, 0, eo(seg(d, 0, 0.4))).toFixed(1) + "px)";
        if (d >= 0.45 && d < 2.26) {
          m.o = 1;
          if (d < 0.85) {
            // the note turns into an acorn
            m.x = START.x; m.y = START.y; m.s = Math.max(0, back(seg(d, 0.45, 0.75))); m.r = -14;
          } else if (d < 1.38) {
            // it flies to the paws that are reaching for it
            var k = sm(seg(d, 0.85, 1.38));
            c = heldAt(e.t + 1.38);
            m.x = lerp(START.x, c.x, k); m.y = lerp(START.y, c.y, k) - START.arc * bump(k); m.r = lerp(-14, 6, k);
          } else {
            // the paws have it, and take it down into the ground
            var f = seg(d, 2.1, 2.26);
            m.x = hand.x; m.y = hand.y + 46 * ei(f); m.r = 6 - 0.6 * P.lean + 40 * f;
            m.o = 1 - seg(d, 2.17, 2.26);
          }
        }
      });
      EV.forEach(function (e, n) { puff(n % 3, (T - e.t - 2.14) / 0.62, 1); });

      var q = T - ASK;
      var ca = sm(seg(q, 0.1, 0.5)) * (1 - sm(seg(q, 6, 6.4)));
      chip.style.opacity = ca.toFixed(3);
      chip.style.transform = "translateY(" + lerp(12, 0, eo(seg(q, 0.1, 0.6))).toFixed(1) + "px) scale(" + (1 + 0.035 * bump(seg(q, 2.38, 2.84))).toFixed(3) + ")";
      wait.style.opacity = (1 - seg(q, 2.36, 2.5)).toFixed(3);
      // each part of the answer shows as the acorn it came from arrives
      ansA.style.opacity = seg(q, 2.42, 2.6).toFixed(3);
      ansRest.style.opacity = seg(q, 2.62, 2.8).toFixed(3);
      if (q >= 1.24 && q < 2.46) {
        if (q < 2.12) {
          // out of the soil in its paws
          m.o = seg(q, 1.24, 1.32); m.x = hand.x; m.y = hand.y; m.r = 6 - 0.6 * P.lean; m.s = lerp(0.7, 1, eo(seg(q, 1.24, 1.4)));
        } else {
          // tossed up and back to the agent
          var z = seg(q, 2.12, 2.44);
          g = heldAt(ASK + 2.12);
          m.x = lerp(g.x, CHIP.x, sm(z)); m.y = lerp(g.y, CHIP.y, z) - 70 * bump(z); m.r = 6 - 300 * z; m.s = lerp(1, 0.5, z);
          m.o = 1 - seg(q, 2.34, 2.45);
        }
      }
      // the second acorn comes out with the first, sits behind it in the paws, and is thrown a moment later
      if (q >= 1.3 && q < 2.66) {
        if (q < 2.32) {
          m2.o = seg(q, 1.3, 1.4); m2.x = hand.x + 13; m2.y = hand.y + 3; m2.r = -16 - 0.6 * P.lean; m2.s = 0.92 * lerp(0.7, 1, eo(seg(q, 1.3, 1.46)));
        } else {
          var z2 = seg(q, 2.32, 2.64), g2 = heldAt(ASK + 2.32);
          m2.x = lerp(g2.x + 13, CHIP.x + 34, sm(z2)); m2.y = lerp(g2.y + 3, CHIP.y, z2) - 62 * bump(z2); m2.r = -16 + 300 * z2; m2.s = lerp(0.92, 0.5, z2);
          m2.o = 1 - seg(q, 2.54, 2.65);
        }
      }
      if (q < 1.14) puff(3, (q - 0.78) / 0.36, 0.75);
      else puff(3, (q - 1.26) / 0.62, 1);
      puff(4, (q - 0.96) / 0.36, 0.8);
      stars.forEach(function (el, n) {
        var u = seg(q, 2.42 + n * 0.05, 3.0 + n * 0.05), a = bump(u);
        el.setAttribute("opacity", a.toFixed(2));
        el.setAttribute("transform", "translate(" + (CHIP.x + [-64, -30, 22, 58][n] * (0.7 + 0.5 * u)).toFixed(1) + " " +
          (CHIP.y + 44 + [2, 22, 26, 6][n] * (0.6 + 0.6 * u)).toFixed(1) + ") rotate(" + (u * 90).toFixed(0) + ") scale(" + (0.7 + 1.2 * a).toFixed(2) + ")");
      });

      mv2.setAttribute("opacity", m2.o.toFixed(3));
      mv2.setAttribute("transform", "translate(" + m2.x.toFixed(1) + " " + m2.y.toFixed(1) + ") rotate(" + m2.r.toFixed(1) + ") scale(" + m2.s.toFixed(3) + ") translate(-20 -27)");
      mv.setAttribute("opacity", m.o.toFixed(3));
      mv.setAttribute("transform", "translate(" + m.x.toFixed(1) + " " + m.y.toFixed(1) + ") rotate(" + m.r.toFixed(1) + ") scale(" + m.s.toFixed(3) + ") translate(-20 -27)");

      // ---- the puppet
      var whole = "translate(0 " + (-up).toFixed(2) + ") translate(40 56) scale(" + (1 + 0.03 * st).toFixed(4) + " " + (1 - 0.045 * st).toFixed(4) + ") translate(-40 -56)";
      all.setAttribute("transform", whole); allTop.setAttribute("transform", whole);
      var bent = "rotate(" + P.lean.toFixed(2) + " " + HIP[0] + " " + HIP[1] + ")";
      body.setAttribute("transform", bent); bodyTop.setAttribute("transform", bent);

      // the tail comes after the body: it bends against a quick lean, the tip later still, and it flicks by itself now and then
      var fl = (t + 2.6) % 6.3, flick = fl < 0.9 ? Math.sin(fl * 21) * (1 - fl / 0.9) : 0;
      var drag = 0.12 * (P1.lean - P.lean) + 3 * (P1.hop - P.hop), late = 0.16 * (P2.lean - P1.lean);
      var away = 0.95 * Math.min(0, P.lean) + 0.34 * Math.min(0, P.nod + 5);
      var bend = Math.max(-3.6, clamp(2.6 * Math.sin(t * 1.7) + 0.9 * Math.sin(t * 3.1 + 1) - 0.8 + 4 * flick * (1 - P.busy) - 4 * click + P.tb + drag + 2.2 * P.wag * Math.sin(t * 27), -3.4, 4) + away);
      var tip = clamp(1.2 * Math.sin(t * 1.7 - 0.9) + late + 1.6 * P.wag * Math.sin(t * 27 - 1.2), -1, 2.4);
      tail.setAttribute("d", tailPath(bend, tip));
      stripe.setAttribute("d", stripePath(bend, tip));
      tail.setAttribute("transform", "rotate(" + Math.max(-2.4, 1.2 * Math.sin(t * 1.7) - 2 * click - 0.04 * P.lean).toFixed(2) + " 30 54)");
      stripe.setAttribute("transform", tail.getAttribute("transform"));

      var near = reach(SH_NEAR, nearPaw(P), P.lean), far = reach(SH_FAR, farPaw(P), P.lean);
      armN.setAttribute("d", near.d); armNo.setAttribute("d", near.d); armF.setAttribute("d", far.d);
      pawN.setAttribute("cx", near.end[0].toFixed(2)); pawN.setAttribute("cy", near.end[1].toFixed(2));
      pawF.setAttribute("cx", far.end[0].toFixed(2)); pawF.setAttribute("cy", far.end[1].toFixed(2));

      head.setAttribute("transform", "rotate(" + P.nod.toFixed(2) + " " + NECK[0] + " " + NECK[1] + ")");
      var tw = (t + 0.9) % 5.2, twitch = tw < 0.36 ? 15 * (1 - P.busy) * Math.abs(Math.sin(Math.PI * tw / 0.18)) : 0;
      var earAt = function (pp, shy) { return (pp.perk > 0 ? 9 : 14) * pp.perk + 0.5 * (P1.nod - P.nod) * shy; };
      ear.setAttribute("transform", "rotate(" + (earAt(P, 1) - twitch).toFixed(2) + " 39.5 16)");
      earF.setAttribute("transform", "rotate(" + (earAt(P1, 1.4)).toFixed(2) + " 44.1 17.6)");
      var sn = (t + 1.3) % 4.1, sniff = (sn < 0.55 ? (1 - P.busy) * Math.sin(sn * 34) * (1 - sn / 0.55) : 0) + P.sniff * Math.sin(t * 44);
      whisk.setAttribute("transform", "rotate(" + (7 * sniff).toFixed(2) + " 52 26)");
      nose.setAttribute("cy", (23.4 - 0.3 * sniff).toFixed(2));

      // eyes: they follow the pointer when it has nothing to do, and what it is doing when it has
      var bl = Math.min((t + 6.9) % 7.3, (t + 4.2) % 7.3, (t + 3.92) % 7.3, (t + 1.4) % 7.3);
      var lid = bl < 0.13 && P.wide < 0.3 ? lerp(2.1, 0.3, bump(bl / 0.13)) : 2.1;
      look.x += (look.tx - look.x) * 0.14; look.y += (look.ty - look.y) * 0.14;
      var free = 1 - Math.min(1, Math.abs(P.gx) + Math.abs(P.gy)) * 0.8;
      var ex = 46.1 + P.gx + look.x * free, ey = 20.9 + P.gy + look.y * free, big = 1 + 0.17 * P.wide;
      var glad = P.joy > 0.5;
      eye.setAttribute("rx", (2.1 * big).toFixed(2));
      eye.setAttribute("ry", (lid * big).toFixed(2));
      eye.setAttribute("cx", ex.toFixed(2));
      eye.setAttribute("cy", ey.toFixed(2));
      eye.setAttribute("opacity", glad ? "0" : "1");
      glint.setAttribute("cx", (ex + 0.7).toFixed(2));
      glint.setAttribute("cy", (ey - 0.7).toFixed(2));
      glint.setAttribute("opacity", glad || lid < 1.5 ? "0" : "1");
      smile.setAttribute("transform", "translate(" + (ex - 46.1).toFixed(2) + " " + (ey - 20.9).toFixed(2) + ")");
      smile.setAttribute("opacity", glad ? "1" : "0");

      // what the acorns do to the board below
      if (still) {
        var text = "11:12", n = 412;
        CUES.forEach(function (c) {
          var d = T - c.t;
          if (c.text && d >= 0) text = c.text;
          if (c.add && d >= 0) n += c.add;
          if (d >= 0 && d < FX[c.fx][1] / 1000) play1(c, d);
        });
        if (upd) upd.textContent = text;
        if (count) count.textContent = n;
      } else {
        if (T < lastT) { lastT = -1; if (upd) upd.textContent = "11:12"; }
        CUES.forEach(function (c) {
          if (lastT < c.t && T >= c.t) {
            if (c.text && c.el) c.el.textContent = c.text;
            if (c.add && c.el) c.el.textContent = (stash += c.add);
            play1(c);
          }
        });
        lastT = T;
      }
    }

    layout();
    if (calm) {
      var hold = function () {
        var at = still ? (parseFloat(query.get("t")) || 0) : 2.8;
        layout(); render(at);
        // a held frame holds the page's own CSS animations at the same moment
        if (still && document.getAnimations) document.getAnimations().forEach(function (a) {
          if (window.CSSAnimation && a instanceof CSSAnimation) { a.pause(); a.currentTime = at * 1000; }
        });
      };
      hold();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(hold);
      window.addEventListener("resize", hold);
      return;
    }

    var clock = 0, prev = 0, seen = true;
    function frame(now) {
      if (prev && seen) clock += Math.min(0.1, (now - prev) / 1000);
      prev = now;
      if (seen) render(clock);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
    window.addEventListener("resize", layout);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; }).observe(scene);
    }

    // its eye follows the pointer; a click makes it hop
    window.addEventListener("pointermove", function (e) {
      var b = svg.getBoundingClientRect();
      if (!b.width) return;
      var hx = b.left + 360 * geo.k, hy = b.top + 257 * geo.k;
      var dx = e.clientX - hx, dy = e.clientY - hy, len = Math.sqrt(dx * dx + dy * dy) || 1;
      var pull = Math.min(1, len / 260);
      look.tx = -(dx / len) * 0.75 * pull; look.ty = (dy / len) * 0.6 * pull;
    }, { passive: true });
    all.style.cursor = "pointer";
    all.style.pointerEvents = "auto";
    all.addEventListener("click", function (e) { hopAt = clock; e.stopPropagation(); });

    // click the sky: an acorn falls from there into the ground, and the count goes up
    hero.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a, button, code, .cmd, .nav")) return;
      var r = hero.getBoundingClientRect(), x = e.clientX - r.left - 15, y = e.clientY - r.top - 19;
      var ground = r.height - 46, fall = Math.max(40, ground - y);
      var el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      el.setAttribute("viewBox", "0 0 40 50"); el.setAttribute("class", "drop");
      el.innerHTML = '<use href="#ac"/>';
      hero.appendChild(el);
      var lean = (Math.random() - 0.5) * 60, spin = (Math.random() < 0.5 ? -1 : 1) * (120 + Math.random() * 160);
      var a = el.animate([
        { transform: "translate(" + x + "px," + y + "px) rotate(-20deg) scale(.2)", easing: "cubic-bezier(.2,.9,.3,1.2)" },
        { transform: "translate(" + x + "px," + (y - 26) + "px) rotate(0deg) scale(1.1)", offset: 0.22, easing: "cubic-bezier(.5,0,.9,.5)" },
        { transform: "translate(" + (x + lean) + "px," + (y + fall) + "px) rotate(" + spin + "deg) scale(1)" }
      ], { duration: 330 + Math.sqrt(fall) * 26, fill: "forwards" });
      a.onfinish = function () {
        el.remove();
        if (count) { count.textContent = ++stash; fx(count, "recount"); }
        fx(rec, "beat");
        var now = hero.getBoundingClientRect();
        dotRing(hero, now.left + x + lean + 15, now.top + y + fall + 12);
      };
    });
  })();

  // ---- the threads behind the cards on the board
  var THREADS = {
    miami: { st: "go", last: "Tue 12-08 09:40", title: "Book the Miami trip",
      sum: ["Flights booked for Dec 18 to 25, two travellers.", "Hotel booked on Monday: the Seaside Inn, seven nights.", "Compared two airport shuttles on Tuesday. None booked yet."],
      days: [
        { d: "Tue 12-08", t: "09:31", line: "Compared two shuttles from the Miami airport and left without booking.", acts: [
          ["09:31", "chrome", "Typed “miami airport shuttle south beach” into the address bar, then Enter"],
          ["09:33", "chrome", "Opened “Shared shuttle, MIA to South Beach” by link"],
          ["09:36", "chrome", "Opened “Private car, MIA” in a new tab"],
          ["09:40", "chrome", "Went back to the tab “Shared shuttle”, stayed 41 s, then closed it"]] },
        { d: "Mon 12-07", t: "21:02", line: "Booked the Seaside Inn for seven nights.", acts: [
          ["21:09", "safari", "Clicked the button “Reserve”"],
          ["21:14", "safari", "Opened “Your booking is confirmed” by the form"],
          ["21:15", "notes", "Typed “hotel done, shuttle next” in the note “Miami”"]] }
      ] },
    report: { st: "done", last: "Mon 12-07 10:15", title: "Quarterly report for the team",
      sum: ["Charts updated with the third-quarter numbers.", "Exported as a PDF and sent to the team on Monday morning."],
      days: [{ d: "Mon 12-07", t: "09:20", line: "Finished the last two slides and sent the report.", acts: [
        ["09:20", "keynote", "Typed 2 edits in “Quarterly report”, slide 6"],
        ["10:02", "keynote", "Exported “Quarterly report.pdf”"],
        ["10:15", "mail", "Sent “Quarterly report” to 5 people"]] }] },
    role: { st: "go", last: "Wed 12-09 11:05", title: "Apply for the designer role",
      sum: ["Saved the job post on Tuesday. Applications close Dec 19.", "CV updated on Wednesday.", "The cover letter is half written."],
      days: [
        { d: "Wed 12-09", t: "10:12", line: "Updated the CV and started the cover letter.", acts: [
          ["10:12", "pages", "Typed 4 edits in “CV”"],
          ["10:48", "pages", "Created the document “Cover letter”"],
          ["11:05", "pages", "Typed 2 paragraphs in “Cover letter”"]] },
        { d: "Tue 12-08", t: "17:20", line: "Read the job post and saved it.", acts: [
          ["17:20", "chrome", "Opened “Product designer at Larkspur” by search"],
          ["17:26", "chrome", "Bookmarked the page"]] }
      ] },
    slides: { st: "go", last: "Thu 12-10 11:10", title: "Slides for Friday's review",
      sum: ["8 of 12 slides drafted.", "The two charts still need last week's numbers.", "The review is on Friday at 14:00."],
      days: [{ d: "Thu 12-10", t: "10:05", line: "Drafted slides 5 to 8 and opened the numbers for the charts.", acts: [
        ["10:05", "keynote", "Typed 6 edits in “Friday review”"],
        ["10:52", "numbers", "Opened “Weekly numbers”"],
        ["11:10", "keynote", "Pasted a chart into slide 8"]] }] },
    dentist: { st: "done", last: "Mon 12-07 14:20", title: "Book a dentist appointment",
      sum: ["Booked a check-up for Dec 17 at 10:30.", "Added to the calendar."],
      days: [{ d: "Mon 12-07", t: "14:12", line: "Picked a time and booked it.", acts: [
        ["14:12", "chrome", "Opened “Book an appointment” by link"],
        ["14:18", "chrome", "Clicked the button “Confirm booking”"],
        ["14:20", "calendar", "Created the event “Dentist” on Dec 17"]] }] },
    passport: { st: "go", last: "Tue 12-08 14:10", title: "Renew the passport",
      sum: ["Read the photo rules: 35 by 45 mm, plain light background.", "Filled in the renewal form up to the photo step.", "The photo is still needed."],
      days: [{ d: "Tue 12-08", t: "13:48", line: "Read the photo rules and filled in the form.", acts: [
        ["13:48", "chrome", "Opened “Passport photo rules” by search"],
        ["13:55", "chrome", "Typed in 9 fields of the form “Renew a passport”"],
        ["14:10", "chrome", "Left the page at the step “Upload a photo”"]] }] },
    gift: { st: "go", last: "Wed 12-09 16:45", title: "A birthday gift for Emma",
      sum: ["Looked at five things on Wednesday.", "Kept two tabs open: a ceramic teapot and a film camera.", "Nothing ordered. Her birthday is Dec 20."],
      days: [{ d: "Wed 12-09", t: "16:20", line: "Browsed gifts and narrowed them to two.", acts: [
        ["16:20", "chrome", "Typed “gift for a friend who loves tea” into the search box, then Enter"],
        ["16:31", "chrome", "Opened “Ceramic teapot, 600 ml” by link"],
        ["16:45", "chrome", "Opened “35 mm film camera” in a new tab"]] }] },
    tap: { st: "go", last: "Tue 12-08 16:30", title: "Fix the leaking kitchen tap",
      sum: ["Found a plumber nearby on Tuesday.", "Messaged them about the leaking tap.", "Sent three photos of it when asked."],
      days: [{ d: "Tue 12-08", t: "16:05", line: "Found a plumber and sent photos of the tap.", acts: [
        ["16:05", "chrome", "Opened “Plumbers near you” by search"],
        ["16:18", "messages", "Sent a message to the plumber"],
        ["16:30", "messages", "Sent 3 photos"]] }] }
  };

  function drawThread(id) {
    var d = THREADS[id], box = document.querySelector("#p-thread .th");
    if (!d || !box) return;
    var i = 0;
    var row = function () { return ' style="--i:' + (i++) + '"'; };
    var h = '<button class="th-back" type="button" data-go="board">‹ Threads</button>';
    h += '<div class="th-card"><p class="th-meta"><span class="st-' + d.st + '"><svg><use href="#i-' + d.st + '"/></svg>' + (d.st === "go" ? "In progress" : "Done") + "</span>Last worked on " + d.last + "</p>";
    h += "<h3>" + d.title + '</h3><ul class="th-sum">';
    d.sum.forEach(function (s) { h += "<li data-i" + row() + ">" + s + "</li>"; });
    h += '</ul></div><div class="th-card">';
    d.days.forEach(function (g) {
      h += '<p class="th-day">' + g.d + '</p><p class="th-line" data-i' + row() + "><time>" + g.t + "</time>" + g.line + '</p><ul class="th-acts">';
      g.acts.forEach(function (a) { h += "<li data-i" + row() + "><time>" + a[0] + '</time><i class="d ' + a[1] + '"></i>' + a[2] + "</li>"; });
      h += "</ul>";
    });
    box.innerHTML = h + "</div>";
  }

  // ---- the switcher under the ground
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[role=tab]"));
  var typing = 0;
  each("[data-i]", function (el) { if (el.getAttribute("data-i")) el.style.setProperty("--i", el.getAttribute("data-i")); });
  each(".tc", function (el, n) { el.style.setProperty("--n", n); });
  each("[data-type]", function (el) { el.setAttribute("data-full", el.textContent); });

  // ---- 02: an agent's session, played step by step: the request is typed, each call waits and then shows what
  // came back, the answer is written out word by word
  var termRun = 0;
  // each word of an answer in its own span, marked facts kept, so the answer can be written out
  function words(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (ch) {
      if (ch.nodeType !== 3) { words(ch); return; }
      var frag = document.createDocumentFragment();
      ch.textContent.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(" ")); return; }
        var s = document.createElement("span"); s.className = "tk"; s.textContent = part; frag.appendChild(s);
      });
      node.replaceChild(frag, ch);
    });
  }
  function term(pane) {
    var body = pane.querySelector(".tl"), q = body.querySelector(".tl-q"), steps = Array.prototype.slice.call(body.querySelectorAll(".tstep"));
    var mine = ++termRun, full = q.getAttribute("data-full") || q.textContent;
    q.setAttribute("data-full", full);
    steps.forEach(function (st) {
      var sp = st.getAttribute("data-st") === "say" ? st.querySelector("span") : null;
      if (sp) { if (!sp.querySelector(".tk")) words(sp); Array.prototype.forEach.call(sp.querySelectorAll(".tk"), function (t) { t.classList.remove("off"); }); }
      st.classList.remove("off", "busy");
    });
    q.textContent = full; q.classList.remove("caret"); body.classList.remove("running"); body.classList.add("fin");
    if (calm) return;
    var wait = function (ms) { return new Promise(function (ok) { setTimeout(function () { if (mine === termRun) ok(); }, ms); }); };
    steps.forEach(function (st) { st.classList.add("off"); });
    body.classList.remove("fin");
    q.textContent = ""; q.classList.add("caret");
    (async function () {
      await wait(500);
      for (var n = 1; n <= full.length; n++) { q.textContent = full.slice(0, n); await wait(38 + (n * 37 % 30)); }
      await wait(420);
      q.classList.remove("caret"); body.classList.add("running");
      for (var k = 0; k < steps.length; k++) {
        var st = steps[k], kind = st.getAttribute("data-st");
        await wait(380);
        if (kind === "say") {
          var tks = Array.prototype.slice.call(st.querySelectorAll(".tk"));
          tks.forEach(function (t) { t.classList.add("off"); }); st.classList.remove("off");
          for (var w = 0; w < tks.length; w++) { tks[w].classList.remove("off"); await wait(46); }
        } else {
          st.classList.remove("off"); st.classList.add("busy");
          await wait(+kind);
          st.classList.remove("busy");
        }
      }
      await wait(300);
      body.classList.remove("running"); body.classList.add("fin");
      if (typeof termDone === "function") termDone(pane);
    })();
  }
  if ($("twAgain")) $("twAgain").addEventListener("click", function () { var p = document.querySelector("#tw .pane:not([hidden])"); if (p) term(p); });

  // ---- 03: the keys go down, the box comes up over the page, the question is typed, it looks in the record, then answers
  var askRun = 0;
  function askScene(pane) {
    var one = function (s) { return pane.querySelector(s); };
    var box = one(".jk-box"), keys = one(".jk-keys"), talk = one(".jk-talk"), q = one(".jk-q"), look = one(".jk-look"), a = one(".jk-a"),
      inp = one(".jk-in"), pen = one(".jk-pen"), ring = one(".jk-ring"), marks = one(".jk-marks"), chip = one(".jk-chip"), cur = one(".jk-cur");
    var withPen = !!ring, mine = ++askRun, full = inp.getAttribute("data-full"), first = inp.getAttribute("data-first") || inp.getAttribute("data-ph");
    inp.setAttribute("data-first", first);
    if (!a.querySelector(".tk")) words(a);
    var tks = Array.prototype.slice.call(a.querySelectorAll(".tk"));
    // as it ends: asked and answered
    [box, talk, a, marks, chip, ring].forEach(function (el) { if (el) el.classList.remove("off", "draw"); });
    if (cur) cur.classList.add("off"); if (ring) ring.lastElementChild.setAttribute("points", "");
    look.classList.add("off"); keys.classList.remove("on", "down"); box.classList.remove("busy", "typed"); pen.classList.remove("on");
    tks.forEach(function (t) { t.classList.remove("off"); });
    q.textContent = full; inp.textContent = ""; inp.classList.remove("caret"); inp.setAttribute("data-ph", inp.getAttribute("data-next"));
    if (calm) return;
    var wait = function (ms) { return new Promise(function (ok) { setTimeout(function () { if (mine === askRun) ok(); }, ms); }); };
    [box, talk, marks, chip, ring].forEach(function (el) { if (el) el.classList.add("off"); });
    inp.setAttribute("data-ph", first);
    // the pointer: where it is, measured inside the scene
    var at = function (x, y) { cur.style.transform = "translate(" + x + "px," + y + "px)"; };
    var mid = function (el, fx, fy) { var r = el.getBoundingClientRect(), s = pane.getBoundingClientRect(); return [r.left - s.left + r.width * fx, r.top - s.top + r.height * fy]; };
    var draw = function (ms) {
      var path = ring.firstElementChild, line = ring.lastElementChild, len = path.getTotalLength(), t0 = performance.now(), pts = "";
      return new Promise(function (ok) {
        (function step(now) {
          if (mine !== askRun) return;
          var t = Math.min(1, (now - t0) / ms), k = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
          var pt = path.getPointAtLength(k * len), m = ring.getScreenCTM(), s = pane.getBoundingClientRect();
          pts += pt.x.toFixed(1) + "," + pt.y.toFixed(1) + " "; line.setAttribute("points", pts);
          at(pt.x * m.a + m.e - s.left, pt.y * m.d + m.f - s.top);
          if (t < 1) requestAnimationFrame(step); else { ring.classList.remove("off"); line.setAttribute("points", ""); ok(); }
        })(t0);
      });
    };
    (async function () {
      await wait(500);
      keys.classList.add("on"); await wait(450);
      keys.classList.add("down"); await wait(260); keys.classList.remove("down");
      await wait(260);
      keys.classList.remove("on"); box.classList.remove("off");
      if (withPen) {
        await wait(500);
        var p0 = mid(pane, .42, .5), p1 = mid(pen, .5, .5);
        cur.classList.remove("glide"); at(p0[0], p0[1]); void cur.getBoundingClientRect();
        cur.classList.remove("off"); cur.classList.add("glide"); await wait(250);
        at(p1[0], p1[1]); await wait(850);
        cur.classList.add("tap"); pen.classList.add("on"); await wait(260); cur.classList.remove("tap"); await wait(450);
        var path = ring.firstElementChild, a0 = path.getPointAtLength(0), m = ring.getScreenCTM(), s = pane.getBoundingClientRect();
        at(a0.x * m.a + m.e - s.left, a0.y * m.d + m.f - s.top); await wait(900);
        cur.classList.remove("glide");
        await draw(1500);
        chip.classList.remove("off"); await wait(350);
        var p2 = mid(inp, .12, .5); cur.classList.add("glide"); at(p2[0], p2[1]); await wait(800);
        cur.classList.add("off"); await wait(200);
      } else await wait(700);
      inp.classList.add("caret");
      for (var n = 1; n <= full.length; n++) { inp.textContent = full.slice(0, n); if (n === 1) box.classList.add("typed"); await wait(34 + (n * 37 % 28)); }
      await wait(450);
      inp.textContent = ""; inp.classList.remove("caret"); inp.setAttribute("data-ph", inp.getAttribute("data-next")); box.classList.remove("typed"); pen.classList.remove("on");
      a.classList.add("off"); tks.forEach(function (t) { t.classList.add("off"); });
      talk.classList.remove("off"); if (marks) marks.classList.remove("off"); look.classList.remove("off"); box.classList.add("busy");
      await wait(1900);
      look.classList.add("off"); a.classList.remove("off");
      for (var w = 0; w < tks.length; w++) { tks[w].classList.remove("off"); await wait(48); }
      box.classList.remove("busy");
      if (typeof askDone === "function") askDone(pane);
    })();
  }
  if ($("jkAgain")) $("jkAgain").addEventListener("click", function () { var p = document.querySelector("#jk .pane:not([hidden])"); if (p) askScene(p); });

  function play(pane) {
    if (pane.querySelector(".tl")) { term(pane); return; }
    if (pane.classList.contains("jk-scene")) { askScene(pane); return; }
    var run = ++typing;
    pane.classList.remove("play");
    each("[data-type]", function (el) { el.textContent = el.getAttribute("data-full"); el.classList.remove("caret"); });
    if (calm) return;
    void pane.offsetWidth;
    pane.classList.add("play");
    each("[data-type]", function (el) {
      var full = el.getAttribute("data-full"), n = 0;
      el.textContent = ""; el.classList.add("caret");
      (function step() {
        if (run !== typing) return;
        el.textContent = full.slice(0, ++n);
        if (n < full.length) setTimeout(step, 26);
        else setTimeout(function () { if (run === typing) el.classList.remove("caret"); }, 700);
      })();
    }, pane);
  }

  // the app window is as tall as its Threads page, whichever page is showing
  function sizeWindow() {
    var b = $("p-board");
    if (!b || b.hidden || !b.offsetHeight) return;
    ["p-activity", "p-thread"].forEach(function (id) { if ($(id)) $(id).style.height = b.offsetHeight + "px"; });
  }
  sizeWindow();
  window.addEventListener("resize", sizeWindow);

  // two sets of panes: the app window (a thread opens in place of the board) and the two ways to ask
  var GROUPS = [["activity", "board", "thread"], ["cc", "cx", "pi", "hm"], ["ask", "pen"]];
  function go(name, focus) {
    var group = GROUPS.filter(function (g) { return g.indexOf(name) > -1; })[0];
    if (!group || !$("p-" + name)) return;
    var lit = name === "thread" ? "board" : name;
    sizeWindow();
    // the others go first: with two open at once the page is taller for a moment, and the browser scrolls to make up for it
    group.forEach(function (n) { if (n !== name && $("p-" + n)) $("p-" + n).hidden = true; });
    group.forEach(function (n) {
      var pane = $("p-" + n), tab = $("t-" + n), on = n === lit;
      if (pane && n === name) { pane.hidden = false; pane.scrollTop = 0; play(pane); }
      if (!tab) return;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
      if (on && focus) tab.focus();
      if (on && tab.parentNode.scrollWidth > tab.parentNode.clientWidth) tab.parentNode.scrollLeft = tab.offsetLeft - 40;
      if (on && tab.classList.contains("deck-card")) { if ($("twWho")) $("twWho").textContent = tab.querySelector("b").textContent; }
    });
  }

  // ---- 02: the cards: a light follows the pointer inside a card; a touch stops the turn-taking
  var deckCards = Array.prototype.slice.call(document.querySelectorAll(".deck-card"));
  var deckHands = false, deckTimer = 0;
  deckCards.forEach(function (card) {
    card.addEventListener("pointerenter", function () { deckHands = true; clearTimeout(deckTimer); });
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left).toFixed(0) + "px"); card.style.setProperty("--my", (e.clientY - r.top).toFixed(0) + "px");
    });
    card.addEventListener("focus", function () { deckHands = true; clearTimeout(deckTimer); });
  });
  if ($("tw")) $("tw").addEventListener("pointerdown", function () { deckHands = true; clearTimeout(deckTimer); });
  // left alone, the next agent's session plays when one ends
  function termDone(pane) {
    if (deckHands || calm || !deckCards.length || !pane.id) return;
    clearTimeout(deckTimer);
    deckTimer = setTimeout(function () {
      if (deckHands || pane.hidden) return;
      var box = $("tw").getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      var names = GROUPS[1], n = names.indexOf(pane.id.slice(2));
      go(names[(n + 1) % names.length]);
    }, 4200);
  }
  // 03, left alone: Ask and Circle it take turns. Any press inside the demo, or on the words that point at it, ends that
  var jkHands = false, jkTimer = 0;
  var jkMine = function () { jkHands = true; clearTimeout(jkTimer); };
  if ($("jk")) { $("jk").addEventListener("pointerdown", jkMine); $("jk").addEventListener("keydown", jkMine); }
  each("[data-press]", function (el) { el.addEventListener("click", jkMine); });
  function askDone(pane) {
    if (jkHands || calm || !pane.id) return;
    clearTimeout(jkTimer);
    jkTimer = setTimeout(function () {
      if (jkHands || pane.hidden) return;
      var box = $("jk").getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      var names = GROUPS[2], n = names.indexOf(pane.id.slice(2));
      go(names[(n + 1) % names.length]);
    }, 4600);
  }
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () { go(tab.id.slice(2)); });
    tab.addEventListener("keydown", function (e) {
      var row = tabs.filter(function (x) { return x.parentNode === tab.parentNode; }), n = row.indexOf(tab);
      var to = e.key === "ArrowRight" ? n + 1 : e.key === "ArrowLeft" ? n - 1 : e.key === "Home" ? 0 : e.key === "End" ? row.length - 1 : null;
      if (to === null) return;
      e.preventDefault();
      go(row[(to + row.length) % row.length].id.slice(2), true);
    });
  });

  // ---- the Activity page, laid out as in the app: the day's timeline, its numbers, one card per sitting, and a summary
  (function () {
    var box = $("act");
    if (!box) return;
    var C = { Chrome: "#4C8DF6", Mail: "#3BA0F2", Messages: "#3BC55E" };
    var DAY = [
      { n: 1, from: "09:12", to: "09:44", len: "32 m", apps: ["Mail", "Chrome"], title: "Shared shuttle, MIA to South Beach · Private car, MIA", th: [["miami", "go"]], shots: ["mail", "list", "table"], h: 96,
        lines: [["09:12", "Opened the message “Your flight to Miami” in Mail"], ["09:31", "Typed “miami airport shuttle south beach” into the address bar, then Enter"],
          ["09:33", "Opened “Shared shuttle, MIA to South Beach” by link"], ["09:40", "Went back to the tab “Shared shuttle”, stayed 41 s, then closed it"]] },
      { away: "4 h 4 m", span: "09:44 – 13:48" },
      { n: 2, from: "13:48", to: "14:10", len: "22 m", apps: ["Chrome"], title: "Renew a passport · Passport photo rules", th: [["passport", "go"]], shots: ["list", "form"], h: 70,
        lines: [["13:48", "Opened “Passport photo rules” by search"], ["13:55", "Typed in 9 fields of the form “Renew a passport”"], ["14:10", "Left the page at the step “Upload a photo”"]] },
      { away: "1 h 55 m", span: "14:10 – 16:05" },
      { n: 3, from: "16:05", to: "16:30", len: "25 m", apps: ["Chrome", "Messages"], title: "Plumbers near you · Messages", th: [["tap", "go"]], shots: ["list", "chat"], h: 78,
        lines: [["16:05", "Opened “Plumbers near you” by search"], ["16:18", "Sent “Hi, my kitchen tap is leaking. Could you take a look this week?” in Messages"], ["16:30", "Sent 3 photos"]] }
    ];
    // a small drawing in place of each kept screen
    var bar = function (x, y, w, hh, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + hh + '" rx="1.5" fill="' + c + '"/>'; };
    var shot = function (kind) {
      var g = '<rect width="132" height="84" fill="#F5F6F8"/>' + bar(0, 0, 132, 9, "#E2E4E9") + bar(30, 2.5, 62, 4, "#fff"), n;
      if (kind === "list") for (n = 0; n < 4; n++) g += bar(12, 17 + n * 16, 46 + (n * 17) % 30, 3.5, "#4C6FD9") + bar(12, 23 + n * 16, 92 - (n * 13) % 28, 2.5, "#B9BEC8");
      if (kind === "table") { g += bar(12, 16, 66, 5, "#2B2F38"); for (n = 0; n < 3; n++) g += bar(12, 30 + n * 14, 108, .6, "#D5D8DE") + bar(12, 35 + n * 14, 22, 3, "#8A9099") + bar(52, 35 + n * 14, 14, 3, "#8A9099") + bar(104, 35 + n * 14, 16, 3, "#2B2F38"); }
      if (kind === "form") { g += bar(12, 16, 50, 5, "#2B2F38"); for (n = 0; n < 3; n++) g += bar(12, 28 + n * 15, 24, 2.5, "#8A9099") + '<rect x="12" y="' + (33 + n * 15) + '" width="' + (n === 2 ? 50 : 96) + '" height="7" rx="2" fill="#fff" stroke="#C9CDD5" stroke-width=".7"/>'; g += bar(92, 68, 28, 8, "#4C6FD9"); }
      if (kind === "mail") { g += bar(0, 9, 36, 75, "#E9EBEF"); for (n = 0; n < 4; n++) g += bar(5, 16 + n * 11, 24, 2.5, "#A5ABB6"); g += bar(44, 17, 56, 4.5, "#2B2F38"); for (n = 0; n < 5; n++) g += bar(44, 29 + n * 8, 78 - (n * 19) % 32, 2.5, "#B9BEC8"); }
      if (kind === "chat") { g += '<rect x="58" y="18" width="62" height="13" rx="6" fill="#3BC55E"/><rect x="12" y="37" width="52" height="11" rx="5.5" fill="#DDE0E6"/><rect x="74" y="54" width="46" height="20" rx="5" fill="#3BC55E" opacity=".75"/>'; }
      return '<span class="av-shot"><svg viewBox="0 0 132 84" preserveAspectRatio="xMidYMid slice">' + g + "</svg></span>";
    };
    var chip = function (a) { return '<span class="av-chip"><i style="background:' + C[a] + '"></i>' + a + "</span>"; };
    var i = 0, left = "", mid = "";
    DAY.forEach(function (s) {
      if (s.away) {
        left += '<p class="av-gap"><span>away ' + s.away + "</span></p>";
        mid += '<p class="av-away"><i></i>Away ' + s.away + " · " + s.span + "<b></b></p>";
        return;
      }
      left += '<p class="av-shead"><em>' + s.n + "</em><b>" + s.from + "</b>" + s.len + '</p><div class="av-bands" style="height:' + s.h + 'px">' +
        s.apps.map(function (a, k) { return '<span style="--c:' + C[a] + ";flex:" + (k ? 2 : s.apps.length > 1 ? 1 : 1) + '">' + a + "</span>"; }).join("") + "</div>";
      mid += '<div class="av-card" data-i style="--i:' + (i++) + '"><p class="av-head"><em>' + s.n + '</em><span class="av-mono">' + s.from + " – " + s.to + " · " + s.len + "</span>" + s.apps.map(chip).join("") +
        '<span class="av-replay"><svg viewBox="0 0 10 10"><path d="M2.5 1.5 8 5 2.5 8.5Z"/></svg>Replay</span></p><h4>' + s.title + '</h4><p class="av-threads">Threads' +
        s.th.map(function (t) { return '<button type="button" class="av-tchip" data-thread="' + t[0] + '"><svg><use href="#i-' + t[1] + '"/></svg><span>' + THREADS[t[0]].title + "</span></button>"; }).join("") +
        '</p><div class="av-body"><div class="av-shots">' + s.shots.map(shot).join("") + '</div><ul class="av-lines">' +
        s.lines.map(function (l) { return "<li><time>" + l[0] + "</time>" + l[1] + "</li>"; }).join("") + "</ul></div></div>";
    });
    var stat = function (a, b, c) { return "<div><span>" + a + "</span><b>" + b + "</b><small>" + c + "</small></div>"; };
    var app = function (a, t, w) { return '<div class="av-app"><p><i style="background:' + C[a] + '">' + a.charAt(0) + "</i>" + a + "<span>" + t + '</span></p><b><i style="width:' + w + "%;background:" + C[a] + '"></i></b></div>'; };
    var page = function (c, t, m) { return '<p class="av-page"><i style="background:' + c + '"></i><span>' + t + "</span><em>" + m + "</em></p>"; };
    box.innerHTML = '<div class="av-left"><p class="av-h">Timeline</p><p class="av-cap">3 sessions at the computer</p>' + left + "</div>" +
      '<div class="av-mid"><div class="av-stats">' + stat("At the computer", "1 h 19 m", "09:12 to 16:30") + stat("Away", "5 h 59 m", "2 times between") + stat("Actions", "142", "about 108 an hour") +
      stat("Screenshots", "61", "38 repeats skipped") + stat("Stored on this Mac", "9 MB", "8 MB screenshots") + "</div>" + mid + "</div>" +
      '<div class="av-right"><div class="av-sum"><p class="av-h">Summary</p><p class="av-cap">Across all 3 sessions</p></div><div class="av-sum"><p class="av-h2">Apps</p>' +
      app("Chrome", "58 m", 100) + app("Messages", "12 m", 21) + app("Mail", "9 m", 15) + '</div><div class="av-sum av-pages"><p class="av-h2">Pages and windows</p>' +
      page(C.Chrome, "Shared shuttle, MIA to South Beach", "14 m") + page(C.Chrome, "Renew a passport", "13 m") + page(C.Messages, "Messages", "12 m") + page(C.Mail, "Your flight to Miami", "9 m") +
      page(C.Chrome, "Passport photo rules", "6 m") + page(C.Chrome, "Plumbers near you", "5 m") + page(C.Chrome, "Private car, MIA", "4 m") +
      '</div><div class="av-sum"><p class="av-h2">Typed and sent</p><p class="av-said">“Hi, my kitchen tap is leaking. Could you take a look this week?”<small>16:18 · Messages</small></p>' +
      '<p class="av-said">“miami airport shuttle south beach”<small>09:31 · Chrome</small></p></div></div>';
  })();

  // ---- the words in the two notes under the window point at the part of the window they speak of
  (function () {
    var lit = [];
    var clear = function () { lit.forEach(function (el) { el.classList.remove("hit"); }); lit = []; each(".kw.on", function (el) { el.classList.remove("on"); }); };
    var show = function (term) {
      // a word may point at one control instead (the "Circle it" tab): light it, and a click presses it
      var press = $(term.getAttribute("data-press") || "");
      if (press) { clear(); press.classList.add("hit"); lit = [press]; term.classList.add("on"); return; }
      var tab = term.getAttribute("data-tab"), pane = $("p-" + tab), win = term.closest(".hows").previousElementSibling;
      clear();
      if (pane && pane.hidden) go(tab);
      lit = Array.prototype.slice.call((pane && win.contains(pane) ? pane : win).querySelectorAll(term.getAttribute("data-hit")));
      lit.forEach(function (el) { el.classList.add("hit"); });
      term.classList.add("on");
      // the window may be scrolled past: bring the lit part into view inside the window only
      if (pane && lit[0] && pane.scrollHeight > pane.clientHeight) pane.scrollTop = Math.max(0, lit[0].getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop - 150);
    };
    each(".kw", function (term) {
      term.addEventListener("mouseenter", function () { show(term); });
      term.addEventListener("focus", function () { show(term); });
      term.addEventListener("click", function () { var press = $(term.getAttribute("data-press") || ""); if (press) press.click(); show(term); });
      term.addEventListener("mouseleave", clear);
      term.addEventListener("blur", clear);
    });
  })();

  document.addEventListener("click", function (e) {
    if (!e.target.closest) return;
    var card = e.target.closest("[data-thread]");
    if (card) { drawThread(card.getAttribute("data-thread")); go("thread"); return; }
    var to = e.target.closest("[data-go]");
    if (to) go(to.getAttribute("data-go"));
  });

  // ---- the acorns on the first tape
  each(".tape.a span", function (el) {
    el.insertAdjacentHTML("afterbegin", '<svg viewBox="0 0 40 50"><use href="#ac"/></svg>');
  });

  // ---- things that come in when they are scrolled to
  var board = $("p-board");
  if (!calm && "IntersectionObserver" in window) {
    var seenOnce = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        seenOnce.unobserve(e.target);
        if (e.target === board) play(board); else e.target.classList.add("in");
      });
    }, { threshold: 0.18 });
    each("[data-reveal], .install", function (el) { seenOnce.observe(el); });
    if (board) seenOnce.observe(board);
  } else {
    each("[data-reveal], .install", function (el) { el.classList.add("in"); });
  }

  // ---- the top bar changes once the ground has come up; the big numerals drift
  var nav = $("nav"), hero = $("top"), nums = Array.prototype.slice.call(document.querySelectorAll(".no"));
  var heroIn = hero ? hero.querySelector(".hero-in") : null, waiting = false;
  var prog = $("prog"), poster = $("poster"), ghost = $("ghost");
  var p1 = poster ? poster.querySelector(".p1") : null, p2 = poster ? poster.querySelector(".p2") : null;
  var loose = poster ? Array.prototype.slice.call(poster.querySelectorAll(".pa")) : [];
  // the poster's background: rows of the same words, in outline
  if (ghost) {
    var words = ["squirreled away", "dug up", "stashed", "for later"], rowsHtml = "";
    for (var gi = 0; gi < 7; gi++) {
      var line = "";
      for (var gj = 0; gj < 8; gj++) line += words[(gi + gj) % words.length] + " · ";
      rowsHtml += "<p>" + line + "</p>";
    }
    ghost.innerHTML = rowsHtml;
  }
  var ghostRows = ghost ? Array.prototype.slice.call(ghost.children) : [];
  function onScroll() {
    waiting = false;
    var y = window.scrollY, h = hero ? hero.offsetHeight : 0;
    if (nav) { nav.classList.toggle("moved", y > 8); nav.classList.toggle("stuck", y > h - 110); }
    if (prog) prog.style.transform = "scaleX(" + Math.min(1, y / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)).toFixed(4) + ")";
    if (reduced) return;
    if (poster) {
      var pr = poster.getBoundingClientRect(), wh = window.innerHeight;
      if (pr.bottom > -80 && pr.top < wh + 80) {
        // 0 as the poster comes in at the bottom, 1 as it leaves at the top
        var p = Math.max(0, Math.min(1, (wh - pr.top) / (wh + pr.height))), side = (0.5 - p) * window.innerWidth;
        if (p1) p1.style.transform = "translateX(" + (side * 0.34).toFixed(1) + "px)";
        if (p2) p2.style.transform = "translateX(" + (side * -0.34).toFixed(1) + "px)";
        ghostRows.forEach(function (row, n) { row.style.transform = "translateX(" + ((n % 2 ? 1 : -1) * (p - 0.5) * 520 - 200).toFixed(1) + "px)"; });
        loose.forEach(function (el, n) { el.style.transform = "translateY(" + ((0.5 - p) * (n % 2 ? 180 : -120)).toFixed(1) + "px) rotate(" + ((p - 0.5) * (n % 2 ? -200 : 160) + n * 24).toFixed(1) + "deg)"; });
      }
    }
    // (only side by side: stacked, the squirrel is below the first screen and would have sunk into the ground by the time it is reached)
    if (heroIn && y < h) heroIn.style.transform = window.innerWidth >= 1200 ? "translateY(" + (y * 0.16).toFixed(1) + "px)" : "";
    var vh = window.innerHeight;
    nums.forEach(function (el) {
      var r = el.parentNode.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      el.style.transform = "translateY(" + ((r.top - vh * 0.3) * -0.1).toFixed(1) + "px)";
    });
  }
  window.addEventListener("scroll", function () { if (!waiting) { waiting = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // ---- 02 and 03: a pane's lines come in one by one the first time it is seen
  if (!calm && "IntersectionObserver" in window) {
    ["tw", "jk"].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      var io = new IntersectionObserver(function (es) {
        if (!es[es.length - 1].isIntersecting) return;
        io.disconnect();
        var pane = el.classList.contains("pane") ? el : el.querySelector(".pane:not([hidden])");
        if (pane) play(pane);
      }, { threshold: 0.4 });
      io.observe(el);
    });
  }

  // ---- the dot grids: the dots lean away from the pointer and light up under it, and a click sends a ring through them
  (function () {
    if (reduced || !window.HTMLCanvasElement || !window.requestAnimationFrame) return;
    var STEP = 13, DOT = 1.2, REACH = 104, PUSH = 26, LIFE = 1150, BAND = 38;
    var INK = "27,20,38", DEEP = "59,42,140", HOT = "240,100,42";
    var fields = [];
    dotRing = function (host, cx, cy) { fields.forEach(function (f) { if (f.host === host) f.ring(cx, cy); }); };
    window.addEventListener("scroll", function () { fields.forEach(function (f) { f.follow(); }); }, { passive: true });

    each(".dots", function (holder) {
      var host = holder.closest("section");
      var cv = document.createElement("canvas"), ctx = cv.getContext && cv.getContext("2d");
      if (!host || !ctx) return;
      // where the grid fades out, as in the stylesheet: centre x y, radii x y, full until, gone by (all in percent)
      var fade = (holder.getAttribute("data-fade") || "50 50 70 70 20 75").split(" ").map(function (v) { return parseFloat(v) / 100; });
      var LEVELS = 10, W = 0, H = 0, dpr = 1, cols = 0, rows = 0, alpha = new Float32Array(0), shades = [];
      var px = 0, py = 0, tx = 0, ty = 0, lastX = 0, lastY = 0, power = 0, want = 0, rings = [], raf = 0, last = 0;

      function size() {
        var w = holder.clientWidth, h = holder.clientHeight;
        if (!w || !h || (w === W && h === H)) return;
        W = w; H = h;
        dpr = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(5e6 / (W * H)));   // a very large screen gets a coarser canvas, not a heavier one
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        cols = Math.ceil(W / STEP); rows = Math.ceil(H / STEP); alpha = new Float32Array(cols * rows);
        shades = []; for (var q = 0; q <= LEVELS; q++) shades.push([]);
        for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
          var x = c * STEP + STEP / 2, y = r * STEP + STEP / 2;
          var t = Math.sqrt(Math.pow((x / W - fade[0]) / fade[2], 2) + Math.pow((y / H - fade[1]) / fade[3], 2));
          var level = Math.round(LEVELS * (t <= fade[4] ? 1 : t >= fade[5] ? 0 : (fade[5] - t) / (fade[5] - fade[4])));
          alpha[r * cols + c] = 0.16 * level / LEVELS;
          if (level) shades[level].push(c, r);
        }
        draw(performance.now());
      }

      function dot(x, y, r, color, a) {
        ctx.fillStyle = "rgba(" + color + "," + a.toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
      }

      function draw(now) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        var c, r, x, y, dx, dy, d, k, lens = power > 0.01, c0 = 0, c1 = -1, r0 = 0, r1 = -1;
        if (lens) {
          c0 = Math.max(0, Math.floor((px - REACH) / STEP)); c1 = Math.min(cols - 1, Math.floor((px + REACH) / STEP));
          r0 = Math.max(0, Math.floor((py - REACH) / STEP)); r1 = Math.min(rows - 1, Math.floor((py + REACH) / STEP));
        }
        // the resting grid, one fill per shade; the dots around the pointer are left out and drawn one by one below
        for (var q = 1; q <= LEVELS; q++) {
          var list = shades[q];
          if (!list.length) continue;
          ctx.fillStyle = "rgba(" + INK + "," + (0.16 * q / LEVELS).toFixed(3) + ")";
          ctx.beginPath();
          for (var n = 0; n < list.length; n += 2) {
            c = list[n]; r = list[n + 1];
            if (c >= c0 && c <= c1 && r >= r0 && r <= r1) continue;
            x = c * STEP + STEP / 2; y = r * STEP + STEP / 2;
            ctx.moveTo(x + DOT, y); ctx.arc(x, y, DOT, 0, 6.2832);
          }
          ctx.fill();
        }
        if (lens) {
          for (r = r0; r <= r1; r++) for (c = c0; c <= c1; c++) {
            x = c * STEP + STEP / 2; y = r * STEP + STEP / 2;
            dx = x - px; dy = y - py; d = Math.sqrt(dx * dx + dy * dy) || 0.01;
            var a0 = alpha[r * cols + c];
            if (d >= REACH) { if (a0 >= 0.006) dot(x, y, DOT, INK, a0); continue; }
            k = 1 - d / REACH;
            var lift = Math.pow(k, 1.25) * power, out = PUSH * k * k * power;
            dot(x + dx / d * out, y + dy / d * out, DOT * (1 + 1.5 * lift), lift > 0.06 ? DEEP : INK, a0 + (0.3 + 2 * a0 - a0) * lift);   // softer where the grid has faded out, so text stays easy to read
          }
        }
        for (var i = 0; i < rings.length; i++) {
          var g = rings[i], age = (now - g.t) / LIFE;
          if (age < 0 || age >= 1) continue;
          var rad = 14 + 560 * (1 - Math.pow(1 - age, 2.2)), dim = 1 - age;
          var a1 = Math.max(0, Math.floor((g.x - rad - BAND) / STEP)), a2 = Math.min(cols - 1, Math.floor((g.x + rad + BAND) / STEP));
          var b1 = Math.max(0, Math.floor((g.y - rad - BAND) / STEP)), b2 = Math.min(rows - 1, Math.floor((g.y + rad + BAND) / STEP));
          for (r = b1; r <= b2; r++) for (c = a1; c <= a2; c++) {
            x = c * STEP + STEP / 2; y = r * STEP + STEP / 2;
            dx = x - g.x; dy = y - g.y; d = Math.sqrt(dx * dx + dy * dy);
            k = 1 - Math.abs(d - rad) / BAND;
            if (k <= 0) continue;
            k *= dim;
            dot(x, y, DOT * (1 + 1.7 * k), HOT, Math.min(1, 0.1 + 0.9 * k));
          }
        }
      }

      function frame(now) {
        raf = 0;
        var dt = Math.min(60, now - last) / 1000; last = now;
        power += (want - power) * Math.min(1, dt * 8);
        px += (tx - px) * Math.min(1, dt * 16); py += (ty - py) * Math.min(1, dt * 16);
        rings = rings.filter(function (g) { return now - g.t < LIFE; });
        draw(now);
        var settled = Math.abs(want - power) < 0.01 && Math.abs(tx - px) < 0.3 && Math.abs(ty - py) < 0.3;
        if (settled) power = want;
        if (!settled || rings.length) kick(); else if (!want) draw(now);
      }
      function kick() { if (!raf) { last = last || performance.now(); raf = requestAnimationFrame(frame); } }
      function wake() { last = performance.now(); kick(); }
      function place(cx, cy) { var b = cv.getBoundingClientRect(); return [cx - b.left, cy - b.top]; }

      host.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        lastX = e.clientX; lastY = e.clientY;
        var p = place(lastX, lastY); tx = p[0]; ty = p[1];
        if (!want && power < 0.02) { px = tx; py = ty; }
        want = 1; if (!raf) wake();
      });
      host.addEventListener("pointerleave", function () { want = 0; if (!raf) wake(); });
      // a mouse press rings at once; a finger rings only on a tap, so scrolling past does not set it off
      var finger = false;
      host.addEventListener("pointerdown", function (e) { finger = e.pointerType === "touch"; if (!finger) ring(e.clientX, e.clientY); });
      host.addEventListener("click", function (e) { if (finger) ring(e.clientX, e.clientY); });
      function ring(cx, cy) {
        var p = place(cx, cy);
        if (rings.length > 5) rings.shift();
        rings.push({ x: p[0], y: p[1], t: performance.now() });
        if (!raf) wake();
      }

      holder.appendChild(cv); holder.classList.add("live");
      size();
      if (window.ResizeObserver) new ResizeObserver(size).observe(holder); else window.addEventListener("resize", size);
      fields.push({ host: host, ring: ring, follow: function () {
        if (!want) return;
        var p = place(lastX, lastY); tx = p[0]; ty = p[1]; if (!raf) wake();
      } });
    });
  })();

  // ---- for pictures of the page: ?pane=ask opens a view, ?thread=gift a thread, ?y=600 scrolls there
  if (query.has("thread")) { drawThread(query.get("thread")); go("thread"); }
  else if (query.has("pane")) go(query.get("pane"));
  if (query.has("y")) { root.style.scrollBehavior = "auto"; window.scrollTo(0, parseInt(query.get("y"), 10) || 0); onScroll(); }
})();
