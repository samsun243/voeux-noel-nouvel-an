/* ==========================================================================
   PRIMS-TECH · Ciel animé
   Étoiles scintillantes + neige (Noël) + feux d'artifice (Nouvel An),
   dessinés sur un seul <canvas>. Expose window.Sky pour app.js.
   ========================================================================== */
(function () {
    'use strict';

    var canvas = document.getElementById('sky');
    if (!canvas || !canvas.getContext) return;

    var ctx = canvas.getContext('2d');
    var motion = window.matchMedia('(prefers-reduced-motion: reduce)');

    var COLORS = {
        'nouvel-an': ['244,197,106', '127,178,255', '56,189,248', '169,139,255', '255,122,170', '255,255,255'],
        noel: ['244,197,106', '255,230,173', '255,255,255', '255,93,108', '127,178,255']
    };
    var ROCKET_GRAVITY = 380;
    var SPARK_GRAVITY = 110;
    var DRAG = 0.985;
    var MAX_SPARKS = 1800;

    var W = 0, H = 0;
    var mode = document.documentElement.dataset.fete || 'noel';
    var stars = [], flakes = [], rockets = [], sparks = [], queue = [];
    var snow = mode === 'noel' ? 1 : 0;   // intensité de la neige, en fondu
    var wind = 0, windTarget = 0;
    var clock = 0, last = 0, raf = 0, nextAuto = 0.6;

    function rand(a, b) { return a + Math.random() * (b - a); }
    function pick(list) { return list[(Math.random() * list.length) | 0]; }
    function size() { return Math.max(0.6, Math.min(1.3, Math.min(W, H) / 700)); }

    /* Flocon pré-rendu (bien plus rapide qu'un dégradé à chaque image) */
    var flakeSprite = document.createElement('canvas');
    flakeSprite.width = flakeSprite.height = 32;
    (function () {
        var g = flakeSprite.getContext('2d');
        var grad = g.createRadialGradient(16, 16, 0, 16, 16, 16);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.3, 'rgba(255,255,255,.85)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grad;
        g.fillRect(0, 0, 32, 32);
    })();

    function makeStar() {
        return { x: Math.random(), y: Math.pow(Math.random(), 1.5), r: rand(0.3, 1.3), a: rand(0.25, 0.9), s: rand(0.4, 1.6), p: rand(0, 6.28) };
    }

    function makeFlake() {
        var depth = Math.random();
        return {
            x: rand(0, W), y: rand(-20, H),
            r: 0.8 + depth * 2.6, vy: 18 + depth * 46,
            sway: rand(0.4, 1.3), amp: rand(8, 26), p: rand(0, 6.28),
            a: 0.35 + depth * 0.55
        };
    }

    function populate() {
        var area = W * H;
        var nStars = Math.min(260, Math.round(area / 6500));
        var nFlakes = Math.max(40, Math.min(200, Math.round(area / 8000)));
        while (stars.length < nStars) stars.push(makeStar());
        stars.length = nStars;
        while (flakes.length < nFlakes) flakes.push(makeFlake());
        flakes.length = nFlakes;
    }

    function resize() {
        var dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = window.innerWidth;
        H = window.innerHeight;
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        populate();
        if (!raf) draw();
    }

    /* ---------------- Feux d'artifice ---------------- */

    function launch(x, targetY) {
        var y0 = H + 10;
        var dist = Math.max(80, y0 - targetY);
        rockets.push({ x: x, y: y0, vx: rand(-18, 18), vy: -Math.sqrt(2 * ROCKET_GRAVITY * dist), c: pick(COLORS['nouvel-an']) });
    }

    function explode(x, y) {
        if (sparks.length > MAX_SPARKS) return;
        var s = size();
        var palette = COLORS['nouvel-an'];
        var c1 = pick(palette);
        var c2 = Math.random() < 0.4 ? pick(palette) : c1;
        var ring = Math.random() < 0.25;
        var n = Math.round(rand(70, 110));
        for (var i = 0; i < n; i++) {
            var ang = Math.PI * 2 * i / n + rand(-0.05, 0.05);
            var sp = (ring ? rand(0.92, 1) : Math.sqrt(Math.random())) * rand(150, 230) * s;
            var life = rand(1.1, 1.9);
            sparks.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: life, max: life, c: i % 2 ? c1 : c2, w: rand(1.2, 2.2), tw: Math.random() < 0.3, g: 1 });
        }
        sparks.push({ flash: true, x: x, y: y, life: 0.35, max: 0.35, c: c1, r: 70 * s });
    }

    /* Noël : poussière d'étoiles dorée */
    function sparkle(x, y) {
        if (sparks.length > MAX_SPARKS) return;
        var s = size();
        for (var i = 0; i < 48; i++) {
            var ang = rand(0, Math.PI * 2);
            var sp = rand(30, 150) * s;
            var life = rand(0.8, 1.6);
            sparks.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 40, life: life, max: life, c: pick(COLORS.noel), w: rand(1, 2), tw: true, g: 0.35 });
        }
        sparks.push({ flash: true, x: x, y: y, life: 0.3, max: 0.3, c: '255,230,173', r: 46 * s });
    }

    /* sparkleOnly : étincelles sur place, quelle que soit la fête */
    function burstAt(x, y, sparkleOnly) {
        if (motion.matches) return;
        if (mode === 'nouvel-an' && !sparkleOnly) launch(x + rand(-8, 8), y);
        else sparkle(x, y);
    }

    /* ---------------- Boucle ---------------- */

    function update(dt) {
        clock += dt;
        snow += ((mode === 'noel' ? 1 : 0) - snow) * Math.min(1, dt * 1.2);
        wind += (windTarget - wind) * Math.min(1, dt * 0.8);

        if (snow > 0.01) {
            for (var i = 0; i < flakes.length; i++) {
                var f = flakes[i];
                f.y += f.vy * dt;
                f.x += wind * (0.4 + f.r / 3.4) * dt;
                if (f.y > H + 12) { f.y = -12; f.x = rand(0, W); }
                if (f.x > W + 30) f.x -= W + 60;
                else if (f.x < -30) f.x += W + 60;
            }
        }

        if (mode === 'nouvel-an' && clock > nextAuto) {
            launch(rand(W * 0.12, W * 0.88), rand(H * 0.12, H * 0.42));
            nextAuto = clock + rand(1.1, 2.6);
        }

        for (var q = queue.length - 1; q >= 0; q--) {
            if (clock >= queue[q].at) {
                var item = queue.splice(q, 1)[0];
                if (item.kind === 'sparkle') sparkle(item.x, item.y);
                else launch(item.x, item.y);
            }
        }

        for (var r = rockets.length - 1; r >= 0; r--) {
            var k = rockets[r];
            k.vy += ROCKET_GRAVITY * dt;
            k.x += k.vx * dt;
            k.y += k.vy * dt;
            if (k.vy >= -25) {
                explode(k.x, k.y);
                rockets.splice(r, 1);
            }
        }

        var drag = Math.pow(DRAG, dt * 60);
        for (var j = sparks.length - 1; j >= 0; j--) {
            var p = sparks[j];
            p.life -= dt;
            if (p.life <= 0) { sparks.splice(j, 1); continue; }
            if (p.flash) continue;
            p.vx *= drag;
            p.vy = p.vy * drag + SPARK_GRAVITY * p.g * dt;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
        }
    }

    function draw() {
        ctx.clearRect(0, 0, W, H);

        /* Étoiles */
        ctx.fillStyle = '#dfeaff';
        for (var i = 0; i < stars.length; i++) {
            var st = stars[i];
            ctx.globalAlpha = st.a * (0.55 + 0.45 * Math.sin(clock * st.s + st.p));
            ctx.beginPath();
            ctx.arc(st.x * W, st.y * H * 0.85, st.r, 0, 6.283);
            ctx.fill();
        }

        /* Neige */
        if (snow > 0.01) {
            for (var n = 0; n < flakes.length; n++) {
                var f = flakes[n];
                var d = f.r * 4;
                ctx.globalAlpha = f.a * snow;
                ctx.drawImage(flakeSprite, f.x + Math.sin(clock * f.sway + f.p) * f.amp - d / 2, f.y - d / 2, d, d);
            }
        }
        ctx.globalAlpha = 1;

        /* Fusées et étincelles (mode additif = lumière) */
        if (rockets.length || sparks.length) {
            ctx.globalCompositeOperation = 'lighter';
            ctx.lineCap = 'round';

            for (var r = 0; r < rockets.length; r++) {
                var k = rockets[r];
                ctx.strokeStyle = 'rgba(' + k.c + ',.85)';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(k.x - k.vx * 0.05, k.y - k.vy * 0.05);
                ctx.lineTo(k.x, k.y);
                ctx.stroke();
            }

            for (var j = 0; j < sparks.length; j++) {
                var p = sparks[j];
                var al = Math.min(1, (p.life / p.max) * 1.4);
                if (p.flash) {
                    var g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
                    g.addColorStop(0, 'rgba(' + p.c + ',' + (0.45 * al) + ')');
                    g.addColorStop(1, 'rgba(' + p.c + ',0)');
                    ctx.fillStyle = g;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, 6.283);
                    ctx.fill();
                    continue;
                }
                if (p.tw) al *= 0.5 + 0.5 * Math.sin(clock * 28 + j);
                ctx.strokeStyle = 'rgba(' + p.c + ',' + al + ')';
                ctx.lineWidth = p.w;
                ctx.beginPath();
                ctx.moveTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
                ctx.lineTo(p.x, p.y);
                ctx.stroke();
            }
            ctx.globalCompositeOperation = 'source-over';
        }
    }

    function frame(now) {
        raf = requestAnimationFrame(frame);
        var dt = Math.min(0.05, (now - last) / 1000 || 0);
        last = now;
        update(dt);
        draw();
    }

    function start() {
        if (raf || motion.matches || document.hidden) return;
        last = performance.now();
        raf = requestAnimationFrame(frame);
    }

    function stop() {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
    }

    function onMotionChange() {
        if (motion.matches) { stop(); draw(); } else start();
    }

    /* ---------------- Événements ---------------- */

    window.addEventListener('resize', resize);

    document.addEventListener('visibilitychange', function () {
        if (document.hidden) stop(); else start();
    });

    if (motion.addEventListener) motion.addEventListener('change', onMotionChange);
    else if (motion.addListener) motion.addListener(onMotionChange);

    /* La souris fait souffler un léger vent sur la neige */
    window.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'mouse' && W) windTarget = (e.clientX / W - 0.5) * 60;
    }, { passive: true });

    /* Toucher le ciel (hors texte et boutons) déclenche un effet */
    window.addEventListener('pointerdown', function (e) {
        if (motion.matches || e.button > 0) return;
        var t = e.target;
        if (t && t.closest && t.closest('a, button, input, label, dialog, h1, h2, h3, p, figure, .intro, .tile, .paper, .cal, .tapes, .countdown, .topbar')) return;
        burstAt(e.clientX, e.clientY);
    });

    /* ---------------- API publique ---------------- */

    window.Sky = {
        setMode: function (m) {
            if (m === mode) return;
            mode = m;
            if (m === 'nouvel-an') nextAuto = clock + 0.4;
            if (!raf) draw();
        },
        burst: burstAt,
        /* Grand final : salve de fusées (Nouvel An) ou pluie d'étincelles (Noël) */
        finale: function () {
            if (motion.matches) return;
            var kind = mode === 'nouvel-an' ? 'rocket' : 'sparkle';
            var count = kind === 'rocket' ? 14 : 9;
            for (var i = 0; i < count; i++) {
                queue.push({ kind: kind, at: clock + i * 0.24 + rand(0, 0.15), x: rand(W * 0.1, W * 0.9), y: rand(H * 0.1, H * 0.45) });
            }
        }
    };

    resize();
    start();
})();
