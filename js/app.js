/* =====================================================================
   Reihenfolge: wichtig oder egal? — Interaktive Logik
   Hero-Demo, Tausch-Labor (6 Szenarien), Zusammenklapp-Labor (4 Presets),
   Übungsbereich (12 Aufgaben mit Locking, Nochmal-versuchen & localStorage)
   ===================================================================== */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var store = {
    get: function (k, d) {
      try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }
      catch (e) { return d; }
    },
    set: function (k, v) {
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    }
  };

  /* ---------- Einheitliches KaTeX-Rendering mit aria-label ---------- */
  function tex(el, src, display, ariaLabel) {
    if (!el) return;
    if (ariaLabel) el.setAttribute("aria-label", ariaLabel);
    if (window.katex) {
      try {
        window.katex.render(src, el, { displayMode: !!display, throwOnError: false });
        return;
      } catch (e) {}
    }
    el.textContent = src;
    el.classList.add("tex-fallback");
  }

  function renderAll(root) {
    $$("[data-tex]", root).forEach(function (el) {
      tex(el, el.getAttribute("data-tex"), el.hasAttribute("data-display"), el.getAttribute("aria-label"));
    });
  }

  /* ---------- Dezenter Toast ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $("#toast"); if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }

  /* ---------- Verspielte Antwort-Gags (Konfetti + YIppie / Alufolien-Ballon / 12er-Finale) ---------- */
  var activeGagEl = null;
  var activeGagTimer = null;
  var finaleTimers = [];

  function clearGag() {
    clearTimeout(activeGagTimer);
    while (finaleTimers.length) clearTimeout(finaleTimers.pop());
    if (activeGagEl && activeGagEl.parentNode) activeGagEl.parentNode.removeChild(activeGagEl);
    activeGagEl = null;
  }

  function burstConfetti(big) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var c = document.createElement("canvas");
    c.className = "confetti";
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth;
    var h = window.innerHeight;
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    document.body.appendChild(c);
    var ctx = c.getContext("2d");
    ctx.scale(dpr, dpr);

    var cols = ["#FF4D6D", "#FF9F1C", "#FACC15", "#2EC4B6", "#3A86FF", "#8338EC", "#22C55E", "#EC4899"];
    var count = big ? 140 : 85;
    var ps = [];
    for (var i = 0; i < count; i++) {
      var fromSide = i % 3 !== 0;
      var startX = fromSide ? (i % 2 === 0 ? w * 0.15 : w * 0.85) : w * (0.25 + Math.random() * 0.5);
      var spreadVx = fromSide ? (i % 2 === 0 ? 3 + Math.random() * 9 : -3 - Math.random() * 9) : (Math.random() - 0.5) * 13;
      ps.push({
        x: startX + (Math.random() - 0.5) * 40,
        y: h * (0.42 + Math.random() * 0.22),
        vx: spreadVx,
        vy: -7 - Math.random() * (big ? 11 : 8.5),
        sz: 5 + Math.random() * 6.5,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.28,
        shape: i % 5 === 0 ? "circle" : (i % 4 === 0 ? "ribbon" : "rect"),
        col: cols[i % cols.length]
      });
    }

    var frame = 0;
    var maxFrames = big ? 130 : 100;
    function tick() {
      ctx.clearRect(0, 0, w, h);
      var alpha = frame > maxFrames - 24 ? Math.max(0, (maxFrames - frame) / 24) : 1;
      ctx.globalAlpha = alpha;
      for (var j = 0; j < ps.length; j++) {
        var p = ps[j];
        p.x += p.vx;
        p.vx *= 0.988;
        p.y += p.vy;
        p.vy += 0.30;
        p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.sz * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "ribbon") {
          ctx.fillRect(-p.sz * 0.75, -p.sz * 0.22, p.sz * 1.5, p.sz * 0.44);
        } else {
          ctx.fillRect(-p.sz / 2, -p.sz * 0.34, p.sz, p.sz * 0.68);
        }
        ctx.restore();
      }
      if (++frame < maxFrames) requestAnimationFrame(tick);
      else if (c.parentNode) c.parentNode.removeChild(c);
    }
    requestAnimationFrame(tick);
  }

  function showYippieGag() {
    clearGag();
    var stage = document.createElement("div");
    stage.className = "gag-stage";
    stage.setAttribute("aria-hidden", "true");

    var chars = "YIppie".split("");
    var palette = ["#FF4D6D", "#FF9F1C", "#EAB308", "#22C55E", "#06B6D4", "#6366F1"];
    var tilts = [-8, 6, -5, 7, -6, 9];
    var lettersHtml = chars.map(function (ch, idx) {
      return '<span class="yippie-ch" style="--yc:' + palette[idx % palette.length] +
        ";--yd:" + (idx * 42) + "ms;--yr:" + tilts[idx % tilts.length] + 'deg">' + ch + "</span>";
    }).join("");

    var starSvg = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.5 14.9 9.1 22.5 12 14.9 14.9 12 22.5 9.1 14.9 1.5 12 9.1 9.1Z"/></svg>';
    var sparks = [
      { top: "-28px", left: "-16px", c: "#FACC15", d: "60ms" },
      { top: "-36px", left: "46%", c: "#FF4D6D", d: "180ms" },
      { top: "-22px", right: "-18px", c: "#38BDF8", d: "110ms" },
      { bottom: "-24px", left: "12%", c: "#4ADE80", d: "220ms" },
      { bottom: "-30px", right: "14%", c: "#FB923C", d: "140ms" }
    ];
    var sparksHtml = sparks.map(function (sp) {
      var pos = (sp.top ? "top:" + sp.top + ";" : "") + (sp.bottom ? "bottom:" + sp.bottom + ";" : "") +
        (sp.left ? "left:" + sp.left + ";" : "") + (sp.right ? "right:" + sp.right + ";" : "");
      return '<span class="yippie-spark" style="' + pos + "--sc:" + sp.c + ";--sd:" + sp.d + '">' + starSvg + "</span>";
    }).join("");

    stage.innerHTML = '<div class="yippie-wrap"><div class="yippie-word">' + lettersHtml + "</div>" + sparksHtml + "</div>";
    document.body.appendChild(stage);
    activeGagEl = stage;
    activeGagTimer = setTimeout(clearGag, 2050);
  }

  function showFailBalloonGag() {
    clearGag();
    var stage = document.createElement("div");
    stage.className = "gag-stage";
    stage.setAttribute("aria-hidden", "true");
    stage.innerHTML =
      '<div class="foil-balloon-wrap">' +
        '<div class="foil-balloon-sway">' +
          '<img class="foil-balloon-img" src="assets/fail-balloon.webp" alt="" decoding="async">' +
        "</div>" +
      "</div>";
    document.body.appendChild(stage);
    activeGagEl = stage;
    activeGagTimer = setTimeout(clearGag, 2850);
  }

  function launchFireworks(durationMs) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var c = document.createElement("canvas");
    c.className = "fireworks-canvas";
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth;
    var h = window.innerHeight;
    c.width = Math.round(w * dpr);
    c.height = Math.round(h * dpr);
    document.body.appendChild(c);
    var ctx = c.getContext("2d");
    ctx.scale(dpr, dpr);

    var palettes = [
      ["#FF4D6D", "#FF9F1C", "#FDE047"],
      ["#38BDF8", "#818CF8", "#E879F9"],
      ["#22C55E", "#A3E635", "#FACC15"],
      ["#FB7185", "#F97316", "#FEF08A"],
      ["#2DD4BF", "#3B82F6", "#F472B6"]
    ];
    var rockets = [];
    var sparks = [];

    function spawnRocket(txFrac, tyFrac, palIdx) {
      var startX = w * (0.18 + Math.random() * 0.64);
      var targetX = w * txFrac;
      var targetY = h * tyFrac;
      var steps = 28 + Math.floor(Math.random() * 10);
      rockets.push({
        x: startX, y: h + 12,
        vx: (targetX - startX) / steps,
        vy: (targetY - (h + 12)) / steps,
        t: 0, maxT: steps,
        pal: palettes[palIdx % palettes.length]
      });
    }

    function explode(x, y, pal) {
      var n = 44;
      for (var i = 0; i < n; i++) {
        var ang = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.16;
        var spd = 2.4 + Math.random() * 5.2;
        sparks.push({
          x: x, y: y, px: x, py: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 44 + Math.floor(Math.random() * 24),
          maxLife: 68,
          col: pal[i % pal.length],
          sz: 2.2 + Math.random() * 2.1
        });
      }
      /* Innerer Glitzer-Ring */
      for (var k = 0; k < 16; k++) {
        var a2 = (Math.PI * 2 * k) / 16;
        var s2 = 1.4 + Math.random() * 1.4;
        sparks.push({
          x: x, y: y, px: x, py: y,
          vx: Math.cos(a2) * s2,
          vy: Math.sin(a2) * s2,
          life: 36 + Math.floor(Math.random() * 16),
          maxLife: 52,
          col: "#FFFFFF",
          sz: 1.9
        });
      }
    }

    var schedule = [
      [80, 0.22, 0.24, 0],
      [260, 0.78, 0.22, 1],
      [620, 0.50, 0.18, 2],
      [1150, 0.18, 0.34, 3],
      [1550, 0.82, 0.32, 4],
      [2150, 0.34, 0.20, 0],
      [2650, 0.68, 0.24, 1],
      [3300, 0.24, 0.26, 2],
      [3800, 0.76, 0.22, 3]
    ];
    schedule.forEach(function (item) {
      finaleTimers.push(setTimeout(function () {
        spawnRocket(item[1], item[2], item[3]);
      }, item[0]));
    });

    var startTime = performance.now();
    function tick(now) {
      ctx.clearRect(0, 0, w, h);

      for (var r = rockets.length - 1; r >= 0; r--) {
        var rk = rockets[r];
        var ox = rk.x, oy = rk.y;
        rk.x += rk.vx;
        rk.y += rk.vy;
        rk.t++;
        ctx.strokeStyle = rk.pal[0];
        ctx.lineWidth = 3;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(rk.x, rk.y);
        ctx.stroke();
        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(rk.x, rk.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        if (rk.t >= rk.maxT) {
          explode(rk.x, rk.y, rk.pal);
          rockets.splice(r, 1);
        }
      }

      for (var s = sparks.length - 1; s >= 0; s--) {
        var sp = sparks[s];
        sp.px = sp.x;
        sp.py = sp.y;
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vx *= 0.962;
        sp.vy = sp.vy * 0.962 + 0.095;
        sp.life--;
        var alpha = Math.max(0, sp.life / sp.maxLife);
        /* Kleines Glitzern am Ende */
        if (sp.life < 16 && sp.life % 3 === 0) alpha *= 0.35;
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = sp.col;
        ctx.lineWidth = sp.sz;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sp.px, sp.py);
        ctx.lineTo(sp.x, sp.y);
        ctx.stroke();
        if (sp.life <= 0) sparks.splice(s, 1);
      }
      ctx.globalAlpha = 1;

      if (now - startTime < durationMs || rockets.length > 0 || sparks.length > 0) {
        requestAnimationFrame(tick);
      } else if (c.parentNode) {
        c.parentNode.removeChild(c);
      }
    }
    requestAnimationFrame(tick);
  }

  function showGrandFinaleGag() {
    clearGag();

    var palette = ["#FF4D6D", "#FF9F1C", "#EAB308", "#22C55E", "#06B6D4", "#6366F1", "#EC4899", "#F97316"];
    var tilts = [-5, 4, -4, 5, -3, 4, -5, 4, -4];

    function buildLine(text, offset) {
      return text.split("").map(function (ch, idx) {
        if (ch === " ") return '<span class="finale-space" aria-hidden="true"></span>';
        var n = offset + idx;
        return '<span class="finale-ch" style="--yc:' + palette[n % palette.length] +
          ";--yd:" + (n * 55) + "ms;--yr:" + tilts[n % tilts.length] + 'deg">' + ch + "</span>";
      }).join("");
    }

    var starSvg = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.5 14.9 9.1 22.5 12 14.9 14.9 12 22.5 9.1 14.9 1.5 12 9.1 9.1Z"/></svg>';
    var sparks = [
      { top: "-26px", left: "4%", c: "#FACC15", d: "150ms" },
      { top: "-32px", right: "8%", c: "#FF4D6D", d: "320ms" },
      { bottom: "-24px", left: "14%", c: "#38BDF8", d: "460ms" },
      { bottom: "-28px", right: "12%", c: "#4ADE80", d: "260ms" }
    ];
    var sparksHtml = sparks.map(function (sp) {
      var pos = (sp.top ? "top:" + sp.top + ";" : "") + (sp.bottom ? "bottom:" + sp.bottom + ";" : "") +
        (sp.left ? "left:" + sp.left + ";" : "") + (sp.right ? "right:" + sp.right + ";" : "");
      return '<span class="yippie-spark" style="' + pos + "--sc:" + sp.c + ";--sd:" + sp.d + '">' + starSvg + "</span>";
    }).join("");

    var stage = document.createElement("div");
    stage.className = "finale-stage";
    stage.setAttribute("aria-hidden", "true");
    stage.innerHTML =
      '<div class="finale-banner">' +
        '<div class="finale-balloon finale-balloon-left">' +
          '<img src="assets/win-balloon-left.webp" alt="" decoding="async">' +
        "</div>" +
        '<div class="finale-text-box">' +
          '<div class="finale-line">' + buildLine("GOOD WORK", 0) + "</div>" +
          '<div class="finale-line finale-line-name">' + buildLine("MIKA", 4) + "</div>" +
          sparksHtml +
        "</div>" +
        '<div class="finale-balloon finale-balloon-right">' +
          '<img src="assets/win-balloon-right.webp" alt="" decoding="async">' +
        "</div>" +
      "</div>";

    document.body.appendChild(stage);
    activeGagEl = stage;

    burstConfetti(true);
    launchFireworks(5600);
    finaleTimers.push(setTimeout(function () { burstConfetti(true); }, 1500));
    finaleTimers.push(setTimeout(function () { burstConfetti(false); }, 3100));
    activeGagTimer = setTimeout(clearGag, 5850);
  }

  /* ---------- Theme (Standard Light Mode; Dark nur nach Klick) ---------- */
  function initTheme() {
    var btn = $("#theme-btn"); if (!btn) return;
    function isDark() { return document.documentElement.getAttribute("data-theme") === "dark"; }
    function sync() {
      var dark = isDark();
      btn.setAttribute("aria-pressed", dark ? "true" : "false");
      btn.setAttribute("aria-label", dark ? "Helles Design einschalten" : "Dunkles Design einschalten");
      var meta = $('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", dark ? "#111113" : "#FAF9F6");
    }
    btn.addEventListener("click", function () {
      var next = isDark() ? "light" : "dark";
      if (next === "dark") document.documentElement.setAttribute("data-theme", "dark");
      else document.documentElement.removeAttribute("data-theme");
      store.set("reihenfolge:theme", next);
      sync();
    });
    sync();
  }

  /* ---------- Inhaltsverzeichnis & Scroll-Spy ---------- */
  function initToc() {
    var btn = $("#menu-btn"), toc = $("#toc");
    if (btn && toc) {
      btn.addEventListener("click", function () {
        var open = toc.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
        btn.setAttribute("aria-label", open ? "Inhaltsverzeichnis schließen" : "Inhaltsverzeichnis öffnen");
      });
      $$("a", toc).forEach(function (a) {
        a.addEventListener("click", function () {
          toc.classList.remove("open");
          btn.setAttribute("aria-expanded", "false");
          btn.setAttribute("aria-label", "Inhaltsverzeichnis öffnen");
        });
      });
    }

    var links = {};
    $$(".toc a").forEach(function (a) { links[a.getAttribute("href").slice(1)] = a; });
    if (!("IntersectionObserver" in window)) return;
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var a = links[en.target.id]; if (!a) return;
        $$(".toc a.is-current").forEach(function (x) { x.classList.remove("is-current"); });
        a.classList.add("is-current");
      });
    }, { rootMargin: "-20% 0px -68% 0px" });
    $$("main .chapter").forEach(function (s) { obs.observe(s); });
  }

  /* ---------- Gemeinsamer Renderer für beschriftete Plätze vs. Sack ---------- */
  function renderVisual(container, cfg, swapped) {
    var items = swapped ? [cfg.items[1], cfg.items[0]].concat(cfg.items.slice(2)) : cfg.items.slice();
    var swCls = swapped ? " is-swapped" : "";
    if (cfg.important) {
      container.innerHTML = '<div class="swap-slots">' + items.map(function (it, idx) {
        return '<div class="slot-box"><span class="slot-label">' + cfg.slots[idx] + "</span>" +
          '<span class="token ' + it.cls + swCls + '">' + it.label + "</span></div>";
      }).join("") + "</div>";
    } else {
      container.innerHTML = '<div class="bag-box"><span class="bag-tag">' + cfg.bagLabel + "</span>" +
        items.map(function (it) {
          return '<span class="token ' + it.cls + swCls + '">' + it.label + "</span>";
        }).join("") + "</div>";
    }
  }

  /* ---------- Hero-Demo ---------- */
  function initHeroDemo() {
    var modes = {
      podium: {
        important: true,
        slots: ["1. Platz", "2. Platz"],
        items: [{ label: "Anna", cls: "t1" }, { label: "Ben", cls: "t2" }],
        beforeMsg: "Aktuell ist Anna auf Platz 1 und Ben auf Platz 2. Klick auf „Vertauschen“.",
        afterMsg: "<strong>Anderes Ergebnis.</strong> Jetzt hat plötzlich Ben Gold und Anna Silber. Die Reihenfolge ist <strong>wichtig</strong>."
      },
      team: {
        important: false,
        bagLabel: "2er-Team (gleiche Rolle)",
        items: [{ label: "Anna", cls: "t1" }, { label: "Ben", cls: "t2" }],
        beforeMsg: "Im Team sind Anna und Ben. Klick auf „Vertauschen“.",
        afterMsg: "<strong>Exakt dasselbe Team.</strong> Ob Anna links oder rechts steht, ändert nichts. Die Reihenfolge ist <strong>egal</strong>."
      }
    };

    var cur = "podium", swapped = false;
    function draw() {
      var m = modes[cur];
      renderVisual($("#hero-visual"), m, swapped);
      var v = $("#hero-verdict");
      v.className = "verdict" + (swapped ? (m.important ? " is-imp" : " is-eq") : "");
      v.innerHTML = swapped ? m.afterMsg : m.beforeMsg;
    }

    $$("#hero-mode button").forEach(function (b) {
      b.addEventListener("click", function () {
        cur = b.getAttribute("data-v");
        swapped = false;
        $$("#hero-mode button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        draw();
      });
    });

    $("#hero-swap").addEventListener("click", function () {
      swapped = !swapped;
      draw();
    });

    draw();
  }

  /* ---------- Abschnitt 01: Tausch-Labor (6 Beispiele, KaTeX-Ausgabe) ---------- */
  function initTauschLab() {
    var SCENES = [
      {
        btn: "Ämter (Dekan)", important: true,
        prompt: "Aus den Professoren werden Dekan, Prodekan und Studiendekan gewählt.",
        slots: ["Dekan", "Prodekan", "Studiendekan"],
        items: [{ label: "Müller", cls: "t1" }, { label: "Maier", cls: "t2" }, { label: "Klein", cls: "t3" }],
        aTex: "(\\text{Müller},\\, \\text{Maier},\\, \\text{Klein})",
        bTex: "(\\text{Maier},\\, \\text{Müller},\\, \\text{Klein})",
        aAria: "Geordnetes Tripel Müller, Maier, Klein",
        bAria: "Geordnetes Tripel Maier, Müller, Klein",
        why: "Jeder Platz hat ein eigenes Amt. Tauschst du Müller und Maier, hat plötzlich jemand anderes das Dekan-Amt. Das ist ein <strong>anderes Ergebnis</strong>, die Reihenfolge ist also <strong>wichtig</strong>."
      },
      {
        btn: "Planungsgruppe", important: false,
        prompt: "3 Professoren bilden zusammen eine Planungsgruppe.",
        bagLabel: "Planungsgruppe (alle gleich)",
        items: [{ label: "Müller", cls: "t1" }, { label: "Maier", cls: "t2" }, { label: "Klein", cls: "t3" }],
        aTex: "\\{\\text{Müller},\\, \\text{Maier},\\, \\text{Klein}\\}",
        bTex: "\\{\\text{Maier},\\, \\text{Müller},\\, \\text{Klein}\\}",
        aAria: "Menge Müller, Maier, Klein",
        bAria: "Menge Maier, Müller, Klein",
        why: "Alle sitzen gleichberechtigt in derselben Gruppe. Tauschst du zwei Namen, stehen genau dieselben 3 Leute auf der Liste. Es bleibt <strong>dasselbe Ergebnis</strong>, die Reihenfolge ist also <strong>egal</strong>."
      },
      {
        btn: "PIN-Code", important: true,
        prompt: "Du tippst eine 3-stellige PIN am Handy ein.",
        slots: ["1. Ziffer", "2. Ziffer", "3. Ziffer"],
        items: [{ label: "4", cls: "t1" }, { label: "7", cls: "t2" }, { label: "2", cls: "t3" }],
        aTex: "(4,\\, 7,\\, 2) = 472",
        bTex: "(7,\\, 4,\\, 2) = 742",
        aAria: "PIN 4 7 2",
        bAria: "PIN 7 4 2",
        why: "472 entsperrt das Handy, 742 nicht. Jede Stelle hat ihren eigenen Platz. Das gibt ein <strong>anderes Ergebnis</strong>, die Reihenfolge ist also <strong>wichtig</strong>."
      },
      {
        btn: "Lotto", important: false,
        prompt: "Beim Lotto fallen die Kugeln 7, 19 und 42 aus der Trommel.",
        bagLabel: "Lottoschein (Zahlen im Topf)",
        items: [{ label: "7", cls: "t1" }, { label: "19", cls: "t2" }, { label: "42", cls: "t3" }],
        aTex: "\\{7,\\, 19,\\, 42\\}",
        bTex: "\\{19,\\, 7,\\, 42\\}",
        aAria: "Menge 7, 19, 42",
        bAria: "Menge 19, 7, 42",
        why: "Auch wenn die Kugeln nacheinander rollen, gewinnst du am Ende genau mit denselben Kreuzen auf dem Schein. Es bleibt <strong>dasselbe Ergebnis</strong>, die Reihenfolge ist also <strong>egal</strong>."
      },
      {
        btn: "Roter & blauer Würfel", important: true,
        prompt: "Du wirfst einen roten und einen blauen Würfel.",
        slots: ["Roter Würfel", "Blauer Würfel"],
        items: [{ label: "2", cls: "t1" }, { label: "5", cls: "t2" }],
        aTex: "(\\text{Rot } 2,\\, \\text{Blau } 5)",
        bTex: "(\\text{Rot } 5,\\, \\text{Blau } 2)",
        aAria: "Rot 2, Blau 5",
        bAria: "Rot 5, Blau 2",
        why: "Die Farben wirken wie Namensschilder. Rot 2 / Blau 5 ist sichtbar etwas anderes als Rot 5 / Blau 2, also ist die Reihenfolge <strong>wichtig</strong>."
      },
      {
        btn: "2 weiße Würfel", important: false,
        prompt: "Du wirfst zwei völlig gleiche weiße Würfel auf einmal.",
        bagLabel: "2 identische weiße Würfel",
        items: [{ label: "2", cls: "t1" }, { label: "5", cls: "t2" }],
        aTex: "[2,\\, 5]",
        bTex: "[5,\\, 2]",
        aAria: "Kollektion 2 und 5",
        bAria: "Kollektion 5 und 2",
        why: "Ohne Farbe siehst du auf dem Tisch einfach eine 2 und eine 5. Wenn sie Plätze tauschen, sieht es identisch aus. Die Reihenfolge ist also <strong>egal</strong>."
      }
    ];

    var cur = 0, swapped = false;
    var segEl = $("#lab-scenes");
    segEl.innerHTML = SCENES.map(function (s, idx) {
      return '<button type="button" data-i="' + idx + '" aria-pressed="' + (idx === 0 ? "true" : "false") + '">' + s.btn + "</button>";
    }).join("");

    function draw() {
      var s = SCENES[cur];
      $("#lab-prompt").textContent = s.prompt;
      renderVisual($("#lab-visual"), s, swapped);

      var cmp = $("#lab-compare");
      var v = $("#lab-verdict");
      if (!swapped) {
        cmp.className = "compare-bar";
        cmp.innerHTML =
          '<div class="c-side"><small>Vorher</small><span class="tex" data-tex="' + s.aTex + '" aria-label="' + s.aAria + '"></span></div>' +
          '<div class="c-op" aria-hidden="true">?</div>' +
          '<div class="c-side"><small>Nach Tausch</small><span class="meta-hint">auf „Vertauschen“ klicken</span></div>';
        v.className = "verdict";
        v.textContent = "Überleg kurz, bevor du klickst. Gibt das Vertauschen etwas anderes oder genau dasselbe?";
      } else {
        cmp.className = "compare-bar " + (s.important ? "is-imp" : "is-eq");
        cmp.innerHTML =
          '<div class="c-side"><small>Vorher</small><span class="tex" data-tex="' + s.aTex + '" aria-label="' + s.aAria + '"></span></div>' +
          '<div class="c-op" aria-label="' + (s.important ? "ungleich" : "gleich") + '">' + (s.important ? "≠" : "=") + "</div>" +
          '<div class="c-side"><small>Nach Tausch</small><span class="tex" data-tex="' + s.bTex + '" aria-label="' + s.bAria + '"></span></div>';
        v.className = "verdict " + (s.important ? "is-imp" : "is-eq");
        v.innerHTML = s.why;
      }
      renderAll(cmp);
    }

    $$("button", segEl).forEach(function (b) {
      b.addEventListener("click", function () {
        cur = +b.getAttribute("data-i");
        swapped = false;
        $$("button", segEl).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        draw();
      });
    });

    $("#lab-swap-btn").addEventListener("click", function () {
      swapped = !swapped;
      draw();
    });

    draw();
  }

  /* ---------- Abschnitt 03: Zusammenklapp-Labor (4 Presets, KaTeX einheitlich) ---------- */
  function initCollapseLab() {
    var PRESETS = {
      "3-2-0": { n: 3, k: 2, rep: false, letters: ["A", "B", "C"] },
      "3-3-0": { n: 3, k: 3, rep: false, letters: ["A", "B", "C"] },
      "4-2-0": { n: 4, k: 2, rep: false, letters: ["A", "B", "C", "D"] },
      "3-2-1": { n: 3, k: 2, rep: true, letters: ["A", "B", "C"] }
    };
    var curKey = "3-2-0", collapsed = false;

    function generatePerms(letters, k, rep) {
      var res = [];
      function rec(cur) {
        if (cur.length === k) { res.push(cur.slice()); return; }
        for (var i = 0; i < letters.length; i++) {
          if (!rep && cur.indexOf(letters[i]) >= 0) continue;
          cur.push(letters[i]);
          rec(cur);
          cur.pop();
        }
      }
      rec([]);
      return res;
    }

    function fact(m) { var r = 1; for (var i = 2; i <= m; i++) r *= i; return r; }

    function draw() {
      var p = PRESETS[curKey];
      var perms = generatePerms(p.letters, p.k, p.rep);
      var groupsMap = {}, groupKeys = [];
      perms.forEach(function (arr) {
        var gk = arr.slice().sort().join(",");
        if (!groupsMap[gk]) { groupsMap[gk] = []; groupKeys.push(gk); }
        groupsMap[gk].push(arr);
      });

      var btn = $("#col-toggle");
      var btnSpan = $("span", btn);
      if (btnSpan) {
        btnSpan.textContent = collapsed
          ? "Wieder mit Reihenfolge zeigen (alle " + perms.length + ")"
          : "Reihenfolge egal machen (Doppelte zusammenklappen)";
      }
      btn.className = collapsed ? "btn btn-secondary btn-sm" : "btn btn-primary btn-sm";

      var sum = $("#col-summary");
      if (!collapsed) {
        sum.innerHTML = '<span class="collapse-count">' + perms.length + " geordnete Ergebnisse.</span> Jedes Kästchen bündelt bereits die Ergebnisse aus denselben Kugeln.";
      } else {
        sum.innerHTML = '<span class="collapse-count">' + perms.length + " → " + groupKeys.length + " Kombinationen.</span> Pro Kästchen bleibt genau 1 Ergebnis übrig.";
      }

      var grid = $("#col-groups");
      grid.innerHTML = groupKeys.map(function (gk) {
        var list = groupsMap[gk];
        var parts = gk.split(",");
        var setTex = p.rep ? "[" + parts.join(",\\, ") + "]" : "\\{" + parts.join(",\\, ") + "\\}";
        var setAria = (p.rep ? "Kollektion " : "Menge ") + parts.join(", ");

        return '<div class="group-card' + (collapsed ? " is-collapsed" : "") + '">' +
          '<div class="group-head">' +
            '<span>' + (collapsed ? "bleibt " : "") + '<span class="tex" data-tex="' + setTex + '" aria-label="' + setAria + '"></span></span>' +
            '<span>' + (collapsed ? "1 statt " + list.length : list.length + "×") + "</span>" +
          "</div>" +
          '<div class="group-items">' + list.map(function (arr, idx) {
            var cls = "perm-chip";
            if (collapsed) cls += idx === 0 ? " is-winner" : " is-dup";
            var chipTex = (collapsed && idx === 0) ? setTex : "(" + arr.join(",\\, ") + ")";
            var chipAria = (collapsed && idx === 0) ? setAria : "Tupel " + arr.join(", ");
            var balls = arr.map(function (ch) { return '<span class="dot-ball b-' + ch + '" aria-hidden="true"></span>'; }).join("");
            return '<span class="' + cls + '"><span class="tex" data-tex="' + chipTex + '" aria-label="' + chipAria + '"></span><span class="balls">' + balls + "</span></span>";
          }).join("") + "</div></div>";
      }).join("");
      renderAll(grid);

      var exp = $("#col-explain");
      if (!p.rep) {
        var kf = fact(p.k);
        exp.innerHTML =
          '<p class="callout-label">Warum man durch <span class="tex" data-tex="' + p.k + '!" aria-label="' + p.k + ' Fakultät"></span> teilt</p>' +
          '<p style="color:var(--ink-2);font-size:0.94rem">Ohne Wiederholung ist jedes Kästchen genau gleich groß. Jede Auswahl aus <span class="tex" data-tex="' + p.k + '" aria-label="' + p.k + '"></span> verschiedenen Kugeln lässt sich auf genau <span class="tex" data-tex="' + p.k + '! = ' + kf + '" aria-label="' + p.k + ' Fakultät gleich ' + kf + '"></span> Arten anordnen. Deshalb gilt <span class="tex" data-tex="' + perms.length + ' \\div ' + kf + ' = ' + groupKeys.length + '" aria-label="' + perms.length + ' geteilt durch ' + kf + ' gleich ' + groupKeys.length + '"></span>, also genau die Formel <span class="tex" data-tex="\\binom{' + p.n + '}{' + p.k + '} = \\frac{' + p.n + '!}{' + p.k + '!\\,(' + p.n + ' - ' + p.k + ')!}" aria-label="' + p.n + ' über ' + p.k + '"></span> (B02-combin, Folie 63).</p>';
      } else {
        exp.innerHTML =
          '<p class="callout-label">Warum „einfach durch <span class="tex" data-tex="2!" aria-label="2 Fakultät"></span> teilen“ mit Wiederholung nicht geht</p>' +
          '<p style="color:var(--ink-2);font-size:0.94rem">Schau auf die Kästchen. <span class="tex" data-tex="[A,\\, B]" aria-label="Kollektion A, B"></span> kommt 2-mal vor, aber <span class="tex" data-tex="[A,\\, A]" aria-label="Kollektion A, A"></span> nur 1-mal (weil zwei gleiche A beim Tauschen sowieso gleich aussehen). Deshalb sind die Kästchen unterschiedlich groß, und statt <span class="tex" data-tex="9 \\div 2" aria-label="9 geteilt durch 2"></span> ergeben sich <span class="tex" data-tex="6" aria-label="6"></span> Kombinationen mit <span class="tex" data-tex="\\binom{3 - 1 + 2}{2} = \\binom{4}{2} = 6" aria-label="4 über 2 gleich 6"></span> (B02-combin, Folie 53 &amp; 70).</p>';
      }
      renderAll(exp);
    }

    $$("#col-preset button").forEach(function (b) {
      b.addEventListener("click", function () {
        curKey = b.getAttribute("data-v");
        collapsed = false;
        $$("#col-preset button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        draw();
      });
    });

    $("#col-toggle").addEventListener("click", function () {
      collapsed = !collapsed;
      draw();
    });

    draw();
  }

  /* ---------- Abschnitt 06: Übungsbereich (12 Aufgaben, sauberes Locking) ---------- */
  function initArena() {
    var TASKS = [
      {
        tag: "Aufgabe 01 / Ämter vs. Gruppe",
        text: "Aus 15 Studierenden einer Fachschaft werden ein Kassenwart, eine Schriftführerin und ein Sprecher gewählt.",
        important: true, rep: false,
        hint: "Vertausche Kassenwart und Sprecher. Hat jemand plötzlich ein anderes Amt?",
        why: "Jeder Platz hat ein eigenes Amt (Namensschild). Wenn Lena Kassenwartin und Max Sprecher ist, ist das etwas anderes als umgekehrt.",
        formula: "\\frac{15!}{(15 - 3)!} = 15 \\cdot 14 \\cdot 13 = 2\\,730",
        formulaAria: "15 Fakultät geteilt durch 12 Fakultät gleich 2730"
      },
      {
        tag: "Aufgabe 02 / Klausur",
        text: "In einer Klausur gibt es 10 Wahlaufgaben. Du darfst dir 4 davon aussuchen, die du bearbeitest.",
        important: false, rep: false,
        hint: "Stell dir vor, du kreuzt zuerst Aufgabe 2 und dann Aufgabe 7 an statt erst 7 und dann 2. Änderst du deine Auswahl?",
        why: "Am Ende zählt nur, welche 4 Aufgaben auf deinem Bogen bearbeitet sind, nicht in welcher Reihenfolge du sie dir ausgesucht hast.",
        formula: "\\binom{10}{4} = 210",
        formulaAria: "10 über 4 gleich 210"
      },
      {
        tag: "Aufgabe 03 / Zahlenschloss",
        text: "Ein Fahrradschloss hat 4 Rädchen mit jeweils den Ziffern 0 bis 9. Wie viele Codes sind möglich?",
        important: true, rep: true,
        hint: "Vergleiche den Code 1-2-3-4 mit 2-1-3-4. Geht das Schloss mit beiden auf?",
        why: "Jedes Rädchen ist eine feste Position (1., 2., 3., 4. Stelle). Vertauschen gibt einen ganz anderen Code, und Ziffern dürfen sich wiederholen.",
        formula: "10^4 = 10\\,000",
        formulaAria: "10 hoch 4 gleich 10000"
      },
      {
        tag: "Aufgabe 04 / Eisdiele",
        text: "Es gibt 8 Eissorten. Du bestellst 3 Kugeln in einem Becher (du darfst auch z. B. zweimal Schoko und einmal Vanille nehmen).",
        important: false, rep: true,
        hint: "Ob der Verkäufer erst Schoko und dann Vanille in den Becher legt oder erst Vanille und dann Schoko, hast du dadurch ein anderes Eis?",
        why: "Alle Kugeln landen im selben Becher (ein gemeinsamer Sack). Und weil Sorten doppelt sein dürfen, ist es eine Kombination mit Wiederholung.",
        formula: "\\binom{8 - 1 + 3}{3} = \\binom{10}{3} = 120",
        formulaAria: "8 minus 1 plus 3 über 3 gleich 10 über 3 gleich 120"
      },
      {
        tag: "Aufgabe 05 / Lotto-Falle",
        text: "In einer Tombola werden aus 30 Losen nacheinander 5 Gewinnerlose gezogen. Alle 5 gewinnen denselben Kinogutschein.",
        important: false, rep: false,
        hint: "Lass dich von „nacheinander“ nicht täuschen. Vertausche das 1. und das 2. Gewinnerlos. Gewinnen andere Leute etwas anderes?",
        why: "Alle 5 Preise sind identisch. Ob dein Los als 1. oder 5. gezogen wird, macht am Ende keinen Unterschied, die Reihenfolge ist also egal.",
        formula: "\\binom{30}{5} = 142\\,506",
        formulaAria: "30 über 5 gleich 142506"
      },
      {
        tag: "Aufgabe 06 / Tombola-Zwilling",
        text: "Aus 30 Losen werden nacheinander 3 Lose gezogen. Das 1. gewinnt ein Fahrrad, das 2. Kopfhörer und das 3. eine Tasse.",
        important: true, rep: false,
        hint: "Vertausche das 1. und 3. Los. Fährt jetzt jemand anderes mit dem Fahrrad nach Hause?",
        why: "Diesmal haben die 3 Plätze verschiedene Preise (Fahrrad, Kopfhörer, Tasse). Tauschen verändert, wer was bekommt.",
        formula: "\\frac{30!}{(30 - 3)!} = 30 \\cdot 29 \\cdot 28 = 24\\,360",
        formulaAria: "30 Fakultät geteilt durch 27 Fakultät gleich 24360"
      },
      {
        tag: "Aufgabe 07 / Handschläge (Folie 66)",
        text: "Auf einer Party sind 12 Personen. Jeder stößt genau einmal mit jedem anderen an. Wie oft klirren die Gläser?",
        important: false, rep: false,
        hint: "Ist „Anna stößt mit Ben an“ ein anderes Klirren als „Ben stößt mit Anna an“?",
        why: "Wenn Anna und Ben anstoßen, klirrt es genau einmal, egal wen du zuerst nennst. Jedes Paar zählt nur einmal.",
        formula: "\\binom{12}{2} = \\frac{12 \\cdot 11}{2} = 66",
        formulaAria: "12 über 2 gleich 66"
      },
      {
        tag: "Aufgabe 08 / Sport-Tippschein (wie Folie 55)",
        text: "Du tippst bei 9 Bundesligaspielen jeweils auf Heimsieg (1), Unentschieden (0) oder Auswärtssieg (2).",
        important: true, rep: true,
        hint: "Tausche deinen Tipp von Spiel 1 (Heimsieg) mit Spiel 2 (Unentschieden). Hast du denselben Tippschein abgegeben?",
        why: "Jedes der 9 Spiele ist ein eigener, fester Platz. Ein Heimsieg in Spiel 1 ist nicht dasselbe wie ein Heimsieg in Spiel 2.",
        formula: "3^9 = 19\\,683",
        formulaAria: "3 hoch 9 gleich 19683"
      },
      {
        tag: "Aufgabe 09 / Identische Würfel (wie Blatt 8, A36)",
        text: "Du wirfst 4 völlig ununterscheidbare weiße Würfel gleichzeitig und schaust, welche Augenzahlen-Kombination daliegt.",
        important: false, rep: true,
        hint: 'Die Würfel haben keine Farbe und keine Nummer. Ist <span class="tex" data-tex="[1,\\, 3,\\, 3,\\, 6]" aria-label="Kollektion 1, 3, 3, 6"></span> etwas anderes als <span class="tex" data-tex="[3,\\, 1,\\, 6,\\, 3]" aria-label="Kollektion 3, 1, 6, 3"></span>?',
        why: "Weil die Würfel ununterscheidbar sind, siehst du nicht, welcher Würfel welche Zahl zeigt, sondern nur wie oft jede Zahl vorkommt.",
        formula: "\\binom{6 - 1 + 4}{4} = \\binom{9}{4} = 126",
        formulaAria: "6 minus 1 plus 4 über 4 gleich 9 über 4 gleich 126"
      },
      {
        tag: "Aufgabe 10 / Gruppenfoto",
        text: "5 Freundinnen stellen sich für ein Foto nebeneinander in eine Reihe. Wie viele verschiedene Fotos sind möglich?",
        important: true, rep: false,
        hint: "Tausche die beiden Personen ganz links und ganz rechts. Sieht das Foto anders aus?",
        why: "In einer Reihe hat jeder Platz eine feste Position (links, 2. von links, Mitte, …). Jeder Tausch ergibt ein neues Foto.",
        formula: "5! = 120",
        formulaAria: "5 Fakultät gleich 120"
      },
      {
        tag: "Aufgabe 11 / Experiment-Gruppen (wie Blatt 8, A38)",
        text: "Für eine Psychologie-Studie werden 10 Versuchspersonen so aufgeteilt, dass 5 in die Experimentalgruppe und 5 in die Kontrollgruppe kommen.",
        important: false, rep: false,
        hint: "Wähle die 5 Leute für die Experimentalgruppe aus (die anderen 5 sind automatisch Kontrolle). Macht es innerhalb der Gruppe einen Unterschied, wen du zuerst gezogen hast?",
        why: "Innerhalb der Experimentalgruppe bekommen alle 5 genau dieselbe Behandlung, sie liegen also im selben Sack. Der Rest geht automatisch in die Kontrollgruppe.",
        formula: "\\binom{10}{5} = 252",
        formulaAria: "10 über 5 gleich 252"
      },
      {
        tag: "Aufgabe 12 / Kürzel (wie Blatt 7, A31)",
        text: "Eine Bibliothek vergibt Buch-Kürzel aus 2 Großbuchstaben (A bis Z), z. B. „AB“, „BA“ oder „MM“.",
        important: true, rep: true,
        hint: "Steht im Regal das Kürzel „AB“ an derselben Stelle wie „BA“?",
        why: "„AB“ und „BA“ sind zwei verschiedene Kürzel (Position 1 und Position 2 sind fest), und doppelte Buchstaben wie „MM“ sind erlaubt.",
        formula: "26^2 = 676",
        formulaAria: "26 hoch 2 gleich 676"
      }
    ];

    /* Nur echte Antworten werden im localStorage gespeichert; hintOpen bleibt flüchtig */
    var rawSaved = store.get("reihenfolge:arena", {});
    var state = {};
    if (rawSaved && typeof rawSaved === "object") {
      Object.keys(rawSaved).forEach(function (k) {
        var idx = +k;
        var entry = rawSaved[k];
        if (TASKS[idx] && entry && (entry.pick === "imp" || entry.pick === "eq")) {
          state[idx] = {
            pick: entry.pick,
            ok: (entry.pick === "imp") === TASKS[idx].important,
            bonusPick: entry.bonusPick === "1" || entry.bonusPick === "0" ? entry.bonusPick : null
          };
        }
      });
    }

    var hintOpen = {};
    var cur = 0;

    function persist() {
      store.set("reihenfolge:arena", state);
    }

    function updateProgress() {
      var done = 0;
      for (var i = 0; i < TASKS.length; i++) {
        if (state[i] && state[i].ok) done++;
      }
      var c = $("[data-progress-count]");
      if (c) c.textContent = done + "/" + TASKS.length;
      var r = $("[data-progress-ring]");
      if (r) r.style.setProperty("--p", done / TASKS.length);
      var banner = $("#arena-complete");
      if (banner) banner.hidden = done !== TASKS.length;
      return done;
    }

    function drawDots() {
      var host = $("#arena-dots");
      host.innerHTML = TASKS.map(function (_, i) {
        var cls = "arena-dot";
        if (state[i] && state[i].ok) cls += " is-ok";
        else if (state[i] && state[i].pick != null) cls += " is-miss";
        if (i === cur) cls += " is-cur";
        return '<button type="button" class="' + cls + '" data-i="' + i + '" role="tab" aria-selected="' + (i === cur ? "true" : "false") + '" aria-label="Aufgabe ' + (i + 1) + '">' + (i + 1) + "</button>";
      }).join("");
      $$("button", host).forEach(function (b) {
        b.addEventListener("click", function () {
          cur = +b.getAttribute("data-i");
          drawCard();
        });
      });
    }

    function drawCard() {
      var t = TASKS[cur];
      var st = state[cur] || null;
      var locked = !!(st && st.pick != null);
      drawDots();

      $("#arena-tag").textContent = t.tag;
      $("#arena-text").textContent = t.text;
      $("#arena-counter").textContent = (cur + 1) + " / " + TASKS.length;
      $("#arena-prev").disabled = cur === 0;
      var nextSpan = $("span", $("#arena-next"));
      if (nextSpan) nextSpan.textContent = cur === TASKS.length - 1 ? "Zurück zu Aufgabe 1" : "Nächste Aufgabe";

      var isHintVisible = !!hintOpen[cur];
      var hb = $("#arena-hint");
      hb.innerHTML = "<strong>Tausch-Test.</strong> " + t.hint;
      renderAll(hb);
      hb.hidden = !isHintVisible;
      $("#arena-hint-btn").setAttribute("aria-expanded", isHintVisible ? "true" : "false");

      var bImp = $("#btn-imp"), bEq = $("#btn-eq");
      bImp.className = "choice-btn ch-imp";
      bEq.className = "choice-btn ch-eq";
      bImp.disabled = locked;
      bEq.disabled = locked;

      var fb = $("#arena-fb");
      if (locked) {
        var isRight = st.ok;
        var chosenBtn = st.pick === "imp" ? bImp : bEq;
        var otherBtn = st.pick === "imp" ? bEq : bImp;

        if (isRight) {
          chosenBtn.classList.add("is-right");
          otherBtn.classList.add("is-dimmed");
        } else {
          chosenBtn.classList.add("is-wrong");
          otherBtn.classList.add("is-right");
        }

        fb.hidden = false;
        fb.className = "arena-fb " + (isRight ? "ok" : "miss");

        var bonusHtml = "";
        if (st.bonusPick == null) {
          bonusHtml =
            '<div class="bonus-row">' +
              "<span><strong>Bonus-Check.</strong> Mit oder ohne Wiederholung?</span>" +
              '<button type="button" class="btn btn-secondary btn-sm" data-b="1">mit Wiederholung</button>' +
              '<button type="button" class="btn btn-secondary btn-sm" data-b="0">ohne Wiederholung</button>' +
            "</div>";
        } else {
          var bRight = (st.bonusPick === "1") === t.rep;
          bonusHtml =
            '<div class="bonus-row">' +
              '<div class="bonus-result">' +
                '<span class="bonus-tag ' + (bRight ? "ok" : "miss") + '">' + (bRight ? "Richtig" : "Korrektur") + "</span>" +
                "<span>" + (t.rep ? "<strong>mit</strong> Wiederholung" : "<strong>ohne</strong> Wiederholung") + ", Formel</span>" +
                '<span class="tex" data-tex="' + t.formula + '" aria-label="' + t.formulaAria + '"></span>' +
              "</div>" +
            "</div>";
        }

        fb.innerHTML =
          '<div class="fb-head">' +
            '<span class="fb-status">' + (isRight ? "Richtig." : "Nicht ganz, hier ist die Reihenfolge " + (t.important ? "wichtig" : "egal") + ".") + "</span>" +
            '<button type="button" class="btn btn-ghost btn-sm" id="retry-task">Nochmal versuchen</button>' +
          "</div>" +
          '<p class="fb-why">' + t.why + "</p>" +
          bonusHtml;

        renderAll(fb);

        $$("[data-b]", fb).forEach(function (bb) {
          bb.addEventListener("click", function () {
            if (!state[cur] || state[cur].bonusPick != null) return;
            var bVal = bb.getAttribute("data-b");
            var bOk = (bVal === "1") === TASKS[cur].rep;
            state[cur].bonusPick = bVal;
            persist();
            drawCard();
            if (bOk) {
              burstConfetti(false);
              showYippieGag();
            } else {
              showFailBalloonGag();
            }
          });
        });

        var retryBtn = $("#retry-task", fb);
        if (retryBtn) {
          retryBtn.addEventListener("click", function () {
            delete state[cur];
            persist();
            drawCard();
          });
        }
      } else {
        fb.hidden = true;
      }

      updateProgress();
    }

    function pick(val) {
      /* Bereits beantwortete Aufgaben bleiben gesperrt bis „Nochmal versuchen“ geklickt wird */
      if (state[cur] && state[cur].pick != null) return;
      var t = TASKS[cur];
      var isRight = (val === "imp") === t.important;
      var prevDone = updateProgress();
      state[cur] = { pick: val, ok: isRight, bonusPick: null };
      persist();
      drawCard();
      var nowDone = updateProgress();
      if (isRight) {
        var justFinishedAll = nowDone === TASKS.length && prevDone < TASKS.length;
        if (justFinishedAll) {
          showGrandFinaleGag();
          toast("Alle 12 Aufgaben richtig gelöst.");
        } else {
          burstConfetti(false);
          showYippieGag();
        }
      } else {
        showFailBalloonGag();
      }
    }

    $("#btn-imp").addEventListener("click", function () { pick("imp"); });
    $("#btn-eq").addEventListener("click", function () { pick("eq"); });

    $("#arena-hint-btn").addEventListener("click", function () {
      hintOpen[cur] = !hintOpen[cur];
      drawCard();
    });

    $("#arena-prev").addEventListener("click", function () {
      if (cur > 0) { cur--; drawCard(); }
    });

    $("#arena-next").addEventListener("click", function () {
      cur = (cur + 1) % TASKS.length;
      drawCard();
    });

    $("#arena-reset").addEventListener("click", function () {
      state = {};
      hintOpen = {};
      persist();
      cur = 0;
      drawCard();
      toast("Übungsbereich zurückgesetzt.");
    });

    drawCard();
  }

  function start() {
    renderAll(document);
    initTheme();
    initToc();
    initHeroDemo();
    initTauschLab();
    initCollapseLab();
    initArena();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
