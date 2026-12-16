/* =====================================================================
   Reihenfolge: Wichtig oder egal? – Interaktive Logik
   Hero-Demo, Tausch-Labor, Zusammenklapp-Labor, Trainings-Arena (12 Aufgaben)
   ===================================================================== */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var store = {
    get: function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- KaTeX ---------- */
  function tex(el, src, display) {
    if (!el) return;
    if (window.katex) {
      try { window.katex.render(src, el, { displayMode: !!display, throwOnError: false }); return; } catch (e) {}
    }
    el.textContent = src;
    el.classList.add("tex-fallback");
  }
  function renderAll(root) {
    $$("[data-tex]", root).forEach(function (el) {
      tex(el, el.getAttribute("data-tex"), el.hasAttribute("data-display"));
    });
  }

  /* ---------- Toast & Konfetti ---------- */
  var toastT;
  function toast(msg) {
    var t = $("#toast"); if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  function burstConfetti() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var c = document.createElement("canvas");
    c.className = "confetti";
    c.width = window.innerWidth;
    c.height = window.innerHeight;
    document.body.appendChild(c);
    var ctx = c.getContext("2d");
    var cols = ["#7c3aed", "#0d9488", "#d97706", "#e11d48", "#4f46e5", "#15803d"];
    var ps = [];
    for (var i = 0; i < 85; i++) {
      ps.push({
        x: c.width * (0.2 + Math.random() * 0.6),
        y: c.height * 0.45,
        vx: (Math.random() - 0.5) * 11,
        vy: -5 - Math.random() * 9,
        sz: 5 + Math.random() * 6,
        rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.25,
        col: cols[i % cols.length]
      });
    }
    var frame = 0;
    function tick() {
      ctx.clearRect(0, 0, c.width, c.height);
      ps.forEach(function (p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.32; p.rot += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        ctx.fillRect(-p.sz / 2, -p.sz / 2, p.sz, p.sz * 0.65);
        ctx.restore();
      });
      if (++frame < 95) requestAnimationFrame(tick);
      else c.remove();
    }
    requestAnimationFrame(tick);
  }

  /* ---------- Theme & TOC ---------- */
  function initTheme() {
    var btn = $("#theme-btn"); if (!btn) return;
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    function current() { return document.documentElement.getAttribute("data-theme") || (mq.matches ? "dark" : "light"); }
    function sync() {
      var dark = current() === "dark";
      btn.setAttribute("aria-pressed", dark ? "true" : "false");
      btn.setAttribute("aria-label", dark ? "Helles Design einschalten" : "Dunkles Design einschalten");
    }
    btn.addEventListener("click", function () {
      var next = current() === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      store.set("reihenfolge:theme", next);
      sync();
    });
    if (mq.addEventListener) mq.addEventListener("change", sync);
    sync();
  }

  function initToc() {
    var btn = $("#menu-btn"), toc = $("#toc");
    if (btn && toc) {
      btn.addEventListener("click", function () {
        var open = toc.classList.toggle("open");
        btn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      $$("a", toc).forEach(function (a) {
        a.addEventListener("click", function () { toc.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); });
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
    }, { rootMargin: "-25% 0px -65% 0px" });
    $$("main .chapter").forEach(function (s) { obs.observe(s); });
  }

  /* ---------- Hilfsfunktion: Slots vs. Sack rendern ---------- */
  function renderVisual(container, cfg, swapped, pop) {
    var items = swapped ? [cfg.items[1], cfg.items[0]].concat(cfg.items.slice(2)) : cfg.items.slice();
    var pCls = pop ? " pop" : "";
    if (cfg.important) {
      container.innerHTML = '<div class="swap-slots">' + items.map(function (it, idx) {
        return '<div class="slot-box"><span class="slot-label">' + cfg.slots[idx] + '</span>' +
          '<span class="token ' + it.cls + pCls + '">' + it.label + "</span></div>";
      }).join("") + "</div>";
    } else {
      container.innerHTML = '<div class="bag-box"><span class="bag-tag">' + cfg.bagLabel + "</span>" +
        items.map(function (it) {
          return '<span class="token ' + it.cls + pCls + '">' + it.label + "</span>";
        }).join("") + "</div>";
    }
  }

  /* ---------- HERO DEMO ---------- */
  function initHeroDemo() {
    var modes = {
      podium: {
        important: true,
        slots: ["🥇 1. Platz", "🥈 2. Platz"],
        items: [{ label: "Anna", cls: "t1" }, { label: "Ben", cls: "t2" }],
        beforeMsg: "Jetzt ist <b>Anna</b> auf Platz 1 und <b>Ben</b> auf Platz 2. Klick auf Vertauschen!",
        afterMsg: "<b>Anderes Ergebnis!</b> Jetzt hat plötzlich Ben Gold und Anna nur Silber. → <b>Reihenfolge WICHTIG!</b>"
      },
      team: {
        important: false,
        bagLabel: "🎒 2er-Team (gleiche Rolle)",
        items: [{ label: "Anna", cls: "t1" }, { label: "Ben", cls: "t2" }],
        beforeMsg: "Im Team sind <b>Anna</b> und <b>Ben</b>. Klick auf Vertauschen!",
        afterMsg: "<b>Exakt dasselbe Team!</b> Ob Anna links oder rechts steht, ändert nichts. → <b>Reihenfolge EGAL!</b>"
      }
    };
    var cur = "podium", swapped = false;
    function draw(pop) {
      var m = modes[cur];
      renderVisual($("#hero-visual"), m, swapped, pop);
      var v = $("#hero-verdict");
      v.className = "verdict " + (swapped ? (m.important ? "is-imp" : "is-eq") : "");
      v.innerHTML = swapped ? m.afterMsg : m.beforeMsg;
    }
    $$("#hero-mode button").forEach(function (b) {
      b.addEventListener("click", function () {
        cur = b.getAttribute("data-v");
        swapped = false;
        $$("#hero-mode button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        draw(false);
      });
    });
    $("#hero-swap").addEventListener("click", function () {
      swapped = !swapped;
      draw(true);
    });
    draw(false);
  }

  /* ---------- KAPITEL 1: TAUSCH-LABOR ---------- */
  function initTauschLab() {
    var SCENES = [
      {
        id: "dekan", btn: "Ämter (Dekan)", important: true,
        prompt: "Aus den Professoren werden Dekan, Prodekan und Studiendekan gewählt.",
        slots: ["Dekan", "Prodekan", "Studiendekan"],
        items: [{ label: "Müller", cls: "t1" }, { label: "Maier", cls: "t2" }, { label: "Klein", cls: "t3" }],
        aStr: "(Müller, Maier, Klein)", bStr: "(Maier, Müller, Klein)",
        why: "Jeder Platz hat ein eigenes Amt. Tauschst du Müller und Maier, hat plötzlich jemand anderes das Dekan-Amt → <b>anderes Ergebnis</b> → <b>Reihenfolge WICHTIG!</b>"
      },
      {
        id: "gruppe", btn: "Planungsgruppe", important: false,
        prompt: "3 Professoren bilden zusammen eine Planungsgruppe.",
        bagLabel: "📋 Planungsgruppe (alle gleich)",
        items: [{ label: "Müller", cls: "t1" }, { label: "Maier", cls: "t2" }, { label: "Klein", cls: "t3" }],
        aStr: "{Müller, Maier, Klein}", bStr: "{Maier, Müller, Klein}",
        why: "Alle sitzen gleichberechtigt in derselben Gruppe. Tauschst du zwei Namen, stehen genau dieselben 3 Leute auf der Liste → <b>dasselbe Ergebnis</b> → <b>Reihenfolge EGAL!</b>"
      },
      {
        id: "pin", btn: "PIN-Code", important: true,
        prompt: "Du tippst eine 3-stellige PIN am Handy ein.",
        slots: ["1. Ziffer", "2. Ziffer", "3. Ziffer"],
        items: [{ label: "4", cls: "t1" }, { label: "7", cls: "t2" }, { label: "2", cls: "t3" }],
        aStr: "(4, 7, 2) = 472", bStr: "(7, 4, 2) = 742",
        why: "472 entsperrt das Handy, 742 nicht! Jede Stelle hat ihren eigenen Platz → <b>anderes Ergebnis</b> → <b>Reihenfolge WICHTIG!</b>"
      },
      {
        id: "lotto", btn: "Lotto", important: false,
        prompt: "Beim Lotto fallen die Kugeln 7, 19 und 42 aus der Trommel.",
        bagLabel: "🎱 Lottoschein (Zahlen im Topf)",
        items: [{ label: "7", cls: "t1" }, { label: "19", cls: "t2" }, { label: "42", cls: "t3" }],
        aStr: "{7, 19, 42}", bStr: "{19, 7, 42}",
        why: "Auch wenn die Kugeln nacheinander rollen: Am Ende gewinnst du genau mit denselben Kreuzen auf dem Schein → <b>dasselbe Ergebnis</b> → <b>Reihenfolge EGAL!</b>"
      },
      {
        id: "w_bunt", btn: "Roter & blauer Würfel", important: true,
        prompt: "Du wirfst einen roten und einen blauen Würfel.",
        slots: ["🔴 Roter Würfel", "🔵 Blauer Würfel"],
        items: [{ label: "2", cls: "t1" }, { label: "5", cls: "t2" }],
        aStr: "(Rot 2, Blau 5)", bStr: "(Rot 5, Blau 2)",
        why: "Die Farben sind wie Namensschilder: Rot 2 / Blau 5 ist sichtbar etwas anderes als Rot 5 / Blau 2 → <b>Reihenfolge WICHTIG!</b>"
      },
      {
        id: "w_weiss", btn: "2 weiße Würfel", important: false,
        prompt: "Du wirfst zwei völlig gleiche weiße Würfel auf einmal.",
        bagLabel: "🎲🎲 2 identische weiße Würfel",
        items: [{ label: "2", cls: "t1" }, { label: "5", cls: "t2" }],
        aStr: "[2, 5]", bStr: "[5, 2]",
        why: "Ohne Farbe siehst du auf dem Tisch einfach „eine 2 und eine 5“. Wenn sie Plätze tauschen, sieht es identisch aus → <b>Reihenfolge EGAL!</b>"
      }
    ];

    var cur = 0, swapped = false;
    var segEl = $("#lab-scenes");
    segEl.innerHTML = SCENES.map(function (s, idx) {
      return '<button type="button" data-i="' + idx + '" aria-pressed="' + (idx === 0 ? "true" : "false") + '">' + s.btn + "</button>";
    }).join("");

    function draw(pop) {
      var s = SCENES[cur];
      $("#lab-prompt").textContent = s.prompt;
      renderVisual($("#lab-visual"), s, swapped, pop);

      var cmp = $("#lab-compare");
      var v = $("#lab-verdict");
      if (!swapped) {
        cmp.className = "compare-bar";
        cmp.innerHTML = '<div class="c-side"><small>Vorher</small>' + s.aStr + '</div><div class="c-op">?</div><div class="c-side"><small>Nach Tausch</small><span class="muted">klick auf Vertauschen</span></div>';
        v.className = "verdict";
        v.innerHTML = "Überleg kurz, bevor du klickst: Gibt das Vertauschen etwas <b>anderes</b> oder <b>dasselbe</b>?";
      } else {
        cmp.className = "compare-bar " + (s.important ? "is-imp" : "is-eq");
        cmp.innerHTML = '<div class="c-side"><small>Vorher</small>' + s.aStr + '</div><div class="c-op">' + (s.important ? "≠" : "=") + '</div><div class="c-side"><small>Nach Tausch</small>' + s.bStr + "</div>";
        v.className = "verdict " + (s.important ? "is-imp" : "is-eq");
        v.innerHTML = s.why;
      }
    }

    $$("button", segEl).forEach(function (b) {
      b.addEventListener("click", function () {
        cur = +b.getAttribute("data-i");
        swapped = false;
        $$("button", segEl).forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        draw(false);
      });
    });

    $("#lab-swap-btn").addEventListener("click", function () {
      swapped = !swapped;
      draw(true);
    });

    draw(false);
  }

  /* ---------- KAPITEL 3: ZUSAMMENKLAPP-LABOR ---------- */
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
      btn.textContent = collapsed
        ? "↩ Wieder mit Reihenfolge anzeigen (alle " + perms.length + ")"
        : "⇄ Reihenfolge egal machen (Doppelte zusammenklappen)";
      btn.className = collapsed ? "btn btn-imp" : "btn btn-eq";

      var sum = $("#col-summary");
      if (!collapsed) {
        sum.innerHTML = '<div><span class="pill pill-imp">Reihenfolge WICHTIG</span><div class="collapse-big" style="margin-top:0.25rem">' +
          perms.length + ' geordnete Ergebnisse</div></div>' +
          '<div class="small muted">Jedes Kästchen fasst schon die Ergebnisse zusammen, die aus denselben Kugeln bestehen.</div>';
      } else {
        sum.innerHTML = '<div><span class="pill pill-eq">Reihenfolge EGAL</span><div class="collapse-big" style="margin-top:0.25rem">' +
          perms.length + " → nur noch " + groupKeys.length + ' Kombinationen!</div></div>' +
          '<div class="small muted">Pro Kästchen bleibt genau <b>1</b> Ergebnis übrig – alle umgestellten Doppelgänger fliegen raus.</div>';
      }

      var grid = $("#col-groups");
      grid.innerHTML = groupKeys.map(function (gk) {
        var list = groupsMap[gk];
        var label = p.rep ? "[" + gk.replace(/,/g, ", ") + "]" : "{" + gk.replace(/,/g, ", ") + "}";
        return '<div class="group-card' + (collapsed ? " is-collapsed" : "") + '">' +
          '<div class="group-head"><span>' + (collapsed ? "bleibt: " + label : "gleiche Kugeln: " + label) + "</span><span>" +
          (collapsed ? "1 statt " + list.length : list.length + "×") + "</span></div>" +
          '<div class="group-items">' + list.map(function (arr, idx) {
            var cls = "perm-chip";
            if (collapsed) cls += idx === 0 ? " is-winner" : " is-dup";
            return '<span class="' + cls + '">' + (collapsed && idx === 0 ? label : "(" + arr.join(", ") + ")") +
              ' <span style="display:inline-flex;gap:2px;margin-left:2px">' + arr.map(function (ch) { return '<span class="dot-ball b-' + ch + '"></span>'; }).join("") + "</span></span>";
          }).join("") + "</div></div>";
      }).join("");

      var exp = $("#col-explain");
      if (!p.rep) {
        var kf = fact(p.k);
        exp.innerHTML = '<p class="callout-title">Aha-Effekt · Darum teilt man durch ' + p.k + '!</p>' +
          '<p><b>Ohne Wiederholung</b> ist jedes Kästchen genau gleich groß: Jede Auswahl aus ' + p.k + ' verschiedenen Kugeln lässt sich auf genau <b>' + p.k + '! = ' + kf + '</b> Arten anordnen. Deshalb gilt: <b>' +
          perms.length + ' ÷ ' + kf + ' = ' + groupKeys.length + '</b> (genau die Formel <span class="tex" data-tex="\\binom{' + p.n + '}{' + p.k + '} = \\frac{' + p.n + '!}{' + p.k + '!\\,(' + p.n + '-' + p.k + ')!}"></span>, B02-combin, Folie 63).</p>';
      } else {
        exp.innerHTML = '<p class="callout-title">Aha-Effekt · Warum geht „einfach durch 2! teilen“ MIT Wiederholung nicht?</p>' +
          '<p>Schau auf die Kästchen! <b>[A, B]</b> kommt 2× vor – aber <b>[A, A]</b> kommt nur <b>1×</b> vor (weil zwei gleiche A beim Tauschen sowieso gleich aussehen!). Deshalb sind die Kästchen unterschiedlich groß, und statt 9 ÷ 2 kommen <b>6</b> Kombinationen heraus: <span class="tex" data-tex="\\binom{3-1+2}{2} = \\binom{4}{2} = 6"></span> (B02-combin, Folie 53 &amp; 70).</p>';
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

  /* ---------- KAPITEL 6: TRAININGS-ARENA (12 AUFGABEN) ---------- */
  function initArena() {
    var TASKS = [
      {
        tag: "Aufgabe 1 · Ämter vs. Gruppe",
        text: "Aus 15 Studierenden einer Fachschaft werden ein Kassenwart, eine Schriftführerin und ein Sprecher gewählt.",
        important: true, rep: false,
        hint: "Vertausche Kassenwart und Sprecher: Hat jemand plötzlich ein anderes Amt?",
        why: "Jeder Platz hat ein eigenes Amt (Namensschild). Wenn Lena Kassenwärtin und Max Sprecher ist, ist das etwas anderes als umgekehrt.",
        formula: "\\frac{15!}{(15-3)!} = 15 \\cdot 14 \\cdot 13 = 2\\,730"
      },
      {
        tag: "Aufgabe 2 · Klausur",
        text: "In einer Klausur gibt es 10 Wahlaufgaben. Du darfst dir 4 davon aussuchen, die du bearbeitest.",
        important: false, rep: false,
        hint: "Stell dir vor, du kreuzt zuerst Aufgabe 2 und dann Aufgabe 7 an – statt erst 7 und dann 2. Änderst du deine Auswahl?",
        why: "Am Ende zählt nur, welche 4 Aufgaben auf deinem Bogen bearbeitet sind – nicht in welcher Reihenfolge du sie dir ausgesucht hast.",
        formula: "\\binom{10}{4} = 210"
      },
      {
        tag: "Aufgabe 3 · Zahlenschloss",
        text: "Ein Fahrradschloss hat 4 Rädchen mit jeweils den Ziffern 0 bis 9. Wie viele Codes sind möglich?",
        important: true, rep: true,
        hint: "Vergleiche den Code 1-2-3-4 mit 2-1-3-4. Geht das Schloss mit beiden auf?",
        why: "Jedes Rädchen ist eine feste Position (1., 2., 3., 4. Stelle). Vertauschen gibt einen ganz anderen Code – und Ziffern dürfen sich wiederholen.",
        formula: "10^4 = 10\\,000"
      },
      {
        tag: "Aufgabe 4 · Eisdiele (Klassiker!)",
        text: "Es gibt 8 Eissorten. Du bestellst 3 Kugeln in einem Becher (du darfst auch z. B. zweimal Schoko und einmal Vanille nehmen).",
        important: false, rep: true,
        hint: "Ob der Verkäufer erst Schoko, dann Vanille oder erst Vanille, dann Schoko in den Becher legt: Hast du ein anderes Eis?",
        why: "Alle Kugeln landen im selben Becher (ein gemeinsamer Sack!). Und weil Sorten doppelt sein dürfen: Kombination mit Wiederholung.",
        formula: "\\binom{8 - 1 + 3}{3} = \\binom{10}{3} = 120"
      },
      {
        tag: "Aufgabe 5 · Lotto-Falle!",
        text: "In einer Tombola werden aus 30 Losen nacheinander 5 Gewinnerlose gezogen. Alle 5 gewinnen denselben Kinogutschein.",
        important: false, rep: false,
        hint: "Lass dich von „nacheinander“ nicht täuschen! Vertausche das 1. und das 2. Gewinnerlos – gewinnen andere Leute etwas anderes?",
        why: "Alle 5 Preise sind identisch! Ob dein Los als 1. oder 5. gezogen wird, macht am Ende keinen Unterschied → Reihenfolge EGAL.",
        formula: "\\binom{30}{5} = 142\\,506"
      },
      {
        tag: "Aufgabe 6 · Tombola-Zwilling",
        text: "Aus 30 Losen werden nacheinander 3 Lose gezogen: Das 1. gewinnt ein Fahrrad, das 2. Kopfhörer, das 3. eine Tasse.",
        important: true, rep: false,
        hint: "Vertausche das 1. und 3. Los. Fährt jetzt jemand anderes mit dem Fahrrad nach Hause?",
        why: "Diesmal haben die 3 Plätze verschiedene Preise (Etiketten: Fahrrad / Kopfhörer / Tasse)! Tauschen verändert, wer was bekommt.",
        formula: "\\frac{30!}{(30-3)!} = 30 \\cdot 29 \\cdot 28 = 24\\,360"
      },
      {
        tag: "Aufgabe 7 · Handschläge (Folie 66)",
        text: "Auf einer Party sind 12 Personen. Jeder stößt genau einmal mit jedem anderen an. Wie oft klirren die Gläser?",
        important: false, rep: false,
        hint: "Ist „Anna stößt mit Ben an“ ein anderes Klirren als „Ben stößt mit Anna an“?",
        why: "Wenn Anna und Ben anstoßen, klirrt es genau einmal – egal wen du zuerst nennst. Jedes Paar zählt nur einmal!",
        formula: "\\binom{12}{2} = \\frac{12 \\cdot 11}{2} = 66"
      },
      {
        tag: "Aufgabe 8 · Sport-Tippschein (wie Folie 55)",
        text: "Du tippst bei 9 Bundesligaspielen jeweils auf Heimsieg (1), Unentschieden (0) oder Auswärtssieg (2).",
        important: true, rep: true,
        hint: "Tausche deinen Tipp von Spiel 1 (Heimsieg) mit Spiel 2 (Unentschieden). Hast du denselben Tippschein abgegeben?",
        why: "Jedes der 9 Spiele ist ein eigener, fester Platz! Ein Heimsieg in Spiel 1 ist nicht dasselbe wie ein Heimsieg in Spiel 2.",
        formula: "3^9 = 19\\,683"
      },
      {
        tag: "Aufgabe 9 · Identische Würfel (wie Blatt 8, A36)",
        text: "Du wirfst 4 völlig ununterscheidbare weiße Würfel gleichzeitig und schaust, welche Augenzahlen-Kombination daliegt.",
        important: false, rep: true,
        hint: "Die Würfel haben keine Farbe und keine Nummer. Ist [1, 3, 3, 6] etwas anderes als [3, 1, 6, 3]?",
        why: "Weil die Würfel ununterscheidbar sind, siehst du nicht, welcher Würfel welche Zahl zeigt – nur wie oft jede Zahl vorkommt.",
        formula: "\\binom{6 - 1 + 4}{4} = \\binom{9}{4} = 126"
      },
      {
        tag: "Aufgabe 10 · Gruppenfoto",
        text: "5 Freundinnen stellen sich für ein Foto nebeneinander in eine Reihe. Wie viele verschiedene Fotos sind möglich?",
        important: true, rep: false,
        hint: "Tausche die beiden Personen ganz links und ganz rechts. Sieht das Foto anders aus?",
        why: "In einer Reihe hat jeder Platz eine feste Position (links, 2. von links, Mitte, …). Jeder Tausch ergibt ein neues Foto!",
        formula: "5! = 120"
      },
      {
        tag: "Aufgabe 11 · Experiment-Gruppen (wie Blatt 8, A38)",
        text: "Für eine Psychologie-Studie werden 10 Versuchspersonen so aufgeteilt, dass 5 in die Experimentalgruppe und 5 in die Kontrollgruppe kommen.",
        important: false, rep: false,
        hint: "Wähle die 5 Leute für die Experimentalgruppe aus (die anderen 5 sind automatisch Kontrolle). Macht es innerhalb der Gruppe einen Unterschied, wen du zuerst gezogen hast?",
        why: "Innerhalb der Experimentalgruppe bekommen alle 5 genau dieselbe Behandlung – sie liegen im selben Sack. Der Rest geht automatisch in die Kontrollgruppe.",
        formula: "\\binom{10}{5} = 252"
      },
      {
        tag: "Aufgabe 12 · Kennzeichen / Kürzel (wie Blatt 7, A31)",
        text: "Eine Bibliothek vergibt Buch-Kürzel aus 2 Großbuchstaben (A–Z), z. B. „AB“, „BA“ oder „MM“.",
        important: true, rep: true,
        hint: "Steht im Regal das Kürzel „AB“ an derselben Stelle wie „BA“?",
        why: "„AB“ und „BA“ sind zwei verschiedene Kürzel (Position 1 und Position 2 sind fest), und doppelte Buchstaben wie „MM“ sind erlaubt.",
        formula: "26^2 = 676"
      }
    ];

    var state = store.get("reihenfolge:arena", {});
    var cur = 0;

    function updateProgress() {
      var done = 0;
      for (var i = 0; i < TASKS.length; i++) {
        if (state[i] && state[i].ok) done++;
      }
      var c = $("[data-progress-count]"); if (c) c.textContent = done + "/" + TASKS.length;
      var r = $("[data-progress-ring]"); if (r) r.style.setProperty("--p", done / TASKS.length);
      return done;
    }

    function drawDots() {
      var host = $("#arena-dots");
      host.innerHTML = TASKS.map(function (_, i) {
        var cls = "arena-dot";
        if (i === cur) cls += " is-cur";
        else if (state[i] && state[i].ok) cls += " is-ok";
        else if (state[i] && state[i].tried) cls += " is-miss";
        return '<button type="button" class="' + cls + '" data-i="' + i + '" aria-label="Aufgabe ' + (i + 1) + '">' + (i + 1) + "</button>";
      }).join("");
      $$("button", host).forEach(function (b) {
        b.addEventListener("click", function () { cur = +b.getAttribute("data-i"); drawCard(); });
      });
    }

    function drawCard() {
      var t = TASKS[cur];
      var st = state[cur] || {};
      drawDots();

      $("#arena-tag").textContent = t.tag;
      $("#arena-text").textContent = t.text;
      $("#arena-counter").textContent = "Aufgabe " + (cur + 1) + " von " + TASKS.length;
      $("#arena-prev").disabled = cur === 0;
      $("#arena-next").textContent = cur === TASKS.length - 1 ? "Zurück zu Aufgabe 1" : "Nächste Aufgabe →";

      var hb = $("#arena-hint");
      hb.textContent = "Tausch-Test: " + t.hint;
      hb.hidden = !st.hintOpen;

      var bImp = $("#btn-imp"), bEq = $("#btn-eq");
      bImp.className = "choice-btn ch-imp";
      bEq.className = "choice-btn ch-eq";

      var fb = $("#arena-fb");
      if (st.pick != null) {
        var isRight = (st.pick === "imp") === t.important;
        var chosenBtn = st.pick === "imp" ? bImp : bEq;
        chosenBtn.classList.add(isRight ? "is-right" : "is-wrong");
        if (!isRight) (t.important ? bImp : bEq).classList.add("is-right");

        fb.hidden = false;
        fb.className = "arena-fb " + (isRight ? "ok" : "miss");
        var bonusHtml = "";
        if (st.bonusPick == null) {
          bonusHtml = '<div class="bonus-row"><span class="small"><b>Bonus-Check:</b> Mit oder ohne Wiederholung?</span>' +
            '<button type="button" class="btn btn-sm" data-b="1">mit Wiederholung</button>' +
            '<button type="button" class="btn btn-sm" data-b="0">ohne Wiederholung</button></div>';
        } else {
          var bRight = (st.bonusPick === "1") === t.rep;
          bonusHtml = '<div class="bonus-row"><span class="small">' +
            (bRight ? "✅ <b>Genau!</b> " : "❌ <b>Fast:</b> Es ist ") +
            (t.rep ? "<b>mit</b> Wiederholung" : "<b>ohne</b> Wiederholung") +
            ' → Formel: <span class="tex" data-tex="' + t.formula + '"></span></span></div>';
        }
        fb.innerHTML = '<div><b>' + (isRight ? "✅ Richtig!" : "❌ Nicht ganz – richtig ist: Reihenfolge " + (t.important ? "WICHTIG" : "EGAL") + ".") +
          "</b> " + t.why + "</div>" + bonusHtml;
        renderAll(fb);

        $$("[data-b]", fb).forEach(function (bb) {
          bb.addEventListener("click", function () {
            state[cur] = Object.assign({}, state[cur], { bonusPick: bb.getAttribute("data-b") });
            store.set("reihenfolge:arena", state);
            drawCard();
          });
        });
      } else {
        fb.hidden = true;
      }
      updateProgress();
    }

    function pick(val) {
      var t = TASKS[cur];
      var isRight = (val === "imp") === t.important;
      var prevDone = updateProgress();
      state[cur] = Object.assign({}, state[cur], {
        pick: val,
        tried: true,
        ok: isRight || (state[cur] && state[cur].ok)
      });
      store.set("reihenfolge:arena", state);
      drawCard();
      var nowDone = updateProgress();
      if (nowDone === TASKS.length && prevDone < TASKS.length) {
        toast("Alle 12 Aufgaben gemeistert! 🎉");
        burstConfetti();
      }
    }

    $("#btn-imp").addEventListener("click", function () { pick("imp"); });
    $("#btn-eq").addEventListener("click", function () { pick("eq"); });
    $("#arena-hint-btn").addEventListener("click", function () {
      state[cur] = Object.assign({}, state[cur], { hintOpen: !(state[cur] && state[cur].hintOpen) });
      drawCard();
    });
    $("#arena-prev").addEventListener("click", function () { if (cur > 0) { cur--; drawCard(); } });
    $("#arena-next").addEventListener("click", function () { cur = (cur + 1) % TASKS.length; drawCard(); });
    $("#arena-reset").addEventListener("click", function () {
      state = {}; store.set("reihenfolge:arena", state); cur = 0; drawCard(); toast("Training zurückgesetzt.");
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
