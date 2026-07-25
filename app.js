        /* ============================================
   FutureLab · Grid Dashboard App
   ============================================ */

        (function () {
            'use strict';

            // ============================================================
            //  STATE
            // ============================================================
            const state = {
                widgets: [],
                background: { type: 'preset', value: 'cyber-1', url: '', blur: 2 },
                theme: 'dark',
                accentColor: '#00f0ff',
                shape: 'rounded',
                editing: false,
                nextId: 1,
                bgInterval: null,
                gridCols: 6,
                gridRows: 4,
                cellSize: 140,
                gap: 12,
                padding: 20,
            };

            let dragState = null;
            let resizeState = null;

            // ============================================================
            //  PRESETS & CONSTANTS
            // ============================================================
            const BG_PRESETS = [
                { id: 'cyber-1', label: 'Cyber 1', url: 'wallpaper/cyber-1.svg' },
                { id: 'cyber-2', label: 'Cyber 2', url: 'wallpaper/cyber-2.svg' },
                { id: 'cyber-3', label: 'Neon', url: 'wallpaper/neon.svg' },
                { id: 'cyber-4', label: 'Grid', url: 'wallpaper/grid.svg' },
                { id: 'dark-1', label: 'Dark', url: 'wallpaper/dark.svg' },
                { id: 'space', label: 'Space', url: 'wallpaper/space.svg' },
            ];

            const SEARCH_ENGINES = {
                google: { label: 'Google', url: 'https://www.google.com/search?q=' },
                wikipedia: { label: 'Wikipedia', url: 'https://en.wikipedia.org/w/index.php?search=' },
                duckduckgo: { label: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=' },
                bing: { label: 'Bing', url: 'https://www.bing.com/search?q=' },
                github: { label: 'GitHub', url: 'https://github.com/search?q=' },
                youtube: { label: 'YouTube', url: 'https://www.youtube.com/results?search_query=' },
                reddit: { label: 'Reddit', url: 'https://www.reddit.com/search/?q=' },
                chatgpt: { label: 'ChatGPT', url: 'https://chatgpt.com/?q=' },
            };

            const BANGS = {
                '!g': { name: 'Google', url: 'https://www.google.com/search?q=' },
                '!yt': { name: 'YouTube', url: 'https://www.youtube.com/results?search_query=' },
                '!w': { name: 'Wikipedia', url: 'https://en.wikipedia.org/w/index.php?search=' },
                '!gh': { name: 'GitHub', url: 'https://github.com/search?q=' },
                '!r': { name: 'Reddit', url: 'https://www.reddit.com/search/?q=' },
                '!a': { name: 'Amazon', url: 'https://www.amazon.com/s?k=' },
                '!ai': { name: 'ChatGPT', url: 'https://chatgpt.com/?q=' },
                '!d': { name: 'DuckDuckGo', url: 'https://duckduckgo.com/?q=' },
            };

            // ============================================================
            //  DOM REFS
            // ============================================================
            const $grid = document.getElementById('grid');
            const $bgContainer = document.getElementById('bg-container');
            const $editToggle = document.getElementById('edit-toggle');
            const $editPanel = document.getElementById('edit-panel');
            const $contextMenu = document.getElementById('context-menu');
            const $calendarModal = document.getElementById('calendar-modal');
            const $calGrid = document.getElementById('cal-grid');
            const $calMonthYear = document.getElementById('cal-month-year');
            const $calPrev = document.getElementById('cal-prev');
            const $calNext = document.getElementById('cal-next');
            const $calClose = document.getElementById('cal-close');
            const $bgPresets = document.getElementById('bg-presets');
            const $bgUrlInput = document.getElementById('bg-url-input');
            const $bgUrlApply = document.getElementById('bg-url-apply');
            const $bgBlur = document.getElementById('bg-blur');
            const $bgBlurValue = document.getElementById('bg-blur-value');
            const $themeToggle = document.getElementById('theme-toggle');
            const $shapeBtns = document.getElementById('shape-btns');
            const $addWidgetBtns = document.getElementById('add-widget-btns');
            const $accentPicker = document.getElementById('accent-picker');
            const $saveConf = document.getElementById('save-conf');
            const $saveBookmarks = document.getElementById('save-bookmarks');
            const $backupExport = document.getElementById('backup-export');
            const $backupImport = document.getElementById('backup-import');
            const $backupImportInput = document.getElementById('backup-import-input');
            const $resetAll = document.getElementById('reset-all');
            const $cmdLauncherBtn = document.getElementById('cmd-launcher-btn');
            const $cmdPaletteModal = document.getElementById('cmd-palette-modal');
            const $cmdInput = document.getElementById('cmd-input');
            const $cmdResults = document.getElementById('cmd-results');

            let contextTargetId = null;
            let calDate = new Date();
            let cmdSelectedIndex = 0;
            let cmdCurrentItems = [];
            let ambientAudioCtx = null;
            let ambientNodes = null;

            // ============================================================
            //  UTILITY
            // ============================================================
            function uid() { return state.nextId++; }
            function getWidgetData(id) { return state.widgets.find(w => w.id === id); }
            function getWidgetEl(id) { return document.querySelector(`.widget[data-id="${id}"]`); }
            function formatTime(d) { return d.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
            function getFavicon(url) {
                try {
                    const u = new URL(url);
                    return `https://www.google.com/s2/favicons?domain=${u.hostname}&sz=64`;
                } catch { return ''; }
            }
            function clamp(n, min, max) { return Math.max(min, Math.min(n, max)); }
            function hexToRgb(hex) {
                if (!hex) return null;
                let c = hex.replace('#', '');
                if (c.length === 3) c = c.split('').map(x => x + x).join('');
                const num = parseInt(c, 16);
                if (isNaN(num)) return null;
                return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
            }

            const FALLBACK_QUOTES = [
                { text: "Don't let anyone define you. You define yourself.", author: "Billie Jean King" },
                { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
                { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
                { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
                { text: "Do what you can, with what you have, where you are.", author: "Theodore Roosevelt" },
                { text: "Your time is limited, so don't waste it living someone else's life.", author: "Steve Jobs" },
                { text: "Action is the foundational key to all success.", author: "Pablo Picasso" },
                { text: "Simplicity is the soul of efficiency.", author: "Austin Freeman" },
                { text: "Everything you've ever wanted is on the other side of fear.", author: "George Addair" },
                { text: "Quality is not an act, it is a habit.", author: "Aristotle" },
                { text: "Turn your wounds into wisdom.", author: "Oprah Winfrey" },
                { text: "Doubt kills more dreams than failure ever will.", author: "Suzy Kassem" },
                { text: "Be so good they can't ignore you.", author: "Steve Martin" },
                { text: "Dream big and dare to fail.", author: "Norman Vaughan" },
                { text: "Make each day your masterpiece.", author: "John Wooden" },
                { text: "Knowledge speaks, but wisdom listens.", author: "Jimi Hendrix" },
            ];

            async function fetchZenQuote() {
                const fetchWithTimeout = async (url, ms = 1200) => {
                    const controller = new AbortController();
                    const timeoutId = setTimeout(() => controller.abort(), ms);
                    try {
                        const res = await fetch(url, { signal: controller.signal });
                        clearTimeout(timeoutId);
                        if (!res.ok) return null;
                        let data = await res.json();
                        if (data && typeof data.contents === 'string') {
                            try { data = JSON.parse(data.contents); } catch (e) { }
                        }
                        if (Array.isArray(data) && data.length > 0 && data[0] && data[0].q) {
                            const qText = data[0].q.trim();
                            const aText = (data[0].a || 'Unknown').trim();
                            if (!qText.toLowerCase().includes('too many requests')) {
                                return { text: qText, author: aText };
                            }
                        }
                    } catch (e) { }
                    return null;
                };

                const endpoints = [
                    'https://api.allorigins.win/get?url=' + encodeURIComponent('https://zenquotes.io/api/random'),
                    'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent('https://zenquotes.io/api/random'),
                    'https://zenquotes.io/api/random'
                ];

                for (const url of endpoints) {
                    const result = await fetchWithTimeout(url, 1200);
                    if (result) return result;
                }

                return FALLBACK_QUOTES[Math.floor(Math.random() * FALLBACK_QUOTES.length)];
            }

            function playAudioChime() {
                try {
                    const ctx = new (window.AudioContext || window.webkitAudioContext)();
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(587.33, ctx.currentTime);
                    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3);
                    gain.gain.setValueAtTime(0.15, ctx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start();
                    osc.stop(ctx.currentTime + 0.4);
                } catch (e) { }
            }

            // ============================================================
            //  ACCENT COLOR SYSTEM
            // ============================================================
            function setAccentColor(hex) {
                if (!hex) return;
                state.accentColor = hex;
                document.documentElement.style.setProperty('--neon-cyan', hex);

                let h = hex.replace('#', '');
                if (h.length === 3) h = h.split('').map(c => c + c).join('');
                const r = parseInt(h.substring(0, 2), 16) || 0;
                const g = parseInt(h.substring(2, 4), 16) || 240;
                const b = parseInt(h.substring(4, 6), 16) || 255;

                document.documentElement.style.setProperty('--neon-cyan-dim', `rgba(${r}, ${g}, ${b}, 0.18)`);

                if ($accentPicker && $accentPicker.value !== hex) {
                    $accentPicker.value = hex;
                }

                const $presets = document.getElementById('accent-presets');
                if ($presets) {
                    $presets.querySelectorAll('.accent-dot').forEach(dot => {
                        dot.classList.toggle('active', dot.dataset.color.toLowerCase() === hex.toLowerCase());
                    });
                }

                saveState();
            }

            // ============================================================
            //  GRID CALCULATION
            // ============================================================
            function calcGrid() {
                const vw = window.innerWidth;
                const vh = window.innerHeight;
                const gap = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--gap')) || 12;
                const pad = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--grid-padding')) || 20;
                const cell = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--cell-size')) || 140;

                const effectiveW = vw - pad * 2;
                const effectiveH = vh - pad * 2;
                const cols = Math.max(2, Math.floor((effectiveW + gap) / (cell + gap)));
                const rows = Math.max(2, Math.floor((effectiveH + gap) / (cell + gap)));
                const totalW = cols * (cell + gap) - gap;
                const totalH = rows * (cell + gap) - gap;

                return { cols, rows, cell, gap, pad, totalW, totalH, vw, vh };
            }

            function applyGrid() {
                const g = calcGrid();
                state.gridCols = g.cols;
                state.gridRows = g.rows;
                state.cellSize = g.cell;
                state.gap = g.gap;
                state.padding = g.pad;

                $grid.style.gridTemplateColumns = `repeat(${g.cols}, ${g.cell}px)`;
                $grid.style.gridTemplateRows = `repeat(${g.rows}, ${g.cell}px)`;
                $grid.style.gap = `${g.gap}px`;
                $grid.style.padding = `${g.pad}px`;
                $grid.style.width = `${g.totalW + g.pad * 2}px`;
                $grid.style.height = `${g.totalH + g.pad * 2}px`;

                state.widgets.forEach(w => {
                    const el = getWidgetEl(w.id);
                    if (el) updateWidgetPosition(w, el);
                });
            }

            function updateWidgetPosition(widget, el) {
                const g = calcGrid();
                const colSpan = Math.min(widget.w || 1, Math.max(1, g.cols - (widget.col || 0)));
                const rowSpan = Math.min(widget.h || 1, Math.max(1, g.rows - (widget.row || 0)));
                el.style.gridColumn = `${(widget.col || 0) + 1} / span ${colSpan}`;
                el.style.gridRow = `${(widget.row || 0) + 1} / span ${rowSpan}`;
            }

            function clampWidget(widget) {
                const g = calcGrid();
                widget.col = clamp(widget.col || 0, 0, g.cols - 1);
                widget.row = clamp(widget.row || 0, 0, g.rows - 1);
                widget.w = clamp(widget.w || 1, 1, g.cols - widget.col);
                widget.h = clamp(widget.h || 1, 1, g.rows - widget.row);
            }

            function hasOverlap(excludeId, col, row, width, height) {
                return state.widgets.some(w => {
                    if (w.id === excludeId) return false;
                    const wc = w.col || 0, wr = w.row || 0;
                    const ww = w.w || 1, wh = w.h || 1;
                    return col < wc + ww && col + width > wc && row < wr + wh && row + height > wr;
                });
            }

            function findFreeSpot(w, h) {
                const g = calcGrid();
                for (let r = 0; r < g.rows; r++) {
                    for (let c = 0; c < g.cols; c++) {
                        if (!hasOverlap(-1, c, r, w, h)) return { col: c, row: r };
                    }
                }
                return { col: 0, row: 0 };
            }

            // ============================================================
            //  THEME & BACKGROUND
            // ============================================================
            function setTheme(theme) {
                state.theme = theme;
                document.documentElement.setAttribute('data-theme', theme === 'light' ? 'light' : '');
                const isLight = theme === 'light';
                $themeToggle.classList.toggle('active', isLight);
                $themeToggle.setAttribute('aria-checked', isLight);
                localStorage.setItem('futurelab-theme', theme);
            }

            function toggleTheme() { setTheme(state.theme === 'dark' ? 'light' : 'dark'); }

            function updateBackgroundBlur() {
                const blurVal = state.background.blur || 0;
                $bgContainer.querySelectorAll('.bg-slide').forEach(img => {
                    img.style.filter = `blur(${blurVal}px)`;
                });
                $bgBlur.value = blurVal;
                $bgBlurValue.textContent = blurVal;
            }

            function renderBackground() {
                $bgContainer.querySelectorAll('.bg-slide').forEach(el => el.remove());
                const bg = state.background;
                let urls = [];
                if (bg.type === 'preset') {
                    const p = BG_PRESETS.find(b => b.id === bg.value);
                    if (p) urls = [p.url];
                } else if (bg.type === 'url' && bg.url) {
                    urls = [bg.url];
                }
                if (!urls.length) urls = [BG_PRESETS[0].url];

                urls.forEach((url, i) => {
                    const img = document.createElement('img');
                    img.className = 'bg-slide' + (i === 0 ? ' active' : '');
                    img.src = url;
                    img.alt = 'Background';
                    img.loading = 'lazy';
                    img.style.filter = `blur(${state.background.blur || 0}px)`;
                    $bgContainer.appendChild(img);
                });
                updateBackgroundBlur();
            }

            function setBackgroundPreset(id) {
                state.background.type = 'preset';
                state.background.value = id;
                saveState();
                renderBackground();
                updateBgPresetUI();
            }

            function setBackgroundURL(url) {
                if (!url || !url.startsWith('http')) return;
                state.background.type = 'url';
                state.background.url = url;
                saveState();
                renderBackground();
                updateBgPresetUI();
            }

            function updateBgPresetUI() {
                $bgPresets.querySelectorAll('.bg-opt').forEach(el => {
                    const active = state.background.type === 'preset' && state.background.value === el.dataset.id;
                    el.classList.toggle('active', active);
                });
                $bgUrlInput.value = state.background.type === 'url' ? state.background.url : '';
            }

            function buildBgPresetUI() {
                $bgPresets.innerHTML = '';
                BG_PRESETS.forEach(p => {
                    const div = document.createElement('div');
                    div.className = 'bg-opt';
                    div.dataset.id = p.id;
                    div.style.backgroundImage = `url(${p.url})`;
                    const label = document.createElement('span');
                    label.className = 'bg-label';
                    label.textContent = p.label;
                    div.appendChild(label);
                    div.addEventListener('click', () => setBackgroundPreset(p.id));
                    $bgPresets.appendChild(div);
                });
                updateBgPresetUI();
            }

            // ============================================================
            //  WIDGET FACTORY
            // ============================================================
            function createWidget(type, opts = {}) {
                const id = uid();
                const shape = opts.shape || state.shape || 'rounded';
                const col = opts.col ?? 0;
                const row = opts.row ?? 0;
                const w = opts.w || 1;
                const h = opts.h || 1;
                const widget = {
                    id, type, shape, col, row, w, h,
                    fontSize: opts.fontSize || null,
                    customTitle: opts.customTitle || null,
                    shapeOverride: opts.shapeOverride || null,
                    data: opts.data || {}
                };

                switch (type) {
                    case 'clock':
                        widget.data.mode = widget.data.mode || 'digital';
                        break;
                    case 'links':
                        widget.data.links = widget.data.links || [
                            { label: 'GitHub', url: 'https://github.com' },
                            { label: 'YouTube', url: 'https://youtube.com' },
                            { label: 'Gmail', url: 'https://mail.google.com' },
                        ];
                        break;
                    case 'search':
                        widget.data.engine = widget.data.engine || 'google';
                        break;
                    case 'notes':
                        widget.data.notes = widget.data.notes || [];
                        break;
                    case 'weather':
                        widget.data.temp = widget.data.temp || '24°C';
                        widget.data.condition = widget.data.condition || 'Sunny';
                        widget.data.city = widget.data.city || 'San Francisco';
                        break;
                    case 'quote':
                        widget.data.text = widget.data.text || 'Focus on being productive instead of busy.';
                        widget.data.author = widget.data.author || 'Tim Ferriss';
                        break;
                    case 'pomodoro':
                        widget.data.workTime = widget.data.workTime || 25;
                        widget.data.breakTime = widget.data.breakTime || 5;
                        widget.data.timeLeft = widget.data.workTime * 60;
                        widget.data.mode = 'work';
                        widget.data.running = false;
                        widget.data.sessions = 0;
                        break;
                    case 'habits':
                        widget.data.habits = widget.data.habits || [
                            { id: 1, title: 'Drink Water (8 Glasses) 💧', count: 0, target: 8, done: false, streak: 3 },
                            { id: 2, title: 'Read 20 Mins 📚', count: 0, target: 20, done: false, streak: 5 },
                            { id: 3, title: 'Code Daily 💻', count: 1, target: 1, done: true, streak: 12 },
                            { id: 4, title: 'Workout 🏋️', count: 0, target: 1, done: false, streak: 2 },
                        ];
                        break;
                    case 'calculator':
                        widget.data.expr = '';
                        widget.data.result = '0';
                        break;
                    case 'ambient':
                        widget.data.sound = widget.data.sound || 'rain';
                        widget.data.playing = false;
                        break;
                    case 'news':
                        widget.data.newsList = widget.data.newsList || [
                            { title: 'Show HN: AI Agentic Coding Framework', url: 'https://github.com', points: 342, domain: 'github.com' },
                            { title: 'Why Web Standards Matter in 2026', url: 'https://news.ycombinator.com', points: 198, domain: 'ycombinator.com' },
                            { title: 'Vite 6 Released with Next-Gen Speed', url: 'https://vitejs.dev', points: 450, domain: 'vitejs.dev' },
                        ];
                        break;
                    case 'crypto':
                        widget.data.watchlist = widget.data.watchlist || [
                            { symbol: 'BTC', price: '$94,250', change: '+3.4%', up: true },
                            { symbol: 'ETH', price: '$3,480', change: '+2.1%', up: true },
                            { symbol: 'SOL', price: '$195.40', change: '-0.8%', up: false },
                            { symbol: 'NVDA', price: '$138.20', change: '+4.5%', up: true },
                        ];
                        break;
                    case 'scratchpad':
                        widget.data.text = widget.data.text || '// Quick scratchpad notes...\n- Todo for today\n- Idea for new feature';
                        break;
                    case 'ai':
                        widget.data.engine = widget.data.engine || 'chatgpt';
                        widget.data.prompt = widget.data.prompt || '';
                        break;
                    case 'worldclock':
                        widget.data.cities = widget.data.cities || [
                            { name: 'New York', tz: 'America/New_York' },
                            { name: 'London', tz: 'Europe/London' },
                            { name: 'Tokyo', tz: 'Asia/Tokyo' },
                            { name: 'Paris', tz: 'Europe/Paris' },
                        ];
                        break;
                    case 'todo':
                        widget.data.items = widget.data.items || [
                            { id: 1, text: 'Review pull requests', done: true },
                            { id: 2, text: 'Design new homepage layout', done: false },
                            { id: 3, text: 'Update project documentation', done: false },
                        ];
                        break;
                    case 'rss':
                        widget.data.items = widget.data.items || [
                            { title: 'Show HN: Interactive Cyber Dashboard', url: 'https://news.ycombinator.com' },
                            { title: 'Understanding Web Animations in 2026', url: 'https://dev.to' },
                            { title: 'Awesome Open Source Tools of the Year', url: 'https://github.com' },
                        ];
                        break;
                    case 'ticker':
                        widget.data.items = widget.data.items || [
                            { symbol: 'BTC/USD', price: '$94,280', change: '+3.8%' },
                            { symbol: 'ETH/USD', price: '$3,490', change: '+1.9%' },
                            { symbol: 'NVDA', price: '$139.50', change: '+4.2%' },
                            { symbol: 'AAPL', price: '$224.30', change: '+0.7%' },
                        ];
                        break;
                    case 'converter':
                        widget.data.val = widget.data.val || 100;
                        widget.data.from = 'USD';
                        widget.data.to = 'EUR';
                        break;
                }
                return widget;
            }

            // ============================================================
            //  RENDER WIDGET
            // ============================================================
            function renderWidget(widget) {
                const existing = getWidgetEl(widget.id);
                if (existing) existing.remove();
                clampWidget(widget);

                const shapeClass = widget.shapeOverride || widget.shape || 'rounded';
                const div = document.createElement('div');
                div.className = `widget widget-${widget.type} shape-${shapeClass}`;
                div.dataset.id = widget.id;
                div.setAttribute('role', 'gridcell');
                div.setAttribute('aria-label', `${widget.type} widget`);

                updateWidgetPosition(widget, div);

                const titleText = widget.customTitle || widget.type;
                const header = document.createElement('div');
                header.className = 'widget-header';
                header.innerHTML = `
                    <span class="drag-handle"><i class="fas fa-grip-vertical"></i> ${titleText}</span>
                    <span class="widget-controls">
                        <button class="btn-edit-widget" aria-label="Edit"><i class="fas fa-pen"></i></button>
                        <button class="btn-delete-widget" aria-label="Delete"><i class="fas fa-times"></i></button>
                    </span>
                `;
                div.appendChild(header);

                const scaleMap = { small: 0.75, normal: 1.0, large: 1.3, huge: 1.65 };
                const scaleVal = scaleMap[widget.fontSize] || 1.0;
                div.style.setProperty('--w-scale', scaleVal);
                div.style.fontSize = (0.9 * scaleVal) + 'rem';

                const body = document.createElement('div');
                body.className = 'widget-body';
                body.style.fontSize = 'inherit';
                div.appendChild(body);

                const resize = document.createElement('div');
                resize.className = 'resize-handle';
                resize.innerHTML = '<i class="fas fa-arrows-alt"></i>';
                resize.setAttribute('aria-hidden', 'true');
                div.appendChild(resize);

                populateWidgetBody(widget, body);

                header.querySelector('.btn-delete-widget').addEventListener('click', (e) => {
                    e.stopPropagation();
                    deleteWidget(widget.id);
                });
                header.querySelector('.btn-edit-widget').addEventListener('click', (e) => {
                    e.stopPropagation();
                    quickEditWidget(widget.id);
                });

                div.addEventListener('dblclick', (e) => {
                    if (e.target.closest('.widget-controls')) return;
                    quickEditWidget(widget.id);
                });

                div.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    contextTargetId = widget.id;
                    showContextMenu(e.clientX, e.clientY);
                });

                header.addEventListener('mousedown', (e) => startDrag(widget, div, e));
                header.addEventListener('touchstart', (e) => startDrag(widget, div, e), { passive: false });

                resize.addEventListener('mousedown', (e) => startResize(widget, div, e));
                resize.addEventListener('touchstart', (e) => startResize(widget, div, e), { passive: false });

                $grid.appendChild(div);
                return div;
            }

            // ============================================================
            //  POPULATE WIDGET BODY
            // ============================================================
            function populateWidgetBody(widget, body) {
                const type = widget.type;
                const data = widget.data;
                body.innerHTML = '';

                switch (type) {
                    case 'clock': {
                        const mode = data.mode || 'digital';
                        if (mode === 'digital') {
                            const container = document.createElement('div');
                            container.className = 'clock-container';
                            container.style.cursor = 'pointer';
                            container.title = 'Click to toggle 12h / 24h format';

                            const timeSpan = document.createElement('div');
                            timeSpan.className = 'clock-digital';
                            timeSpan.id = `clock-${widget.id}`;
                            timeSpan.style.fontSize = `calc(3rem * var(--w-scale, 1))`;

                            const dateSpan = document.createElement('div');
                            dateSpan.className = 'clock-subdate';

                            const updateDigital = () => {
                                const now = new Date();
                                const is12h = (data.formatMode || '12h') === '12h';
                                timeSpan.textContent = now.toLocaleTimeString('en-US', {
                                    hour12: is12h,
                                    hour: '2-digit',
                                    minute: '2-digit',
                                    second: '2-digit'
                                });
                                dateSpan.textContent = now.toLocaleDateString('en-US', {
                                    weekday: 'short',
                                    month: 'short',
                                    day: 'numeric'
                                });
                            };

                            updateDigital();
                            container.appendChild(timeSpan);
                            if (data.showDate !== false) {
                                container.appendChild(dateSpan);
                            }
                            body.appendChild(container);

                            container.addEventListener('click', () => {
                                data.formatMode = data.formatMode === '24h' ? '12h' : '24h';
                                updateDigital();
                                saveState();
                            });

                            if (!window._clockIntervals) window._clockIntervals = {};
                            clearInterval(window._clockIntervals[widget.id]);
                            window._clockIntervals[widget.id] = setInterval(updateDigital, 1000);
                        } else {
                            const container = document.createElement('div');
                            container.className = 'clock-analog';
                            container.id = `clock-${widget.id}`;
                            const hour = document.createElement('div'); hour.className = 'hand hour';
                            const minute = document.createElement('div'); minute.className = 'hand minute';
                            const second = document.createElement('div'); second.className = 'hand second';
                            const dot = document.createElement('div'); dot.className = 'center-dot';
                            container.append(hour, minute, second, dot);
                            body.appendChild(container);

                            function updateAnalog() {
                                const d = new Date();
                                const h = d.getHours() % 12;
                                const m = d.getMinutes();
                                const s = d.getSeconds();
                                hour.style.transform = `rotate(${(h + m / 60) * 30}deg)`;
                                minute.style.transform = `rotate(${m * 6 + s * 0.1}deg)`;
                                second.style.transform = `rotate(${s * 6}deg)`;
                            }
                            updateAnalog();
                            if (!window._clockAnalogIntervals) window._clockAnalogIntervals = {};
                            clearInterval(window._clockAnalogIntervals[widget.id]);
                            window._clockAnalogIntervals[widget.id] = setInterval(updateAnalog, 1000);
                        }
                        break;
                    }

                    case 'date': {
                        const div = document.createElement('div');
                        div.className = 'date-display';
                        const d = new Date();
                        div.innerHTML = `
                            <span class="day-name">${d.toLocaleDateString('en-US', { weekday: 'long' })}</span>,
                            <span class="date-num">${d.getDate()}</span>
                            <span>${d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
                            <div class="date-open-cal"><i class="fas fa-calendar-alt"></i> Calendar</div>
                        `;
                        body.appendChild(div);
                        div.querySelector('.date-open-cal').addEventListener('click', openCalendar);
                        break;
                    }

                    case 'weather': {
                        const div = document.createElement('div');
                        div.className = 'weather-body';
                        const iconMap = { 'Sunny': 'fa-sun', 'Cloudy': 'fa-cloud', 'Rainy': 'fa-cloud-rain', 'Stormy': 'fa-bolt', 'Snowy': 'fa-snowflake' };
                        const icon = document.createElement('i'); icon.className = `fas ${iconMap[data.condition] || 'fa-sun'} weather-icon`;
                        const temp = document.createElement('span'); temp.className = 'weather-temp'; temp.textContent = data.temp || '24°C';
                        const condition = document.createElement('span'); condition.className = 'weather-condition'; condition.textContent = data.condition || 'Sunny';
                        const city = document.createElement('span'); city.className = 'weather-city'; city.textContent = data.city || 'San Francisco';
                        div.append(icon, temp, condition, city);
                        body.appendChild(div);
                        break;
                    }

                    case 'quote': {
                        const div = document.createElement('div');
                        div.className = 'quote-body';

                        const icon = document.createElement('i');
                        icon.className = 'fas fa-quote-left quote-icon';

                        const text = document.createElement('p');
                        text.className = 'quote-text';
                        text.textContent = data.text || "Don't let anyone define you. You define yourself.";

                        const author = document.createElement('span');
                        author.className = 'quote-author';
                        author.textContent = `— ${data.author || 'Billie Jean King'}`;

                        const refreshBtn = document.createElement('button');
                        refreshBtn.className = 'quote-refresh-btn';
                        refreshBtn.title = 'Get New ZenQuote';
                        refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i>';

                        div.append(icon, text, author, refreshBtn);
                        body.appendChild(div);

                        const loadQuote = async () => {
                            const iconEl = refreshBtn.querySelector('i');
                            if (iconEl) iconEl.classList.add('fa-spin');
                            const quote = await fetchZenQuote();
                            if (iconEl) iconEl.classList.remove('fa-spin');
                            if (quote) {
                                widget.data.text = quote.text;
                                widget.data.author = quote.author;
                                text.textContent = quote.text;
                                author.textContent = `— ${quote.author}`;
                                saveState();
                            }
                        };

                        // Auto-fetch on page load if set to auto mode (default)
                        if (widget.data.quoteMode !== 'static') {
                            loadQuote();
                        }

                        refreshBtn.addEventListener('click', (e) => {
                            e.stopPropagation();
                            loadQuote();
                        });
                        break;
                    }

                    case 'links': {
                        const grid = document.createElement('div');
                        grid.className = 'links-grid';
                        grid.style.gridTemplateColumns = `repeat(auto-fill, minmax(calc(54px * var(--w-scale, 1)), 1fr))`;
                        (data.links || []).forEach((link, idx) => {
                            const a = document.createElement('a');
                            a.className = 'link-item';
                            a.href = link.url;
                            a.target = '_blank';
                            a.rel = 'noopener noreferrer';
                            a.title = link.label;

                            const img = document.createElement('img');
                            img.src = link.icon || getFavicon(link.url);
                            img.alt = link.label;
                            img.loading = 'lazy';
                            img.style.width = `calc(44px * var(--w-scale, 1))`;
                            img.style.height = `calc(44px * var(--w-scale, 1))`;

                            const label = document.createElement('span');
                            label.className = 'link-label';
                            label.textContent = link.label;
                            label.style.fontSize = `calc(0.75rem * var(--w-scale, 1))`;
                            label.style.maxWidth = `calc(64px * var(--w-scale, 1))`;

                            a.append(img, label);
                            if (idx < 9) {
                                const shortcut = document.createElement('span');
                                shortcut.className = 'link-shortcut';
                                shortcut.textContent = `Alt+${idx + 1}`;
                                a.appendChild(shortcut);
                            }
                            grid.appendChild(a);
                        });
                        body.appendChild(grid);
                        break;
                    }

                    case 'search': {
                        const bar = document.createElement('div');
                        bar.className = 'search-bar';
                        const engine = data.engine || 'google';

                        const icon = document.createElement('i'); icon.className = 'fas fa-search';
                        const input = document.createElement('input');
                        input.type = 'text';
                        input.placeholder = 'Search or enter URL...';
                        input.setAttribute('aria-label', 'Search');

                        const select = document.createElement('select');
                        select.className = 'search-engine-select';
                        Object.entries(SEARCH_ENGINES).forEach(([key, val]) => {
                            const opt = document.createElement('option');
                            opt.value = key;
                            opt.textContent = val.label;
                            if (key === engine) opt.selected = true;
                            select.appendChild(opt);
                        });

                        bar.append(icon, input, select);
                        body.appendChild(bar);

                        select.addEventListener('change', () => { data.engine = select.value; saveState(); });
                        input.addEventListener('keydown', (e) => {
                            if (e.key === 'Enter') {
                                const q = input.value.trim();
                                if (!q) return;
                                if (q.startsWith('http://') || q.startsWith('https://')) {
                                    window.open(q, '_blank');
                                } else {
                                    const eng = select.value;
                                    const url = SEARCH_ENGINES[eng]?.url || SEARCH_ENGINES.google.url;
                                    window.open(url + encodeURIComponent(q), '_blank');
                                }
                            }
                        });
                        break;
                    }

                    case 'notes': {
                        const container = document.createElement('div');
                        container.className = 'flex-col';
                        const list = document.createElement('ul');
                        list.className = 'notes-list';

                        function renderNotes() {
                            list.innerHTML = '';
                            (data.notes || []).forEach((note, idx) => {
                                const li = document.createElement('li');
                                const check = document.createElement('span');
                                check.className = `note-check${note.done ? ' done' : ''}`;
                                check.addEventListener('click', () => {
                                    note.done = !note.done;
                                    saveState();
                                    renderNotes();
                                });

                                const text = document.createElement('span');
                                text.className = `note-text${note.done ? ' done-text' : ''}`;
                                text.textContent = note.text;

                                const del = document.createElement('button');
                                del.className = 'note-del';
                                del.innerHTML = '<i class="fas fa-times"></i>';
                                del.addEventListener('click', () => {
                                    data.notes.splice(idx, 1);
                                    saveState();
                                    renderNotes();
                                });
                                li.append(check, text, del);
                                list.appendChild(li);
                            });
                        }
                        renderNotes();

                        const row = document.createElement('div');
                        row.className = 'note-input-row';
                        const inp = document.createElement('input');
                        inp.type = 'text';
                        inp.placeholder = 'Add task...';
                        const btn = document.createElement('button');
                        btn.innerHTML = '<i class="fas fa-plus"></i>';
                        btn.addEventListener('click', () => {
                            const val = inp.value.trim();
                            if (!val) return;
                            if (!data.notes) data.notes = [];
                            data.notes.push({ text: val, done: false });
                            inp.value = '';
                            saveState();
                            renderNotes();
                        });
                        inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') btn.click(); });
                        row.append(inp, btn);
                        container.append(list, row);
                        body.appendChild(container);
                        break;
                    }

                    case 'stats': {
                        const container = document.createElement('div');
                        container.className = 'flex-col';
                        const stats = [
                            { label: 'CPU', key: 'cpu', value: '0%' },
                            { label: 'Memory', key: 'memory', value: '0%' },
                            { label: 'Uptime', key: 'uptime', value: '0s' },
                        ];
                        stats.forEach(stat => {
                            const row = document.createElement('div');
                            row.className = 'stat-row';
                            row.innerHTML = `<span class="stat-label">${stat.label}</span><span class="stat-value" id="stat-${stat.key}-${widget.id}">${stat.value}</span>`;
                            container.appendChild(row);
                            const bar = document.createElement('div'); bar.className = 'stat-bar';
                            const fill = document.createElement('div'); fill.className = 'stat-fill'; fill.id = `stat-bar-${stat.key}-${widget.id}`;
                            bar.appendChild(fill);
                            container.appendChild(bar);
                        });
                        body.appendChild(container);

                        if (!window._statIntervals) window._statIntervals = {};
                        clearInterval(window._statIntervals[widget.id]);
                        window._statIntervals[widget.id] = setInterval(() => {
                            const cpu = Math.round(Math.random() * 50 + 15);
                            const mem = Math.round(Math.random() * 40 + 30);
                            const uptime = Math.floor(performance.now() / 1000);
                            const h = Math.floor(uptime / 3600);
                            const m = Math.floor((uptime % 3600) / 60);
                            const s = Math.floor(uptime % 60);
                            const cpuEl = document.getElementById(`stat-cpu-${widget.id}`);
                            const memEl = document.getElementById(`stat-memory-${widget.id}`);
                            const uptimeEl = document.getElementById(`stat-uptime-${widget.id}`);
                            const cpuBar = document.getElementById(`stat-bar-cpu-${widget.id}`);
                            const memBar = document.getElementById(`stat-bar-memory-${widget.id}`);
                            if (cpuEl) cpuEl.textContent = cpu + '%';
                            if (memEl) memEl.textContent = mem + '%';
                            if (uptimeEl) uptimeEl.textContent = `${h}h ${m}m ${s}s`;
                            if (cpuBar) cpuBar.style.width = cpu + '%';
                            if (memBar) memBar.style.width = mem + '%';
                        }, 2000);
                        break;
                    }

                    case 'pomodoro': {
                        const container = document.createElement('div');
                        container.className = 'pomo-container';

                        const modeBadge = document.createElement('span');
                        modeBadge.className = 'pomo-mode-badge';
                        modeBadge.textContent = data.mode === 'work' ? '🎯 Focus' : '☕ Break';

                        const timer = document.createElement('div');
                        timer.className = 'pomo-timer';
                        const mins = Math.floor((data.timeLeft || 1500) / 60).toString().padStart(2, '0');
                        const secs = ((data.timeLeft || 1500) % 60).toString().padStart(2, '0');
                        timer.textContent = `${mins}:${secs}`;

                        const controls = document.createElement('div');
                        controls.className = 'pomo-controls';
                        const startBtn = document.createElement('button'); startBtn.className = 'pomo-btn'; startBtn.innerHTML = data.running ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
                        const resetBtn = document.createElement('button'); resetBtn.className = 'pomo-btn'; resetBtn.innerHTML = '<i class="fas fa-rotate-left"></i>';
                        controls.append(startBtn, resetBtn);

                        container.append(modeBadge, timer, controls);
                        body.appendChild(container);

                        if (!window._pomoIntervals) window._pomoIntervals = {};
                        clearInterval(window._pomoIntervals[widget.id]);

                        if (data.running) {
                            window._pomoIntervals[widget.id] = setInterval(() => {
                                if (data.timeLeft > 0) {
                                    data.timeLeft--;
                                    const m = Math.floor(data.timeLeft / 60).toString().padStart(2, '0');
                                    const s = (data.timeLeft % 60).toString().padStart(2, '0');
                                    timer.textContent = `${m}:${s}`;
                                } else {
                                    playAudioChime();
                                    data.mode = data.mode === 'work' ? 'break' : 'work';
                                    data.timeLeft = (data.mode === 'work' ? data.workTime || 25 : data.breakTime || 5) * 60;
                                    data.sessions = (data.sessions || 0) + 1;
                                    modeBadge.textContent = data.mode === 'work' ? '🎯 Focus' : '☕ Break';
                                    saveState();
                                }
                            }, 1000);
                        }

                        startBtn.addEventListener('click', () => {
                            data.running = !data.running;
                            saveState();
                            reRenderWidget(widget.id);
                        });

                        resetBtn.addEventListener('click', () => {
                            data.running = false;
                            data.mode = 'work';
                            data.timeLeft = (data.workTime || 25) * 60;
                            saveState();
                            reRenderWidget(widget.id);
                        });
                        break;
                    }

                    case 'habits': {
                        const list = document.createElement('div');
                        list.className = 'habits-list';

                        const habits = data.habits || [];
                        habits.forEach(habit => {
                            let tgt = parseInt(habit.target, 10);
                            if (isNaN(tgt) || tgt <= 1) {
                                const titleMatch = (habit.title || '').match(/(\d+)/);
                                if (titleMatch && parseInt(titleMatch[1], 10) > 1) {
                                    tgt = parseInt(titleMatch[1], 10);
                                } else {
                                    const lowerTitle = (habit.title || '').toLowerCase();
                                    if (lowerTitle.includes('water')) tgt = 8;
                                    else if (lowerTitle.includes('read')) tgt = 20;
                                    else if (lowerTitle.includes('workout') || lowerTitle.includes('exercise')) tgt = 5;
                                    else tgt = 1;
                                }
                            }
                            habit.target = tgt;

                            let cnt = parseInt(habit.count, 10);
                            if (isNaN(cnt) || cnt < 0) cnt = habit.done ? habit.target : 0;
                            habit.count = cnt;

                            habit.done = habit.count >= habit.target;
                        });

                        const activeHabits = habits.filter(h => !h.done);
                        const completedHabits = habits.filter(h => h.done);

                        const createHabitEl = (habit) => {
                            const item = document.createElement('div');
                            item.className = `habit-item${habit.done ? ' completed' : ''}`;

                            const left = document.createElement('div');
                            left.className = 'habit-left';

                            const title = document.createElement('span');
                            title.className = 'habit-title';
                            title.textContent = habit.title;
                            left.appendChild(title);

                            const right = document.createElement('div');
                            right.className = 'habit-right';

                            const counterBox = document.createElement('div');
                            counterBox.className = 'habit-counter';

                            const decBtn = document.createElement('button');
                            decBtn.className = 'habit-btn dec';
                            decBtn.textContent = '-';
                            decBtn.title = 'Decrement count';
                            decBtn.addEventListener('click', (e) => {
                                e.stopPropagation();
                                if (habit.count > 0) {
                                    const wasDone = habit.done;
                                    habit.count--;
                                    habit.done = habit.count >= habit.target;
                                    if (wasDone && !habit.done) {
                                        habit.streak = Math.max(0, (habit.streak || 1) - 1);
                                    }
                                    saveState();
                                    populateWidgetBody(widget, body);
                                }
                            });

                            const countVal = document.createElement('span');
                            countVal.className = 'habit-count-val';
                            countVal.textContent = `${habit.count}/${habit.target}`;

                            const incBtn = document.createElement('button');
                            incBtn.className = 'habit-btn inc';
                            incBtn.textContent = '+';
                            incBtn.title = 'Increment count';
                            incBtn.addEventListener('click', (e) => {
                                e.stopPropagation();
                                const wasDone = habit.done;
                                habit.count++;
                                habit.done = habit.count >= habit.target;
                                if (!wasDone && habit.done) {
                                    habit.streak = (habit.streak || 0) + 1;
                                }
                                saveState();
                                populateWidgetBody(widget, body);
                            });

                            counterBox.append(decBtn, countVal, incBtn);

                            const streak = document.createElement('span');
                            streak.className = 'habit-streak';
                            streak.textContent = `${habit.streak || 0}d 🔥`;

                            right.append(counterBox, streak);
                            item.append(left, right);
                            return item;
                        };

                        activeHabits.forEach(h => list.appendChild(createHabitEl(h)));

                        if (completedHabits.length > 0) {
                            if (activeHabits.length > 0) {
                                const hr = document.createElement('hr');
                                hr.className = 'habit-divider';
                                list.appendChild(hr);
                            }
                            completedHabits.forEach(h => list.appendChild(createHabitEl(h)));
                        }

                        body.appendChild(list);
                        break;
                    }

                    case 'calculator': {
                        const calcContainer = document.createElement('div');
                        calcContainer.className = 'calc-container';
                        const display = document.createElement('div');
                        display.className = 'calc-display';
                        display.textContent = data.expr || '0';

                        const calcGrid = document.createElement('div');
                        calcGrid.className = 'calc-grid';
                        const keys = ['C', '(', ')', '/', '7', '8', '9', '*', '4', '5', '6', '-', '1', '2', '3', '+', '0', '.', 'DEL', '='];

                        keys.forEach(k => {
                            const btn = document.createElement('button');
                            btn.className = `calc-btn${['/', '*', '-', '+'].includes(k) ? ' op' : k === '=' ? ' eq' : ''}`;
                            btn.textContent = k;
                            btn.addEventListener('click', () => {
                                if (k === 'C') { data.expr = ''; }
                                else if (k === 'DEL') { data.expr = data.expr.slice(0, -1); }
                                else if (k === '=') {
                                    try {
                                        const res = Function('"use strict"; return (' + data.expr.replace(/[^0-9+\-*/().]/g, '') + ')')();
                                        data.expr = Number.isFinite(res) ? res.toString() : 'Error';
                                    } catch { data.expr = 'Error'; }
                                } else {
                                    if (data.expr === 'Error') data.expr = '';
                                    data.expr += k;
                                }
                                display.textContent = data.expr || '0';
                                saveState();
                            });
                            calcGrid.appendChild(btn);
                        });

                        calcContainer.append(display, calcGrid);
                        body.appendChild(calcContainer);
                        break;
                    }

                    case 'ambient': {
                        const ambBody = document.createElement('div');
                        ambBody.className = 'ambient-body';

                        const playBtn = document.createElement('button');
                        playBtn.className = 'ambient-play-btn';
                        playBtn.innerHTML = data.playing ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';

                        const select = document.createElement('select');
                        select.className = 'ambient-select';
                        const options = [
                            { val: 'rain', label: '🌧️ Gentle Rain' },
                            { val: 'waves', label: '🌊 Ocean Waves' },
                            { val: 'white', label: '🎧 White Noise' },
                        ];
                        options.forEach(o => {
                            const opt = document.createElement('option');
                            opt.value = o.val;
                            opt.textContent = o.label;
                            if (o.val === data.sound) opt.selected = true;
                            select.appendChild(opt);
                        });

                        ambBody.append(playBtn, select);
                        body.appendChild(ambBody);

                        select.addEventListener('change', () => {
                            data.sound = select.value;
                            if (data.playing) toggleAmbientAudio(data.sound, true);
                            saveState();
                        });

                        playBtn.addEventListener('click', () => {
                            data.playing = !data.playing;
                            toggleAmbientAudio(data.sound, data.playing);
                            playBtn.innerHTML = data.playing ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
                            saveState();
                        });
                        break;
                    }

                    case 'news': {
                        const newsList = document.createElement('div');
                        newsList.className = 'news-list';
                        (data.newsList || []).forEach(item => {
                            const a = document.createElement('a');
                            a.className = 'news-item';
                            a.href = item.url;
                            a.target = '_blank';
                            a.rel = 'noopener noreferrer';
                            a.innerHTML = `
                                <div>${item.title}</div>
                                <div class="news-meta"><span>${item.domain || 'news'}</span><span>▲ ${item.points || 100}</span></div>
                            `;
                            newsList.appendChild(a);
                        });
                        body.appendChild(newsList);
                        break;
                    }

                    case 'crypto': {
                        const cryptoGrid = document.createElement('div');
                        cryptoGrid.className = 'crypto-grid';
                        (data.watchlist || []).forEach(coin => {
                            const card = document.createElement('div');
                            card.className = 'crypto-card';
                            card.innerHTML = `
                                <div class="crypto-symbol">${coin.symbol}</div>
                                <div class="crypto-price">${coin.price}</div>
                                <div class="crypto-change ${coin.up ? 'up' : 'down'}">${coin.change}</div>
                            `;
                            cryptoGrid.appendChild(card);
                        });
                        body.appendChild(cryptoGrid);
                        break;
                    }

                    case 'scratchpad': {
                        const container = document.createElement('div');
                        container.className = 'flex-col';
                        container.style.height = '100%';

                        const area = document.createElement('textarea');
                        area.className = 'scratchpad-area';
                        area.value = data.text || '';
                        area.placeholder = 'Type quick notes here...';

                        const bar = document.createElement('div');
                        bar.className = 'scratchpad-bar';
                        const count = document.createElement('span');
                        count.textContent = `${area.value.length} chars`;

                        const copyBtn = document.createElement('button');
                        copyBtn.className = 'scratchpad-copy-btn';
                        copyBtn.innerHTML = '<i class="fas fa-copy"></i> Copy';
                        copyBtn.addEventListener('click', () => {
                            navigator.clipboard.writeText(area.value);
                            copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
                            setTimeout(() => copyBtn.innerHTML = '<i class="fas fa-copy"></i> Copy', 1500);
                        });

                        bar.append(count, copyBtn);
                        container.append(area, bar);
                        body.appendChild(container);

                        area.addEventListener('input', () => {
                            data.text = area.value;
                            count.textContent = `${area.value.length} chars`;
                            saveState();
                        });
                        break;
                    }

                    case 'ai': {
                        const container = document.createElement('div');
                        container.className = 'ai-container';

                        const chips = document.createElement('div');
                        chips.className = 'ai-chips';
                        const templates = [
                            { label: 'Explain', prompt: 'Explain this concept simply: ' },
                            { label: 'Summarize', prompt: 'Summarize key points: ' },
                            { label: 'Debug', prompt: 'Debug code: ' },
                            { label: 'Refactor', prompt: 'Refactor code: ' },
                        ];
                        templates.forEach(t => {
                            const btn = document.createElement('button');
                            btn.className = 'ai-chip';
                            btn.textContent = t.label;
                            btn.addEventListener('click', () => { input.value = t.prompt; input.focus(); });
                            chips.appendChild(btn);
                        });

                        const row = document.createElement('div');
                        row.className = 'ai-input-row';

                        const select = document.createElement('select');
                        select.innerHTML = `
                            <option value="chatgpt">ChatGPT</option>
                            <option value="claude">Claude</option>
                            <option value="perplexity">Perplexity</option>
                            <option value="gemini">Gemini</option>
                        `;
                        select.value = data.engine || 'chatgpt';
                        select.addEventListener('change', () => { data.engine = select.value; saveState(); });

                        const input = document.createElement('input');
                        input.type = 'text';
                        input.placeholder = 'Ask AI assistant...';
                        input.value = data.prompt || '';

                        const send = () => {
                            const q = input.value.trim();
                            if (!q) return;
                            let url = 'https://chatgpt.com/?q=';
                            if (select.value === 'claude') url = 'https://claude.ai/new?q=';
                            else if (select.value === 'perplexity') url = 'https://www.perplexity.ai/search?q=';
                            else if (select.value === 'gemini') url = 'https://gemini.google.com/app?q=';
                            window.open(url + encodeURIComponent(q), '_blank');
                        };

                        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });

                        row.append(select, input);
                        container.append(chips, row);
                        body.appendChild(container);
                        break;
                    }

                    case 'worldclock': {
                        const grid = document.createElement('div');
                        grid.className = 'worldclock-grid';
                        const updateClocks = () => {
                            grid.innerHTML = '';
                            (data.cities || []).forEach(city => {
                                const card = document.createElement('div');
                                card.className = 'city-card';
                                const now = new Date();
                                let timeStr = '';
                                try {
                                    timeStr = now.toLocaleTimeString([], { timeZone: city.tz, hour: '2-digit', minute: '2-digit' });
                                } catch { timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }
                                card.innerHTML = `
                                    <span class="city-name">${city.name}</span>
                                    <span class="city-time">${timeStr}</span>
                                `;
                                grid.appendChild(card);
                            });
                        };
                        updateClocks();
                        body.appendChild(grid);
                        const interval = setInterval(updateClocks, 10000);
                        if (!window._clockIntervals) window._clockIntervals = {};
                        window._clockIntervals[widget.id] = interval;
                        break;
                    }

                    case 'todo': {
                        const container = document.createElement('div');
                        container.className = 'todo-container';

                        const row = document.createElement('div');
                        row.className = 'todo-input-row';
                        const input = document.createElement('input');
                        input.type = 'text';
                        input.placeholder = 'Add new task...';

                        const addBtn = document.createElement('button');
                        addBtn.className = 'ai-chip';
                        addBtn.textContent = '+ Add';

                        const list = document.createElement('div');
                        list.className = 'todo-list';

                        const renderList = () => {
                            list.innerHTML = '';
                            (data.items || []).forEach((item, idx) => {
                                const div = document.createElement('div');
                                div.className = `todo-item${item.done ? ' done' : ''}`;
                                div.innerHTML = `
                                    <input type="checkbox" ${item.done ? 'checked' : ''}>
                                    <span style="flex:1;">${item.text}</span>
                                    <button style="background:none; border:none; color:var(--text-muted); cursor:pointer;"><i class="fas fa-trash"></i></button>
                                `;
                                const cb = div.querySelector('input[type="checkbox"]');
                                cb.addEventListener('change', () => {
                                    item.done = cb.checked;
                                    saveState();
                                    renderList();
                                });
                                const del = div.querySelector('button');
                                del.addEventListener('click', () => {
                                    data.items.splice(idx, 1);
                                    saveState();
                                    renderList();
                                });
                                list.appendChild(div);
                            });
                        };

                        const addTask = () => {
                            const txt = input.value.trim();
                            if (!txt) return;
                            if (!data.items) data.items = [];
                            data.items.push({ id: Date.now(), text: txt, done: false });
                            input.value = '';
                            saveState();
                            renderList();
                        };

                        addBtn.addEventListener('click', addTask);
                        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTask(); });

                        row.append(input, addBtn);
                        renderList();

                        container.append(row, list);
                        body.appendChild(container);
                        break;
                    }

                    case 'rss': {
                        const list = document.createElement('div');
                        list.className = 'rss-list';
                        (data.items || []).forEach(item => {
                            const a = document.createElement('a');
                            a.className = 'rss-item';
                            a.href = item.url;
                            a.target = '_blank';
                            a.rel = 'noopener noreferrer';
                            a.innerHTML = `<span>${item.title}</span><i class="fas fa-external-link-alt" style="font-size:0.6rem;"></i>`;
                            list.appendChild(a);
                        });
                        body.appendChild(list);
                        break;
                    }

                    case 'ticker': {
                        const container = document.createElement('div');
                        (data.items || []).forEach(item => {
                            const row = document.createElement('div');
                            row.className = 'ticker-row';
                            row.innerHTML = `
                                <span class="ticker-symbol">${item.symbol}</span>
                                <span class="ticker-price">${item.price}</span>
                                <span style="font-size:0.65rem; color:${item.change.startsWith('+') ? '#00ff88' : '#ff4466'};">${item.change}</span>
                            `;
                            container.appendChild(row);
                        });
                        body.appendChild(container);
                        break;
                    }

                    case 'converter': {
                        const grid = document.createElement('div');
                        grid.className = 'converter-grid';

                        const rates = { USD: 1, EUR: 0.92, GBP: 0.78, JPY: 155.4, INR: 83.5, BTC: 0.000011 };

                        const row1 = document.createElement('div');
                        row1.className = 'converter-row';
                        const in1 = document.createElement('input');
                        in1.type = 'number';
                        in1.value = data.val || 100;

                        const sel1 = document.createElement('select');
                        Object.keys(rates).forEach(k => sel1.innerHTML += `<option value="${k}">${k}</option>`);
                        sel1.value = data.from || 'USD';

                        row1.append(in1, sel1);

                        const row2 = document.createElement('div');
                        row2.className = 'converter-row';
                        const in2 = document.createElement('input');
                        in2.type = 'number';
                        in2.readOnly = true;

                        const sel2 = document.createElement('select');
                        Object.keys(rates).forEach(k => sel2.innerHTML += `<option value="${k}">${k}</option>`);
                        sel2.value = data.to || 'EUR';

                        row2.append(in2, sel2);

                        const recalc = () => {
                            const v = parseFloat(in1.value) || 0;
                            const r1 = rates[sel1.value] || 1;
                            const r2 = rates[sel2.value] || 1;
                            const res = (v / r1) * r2;
                            in2.value = res < 0.01 ? res.toFixed(6) : res.toFixed(2);
                            data.val = v;
                            data.from = sel1.value;
                            data.to = sel2.value;
                            saveState();
                        };

                        in1.addEventListener('input', recalc);
                        sel1.addEventListener('change', recalc);
                        sel2.addEventListener('change', recalc);
                        recalc();

                        grid.append(row1, row2);
                        body.appendChild(grid);
                        break;
                    }

                    default:
                        body.textContent = `[${type}]`;
                }
            }

            // ============================================================
            //  AMBIENT AUDIO SYNTHESIZER
            // ============================================================
            function toggleAmbientAudio(type, play) {
                try {
                    if (!play) {
                        if (ambientNodes) {
                            ambientNodes.gain.gain.exponentialRampToValueAtTime(0.0001, ambientAudioCtx.currentTime + 0.5);
                            setTimeout(() => {
                                ambientNodes.source.stop();
                                ambientNodes = null;
                            }, 500);
                        }
                        return;
                    }

                    if (!ambientAudioCtx) ambientAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
                    if (ambientAudioCtx.state === 'suspended') ambientAudioCtx.resume();

                    const bufferSize = ambientAudioCtx.sampleRate * 2;
                    const noiseBuffer = ambientAudioCtx.createBuffer(1, bufferSize, ambientAudioCtx.sampleRate);
                    const output = noiseBuffer.getChannelData(0);
                    let lastOut = 0.0;
                    for (let i = 0; i < bufferSize; i++) {
                        const white = Math.random() * 2 - 1;
                        output[i] = (lastOut + (0.02 * white)) / 1.02;
                        lastOut = output[i];
                    }

                    const whiteNoise = ambientAudioCtx.createBufferSource();
                    whiteNoise.buffer = noiseBuffer;
                    whiteNoise.loop = true;

                    const filter = ambientAudioCtx.createBiquadFilter();
                    filter.type = type === 'rain' ? 'lowpass' : type === 'waves' ? 'bandpass' : 'highpass';
                    filter.frequency.setValueAtTime(type === 'rain' ? 800 : 400, ambientAudioCtx.currentTime);

                    const gain = ambientAudioCtx.createGain();
                    gain.gain.setValueAtTime(0.01, ambientAudioCtx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.12, ambientAudioCtx.currentTime + 0.5);

                    whiteNoise.connect(filter);
                    filter.connect(gain);
                    gain.connect(ambientAudioCtx.destination);
                    whiteNoise.start();

                    ambientNodes = { source: whiteNoise, gain };
                } catch (e) { }
            }

            // ============================================================
            //  WIDGET CRUD
            // ============================================================
            function addWidget(type, opts = {}) {
                const widget = createWidget(type, opts);
                state.widgets.push(widget);
                renderWidget(widget);
                saveState();
                return widget;
            }

            function deleteWidget(id) {
                const idx = state.widgets.findIndex(w => w.id === id);
                if (idx === -1) return;
                state.widgets.splice(idx, 1);
                const el = getWidgetEl(id);
                if (el) el.remove();
                clearWidgetIntervals(id);
                saveState();
            }

            function duplicateWidget(id) {
                const orig = getWidgetData(id);
                if (!orig) return;
                const copy = JSON.parse(JSON.stringify(orig));
                copy.id = uid();
                copy.data = orig.data ? JSON.parse(JSON.stringify(orig.data)) : {};
                const spot = findFreeSpot(copy.w || 1, copy.h || 1);
                copy.col = spot.col;
                copy.row = spot.row;
                state.widgets.push(copy);
                renderWidget(copy);
                saveState();
            }

            function reRenderWidget(id) {
                const widget = getWidgetData(id);
                if (!widget) return;
                clearWidgetIntervals(id);
                renderWidget(widget);
            }

            function clearWidgetIntervals(id) {
                if (window._clockIntervals?.[id]) { clearInterval(window._clockIntervals[id]); delete window._clockIntervals[id]; }
                if (window._clockAnalogIntervals?.[id]) { clearInterval(window._clockAnalogIntervals[id]); delete window._clockAnalogIntervals[id]; }
                if (window._statIntervals?.[id]) { clearInterval(window._statIntervals[id]); delete window._statIntervals[id]; }
                if (window._pomoIntervals?.[id]) { clearInterval(window._pomoIntervals[id]); delete window._pomoIntervals[id]; }
            }

            function setWidgetShape(shape) {
                state.shape = shape;
                $shapeBtns.querySelectorAll('button').forEach(btn => {
                    btn.classList.toggle('active', btn.dataset.shape === shape);
                });
                state.widgets.forEach(w => {
                    w.shape = shape;
                    const el = getWidgetEl(w.id);
                    if (el) el.className = `widget widget-${w.type} shape-${shape}`;
                });
                saveState();
            }

            function quickEditWidget(id) {
                openWidgetConfigModal(id);
            }

            function openWidgetConfigModal(id) {
                const widget = getWidgetData(id);
                if (!widget) return;

                const $modal = document.getElementById('widget-config-modal');
                const $body = document.getElementById('widget-config-body');
                const $close = document.getElementById('widget-config-close');
                const $cancel = document.getElementById('widget-config-cancel');
                const $save = document.getElementById('widget-config-save');

                if (!$modal || !$body) return;

                let html = `
                    <div class="cfg-section">
                        <label>Widget Header Title</label>
                        <input type="text" id="cfg-title" class="cfg-input" value="${widget.customTitle || widget.type.toUpperCase()}" placeholder="Custom widget title...">
                    </div>
                    <div class="cfg-row">
                        <div class="cfg-section" style="flex:1;">
                            <label>Font Size</label>
                            <select id="cfg-fontsize" class="cfg-select">
                                <option value="small" ${widget.fontSize === 'small' ? 'selected' : ''}>Small (0.72rem)</option>
                                <option value="normal" ${!widget.fontSize || widget.fontSize === 'normal' ? 'selected' : ''}>Normal (0.9rem)</option>
                                <option value="large" ${widget.fontSize === 'large' ? 'selected' : ''}>Large (1.15rem)</option>
                                <option value="huge" ${widget.fontSize === 'huge' ? 'selected' : ''}>Huge (1.45rem)</option>
                            </select>
                        </div>
                        <div class="cfg-section" style="flex:1;">
                            <label>Shape Override</label>
                            <select id="cfg-shape" class="cfg-select">
                                <option value="" ${!widget.shapeOverride ? 'selected' : ''}>Global (${state.shape})</option>
                                <option value="rounded" ${widget.shapeOverride === 'rounded' ? 'selected' : ''}>Rounded</option>
                                <option value="sharp" ${widget.shapeOverride === 'sharp' ? 'selected' : ''}>Sharp</option>
                                <option value="pill" ${widget.shapeOverride === 'pill' ? 'selected' : ''}>Pill</option>
                            </select>
                        </div>
                    </div>
                `;

                if (widget.type === 'links') {
                    html += `
                        <div class="cfg-section">
                            <label>Bookmarks (Label & URL)</label>
                            <div id="cfg-items-list" style="display:flex; flex-direction:column; gap:6px;"></div>
                            <button type="button" id="cfg-add-item" class="btn-secondary" style="margin-top:6px;"><i class="fas fa-plus"></i> Add Bookmark</button>
                        </div>
                    `;
                } else if (widget.type === 'clock') {
                    html += `
                        <div class="cfg-row">
                            <div class="cfg-section" style="flex:1;">
                                <label>Clock View Mode</label>
                                <select id="cfg-clock-mode" class="cfg-select">
                                    <option value="digital" ${widget.data.mode === 'digital' ? 'selected' : ''}>Digital</option>
                                    <option value="analog" ${widget.data.mode === 'analog' ? 'selected' : ''}>Analog</option>
                                </select>
                            </div>
                            <div class="cfg-section" style="flex:1;">
                                <label>Time Format</label>
                                <select id="cfg-clock-format" class="cfg-select">
                                    <option value="12h" ${widget.data.formatMode === '12h' ? 'selected' : ''}>12-Hour (AM/PM)</option>
                                    <option value="24h" ${widget.data.formatMode === '24h' ? 'selected' : ''}>24-Hour</option>
                                </select>
                            </div>
                        </div>
                        <div class="cfg-section">
                            <label>Date Subtitle</label>
                            <select id="cfg-clock-showdate" class="cfg-select">
                                <option value="true" ${widget.data.showDate !== false ? 'selected' : ''}>Show Date Subtitle</option>
                                <option value="false" ${widget.data.showDate === false ? 'selected' : ''}>Hide Date Subtitle</option>
                            </select>
                        </div>
                    `;
                } else if (widget.type === 'search') {
                    html += `
                        <div class="cfg-section">
                            <label>Default Search Engine</label>
                            <select id="cfg-search-engine" class="cfg-select">
                                <option value="google" ${widget.data.engine === 'google' ? 'selected' : ''}>Google</option>
                                <option value="duckduckgo" ${widget.data.engine === 'duckduckgo' ? 'selected' : ''}>DuckDuckGo</option>
                                <option value="bing" ${widget.data.engine === 'bing' ? 'selected' : ''}>Bing</option>
                                <option value="wikipedia" ${widget.data.engine === 'wikipedia' ? 'selected' : ''}>Wikipedia</option>
                                <option value="github" ${widget.data.engine === 'github' ? 'selected' : ''}>GitHub</option>
                                <option value="youtube" ${widget.data.engine === 'youtube' ? 'selected' : ''}>YouTube</option>
                                <option value="chatgpt" ${widget.data.engine === 'chatgpt' ? 'selected' : ''}>ChatGPT</option>
                            </select>
                        </div>
                    `;
                } else if (widget.type === 'notes' || widget.type === 'scratchpad') {
                    html += `
                        <div class="cfg-section">
                            <label>Note Content</label>
                            <textarea id="cfg-text" class="cfg-input" style="height:110px; font-family:var(--font-mono);">${widget.data.text || ''}</textarea>
                        </div>
                    `;
                } else if (widget.type === 'quote') {
                    const isStatic = widget.data.quoteMode === 'static';
                    html += `
                        <div class="cfg-section">
                            <label>Quote Generation Mode</label>
                            <select id="cfg-quote-mode" class="cfg-select">
                                <option value="auto" ${!isStatic ? 'selected' : ''}>Auto-Generate (ZenQuotes API on refresh)</option>
                                <option value="static" ${isStatic ? 'selected' : ''}>Static Custom Quote</option>
                            </select>
                        </div>
                        <div id="cfg-quote-static-fields" style="${isStatic ? '' : 'display:none;'}">
                            <div class="cfg-section" style="margin-top:6px;">
                                <label>Static Quote Text</label>
                                <input type="text" id="cfg-quote-text" class="cfg-input" value="${widget.data.text || ''}">
                            </div>
                            <div class="cfg-section" style="margin-top:6px;">
                                <label>Static Quote Author</label>
                                <input type="text" id="cfg-quote-author" class="cfg-input" value="${widget.data.author || ''}">
                            </div>
                        </div>
                    `;
                } else if (widget.type === 'weather') {
                    html += `
                        <div class="cfg-row">
                            <div class="cfg-section" style="flex:1;">
                                <label>City Name</label>
                                <input type="text" id="cfg-weather-city" class="cfg-input" value="${widget.data.city || 'San Francisco'}">
                            </div>
                            <div class="cfg-section" style="width:100px;">
                                <label>Temp</label>
                                <input type="text" id="cfg-weather-temp" class="cfg-input" value="${widget.data.temp || '24°C'}">
                            </div>
                        </div>
                        <div class="cfg-section">
                            <label>Condition</label>
                            <select id="cfg-weather-cond" class="cfg-select">
                                <option value="Sunny" ${widget.data.condition === 'Sunny' ? 'selected' : ''}>Sunny ☀️</option>
                                <option value="Cloudy" ${widget.data.condition === 'Cloudy' ? 'selected' : ''}>Cloudy ☁️</option>
                                <option value="Rainy" ${widget.data.condition === 'Rainy' ? 'selected' : ''}>Rainy 🌧️</option>
                                <option value="Stormy" ${widget.data.condition === 'Stormy' ? 'selected' : ''}>Stormy ⚡</option>
                                <option value="Snowy" ${widget.data.condition === 'Snowy' ? 'selected' : ''}>Snowy ❄️</option>
                            </select>
                        </div>
                    `;
                } else if (widget.type === 'pomodoro') {
                    html += `
                        <div class="cfg-row">
                            <div class="cfg-section" style="flex:1;">
                                <label>Work Time (mins)</label>
                                <input type="number" id="cfg-pomo-work" class="cfg-input" value="${widget.data.workTime || 25}">
                            </div>
                            <div class="cfg-section" style="flex:1;">
                                <label>Break Time (mins)</label>
                                <input type="number" id="cfg-pomo-break" class="cfg-input" value="${widget.data.breakTime || 5}">
                            </div>
                        </div>
                    `;
                } else if (widget.type === 'ai') {
                    html += `
                        <div class="cfg-section">
                            <label>Default AI Provider</label>
                            <select id="cfg-ai-engine" class="cfg-select">
                                <option value="chatgpt" ${widget.data.engine === 'chatgpt' ? 'selected' : ''}>ChatGPT</option>
                                <option value="claude" ${widget.data.engine === 'claude' ? 'selected' : ''}>Claude</option>
                                <option value="perplexity" ${widget.data.engine === 'perplexity' ? 'selected' : ''}>Perplexity</option>
                                <option value="gemini" ${widget.data.engine === 'gemini' ? 'selected' : ''}>Gemini</option>
                            </select>
                        </div>
                    `;
                } else if (widget.type === 'todo') {
                    html += `
                        <div class="cfg-section">
                            <label>Task Todo Items</label>
                            <div id="cfg-items-list" style="display:flex; flex-direction:column; gap:6px;"></div>
                            <button type="button" id="cfg-add-item" class="btn-secondary" style="margin-top:6px;"><i class="fas fa-plus"></i> Add Task</button>
                        </div>
                    `;
                } else if (widget.type === 'habits') {
                    html += `
                        <div class="cfg-section">
                            <label>Habits List</label>
                            <div id="cfg-items-list" style="display:flex; flex-direction:column; gap:6px;"></div>
                            <button type="button" id="cfg-add-item" class="btn-secondary" style="margin-top:6px;"><i class="fas fa-plus"></i> Add Habit</button>
                        </div>
                    `;
                } else if (widget.type === 'ticker' || widget.type === 'crypto') {
                    html += `
                        <div class="cfg-section">
                            <label>Market Watchlist Items</label>
                            <div id="cfg-items-list" style="display:flex; flex-direction:column; gap:6px;"></div>
                            <button type="button" id="cfg-add-item" class="btn-secondary" style="margin-top:6px;"><i class="fas fa-plus"></i> Add Asset</button>
                        </div>
                    `;
                } else {
                    html += `
                        <div class="cfg-section">
                            <label>Raw Data JSON</label>
                            <textarea id="cfg-json" class="cfg-input" style="height:110px; font-family:var(--font-mono);">${JSON.stringify(widget.data || {}, null, 2)}</textarea>
                        </div>
                    `;
                }

                $body.innerHTML = html;

                if (widget.type === 'quote') {
                    const qmSelect = document.getElementById('cfg-quote-mode');
                    const staticFields = document.getElementById('cfg-quote-static-fields');
                    if (qmSelect && staticFields) {
                        qmSelect.onchange = () => {
                            staticFields.style.display = qmSelect.value === 'static' ? 'block' : 'none';
                        };
                    }
                }

                if (widget.type === 'links') {
                    const $itemsList = document.getElementById('cfg-items-list');
                    const links = widget.data.links || [];
                    const renderLinks = () => {
                        $itemsList.innerHTML = '';
                        links.forEach((link, idx) => {
                            const row = document.createElement('div');
                            row.className = 'cfg-row';
                            row.innerHTML = `
                                <input type="text" class="cfg-input cfg-lbl" placeholder="Label" value="${link.label}">
                                <input type="text" class="cfg-input cfg-url" placeholder="URL" value="${link.url}">
                                <button type="button" class="btn-secondary" style="color:#ff5555; padding:6px 10px;"><i class="fas fa-trash"></i></button>
                            `;
                            row.querySelector('button').onclick = () => { links.splice(idx, 1); renderLinks(); };
                            $itemsList.appendChild(row);
                        });
                    };
                    renderLinks();
                    document.getElementById('cfg-add-item').onclick = () => { links.push({ label: 'New Bookmark', url: 'https://' }); renderLinks(); };
                } else if (widget.type === 'todo') {
                    const $itemsList = document.getElementById('cfg-items-list');
                    const items = widget.data.items || [];
                    const renderTasks = () => {
                        $itemsList.innerHTML = '';
                        items.forEach((item, idx) => {
                            const row = document.createElement('div');
                            row.className = 'cfg-row';
                            row.innerHTML = `
                                <input type="text" class="cfg-input cfg-txt" placeholder="Task description" value="${item.text}">
                                <button type="button" class="btn-secondary" style="color:#ff5555; padding:6px 10px;"><i class="fas fa-trash"></i></button>
                            `;
                            row.querySelector('button').onclick = () => { items.splice(idx, 1); renderTasks(); };
                            $itemsList.appendChild(row);
                        });
                    };
                    renderTasks();
                    document.getElementById('cfg-add-item').onclick = () => { items.push({ id: Date.now(), text: 'New Task', done: false }); renderTasks(); };
                } else if (widget.type === 'habits') {
                    const $itemsList = document.getElementById('cfg-items-list');
                    const habits = widget.data.habits || [];
                    const renderHabits = () => {
                        $itemsList.innerHTML = '';
                        if (habits.length > 0) {
                            const headerRow = document.createElement('div');
                            headerRow.className = 'cfg-header-row';
                            headerRow.style.cssText = 'display:flex; gap:8px; font-size:0.7rem; font-weight:600; color:var(--text-secondary); text-transform:uppercase; letter-spacing:0.04em; margin-bottom:6px; padding:0 4px;';
                            headerRow.innerHTML = `
                                <span style="flex:1;">Habit Title</span>
                                <span style="width:75px; text-align:center;">Target</span>
                                <span style="width:75px; text-align:center;">Streak</span>
                                <span style="width:34px;"></span>
                            `;
                            $itemsList.appendChild(headerRow);
                        }
                        habits.forEach((h, idx) => {
                            const row = document.createElement('div');
                            row.className = 'cfg-row';
                            row.style.cssText = 'display:flex; gap:8px; align-items:center; margin-bottom:6px;';
                            row.innerHTML = `
                                <input type="text" class="cfg-input cfg-txt" style="flex:1;" placeholder="Habit title (e.g. Drink Water)" value="${h.title}">
                                <input type="number" class="cfg-input cfg-target" min="1" style="width:75px; text-align:center;" placeholder="Target" value="${h.target || 1}" title="Daily Target Count (Goal)">
                                <input type="number" class="cfg-input cfg-streak" min="0" style="width:75px; text-align:center;" placeholder="Streak" value="${h.streak || 0}" title="Streak Days">
                                <button type="button" class="btn-secondary" style="color:#ff5555; padding:6px 10px;" title="Delete Habit"><i class="fas fa-trash"></i></button>
                            `;
                            row.querySelector('button').onclick = () => { habits.splice(idx, 1); renderHabits(); };
                            $itemsList.appendChild(row);
                        });
                    };
                    renderHabits();
                    document.getElementById('cfg-add-item').onclick = () => { habits.push({ id: Date.now(), title: 'New Habit ⚡', done: false, streak: 0, count: 0, target: 1 }); renderHabits(); };
                } else if (widget.type === 'ticker' || widget.type === 'crypto') {
                    const $itemsList = document.getElementById('cfg-items-list');
                    const assets = widget.data.watchlist || widget.data.items || [];
                    const renderAssets = () => {
                        $itemsList.innerHTML = '';
                        assets.forEach((a, idx) => {
                            const row = document.createElement('div');
                            row.className = 'cfg-row';
                            row.innerHTML = `
                                <input type="text" class="cfg-input cfg-sym" style="width:90px;" placeholder="Symbol" value="${a.symbol}">
                                <input type="text" class="cfg-input cfg-prc" placeholder="Price" value="${a.price}">
                                <input type="text" class="cfg-input cfg-chg" style="width:80px;" placeholder="Change" value="${a.change}">
                                <button type="button" class="btn-secondary" style="color:#ff5555; padding:6px 10px;"><i class="fas fa-trash"></i></button>
                            `;
                            row.querySelector('button').onclick = () => { assets.splice(idx, 1); renderAssets(); };
                            $itemsList.appendChild(row);
                        });
                    };
                    renderAssets();
                    document.getElementById('cfg-add-item').onclick = () => { assets.push({ symbol: 'BTC', price: '$94,000', change: '+2.0%', up: true }); renderAssets(); };
                }

                $modal.hidden = false;
                $modal.classList.add('open');

                const closeModal = () => {
                    $modal.classList.remove('open');
                    $modal.hidden = true;
                };

                $close.onclick = closeModal;
                $cancel.onclick = closeModal;

                $save.onclick = () => {
                    widget.customTitle = document.getElementById('cfg-title').value.trim();
                    widget.fontSize = document.getElementById('cfg-fontsize').value;
                    widget.shapeOverride = document.getElementById('cfg-shape').value;

                    if (widget.type === 'links') {
                        const lbls = $body.querySelectorAll('.cfg-lbl');
                        const urls = $body.querySelectorAll('.cfg-url');
                        const newLinks = [];
                        lbls.forEach((lbl, idx) => {
                            const l = lbl.value.trim();
                            const u = urls[idx] ? urls[idx].value.trim() : '';
                            if (l && u) newLinks.push({ label: l, url: u });
                        });
                        widget.data.links = newLinks;
                    } else if (widget.type === 'clock') {
                        const mEl = document.getElementById('cfg-clock-mode');
                        const fEl = document.getElementById('cfg-clock-format');
                        const dEl = document.getElementById('cfg-clock-showdate');
                        if (mEl) widget.data.mode = mEl.value;
                        if (fEl) widget.data.formatMode = fEl.value;
                        if (dEl) widget.data.showDate = dEl.value === 'true';
                    } else if (widget.type === 'search') {
                        const sEl = document.getElementById('cfg-search-engine');
                        if (sEl) widget.data.engine = sEl.value;
                    } else if (widget.type === 'notes' || widget.type === 'scratchpad') {
                        const txtEl = document.getElementById('cfg-text');
                        if (txtEl) widget.data.text = txtEl.value;
                    } else if (widget.type === 'quote') {
                        const qmEl = document.getElementById('cfg-quote-mode');
                        const tEl = document.getElementById('cfg-quote-text');
                        const aEl = document.getElementById('cfg-quote-author');
                        if (qmEl) widget.data.quoteMode = qmEl.value;
                        if (tEl) widget.data.text = tEl.value;
                        if (aEl) widget.data.author = aEl.value;
                    } else if (widget.type === 'weather') {
                        const cEl = document.getElementById('cfg-weather-city');
                        const tpEl = document.getElementById('cfg-weather-temp');
                        const cdEl = document.getElementById('cfg-weather-cond');
                        if (cEl) widget.data.city = cEl.value;
                        if (tpEl) widget.data.temp = tpEl.value;
                        if (cdEl) widget.data.condition = cdEl.value;
                    } else if (widget.type === 'pomodoro') {
                        const wEl = document.getElementById('cfg-pomo-work');
                        const bEl = document.getElementById('cfg-pomo-break');
                        if (wEl) widget.data.workTime = parseInt(wEl.value, 10) || 25;
                        if (bEl) widget.data.breakTime = parseInt(bEl.value, 10) || 5;
                        widget.data.timeLeft = widget.data.workTime * 60;
                    } else if (widget.type === 'ai') {
                        const aiEl = document.getElementById('cfg-ai-engine');
                        if (aiEl) widget.data.engine = aiEl.value;
                    } else if (widget.type === 'todo') {
                        const txts = $body.querySelectorAll('.cfg-txt');
                        const newItems = [];
                        txts.forEach(t => {
                            const val = t.value.trim();
                            if (val) newItems.push({ id: Date.now() + Math.random(), text: val, done: false });
                        });
                        widget.data.items = newItems;
                    } else if (widget.type === 'habits') {
                        const txts = $body.querySelectorAll('.cfg-txt');
                        const targets = $body.querySelectorAll('.cfg-target');
                        const streaks = $body.querySelectorAll('.cfg-streak');
                        const newHabits = [];
                        txts.forEach((t, idx) => {
                            const val = t.value.trim();
                            const tgt = parseInt(targets[idx]?.value, 10) || 1;
                            const stk = parseInt(streaks[idx]?.value, 10) || 0;
                            const existingHabit = (widget.data.habits || [])[idx] || {};
                            if (val) {
                                newHabits.push({
                                    id: existingHabit.id || (Date.now() + idx),
                                    title: val,
                                    done: existingHabit.done || false,
                                    count: typeof existingHabit.count === 'number' ? existingHabit.count : 0,
                                    target: Math.max(1, tgt),
                                    streak: stk
                                });
                            }
                        });
                        widget.data.habits = newHabits;
                    } else if (widget.type === 'ticker' || widget.type === 'crypto') {
                        const syms = $body.querySelectorAll('.cfg-sym');
                        const prcs = $body.querySelectorAll('.cfg-prc');
                        const chgs = $body.querySelectorAll('.cfg-chg');
                        const newAssets = [];
                        syms.forEach((s, idx) => {
                            const sym = s.value.trim();
                            const prc = prcs[idx]?.value.trim() || '$0';
                            const chg = chgs[idx]?.value.trim() || '0%';
                            if (sym) newAssets.push({ symbol: sym, price: prc, change: chg, up: !chg.startsWith('-') });
                        });
                        if (widget.type === 'crypto') widget.data.watchlist = newAssets;
                        else widget.data.items = newAssets;
                    } else {
                        const jEl = document.getElementById('cfg-json');
                        if (jEl) {
                            try { widget.data = JSON.parse(jEl.value); } catch { }
                        }
                    }

                    saveState();
                    reRenderWidget(id);
                    closeModal();
                };
            }

            // ============================================================
            //  DRAG & RESIZE
            // ============================================================
            function startDrag(widget, el, e) {
                if (e.target.closest('.widget-controls')) return;
                const touch = e.touches ? e.touches[0] : e;
                dragState = {
                    widget, el,
                    startX: touch.clientX, startY: touch.clientY,
                    startCol: widget.col || 0, startRow: widget.row || 0,
                };
                el.classList.add('dragging');
                el.style.zIndex = 1000;
                document.body.style.cursor = 'grabbing';
                if (e.cancelable) e.preventDefault();
            }

            function startResize(widget, el, e) {
                const touch = e.touches ? e.touches[0] : e;
                resizeState = {
                    widget, el,
                    startX: touch.clientX, startY: touch.clientY,
                    startW: widget.w || 1, startH: widget.h || 1,
                };
                el.style.zIndex = 1000;
                if (e.cancelable) e.preventDefault();
            }

            function onPointerMove(e) {
                const touch = e.touches ? e.touches[0] : e;
                if (dragState) {
                    const { widget, el } = dragState;
                    const gridRect = $grid.getBoundingClientRect();
                    const g = calcGrid();
                    const relX = touch.clientX - gridRect.left - g.pad;
                    const relY = touch.clientY - gridRect.top - g.pad;

                    let col = Math.floor(relX / (g.cell + g.gap));
                    let row = Math.floor(relY / (g.cell + g.gap));
                    col = clamp(col, 0, g.cols - (widget.w || 1));
                    row = clamp(row, 0, g.rows - (widget.h || 1));

                    if (col !== widget.col || row !== widget.row) {
                        if (!hasOverlap(widget.id, col, row, widget.w || 1, widget.h || 1)) {
                            widget.col = col;
                            widget.row = row;
                            updateWidgetPosition(widget, el);
                        }
                    }
                    if (e.cancelable) e.preventDefault();
                }

                if (resizeState) {
                    const { widget, el } = resizeState;
                    const gridRect = $grid.getBoundingClientRect();
                    const g = calcGrid();
                    const relX = touch.clientX - gridRect.left - g.pad;
                    const relY = touch.clientY - gridRect.top - g.pad;

                    let newW = Math.max(1, Math.floor(relX / (g.cell + g.gap)) - (widget.col || 0) + 1);
                    let newH = Math.max(1, Math.floor(relY / (g.cell + g.gap)) - (widget.row || 0) + 1);
                    newW = Math.min(newW, g.cols - (widget.col || 0));
                    newH = Math.min(newH, g.rows - (widget.row || 0));

                    if ((newW !== widget.w || newH !== widget.h) && !hasOverlap(widget.id, widget.col || 0, widget.row || 0, newW, newH)) {
                        widget.w = newW;
                        widget.h = newH;
                        updateWidgetPosition(widget, el);
                    }
                    if (e.cancelable) e.preventDefault();
                }
            }

            function onPointerUp() {
                if (dragState) {
                    dragState.el.classList.remove('dragging');
                    dragState.el.style.zIndex = '';
                    document.body.style.cursor = '';
                    dragState = null;
                    saveState();
                }
                if (resizeState) {
                    resizeState.el.style.zIndex = '';
                    resizeState = null;
                    saveState();
                }
            }

            // ============================================================
            //  CONTEXT MENU & CALENDAR
            // ============================================================
            function showContextMenu(x, y) {
                $contextMenu.hidden = false;
                $contextMenu.style.left = Math.min(x, window.innerWidth - 170) + 'px';
                $contextMenu.style.top = Math.min(y, window.innerHeight - 110) + 'px';
            }

            function hideContextMenu() {
                $contextMenu.hidden = true;
                contextTargetId = null;
            }

            $contextMenu.addEventListener('click', (e) => {
                const action = e.target.closest('.ctx-item')?.dataset.action;
                if (!action || contextTargetId === null) return;
                switch (action) {
                    case 'edit': quickEditWidget(contextTargetId); break;
                    case 'duplicate': duplicateWidget(contextTargetId); break;
                    case 'delete': deleteWidget(contextTargetId); break;
                }
                hideContextMenu();
            });

            function openCalendar() {
                if (!$calendarModal) return;
                $calendarModal.hidden = false;
                $calendarModal.removeAttribute('hidden');
                $calendarModal.style.display = 'flex';
                $calendarModal.classList.add('open');
                renderCalendar();
            }

            function closeCalendar() {
                if (!$calendarModal) return;
                $calendarModal.classList.remove('open');
                $calendarModal.style.display = 'none';
                $calendarModal.hidden = true;
                $calendarModal.setAttribute('hidden', '');
            }

            function renderCalendar() {
                const year = calDate.getFullYear();
                const month = calDate.getMonth();
                const today = new Date();
                const firstDay = new Date(year, month, 1).getDay();
                const daysInMonth = new Date(year, month + 1, 0).getDate();
                const daysInPrev = new Date(year, month, 0).getDate();

                $calMonthYear.textContent = new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

                let html = '';
                const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                dayNames.forEach(d => { html += `<div class="cal-day-header">${d}</div>`; });

                for (let i = firstDay - 1; i >= 0; i--) html += `<div class="cal-day other-month">${daysInPrev - i}</div>`;
                for (let d = 1; d <= daysInMonth; d++) {
                    const isToday = d === today.getDate() && month === today.getMonth() && year === today.getFullYear();
                    html += `<div class="cal-day${isToday ? ' today' : ''}">${d}</div>`;
                }
                const totalCells = firstDay + daysInMonth;
                const remaining = (7 - (totalCells % 7)) % 7;
                for (let i = 1; i <= remaining; i++) html += `<div class="cal-day other-month">${i}</div>`;
                $calGrid.innerHTML = html;
            }

            // ============================================================
            //  COMMAND PALETTE
            // ============================================================
            function openCommandPalette() {
                const modalEl = document.getElementById('cmd-palette-modal');
                const inputEl = document.getElementById('cmd-input');
                if (modalEl) {
                    modalEl.hidden = false;
                    modalEl.removeAttribute('hidden');
                    modalEl.style.display = 'flex';
                    modalEl.classList.add('open');
                }
                if (inputEl) {
                    inputEl.value = '';
                    setTimeout(() => inputEl.focus(), 30);
                }
                cmdSelectedIndex = 0;
                renderCommandPalette('');
            }

            function closeCommandPalette() {
                const modalEl = document.getElementById('cmd-palette-modal');
                if (modalEl) {
                    modalEl.classList.remove('open');
                    modalEl.style.display = 'none';
                    modalEl.hidden = true;
                    modalEl.setAttribute('hidden', '');
                }
            }

            function renderCommandPalette(query) {
                const q = (query || '').trim().toLowerCase();
                let items = [];

                // 1. Slash Commands & Widget Suggestions
                const slashCommands = [
                    { cmd: '/add calendar widget', name: 'Add Calendar Widget', icon: 'fa-calendar-alt', action: () => addWidget('date', { w: 2, h: 1 }), badge: '/add' },
                    { cmd: '/add clock widget', name: 'Add Digital Clock Widget', icon: 'fa-clock', action: () => addWidget('clock', { w: 2, h: 1 }), badge: '/add' },
                    { cmd: '/add quote widget', name: 'Add Inspirational Quote Widget', icon: 'fa-quote-left', action: () => addWidget('quote', { w: 2, h: 1 }), badge: '/add' },
                    { cmd: '/add weather widget', name: 'Add Weather Forecast Widget', icon: 'fa-cloud-sun', action: () => addWidget('weather', { w: 2, h: 1 }), badge: '/add' },
                    { cmd: '/add notes widget', name: 'Add Sticky Notes Widget', icon: 'fa-edit', action: () => addWidget('notes', { w: 2, h: 2 }), badge: '/add' },
                    { cmd: '/add todo widget', name: 'Add Task Checklist Widget', icon: 'fa-tasks', action: () => addWidget('todo', { w: 2, h: 2 }), badge: '/add' },
                    { cmd: '/add search widget', name: 'Add Search Bar Widget', icon: 'fa-search', action: () => addWidget('search', { w: 3, h: 1 }), badge: '/add' },
                    { cmd: '/add links widget', name: 'Add Bookmarks Grid Widget', icon: 'fa-bookmark', action: () => addWidget('links', { w: 2, h: 2 }), badge: '/add' },
                    { cmd: '/add pomodoro widget', name: 'Add Pomodoro Focus Timer Widget', icon: 'fa-stopwatch', action: () => addWidget('pomodoro', { w: 2, h: 1 }), badge: '/add' },
                    { cmd: '/add habits widget', name: 'Add Habit Tracker Widget', icon: 'fa-fire', action: () => addWidget('habits', { w: 2, h: 1 }), badge: '/add' },
                    { cmd: '/add calculator widget', name: 'Add Mini Calculator Widget', icon: 'fa-calculator', action: () => addWidget('calculator', { w: 2, h: 2 }), badge: '/add' },
                    { cmd: '/add ambient widget', name: 'Add Ambient Sound Generator', icon: 'fa-headphones', action: () => addWidget('ambient', { w: 2, h: 1 }), badge: '/add' },
                    { cmd: '/add news widget', name: 'Add HackerNews Tech Feed', icon: 'fa-newspaper', action: () => addWidget('news', { w: 3, h: 2 }), badge: '/add' },
                    { cmd: '/add crypto widget', name: 'Add Crypto Watchlist Widget', icon: 'fa-coins', action: () => addWidget('crypto', { w: 2, h: 1 }), badge: '/add' },
                    { cmd: '/calendar', name: 'Open Interactive Calendar View', icon: 'fa-calendar-alt', action: openCalendar, badge: 'Modal' },
                    { cmd: '/theme dark', name: 'Set Theme to Dark Neon', icon: 'fa-moon', action: () => { state.theme = 'dark'; applyTheme(); saveState(); }, badge: 'Theme' },
                    { cmd: '/theme light', name: 'Set Theme to Light Horizon', icon: 'fa-sun', action: () => { state.theme = 'light'; applyTheme(); saveState(); }, badge: 'Theme' },
                    { cmd: '/edit', name: 'Toggle Dashboard Edit Mode', icon: 'fa-pen', action: () => { if ($editPanel) { $editPanel.classList.toggle('open'); $editPanel.hidden = !$editPanel.hidden; } }, badge: 'Action' },
                    {
                        cmd: '/settings', name: 'Open Dashboard Customizer', icon: 'fa-cog', action: () => {
                            $editPanel.classList.add('open');
                            $editToggle.classList.add('active');
                            $editPanel.hidden = false;
                        }, badge: 'Settings'
                    },
                ];

                // 2. Math Evaluator
                if (q && /^[0-9+\-*/().\s^%]+$/.test(q)) {
                    try {
                        const exprClean = q.replace(/\^/g, '**');
                        const res = Function('"use strict"; return (' + exprClean + ')')();
                        if (Number.isFinite(res)) {
                            items.push({
                                icon: 'fa-calculator',
                                title: `= ${res}`,
                                desc: `Math Result for ${q}`,
                                action: () => navigator.clipboard.writeText(res.toString()),
                                badge: 'Math'
                            });
                        }
                    } catch { }
                }

                // 3. Filter Suggestions
                slashCommands.forEach(sc => {
                    if (!q || sc.cmd.toLowerCase().includes(q) || sc.name.toLowerCase().includes(q)) {
                        items.push({
                            icon: sc.icon,
                            title: `${sc.cmd} — ${sc.name}`,
                            action: sc.action,
                            badge: sc.badge
                        });
                    }
                });

                // 4. Bookmarks Search
                (state.widgets || []).filter(w => w.type === 'links').forEach(w => {
                    (w.data.links || []).forEach(link => {
                        if (!q || link.label.toLowerCase().includes(q) || link.url.toLowerCase().includes(q)) {
                            items.push({
                                icon: 'fa-link',
                                title: link.label,
                                desc: link.url,
                                action: () => window.open(link.url, '_blank'),
                                badge: 'Bookmark'
                            });
                        }
                    });
                });

                // 5. Fallback Web Search
                if (q && items.length === 0) {
                    items.push({
                        icon: 'fa-globe',
                        title: `Search Google for "${q}"`,
                        action: () => window.open(`https://www.google.com/search?q=${encodeURIComponent(q)}`, '_blank'),
                        badge: 'Google'
                    });
                }

                cmdCurrentItems = items;
                cmdSelectedIndex = clamp(cmdSelectedIndex, 0, Math.max(0, items.length - 1));

                const resultsEl = document.getElementById('cmd-results');
                if (resultsEl) {
                    resultsEl.innerHTML = '';
                    let selectedEl = null;
                    items.forEach((item, idx) => {
                        const div = document.createElement('div');
                        const isSelected = idx === cmdSelectedIndex;
                        div.className = `cmd-item${isSelected ? ' selected' : ''}`;
                        div.innerHTML = `
                            <div class="cmd-item-title">
                                <i class="fas ${item.icon}"></i>
                                <div>
                                    <div>${item.title}</div>
                                    ${item.desc ? `<div style="font-size:0.65rem; color:var(--text-muted);">${item.desc}</div>` : ''}
                                </div>
                            </div>
                            <span class="cmd-badge">${item.badge}</span>
                        `;
                        div.onmousedown = (e) => {
                            e.preventDefault();
                            item.action();
                            closeCommandPalette();
                        };
                        resultsEl.appendChild(div);
                        if (isSelected) selectedEl = div;
                    });

                    if (selectedEl) {
                        selectedEl.scrollIntoView({ block: 'nearest' });
                    }
                }
            }

            // ============================================================
            //  STORAGE & CONFIG LOADING (conf.json & bookmarks.json)
            // ============================================================
            let globalBookmarks = [];
            const storageChannel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('futurelab_sync_channel') : null;

            if (storageChannel) {
                storageChannel.onmessage = (e) => {
                    if (e.data && e.data.type === 'SYNC_STATE' && e.data.state) {
                        applyStateData(e.data.state, false);
                    }
                };
            }

            window.addEventListener('storage', (e) => {
                if (e.key === 'futurelab-state' && e.newValue) {
                    try {
                        const parsed = JSON.parse(e.newValue);
                        applyStateData(parsed, false);
                    } catch (err) { }
                }
            });

            function applyStateData(parsed, doSave = true) {
                if (!parsed) return;
                if (Array.isArray(parsed.widgets)) state.widgets = parsed.widgets;
                if (parsed.background) state.background = parsed.background;
                if (parsed.theme) state.theme = parsed.theme;
                if (parsed.accentColor) state.accentColor = parsed.accentColor;
                if (parsed.shape) state.shape = parsed.shape;
                if (parsed.nextId) state.nextId = parsed.nextId;

                document.documentElement.setAttribute('data-theme', state.theme || 'dark');
                document.documentElement.style.setProperty('--neon-cyan', state.accentColor || '#00f0ff');
                if ($accentPicker) $accentPicker.value = state.accentColor || '#00f0ff';

                renderBackground();
                applyGrid();
                renderAllWidgets();

                if (doSave) saveState(false);
            }

            function saveState(broadcast = true) {
                const dataToSave = {
                    theme: state.theme,
                    accentColor: state.accentColor,
                    shape: state.shape,
                    background: state.background,
                    gridCols: state.gridCols || 6,
                    gridRows: state.gridRows || 4,
                    nextId: state.nextId,
                    widgets: state.widgets,
                };
                try {
                    localStorage.setItem('futurelab-state', JSON.stringify(dataToSave));
                } catch (e) { }

                if (broadcast && storageChannel) {
                    try {
                        storageChannel.postMessage({ type: 'SYNC_STATE', state: dataToSave });
                    } catch (err) { }
                }
            }

            async function loadState() {
                let confData = null;
                let bookmarksData = null;

                // 1. Fetch conf.json
                try {
                    const res = await fetch('conf.json');
                    if (res.ok) confData = await res.json();
                } catch (e) {
                    console.warn('Unable to fetch conf.json:', e);
                }

                // 2. Fetch bookmarks.json
                try {
                    const res = await fetch('bookmarks.json');
                    if (res.ok) bookmarksData = await res.json();
                } catch (e) {
                    console.warn('Unable to fetch bookmarks.json:', e);
                }

                if (bookmarksData && Array.isArray(bookmarksData)) {
                    globalBookmarks = bookmarksData;
                } else {
                    globalBookmarks = [
                        { label: 'GitHub', url: 'https://github.com', category: 'Development' },
                        { label: 'YouTube', url: 'https://youtube.com', category: 'Media' },
                        { label: 'Gmail', url: 'https://mail.google.com', category: 'Productivity' },
                        { label: 'Reddit', url: 'https://reddit.com', category: 'Social' },
                        { label: 'X / Twitter', url: 'https://x.com', category: 'Social' },
                        { label: 'ChatGPT', url: 'https://chatgpt.com', category: 'AI' }
                    ];
                }

                const savedState = localStorage.getItem('futurelab-state');
                let localData = null;
                if (savedState) {
                    try { localData = JSON.parse(savedState); } catch (e) { }
                }

                const finalData = localData || confData || getDefaultConfig();

                if (Array.isArray(finalData.widgets)) {
                    finalData.widgets.forEach(w => {
                        if (w.type === 'links' && (!w.data.links || w.data.links.length === 0)) {
                            w.data.links = globalBookmarks;
                        }
                    });
                }

                applyStateData(finalData, false);
            }

            function getDefaultConfig() {
                return {
                    theme: 'dark',
                    accentColor: '#00f0ff',
                    shape: 'rounded',
                    background: { type: 'preset', value: 'cyber-1', url: 'wallpaper/cyber-1.svg', blur: 2 },
                    nextId: 10,
                    widgets: [
                        createWidget('clock', { col: 0, row: 0, w: 2, h: 1, data: { mode: 'digital' } }),
                        createWidget('date', { col: 2, row: 0, w: 2, h: 1 }),
                        createWidget('weather', { col: 4, row: 0, w: 2, h: 1, data: { temp: '24°C', condition: 'Sunny', city: 'San Francisco' } }),
                        createWidget('search', { col: 0, row: 1, w: 4, h: 1, data: { engine: 'google' } }),
                        createWidget('stats', { col: 4, row: 1, w: 2, h: 2 }),
                        createWidget('links', { col: 0, row: 2, w: 4, h: 1, data: { links: globalBookmarks } }),
                        createWidget('notes', { col: 0, row: 3, w: 3, h: 1, data: { notes: [{ text: 'Press Ctrl+K to open Command Palette 🚀', done: true }] } }),
                        createWidget('quote', { col: 3, row: 3, w: 3, h: 1, data: { text: 'Focus on being productive instead of busy.', author: 'Tim Ferriss' } }),
                    ]
                };
            }

            function initDefaultWidgets() {
                state.widgets = [
                    createWidget('clock', { col: 0, row: 0, w: 2, h: 1, data: { mode: 'digital' } }),
                    createWidget('date', { col: 2, row: 0, w: 2, h: 1 }),
                    createWidget('weather', { col: 4, row: 0, w: 2, h: 1, data: { temp: '24°C', condition: 'Sunny', city: 'San Francisco' } }),
                    createWidget('search', { col: 0, row: 1, w: 4, h: 1, data: { engine: 'google' } }),
                    createWidget('stats', { col: 4, row: 1, w: 2, h: 2 }),
                    createWidget('links', {
                        col: 0, row: 2, w: 4, h: 1,
                        data: {
                            links: [
                                { label: 'GitHub', url: 'https://github.com' },
                                { label: 'YouTube', url: 'https://youtube.com' },
                                { label: 'Gmail', url: 'https://mail.google.com' },
                                { label: 'Reddit', url: 'https://reddit.com' },
                                { label: 'X / Twitter', url: 'https://x.com' },
                                { label: 'ChatGPT', url: 'https://chatgpt.com' },
                            ]
                        }
                    }),
                    createWidget('notes', {
                        col: 0, row: 3, w: 3, h: 1,
                        data: {
                            notes: [
                                { text: 'Press Ctrl+K to open Command Palette 🚀', done: true },
                                { text: 'Customize widgets & accent colors in Settings ⚙️', done: false },
                            ]
                        }
                    }),
                    createWidget('quote', {
                        col: 3, row: 3, w: 3, h: 1,
                        data: {
                            text: 'Focus on being productive instead of busy.',
                            author: 'Tim Ferriss'
                        }
                    }),
                ];
                saveState();
            }

            function renderAllWidgets() {
                $grid.innerHTML = '';
                state.widgets.forEach(w => renderWidget(w));
            }

            // ============================================================
            //  EVENT BINDINGS & INIT
            // ============================================================
            function bindEvents() {
                window.addEventListener('mousemove', onPointerMove, { passive: false });
                window.addEventListener('touchmove', onPointerMove, { passive: false });
                window.addEventListener('mouseup', onPointerUp);
                window.addEventListener('touchend', onPointerUp);

                let resizeTimeout;
                window.addEventListener('resize', () => {
                    clearTimeout(resizeTimeout);
                    resizeTimeout = setTimeout(applyGrid, 100);
                });

                $editToggle.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const isOpen = $editPanel.classList.toggle('open');
                    $editToggle.classList.toggle('active', isOpen);
                    $editPanel.hidden = !isOpen;
                });

                $editPanel.addEventListener('click', (e) => e.stopPropagation());

                $addWidgetBtns.addEventListener('click', (e) => {
                    const btn = e.target.closest('button[data-type]');
                    if (!btn) return;
                    const type = btn.dataset.type;
                    const spot = findFreeSpot(2, 1);
                    addWidget(type, { col: spot.col, row: spot.row, w: 2, h: 1 });
                });

                if ($accentPicker) {
                    $accentPicker.addEventListener('input', (e) => setAccentColor(e.target.value));
                    $accentPicker.addEventListener('change', (e) => setAccentColor(e.target.value));
                }

                const $accentPresets = document.getElementById('accent-presets');
                if ($accentPresets) {
                    $accentPresets.addEventListener('click', (e) => {
                        const dot = e.target.closest('.accent-dot');
                        if (dot && dot.dataset.color) {
                            setAccentColor(dot.dataset.color);
                        }
                    });
                }

                $shapeBtns.addEventListener('click', (e) => {
                    const btn = e.target.closest('button[data-shape]');
                    if (!btn) return;
                    setWidgetShape(btn.dataset.shape);
                });

                $bgUrlApply.addEventListener('click', () => {
                    const url = $bgUrlInput.value.trim();
                    if (url) setBackgroundURL(url);
                });

                $bgUrlInput.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        const url = $bgUrlInput.value.trim();
                        if (url) setBackgroundURL(url);
                    }
                });

                $bgBlur.addEventListener('input', (e) => {
                    const val = parseFloat(e.target.value);
                    state.background.blur = val;
                    updateBackgroundBlur();
                    saveState();
                });

                $themeToggle.addEventListener('click', toggleTheme);

                $backupExport.addEventListener('click', () => {
                    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'futurelab-dashboard-backup.json';
                    a.click();
                    URL.revokeObjectURL(url);
                });

                if ($saveConf) {
                    $saveConf.addEventListener('click', () => {
                        const dataToSave = {
                            theme: state.theme,
                            accentColor: state.accentColor,
                            shape: state.shape,
                            background: state.background,
                            gridCols: state.gridCols || 6,
                            gridRows: state.gridRows || 4,
                            nextId: state.nextId,
                            widgets: state.widgets,
                        };
                        const blob = new Blob([JSON.stringify(dataToSave, null, 2)], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'conf.json';
                        a.click();
                        URL.revokeObjectURL(url);
                    });
                }

                if ($saveBookmarks) {
                    $saveBookmarks.addEventListener('click', () => {
                        const linksWidget = state.widgets.find(w => w.type === 'links');
                        const bookmarks = (linksWidget && linksWidget.data && linksWidget.data.links) ? linksWidget.data.links : globalBookmarks;
                        const blob = new Blob([JSON.stringify(bookmarks, null, 2)], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = 'bookmarks.json';
                        a.click();
                        URL.revokeObjectURL(url);
                    });
                }

                $backupImport.addEventListener('click', () => $backupImportInput.click());
                $backupImportInput.addEventListener('change', (e) => {
                    const file = e.target.files[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = (evt) => {
                        try {
                            const parsed = JSON.parse(evt.target.result);
                            if (parsed && Array.isArray(parsed.widgets)) {
                                Object.assign(state, parsed);
                                saveState();
                                init();
                            }
                        } catch { alert('Invalid backup JSON file.'); }
                    };
                    reader.readAsText(file);
                    $backupImportInput.value = '';
                });

                $resetAll.addEventListener('click', () => {
                    if (confirm('Are you sure you want to reset all dashboard settings and widgets?')) {
                        localStorage.clear();
                        state.widgets = [];
                        state.background = { type: 'preset', value: 'cyber-1', url: '', blur: 2 };
                        state.theme = 'dark';
                        state.accentColor = '#00f0ff';
                        state.shape = 'rounded';
                        state.nextId = 1;

                        setTheme('dark');
                        setAccentColor('#00f0ff');
                        setWidgetShape('rounded');
                        buildBgPresetUI();
                        renderBackground();
                        initDefaultWidgets();
                        applyGrid();
                        renderAllWidgets();
                    }
                });

                if ($cmdLauncherBtn) {
                    $cmdLauncherBtn.addEventListener('click', openCommandPalette);
                }

                if ($cmdInput) {
                    $cmdInput.addEventListener('input', (e) => {
                        cmdSelectedIndex = 0;
                        renderCommandPalette(e.target.value);
                    });

                    $cmdInput.addEventListener('keydown', (e) => {
                        if (e.key === 'ArrowDown') {
                            e.preventDefault();
                            cmdSelectedIndex = (cmdSelectedIndex + 1) % Math.max(1, cmdCurrentItems.length);
                            renderCommandPalette($cmdInput.value);
                        } else if (e.key === 'ArrowUp') {
                            e.preventDefault();
                            cmdSelectedIndex = (cmdSelectedIndex - 1 + cmdCurrentItems.length) % Math.max(1, cmdCurrentItems.length);
                            renderCommandPalette($cmdInput.value);
                        } else if (e.key === 'Enter') {
                            e.preventDefault();
                            if (cmdCurrentItems[cmdSelectedIndex]) {
                                cmdCurrentItems[cmdSelectedIndex].action();
                                closeCommandPalette();
                            }
                        }
                    });
                }

                if ($cmdPaletteModal) {
                    $cmdPaletteModal.addEventListener('click', (e) => {
                        if (e.target === $cmdPaletteModal) closeCommandPalette();
                    });
                }

                if ($calPrev) $calPrev.addEventListener('click', () => { calDate.setMonth(calDate.getMonth() - 1); renderCalendar(); });
                if ($calNext) $calNext.addEventListener('click', () => { calDate.setMonth(calDate.getMonth() + 1); renderCalendar(); });
                if ($calClose) $calClose.addEventListener('click', closeCalendar);
                if ($calendarModal) {
                    $calendarModal.addEventListener('click', (e) => {
                        if (e.target === $calendarModal) closeCalendar();
                    });
                }

                document.addEventListener('click', (e) => {
                    if ($contextMenu && !$contextMenu.contains(e.target)) hideContextMenu();
                });

                document.addEventListener('contextmenu', (e) => {
                    if (!e.target.closest('.widget')) hideContextMenu();
                });

                window.addEventListener('keydown', (e) => {
                    const isCtrlK = (e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K');
                    if (isCtrlK) {
                        e.preventDefault();
                        if ($cmdPaletteModal && $cmdPaletteModal.classList.contains('open')) {
                            closeCommandPalette();
                        } else {
                            openCommandPalette();
                        }
                    } else if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') {
                        e.preventDefault();
                        openCommandPalette();
                    } else if (e.key === 'Escape') {
                        closeCalendar();
                        closeCommandPalette();
                        hideContextMenu();
                        if ($editPanel && $editPanel.classList.contains('open')) {
                            $editPanel.classList.remove('open');
                            if ($editToggle) $editToggle.classList.remove('active');
                            $editPanel.hidden = true;
                        }
                    } else if (e.altKey && e.key >= '1' && e.key <= '9') {
                        const idx = parseInt(e.key, 10) - 1;
                        const linksWidget = state.widgets.find(w => w.type === 'links');
                        if (linksWidget && linksWidget.data && linksWidget.data.links && linksWidget.data.links[idx]) {
                            e.preventDefault();
                            window.open(linksWidget.data.links[idx].url, '_blank');
                        }
                    }
                });
            }

            function initBgCanvas() {
                const canvas = document.getElementById('bg-canvas');
                if (!canvas) return;
                const ctx = canvas.getContext('2d');
                let width = canvas.width = window.innerWidth;
                let height = canvas.height = window.innerHeight;

                const particles = [];
                const count = Math.min(45, Math.floor((width * height) / 25000));

                for (let i = 0; i < count; i++) {
                    particles.push({
                        x: Math.random() * width,
                        y: Math.random() * height,
                        vx: (Math.random() - 0.5) * 0.4,
                        vy: (Math.random() - 0.5) * 0.4,
                        r: Math.random() * 1.8 + 0.8,
                    });
                }

                window.addEventListener('resize', () => {
                    width = canvas.width = window.innerWidth;
                    height = canvas.height = window.innerHeight;
                });

                function loop() {
                    ctx.clearRect(0, 0, width, height);
                    const cyan = getComputedStyle(document.documentElement).getPropertyValue('--neon-cyan').trim() || '#00f0ff';

                    particles.forEach((p, idx) => {
                        p.x += p.vx;
                        p.y += p.vy;

                        if (p.x < 0) p.x = width;
                        if (p.x > width) p.x = 0;
                        if (p.y < 0) p.y = height;
                        if (p.y > height) p.y = 0;

                        ctx.beginPath();
                        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                        ctx.fillStyle = cyan;
                        ctx.globalAlpha = 0.35;
                        ctx.fill();

                        for (let j = idx + 1; j < particles.length; j++) {
                            const p2 = particles[j];
                            const dx = p.x - p2.x;
                            const dy = p.y - p2.y;
                            const dist = Math.sqrt(dx * dx + dy * dy);
                            if (dist < 110) {
                                ctx.beginPath();
                                ctx.moveTo(p.x, p.y);
                                ctx.lineTo(p2.x, p2.y);
                                ctx.strokeStyle = cyan;
                                ctx.globalAlpha = (1 - dist / 110) * 0.15;
                                ctx.lineWidth = 0.8;
                                ctx.stroke();
                            }
                        }
                    });

                    requestAnimationFrame(loop);
                }
                loop();
            }

            async function init() {
                await loadState();
                setTheme(state.theme);
                setAccentColor(state.accentColor || '#00f0ff');
                setWidgetShape(state.shape);
                buildBgPresetUI();
                renderBackground();
                initBgCanvas();
                applyGrid();
                renderAllWidgets();
                bindEvents();
            }

            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', init);
            } else {
                init();
            }
        })();
