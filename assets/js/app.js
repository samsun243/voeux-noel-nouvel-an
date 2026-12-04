/* ==========================================================================
   PRIMS-TECH · Vœux de fin d'année
   - Enveloppe d'ouverture
   - Choix de la fête (Noël / Nouvel An) et mise à jour des années
   - Compte à rebours
   - Vœux personnalisés : ?pour=Nom
   - Calendrier de l'Avent / 12 vœux pour l'année
   - Partage (WhatsApp, copie du lien, partage natif)
   ========================================================================== */
(function () {
    'use strict';

    /* Adresse publique du site : utilisée pour les liens générés
       quand la page est ouverte en local (file://). */
    var CANONICAL = 'https://samsun243.github.io/voeux-noel-nouvel-an/';
    var FETES = ['noel', 'nouvel-an'];

    var root = document.documentElement;
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var current = FETES.indexOf(root.dataset.fete) >= 0 ? root.dataset.fete : 'noel';

    function $(sel) { return document.querySelector(sel); }
    function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }
    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function store(kind) {
        try { return window[kind]; } catch (e) { return null; }
    }

    /* ---------------- Contenu du calendrier ---------------- */

    var ADVENT = [
        ['🎄', 'Le compte à rebours est lancé : que chaque jour de décembre vous apporte un petit bonheur.'],
        ['☕', 'Prenez un café avec quelqu\'un qui compte pour vous aujourd\'hui.'],
        ['💡', 'Une idée notée aujourd\'hui peut devenir le grand projet de demain.'],
        ['🤝', 'Merci de faire partie de l\'aventure PRIMS-TECH.'],
        ['💾', 'Sauvegardez vos fichiers importants : votre « vous » de demain vous dira merci.'],
        ['😊', 'Souriez : la bienveillance est contagieuse.'],
        ['🌙', 'Déconnectez-vous une heure ce soir. Les notifications peuvent attendre.'],
        ['🏆', 'Célébrez une petite victoire de votre année. Elle le mérite.'],
        ['🔐', 'Changez un mot de passe trop ancien : la sécurité, c\'est aussi prendre soin de soi.'],
        ['📞', 'Appelez quelqu\'un que vous n\'avez pas entendu depuis longtemps.'],
        ['📦', 'Faites un peu de rangement : ce qu\'on libère dehors libère aussi dedans.'],
        ['⏳', 'À mi-chemin de Noël : l\'impatience grandit, et c\'est très bien ainsi.'],
        ['💬', 'Offrez un compliment sincère à un collègue.'],
        ['🛠️', 'Un bon outil fait gagner des heures ; une bonne équipe fait gagner des années.'],
        ['🎶', 'Écoutez votre chanson de Noël préférée. Fort.'],
        ['📱', 'Mettez à jour votre téléphone : il passera les fêtes en pleine forme.'],
        ['✍️', 'Notez trois réussites de votre année. Il y en a plus que vous ne croyez.'],
        ['🍽️', 'Partagez un repas, partagez une histoire.'],
        ['🎁', 'Votre confiance est notre plus beau cadeau. Merci.'],
        ['✨', 'Les grandes réussites commencent souvent par un simple « et si… ? »'],
        ['🌅', 'Le jour le plus court de l\'année : dès demain, la lumière revient.'],
        ['💌', 'Écrivez un petit mot à quelqu\'un qui a illuminé votre année.'],
        ['🧘', 'Dernière ligne droite : respirez, tout sera prêt à temps.'],
        ['🕯️', 'C\'est le réveillon. Profitez de chaque instant avec ceux que vous aimez.']
    ];

    var MONTHS = [
        ['Janvier', '🚀', 'Un nouveau départ : fixez-vous un objectif simple, et tenez-le.'],
        ['Février', '❤️', 'Prenez soin de ceux qui vous entourent : ils sont votre plus grande force.'],
        ['Mars', '💡', 'Osez lancer le projet qui vous trotte dans la tête.'],
        ['Avril', '📚', 'Apprenez quelque chose de nouveau, juste pour le plaisir.'],
        ['Mai', '🛠️', 'Célébrez le travail accompli, le vôtre comme celui des autres.'],
        ['Juin', '🌴', 'Faites une vraie pause : le repos aussi est productif.'],
        ['Juillet', '🧭', 'Mi-parcours : faites le point, ajustez, repartez.'],
        ['Août', '🌅', 'Profitez des longues soirées avec vos proches.'],
        ['Septembre', '⚡', 'Une rentrée pleine d\'énergie : vos idées méritent d\'être entendues.'],
        ['Octobre', '🔐', 'Protégez vos données comme vous protégez votre maison.'],
        ['Novembre', '🙏', 'Dites merci. Souvent. Sincèrement.'],
        ['Décembre', '🏆', 'Regardez le chemin parcouru, et savourez-le.']
    ];

    /* ---------------- Dates ---------------- */

    /* noel : année du prochain (ou de l'actuel) Noël
       new  : année que l'on fête au Nouvel An */
    function computeYears(now) {
        var y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
        return {
            now: y,
            noel: m === 11 && d >= 27 ? y + 1 : y,
            'new': m === 0 ? y : y + 1
        };
    }

    function targetDate(fete, Y) {
        return fete === 'noel' ? new Date(Y.noel, 11, 25) : new Date(Y['new'], 0, 1);
    }

    function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }

    function frenchDate(d) {
        var text = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
        return d.getDate() === 1 ? text.replace(/^1 /, '1er ') : text;
    }

    var Y = computeYears(new Date());
    var lastDayKey = '';

    function fillYears() {
        var map = { now: Y.now, noel: Y.noel, 'new': Y['new'], old: Y['new'] - 1 };
        $$('[data-year]').forEach(function (el) {
            var v = String(map[el.dataset.year]);
            if (el.textContent !== v) el.textContent = v;
        });
    }

    /* ---------------- Personnalisation ---------------- */

    function cleanName(value) {
        return String(value || '')
            .replace(/[\u0000-\u001f\u007f]/g, '')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, 40);
    }

    var pour = cleanName(new URLSearchParams(location.search).get('pour'));

    function updateTitle() {
        var base = current === 'noel' ? 'Joyeux Noël' : 'Bonne année ' + Y['new'];
        document.title = base + (pour ? ', ' + pour : '') + ' · PRIMS-TECH';
    }

    function personalize() {
        if (pour) {
            $('#dedicace-nom').textContent = pour;
            $('#dedicace').hidden = false;
            $('#intro-title').textContent = pour + ', une carte de vœux vous attend';
        }
        $('#salutation').textContent = pour ? pour + ',' : 'À vous qui nous faites confiance,';
        $('#lettre-date').textContent = frenchDate(new Date());
    }

    /* ---------------- Terminal ---------------- */

    var terminal = $('#terminal');
    var typingTimer = 0;

    function typeTerminal() {
        var text = current === 'noel'
            ? 'prims-tech --voeux noel-' + Y.noel
            : 'prims-tech --init ' + Y['new'];
        clearInterval(typingTimer);
        if (reduceMotion) { terminal.textContent = text; return; }
        var i = 0;
        terminal.textContent = '';
        typingTimer = setInterval(function () {
            i += 1;
            terminal.textContent = text.slice(0, i);
            if (i >= text.length) clearInterval(typingTimer);
        }, 42);
    }

    /* ---------------- Compte à rebours ---------------- */

    var countdown = $('.countdown');
    var cdGrid = $('#cd-grid');
    var cdDone = $('#cd-done');
    var chipDays = $('#chip-days');
    var nums = {}, names = {};
    $$('[data-unit]').forEach(function (el) { nums[el.dataset.unit] = el; });
    $$('[data-name]').forEach(function (el) { names[el.dataset.name] = el; });

    var LABELS = {
        d: ['jour', 'jours'],
        h: ['heure', 'heures'],
        m: ['minute', 'minutes'],
        s: ['seconde', 'secondes']
    };
    var wasCounting = {};
    var celebrated = {};

    function setUnit(unit, value) {
        var el = nums[unit];
        var text = pad(value);
        if (el.textContent !== text) {
            el.textContent = text;
            if (!reduceMotion) {
                el.classList.remove('tick');
                void el.offsetWidth; // relance l'animation
                el.classList.add('tick');
            }
        }
        var label = LABELS[unit][value < 2 ? 0 : 1];
        if (names[unit].textContent !== label) names[unit].textContent = label;
    }

    function tick() {
        var now = new Date();
        var next = computeYears(now);
        if (next.now !== Y.now || next.noel !== Y.noel || next['new'] !== Y['new']) {
            Y = next;
            fillYears();
            updateTitle();
        }

        /* Nouveau jour : nouvelle case du calendrier, nouvelle date de lettre */
        var dayKey = now.toDateString();
        if (lastDayKey && dayKey !== lastDayKey) {
            renderCalendar();
            $('#lettre-date').textContent = frenchDate(now);
        }
        lastDayKey = dayKey;

        var target = targetDate(current, Y);
        var diff = target - now;
        var done = diff <= 0;
        cdGrid.hidden = done;
        cdDone.hidden = !done;
        countdown.classList.toggle('is-done', done);

        var days = Math.round((startOfDay(target) - startOfDay(now)) / 86400000);
        var chipText = done ? 'Jour J' : (days === 0 ? 'Ce soir' : 'J-' + days);
        if (chipDays.textContent !== chipText) chipDays.textContent = chipText;

        if (done) {
            if (!celebrated[current]) {
                celebrated[current] = true;
                /* Feu d'artifice : tout de suite si on vient de passer minuit,
                   sinon juste après l'arrivée sur la page. */
                setTimeout(function () {
                    if (window.Sky && !root.classList.contains('intro-on')) window.Sky.finale();
                }, wasCounting[current] ? 0 : 900);
            }
            wasCounting[current] = false;
            return;
        }

        wasCounting[current] = true;
        var s = Math.floor(diff / 1000);
        setUnit('d', Math.floor(s / 86400));
        setUnit('h', Math.floor((s % 86400) / 3600));
        setUnit('m', Math.floor((s % 3600) / 60));
        setUnit('s', s % 60);
    }

    function schedule() {
        tick();
        setTimeout(schedule, 1000 - (Date.now() % 1000) + 20);
    }

    /* ---------------- Calendrier ---------------- */

    var calGrid = $('#cal-grid');
    var calPanel = $('#cal-panel');
    var OPENED_KEY = 'pt-cases-ouvertes';
    var opened = (function () {
        var ls = store('localStorage');
        try { return JSON.parse((ls && ls.getItem(OPENED_KEY)) || '{}') || {}; } catch (e) { return {}; }
    })();

    function saveOpened() {
        var ls = store('localStorage');
        try { if (ls) ls.setItem(OPENED_KEY, JSON.stringify(opened)); } catch (e) { /* stockage indisponible */ }
    }

    function calendarItems() {
        var now = new Date();
        var items = [];
        if (current === 'noel') {
            for (var d = 1; d <= 24; d++) {
                items.push({
                    key: 'noel-' + Y.noel + '-' + d,
                    num: String(d),
                    sub: 'déc.',
                    emoji: ADVENT[d - 1][0],
                    text: ADVENT[d - 1][1],
                    title: d === 1 ? '1er décembre' : d + ' décembre',
                    unlocked: now >= new Date(Y.noel, 11, d),
                    today: now.getFullYear() === Y.noel && now.getMonth() === 11 && now.getDate() === d
                });
            }
        } else {
            MONTHS.forEach(function (m, i) {
                items.push({
                    key: 'na-' + Y['new'] + '-' + i,
                    num: pad(i + 1),
                    sub: m[0],
                    emoji: m[1],
                    text: m[2],
                    title: m[0] + ' ' + Y['new'],
                    unlocked: true,
                    today: now.getFullYear() === Y['new'] && now.getMonth() === i
                });
            });
        }
        return items;
    }

    function showPanel(kicker, emoji, text) {
        $('#cal-kicker').textContent = kicker;
        $('#cal-emoji').textContent = emoji;
        $('#cal-text').textContent = text;
        if (!reduceMotion) {
            calPanel.classList.remove('pop');
            void calPanel.offsetWidth;
            calPanel.classList.add('pop');
        }
    }

    function selectTile(btn) {
        $$('.cal-tile.is-selected').forEach(function (b) { b.classList.remove('is-selected'); });
        if (btn) btn.classList.add('is-selected');
    }

    function renderCalendar() {
        var items = calendarItems();
        calGrid.className = 'cal-grid ' + (current === 'noel' ? 'is-advent' : 'is-months');
        calGrid.textContent = '';

        var defaultItem = null, defaultBtn = null;

        items.forEach(function (it) {
            var li = document.createElement('li');
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'cal-tile';
            if (it.today) btn.classList.add('is-today');
            if (opened[it.key] && it.unlocked) btn.classList.add('is-open');
            if (!it.unlocked) {
                btn.setAttribute('aria-disabled', 'true');
                btn.setAttribute('aria-label', it.title + ' : disponible le ' + it.title);
            } else {
                btn.setAttribute('aria-label', it.title + ' : ouvrir la case');
            }

            var front = document.createElement('span');
            front.className = 'cal-face cal-front';
            var num = document.createElement('span');
            num.className = 'cal-num';
            num.textContent = it.num;
            var sub = document.createElement('span');
            sub.className = 'cal-sub';
            sub.textContent = it.sub;
            front.appendChild(num);
            front.appendChild(sub);
            if (!it.unlocked) {
                front.insertAdjacentHTML('beforeend', '<svg class="cal-lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>');
            }

            var back = document.createElement('span');
            back.className = 'cal-face cal-back';
            var emoji = document.createElement('span');
            emoji.className = 'cal-emoji';
            emoji.textContent = it.emoji;
            var sub2 = document.createElement('span');
            sub2.className = 'cal-sub';
            sub2.textContent = it.sub === 'déc.' ? it.num + ' déc.' : it.sub;
            back.appendChild(emoji);
            back.appendChild(sub2);

            btn.appendChild(front);
            btn.appendChild(back);
            li.appendChild(btn);
            calGrid.appendChild(li);

            btn.addEventListener('click', function () {
                if (!it.unlocked) {
                    showPanel(it.title, '🔒', 'Patience ! Cette case s\'ouvrira le ' + it.title + '.');
                    selectTile(null);
                    if (!reduceMotion) {
                        btn.classList.remove('shake');
                        void btn.offsetWidth;
                        btn.classList.add('shake');
                    }
                    return;
                }
                if (!opened[it.key]) {
                    opened[it.key] = true;
                    saveOpened();
                    btn.classList.add('is-open');
                    if (window.Sky) {
                        var r = btn.getBoundingClientRect();
                        window.Sky.burst(r.left + r.width / 2, r.top + r.height / 2, true);
                    }
                }
                selectTile(btn);
                showPanel(it.title, it.emoji, it.text);
            });

            if (it.today) { defaultItem = it; defaultBtn = btn; }
        });

        /* Message affiché par défaut */
        if (defaultItem && defaultItem.unlocked) {
            var isOpened = !!opened[defaultItem.key];
            showPanel(defaultItem.title + ' · aujourd\'hui', isOpened ? defaultItem.emoji : '🎁',
                isOpened ? defaultItem.text : 'Votre case du jour vous attend. Touchez-la pour l\'ouvrir !');
            if (opened[defaultItem.key]) selectTile(defaultBtn);
        } else if (current === 'noel') {
            var anyOpen = items.some(function (it) { return it.unlocked; });
            showPanel('Calendrier de l\'Avent', '🎄', anyOpen
                ? 'Touchez une case déjà ouverte pour relire son message.'
                : 'Le calendrier s\'ouvre le 1er décembre. Revenez vite !');
        } else {
            var first = items[0];
            showPanel(first.title, first.emoji, first.text);
        }
    }

    /* ---------------- Changement de fête ---------------- */

    function setFete(fete, fromUser) {
        if (FETES.indexOf(fete) < 0) return;
        var changed = fete !== current;
        current = fete;
        root.dataset.fete = fete;

        $$('[data-set-fete]').forEach(function (btn) {
            btn.setAttribute('aria-pressed', String(btn.dataset.setFete === fete));
        });

        updateTitle();
        typeTerminal();
        tick();
        renderCalendar();
        if (window.Sky) window.Sky.setMode(fete);

        if (fromUser && changed) {
            root.classList.toggle('alt'); // rejoue les animations d'entrée
            try {
                var url = new URL(location.href);
                url.searchParams.set('fete', fete);
                history.replaceState(null, '', url.toString());
            } catch (e) { /* file:// sur certains navigateurs */ }
        }
    }

    /* ---------------- Enveloppe d'ouverture ---------------- */

    function setupIntro() {
        var intro = $('#intro');
        if (!intro) return;
        if (!root.classList.contains('intro-on')) { intro.remove(); return; }

        var behind = [$('#topbar'), $('main'), $('.site-footer')];
        behind.forEach(function (el) { if (el) el.inert = true; });

        var btn = $('#intro-open');
        btn.focus({ preventScroll: true });

        var isOpen = false;
        function open() {
            if (isOpen) return;
            isOpen = true;
            var ss = store('sessionStorage');
            try { if (ss) ss.setItem('pt-carte-ouverte', '1'); } catch (e) { /* stockage indisponible */ }

            intro.classList.add('opening');
            setTimeout(function () {
                intro.classList.add('opened');
                root.classList.remove('intro-on');
                behind.forEach(function (el) { if (el) el.inert = false; });
                root.classList.toggle('alt'); // le hero entre en scène
                if (window.Sky) window.Sky.finale();
                setTimeout(function () { intro.remove(); }, reduceMotion ? 0 : 900);
            }, reduceMotion ? 0 : 1500);
        }

        btn.addEventListener('click', open);
        intro.addEventListener('keydown', function (e) { if (e.key === 'Escape') open(); });
    }

    /* ---------------- Sapin-circuit (SVG généré) ---------------- */

    function buildTree(svg) {
        if (!svg) return;
        var cx = 200;

        /* Contour gauche (x relatif au centre) : sommet, puis pointe / creux de chaque étage */
        var left = [[0, 84], [-70, 168], [-34, 160], [-112, 252], [-62, 242], [-152, 336], [-90, 326], [-186, 420]];
        var right = left.slice(1).reverse().map(function (p) { return [-p[0], p[1]]; });
        var outline = left.concat(right);
        /* Le retour au sommet est écrit explicitement (L) : certains navigateurs
           n'incluent pas le segment de fermeture (Z) dans pathLength. */
        var outlineD = 'M' + outline.concat([left[0]]).map(function (p) { return (cx + p[0]) + ' ' + p[1]; }).join(' L') + ' Z';

        /* Demi-largeur intérieure du sapin à la hauteur y */
        function inner(y) { return 0.34 * (y - 60); }

        var LIGHT_COLORS = ['#f4c56a', '#ff5d6c', '#7fb2ff', '#ffe6ad', '#38bdf8'];
        var lights = [];
        var traces = 'M200 108 V414';
        var pads = '';

        /* Branches du circuit, alternées gauche / droite */
        [150, 182, 214, 246, 278, 310, 342, 374, 402].forEach(function (y, i) {
            var side = i % 2 ? 1 : -1;
            var hw = inner(y);
            var h = hw * 0.5;
            var d = Math.min(12, hw * 0.25);
            var x1 = cx + side * h;
            var x2 = cx + side * (h + d);
            traces += ' M200 ' + y + ' H' + x1.toFixed(1) + ' L' + x2.toFixed(1) + ' ' + (y + d).toFixed(1);
            if (i % 2 === 0) lights.push([x2, y + d, 3.6]);
            else pads += '<circle class="pad" cx="' + x2.toFixed(1) + '" cy="' + (y + d).toFixed(1) + '" r="3.2"/>';

            /* Petite dérivation de l'autre côté dans la moitié basse */
            if (y >= 278) {
                var hx = cx - side * hw * 0.32;
                traces += ' M200 ' + (y + 10) + ' H' + hx.toFixed(1);
                pads += '<circle class="pad" cx="' + hx.toFixed(1) + '" cy="' + (y + 10) + '" r="2.6"/>';
            }
        });

        /* Guirlande : pointes des étages + milieux des bords */
        for (var k = 1; k < left.length; k += 2) {
            var tip = left[k];
            lights.push([cx + tip[0], tip[1], 5]);
            lights.push([cx - tip[0], tip[1], 5]);
            var from = left[k - 1];
            var mx = (from[0] + tip[0]) / 2, my = (from[1] + tip[1]) / 2;
            lights.push([cx + mx, my, 4]);
            lights.push([cx - mx, my, 4]);
        }

        var lightsSvg = lights.map(function (l, i) {
            var color = LIGHT_COLORS[i % LIGHT_COLORS.length];
            var style = '--d:' + (1.6 + (i * 0.37) % 1.8).toFixed(2) + 's;--delay:-' + ((i * 0.53) % 2.4).toFixed(2) + 's';
            return '<g class="light" style="' + style + '">' +
                '<circle cx="' + l[0].toFixed(1) + '" cy="' + l[1].toFixed(1) + '" r="' + (l[2] * 2.6).toFixed(1) + '" fill="' + color + '" opacity=".16"/>' +
                '<circle cx="' + l[0].toFixed(1) + '" cy="' + l[1].toFixed(1) + '" r="' + l[2] + '" fill="' + color + '"/>' +
                '</g>';
        }).join('');

        /* Étoile au sommet */
        var starPts = [];
        for (var i = 0; i < 10; i++) {
            var a = -Math.PI / 2 + i * Math.PI / 5;
            var rr = i % 2 ? 8.5 : 21;
            starPts.push((cx + Math.cos(a) * rr).toFixed(1) + ',' + (58 + Math.sin(a) * rr).toFixed(1));
        }

        /* Paquets de données qui circulent sur le contour et le tronc */
        var packets = reduceMotion ? '' :
            [0, -3, -6].map(function (begin) {
                return '<circle class="packet" r="2.2"><animateMotion dur="9s" begin="' + begin + 's" repeatCount="indefinite"><mpath href="#tree-outline"/></animateMotion></circle>';
            }).join('') +
            '<circle class="packet" r="1.8"><animateMotion dur="2.8s" repeatCount="indefinite" path="M200 108 V414"/></circle>';

        svg.innerHTML =
            '<defs>' +
                '<linearGradient id="tree-stroke" x1="0" y1="0" x2="0" y2="1">' +
                    '<stop offset="0" stop-color="#ffe6ad"/><stop offset=".35" stop-color="#7fb2ff"/><stop offset="1" stop-color="#2a5d96"/>' +
                '</linearGradient>' +
                '<linearGradient id="tree-fill" x1="0" y1="0" x2="0" y2="1">' +
                    '<stop offset="0" stop-color="#7fb2ff" stop-opacity=".18"/><stop offset="1" stop-color="#2a5d96" stop-opacity=".05"/>' +
                '</linearGradient>' +
                '<radialGradient id="star-glow">' +
                    '<stop offset="0" stop-color="#ffe6ad" stop-opacity=".8"/><stop offset="1" stop-color="#f4c56a" stop-opacity="0"/>' +
                '</radialGradient>' +
                '<filter id="tree-glow" x="-50%" y="-50%" width="200%" height="200%">' +
                    '<feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>' +
                '</filter>' +
            '</defs>' +
            '<line class="ground" x1="96" y1="490" x2="304" y2="490"/>' +
            '<path id="tree-outline" class="outline" pathLength="1" filter="url(#tree-glow)" d="' + outlineD + '"/>' +
            '<path class="trace" pathLength="1" d="' + traces + '"/>' +
            pads +
            /* Tronc : une puce électronique */
            '<g>' +
                '<line class="pin" x1="188" y1="420" x2="188" y2="432"/>' +
                '<line class="pin" x1="200" y1="414" x2="200" y2="432"/>' +
                '<line class="pin" x1="212" y1="420" x2="212" y2="432"/>' +
                '<line class="pin" x1="168" y1="444" x2="176" y2="444"/><line class="pin" x1="168" y1="454" x2="176" y2="454"/><line class="pin" x1="168" y1="464" x2="176" y2="464"/>' +
                '<line class="pin" x1="224" y1="444" x2="232" y2="444"/><line class="pin" x1="224" y1="454" x2="232" y2="454"/><line class="pin" x1="224" y1="464" x2="232" y2="464"/>' +
                '<rect class="chip-body" x="176" y="432" width="48" height="42" rx="6"/>' +
                '<circle cx="184" cy="440" r="2" fill="rgba(127,178,255,.8)"/>' +
                '<text class="silk" x="200" y="458" text-anchor="middle">PT</text>' +
            '</g>' +
            '<text class="silk" x="238" y="484">U1</text>' +
            '<text class="silk" x="200" y="512" text-anchor="middle">NOEL_<tspan data-year="noel">' + Y.noel + '</tspan>.PCB</text>' +
            '<g filter="url(#tree-glow)">' + lightsSvg + '</g>' +
            '<g class="star">' +
                '<circle cx="200" cy="58" r="44" fill="url(#star-glow)" opacity=".55"/>' +
                '<polygon points="' + starPts.join(' ') + '" fill="#ffe6ad" stroke="#f4c56a" stroke-width="1.5" stroke-linejoin="round"/>' +
            '</g>' +
            packets;
    }

    /* ---------------- Partage ---------------- */

    function buildLink(fete, name) {
        var base = location.protocol === 'file:' ? CANONICAL : location.href.split(/[?#]/)[0];
        var url = new URL(base);
        if (fete) url.searchParams.set('fete', fete);
        if (name) url.searchParams.set('pour', name);
        return url.toString();
    }

    function shareText(fete, name) {
        var who = name ? name + ', ' : '';
        return fete === 'noel'
            ? '🎄 ' + who + 'toute l\'équipe PRIMS-TECH vous souhaite un joyeux Noël ! Ouvrez votre carte :'
            : '✨ ' + who + 'toute l\'équipe PRIMS-TECH vous souhaite une bonne année ' + Y['new'] + ' ! Ouvrez votre carte :';
    }

    function copyText(text) {
        if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacyCopy(text); });
        }
        return Promise.resolve(legacyCopy(text));
    }

    function legacyCopy(text) {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        ta.remove();
        return ok;
    }

    function nativeShare(fete, name) {
        return navigator.share({ title: document.title, text: shareText(fete, name), url: buildLink(fete, name) })
            .then(function () { return true; }, function (err) { return err && err.name === 'AbortError'; });
    }

    var toastEl = $('#toast');
    var toastTimer = 0;
    function toast(message) {
        toastEl.textContent = message;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2800);
    }

    function copyWithFeedback(link) {
        copyText(link).then(function (ok) {
            toast(ok ? 'Lien copié ✓ Il ne reste plus qu\'à le coller.' : 'Copie impossible : sélectionnez le lien à la main.');
        });
    }

    /* ---------------- Interface ---------------- */

    function bindUI() {
        $$('[data-set-fete]').forEach(function (btn) {
            btn.addEventListener('click', function () { setFete(btn.dataset.setFete, true); });
        });

        /* Bouton « Partager » : lien générique de la fête affichée */
        $('#share').addEventListener('click', function () {
            if (navigator.share) {
                nativeShare(current, '').then(function (ok) { if (!ok) copyWithFeedback(buildLink(current, '')); });
            } else {
                copyWithFeedback(buildLink(current, ''));
            }
        });

        /* Fenêtre « vœux personnalisés » */
        var dialog = $('#perso');
        var form = $('#perso-form');
        var nameInput = $('#perso-name');
        var linkOut = $('#perso-link');
        var shareBtn = $('#perso-share');
        var openers = $$('[data-open-perso]');

        if (!dialog || typeof dialog.showModal !== 'function') {
            openers.forEach(function (b) { b.hidden = true; });
            return;
        }

        function chosenFete() {
            var checked = form.querySelector('input[name="fete"]:checked');
            return checked ? checked.value : current;
        }
        function refreshLink() {
            linkOut.value = buildLink(chosenFete(), cleanName(nameInput.value));
        }

        if (navigator.share) shareBtn.hidden = false;

        openers.forEach(function (opener) {
            opener.addEventListener('click', function () {
                var radio = form.querySelector('input[name="fete"][value="' + current + '"]');
                if (radio) radio.checked = true;
                refreshLink();
                dialog.showModal();
                nameInput.focus();
            });
        });

        form.addEventListener('input', refreshLink);
        form.addEventListener('change', refreshLink);
        form.addEventListener('submit', function (e) { e.preventDefault(); });

        $('#perso-close').addEventListener('click', function () { dialog.close(); });
        dialog.addEventListener('click', function (e) { if (e.target === dialog) dialog.close(); });

        linkOut.addEventListener('focus', function () { linkOut.select(); });

        $('#perso-copy').addEventListener('click', function () { copyWithFeedback(linkOut.value); });

        $('#perso-wa').addEventListener('click', function () {
            var fete = chosenFete();
            var name = cleanName(nameInput.value);
            var message = shareText(fete, name) + ' ' + buildLink(fete, name);
            window.open('https://wa.me/?text=' + encodeURIComponent(message), '_blank', 'noopener');
        });

        shareBtn.addEventListener('click', function () {
            nativeShare(chosenFete(), cleanName(nameInput.value));
        });
    }

    function setupTopbar() {
        var bar = $('#topbar');
        function onScroll() { bar.classList.toggle('scrolled', window.scrollY > 8); }
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
    }

    function setupReveal() {
        if (reduceMotion || !('IntersectionObserver' in window)) return;
        root.classList.add('reveal-on');
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    io.unobserve(entry.target);
                }
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
        $$('[data-reveal]').forEach(function (el) { io.observe(el); });
    }

    /* ---------------- Démarrage ---------------- */

    personalize();
    buildTree($('#tree'));
    fillYears();
    setFete(current, false);
    schedule();
    bindUI();
    setupTopbar();
    setupReveal();
    setupIntro();
})();
