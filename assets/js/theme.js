/**
 * Govoid Theme JS
 * Dark/light toggle + scroll animations + CRT toggle
 * No jQuery, no external deps.
 */
(function () {
	'use strict';

	/* ============================================================
	   THEME TOGGLE
	   ============================================================ */
	const STORAGE_KEY = 'govoid-theme';
	const body = document.body;

	function getStoredTheme() {
		try {
			return localStorage.getItem(STORAGE_KEY);
		} catch (e) {
			return null;
		}
	}

	function setStoredTheme(theme) {
		try {
			localStorage.setItem(STORAGE_KEY, theme);
		} catch (e) {}
	}

	function clearStoredTheme() {
		try {
			localStorage.removeItem(STORAGE_KEY);
		} catch (e) {}
	}

	function getSystemTheme() {
		return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
	}

	function getEffectiveTheme() {
		return getStoredTheme() || getSystemTheme();
	}

	function updateToggleButton() {
		var toggle = document.querySelector('.govoid-theme-toggle');
		if (toggle) {
			var theme = getEffectiveTheme();
			toggle.textContent = theme === 'dark' ? '[ light ]' : '[ dark ]';
			toggle.setAttribute('aria-label', theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro');
		}
	}

	function initTheme() {
		var stored = getStoredTheme();
		if (stored) {
			// User has manually chosen — apply override
			body.setAttribute('data-theme', stored);
		} else {
			// No manual preference — remove data-theme, let CSS handle it
			body.removeAttribute('data-theme');
		}
		updateToggleButton();
	}

	function toggleTheme() {
		var current = getEffectiveTheme();
		var next = current === 'dark' ? 'light' : 'dark';
		body.setAttribute('data-theme', next);
		setStoredTheme(next);
		updateToggleButton();
	}

	// Init on load
	initTheme();

	// Attach toggle button
	document.addEventListener('DOMContentLoaded', function () {
		var toggle = document.querySelector('.govoid-theme-toggle');
		if (toggle) {
			toggle.addEventListener('click', toggleTheme);
		}

		// Re-apply in case DOM wasn't ready
		initTheme();

		/* ============================================================
		   SCROLL ANIMATIONS
		   ============================================================ */
		if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			var items = document.querySelectorAll('.govoid-post-item');
			if ('IntersectionObserver' in window && items.length > 0) {
				var observer = new IntersectionObserver(
					function (entries) {
						entries.forEach(function (entry) {
							if (entry.isIntersecting) {
								entry.target.classList.add('is-visible');
								observer.unobserve(entry.target);
							}
						});
					},
					{ threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
				);

				items.forEach(function (item, i) {
					// Progressive enhancement: JS adds the hidden state
					item.classList.add('govoid-animate-ready');
					item.style.transitionDelay = Math.min(i * 80, 400) + 'ms';
					observer.observe(item);
				});
			}
		}

		/* ============================================================
		   CRT TOGGLE (optional, via keyboard shortcut: Alt+C)
		   ============================================================ */
		document.addEventListener('keydown', function (e) {
			if (e.altKey && e.key === 'c') {
				body.classList.toggle('crt-on');
				try {
					localStorage.setItem('govoid-crt', body.classList.contains('crt-on') ? '1' : '0');
				} catch (err) {}
			}
		});

		// Restore CRT state
		try {
			if (localStorage.getItem('govoid-crt') === '1') {
				body.classList.add('crt-on');
			}
		} catch (err) {}

		/* ============================================================
		   READING TIME CALCULATION (for single posts)
		   ============================================================ */
		var readingTimeEl = document.querySelector('.govoid-reading-time-auto');
		if (readingTimeEl) {
			var content = document.querySelector('.entry-content');
			if (content) {
				var text = content.innerText || '';
				var words = text.trim().split(/\s+/).length;
				var minutes = Math.max(1, Math.round(words / 200));
				readingTimeEl.textContent = 'Tiempo de lectura: ~' + minutes + ' min';
			}
		}

		/* ============================================================
		   ACTIVE NAV HIGHLIGHT
		   ============================================================ */
		var navLinks = document.querySelectorAll('.govoid-nav a, .wp-block-navigation a');
		var currentPath = window.location.pathname;
		navLinks.forEach(function (link) {
			if (link.pathname === currentPath) {
				link.setAttribute('aria-current', 'page');
			}
		});
	});

	/* ============================================================
	   SYSTEM THEME CHANGE LISTENER
	   ============================================================ */
	window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
		// Only auto-switch if user hasn't manually set a preference
		if (!getStoredTheme()) {
			body.removeAttribute('data-theme');
			updateToggleButton();
		}
	});

	/* ============================================================
	   MINI GAME — Terminal Runner
	   ASCII-style endless runner above the footer
	   ============================================================ */
	document.addEventListener('DOMContentLoaded', function () {
		var canvas = document.querySelector('.govoid-game-canvas');
		var startBtn = document.querySelector('.govoid-game-start');
		var scoreEl = document.querySelector('.govoid-game-score');
		var hintEl = document.querySelector('.govoid-game-hint');
		var wrapper = document.querySelector('.govoid-game-wrapper');
		if (!canvas || !startBtn) return;

		var ctx = canvas.getContext('2d');
		var W, H, dpr;
		var running = false;
		var gameOver = false;
		var frameId = null;
		var score = 0;
		var hiScore = 0;
		var speed = 3.5;
		var frameCount = 0;

		// Player — text is drawn with textBaseline='alphabetic' at GROUND_Y
		var PLAYER_H = 20;
		var player = { x: 50, y: 0, vy: 0, grounded: true };
		var GRAVITY = 0.55;
		var JUMP_FORCE = -10;
		var GROUND_Y = 0;

		// Obstacles
		var obstacles = [];
		var obstacleTimer = 0;
		var MIN_GAP = 220;
		var MAX_GAP = 380;
		var nextGap = 280;

		// Decorative ground particles
		var particles = [];

		// Bug sprites — w measured on canvas after first draw
		var bugTypes = [
			{ text: '{bug}', h: 16 },
			{ text: '<ERR>', h: 16 },
			{ text: '##', h: 18 },
			{ text: '[!]', h: 16 },
			{ text: '0xFF', h: 16 }
		];

		try {
			hiScore = parseInt(localStorage.getItem('govoid-game-hi') || '0', 10);
		} catch (e) { hiScore = 0; }

		function resize() {
			dpr = window.devicePixelRatio || 1;
			var rect = canvas.getBoundingClientRect();
			W = rect.width;
			H = rect.height;
			canvas.width = W * dpr;
			canvas.height = H * dpr;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			GROUND_Y = H - 20;
			player.y = 0;
		}

		resize();
		window.addEventListener('resize', resize);

		function getColors() {
			var cs = getComputedStyle(document.documentElement);
			return {
				fg: cs.getPropertyValue('--wp--preset--color--foreground').trim() || '#e8e6e3',
				accent: cs.getPropertyValue('--wp--preset--color--accent').trim() || '#39d353',
				muted: cs.getPropertyValue('--wp--preset--color--muted').trim() || '#6b6b70',
				bg: cs.getPropertyValue('--wp--preset--color--background').trim() || '#0d0d0f'
			};
		}

		// Player Y is an offset above ground (0 = on ground, positive = in air)
		function playerScreenY() {
			return GROUND_Y - player.y;
		}

		function drawIdle() {
			var c = getColors();
			ctx.clearRect(0, 0, W, H);

			// Ground line
			ctx.strokeStyle = c.muted;
			ctx.globalAlpha = 0.25;
			ctx.setLineDash([3, 5]);
			ctx.lineWidth = 1;
			ctx.beginPath();
			ctx.moveTo(0, GROUND_Y + 2);
			ctx.lineTo(W, GROUND_Y + 2);
			ctx.stroke();
			ctx.setLineDash([]);
			ctx.globalAlpha = 1;

			// Player idle
			ctx.font = '500 16px "JetBrains Mono", monospace';
			ctx.fillStyle = c.accent;
			ctx.textBaseline = 'alphabetic';
			ctx.fillText('>_', player.x, GROUND_Y);

			// Idle message
			ctx.font = '11px "JetBrains Mono", monospace';
			ctx.fillStyle = c.muted;
			ctx.globalAlpha = 0.4;
			ctx.textAlign = 'center';
			ctx.fillText('pulsa [ play ] para iniciar', W / 2, H - 4);
			ctx.textAlign = 'left';
			ctx.globalAlpha = 1;
		}

		function reset() {
			score = 0;
			speed = 3.5;
			frameCount = 0;
			obstacles = [];
			particles = [];
			obstacleTimer = 0;
			nextGap = 280;
			player.y = 0;
			player.vy = 0;
			player.grounded = true;
			gameOver = false;
			wrapper.classList.remove('govoid-game-over');
			updateScore();
		}

		function updateScore() {
			var s = String(score);
			while (s.length < 4) s = '0' + s;
			if (scoreEl) scoreEl.textContent = s;
		}

		function spawnObstacle() {
			var type = bugTypes[Math.floor(Math.random() * bugTypes.length)];
			// Measure actual text width
			ctx.font = '500 13px "JetBrains Mono", monospace';
			var tw = ctx.measureText(type.text).width + 4;
			obstacles.push({
				x: W + 20,
				w: tw,
				h: type.h,
				text: type.text
			});
		}

		function spawnParticle() {
			particles.push({
				x: W + Math.random() * 60,
				y: GROUND_Y + 6 + Math.random() * 10,
				char: ['.', '_', '-'][Math.floor(Math.random() * 3)]
			});
		}

		function jump() {
			if (player.grounded && running && !gameOver) {
				player.vy = JUMP_FORCE;
				player.grounded = false;
			}
		}

		function collides(px, py, ob) {
			// Player hitbox: px to px+16, (py - PLAYER_H) to py
			// Obstacle hitbox: ob.x to ob.x+ob.w, (GROUND_Y - ob.h) to GROUND_Y
			var pad = 6;
			var pLeft = px + pad;
			var pRight = px + 16 - pad;
			var pTop = py - PLAYER_H + pad;
			var pBottom = py - pad;
			var oTop = GROUND_Y - ob.h;
			return pLeft < ob.x + ob.w && pRight > ob.x && pTop < GROUND_Y && pBottom > oTop;
		}

		function update() {
			frameCount++;

			// Speed up gradually — noticeable acceleration
			if (frameCount % 200 === 0 && speed < 12) {
				speed += 0.3;
			}

			// Score
			if (frameCount % 8 === 0) {
				score++;
				updateScore();
			}

			// Player physics (y is height above ground)
			if (!player.grounded) {
				player.vy += GRAVITY;
				player.y -= player.vy;
				if (player.y <= 0) {
					player.y = 0;
					player.vy = 0;
					player.grounded = true;
				}
			}

			// Obstacles
			obstacleTimer += speed;
			if (obstacleTimer >= nextGap) {
				spawnObstacle();
				obstacleTimer = 0;
				nextGap = MIN_GAP + Math.random() * (MAX_GAP - MIN_GAP);
			}

			var psy = playerScreenY();
			for (var i = obstacles.length - 1; i >= 0; i--) {
				obstacles[i].x -= speed;
				if (obstacles[i].x + obstacles[i].w < -20) {
					obstacles.splice(i, 1);
					continue;
				}
				if (collides(player.x, psy, obstacles[i])) {
					endGame();
					return;
				}
			}

			// Particles (sparse)
			if (frameCount % 8 === 0) spawnParticle();
			for (var j = particles.length - 1; j >= 0; j--) {
				particles[j].x -= speed * 0.4;
				if (particles[j].x < -10) particles.splice(j, 1);
			}
		}

		function draw() {
			var c = getColors();
			ctx.clearRect(0, 0, W, H);

			// Ground line
			ctx.strokeStyle = c.muted;
			ctx.globalAlpha = 0.25;
			ctx.setLineDash([3, 5]);
			ctx.lineWidth = 1;
			ctx.beginPath();
			ctx.moveTo(0, GROUND_Y + 2);
			ctx.lineTo(W, GROUND_Y + 2);
			ctx.stroke();
			ctx.setLineDash([]);
			ctx.globalAlpha = 1;

			// Ground particles
			ctx.font = '9px "JetBrains Mono", monospace';
			ctx.fillStyle = c.muted;
			ctx.globalAlpha = 0.15;
			ctx.textBaseline = 'top';
			for (var p = 0; p < particles.length; p++) {
				ctx.fillText(particles[p].char, particles[p].x, particles[p].y);
			}
			ctx.globalAlpha = 1;

			// Obstacles — draw sitting on ground
			ctx.font = '500 13px "JetBrains Mono", monospace';
			ctx.textBaseline = 'alphabetic';
			for (var i = 0; i < obstacles.length; i++) {
				var ob = obstacles[i];
				ctx.fillStyle = c.accent;
				ctx.globalAlpha = 0.9;
				ctx.fillText(ob.text, ob.x, GROUND_Y);
				ctx.globalAlpha = 1;
			}

			// Player
			ctx.font = '500 16px "JetBrains Mono", monospace';
			ctx.fillStyle = c.accent;
			ctx.textBaseline = 'alphabetic';
			var psy = playerScreenY();
			var playerChar = player.grounded ? '>_' : '>^';
			ctx.fillText(playerChar, player.x, psy);

			// Game over overlay
			if (gameOver) {
				ctx.globalAlpha = 0.7;
				ctx.fillStyle = c.bg;
				ctx.fillRect(0, 0, W, H);
				ctx.globalAlpha = 1;
				ctx.font = '500 15px "JetBrains Mono", monospace';
				ctx.fillStyle = c.accent;
				ctx.textAlign = 'center';
				ctx.textBaseline = 'middle';
				ctx.fillText('GAME OVER', W / 2, H / 2 - 10);
				ctx.font = '11px "JetBrains Mono", monospace';
				ctx.fillStyle = c.muted;
				ctx.fillText('HI: ' + hiScore + '  |  pulsa [ play ]', W / 2, H / 2 + 10);
				ctx.textAlign = 'left';
				ctx.textBaseline = 'alphabetic';
			}
		}

		function loop() {
			if (!running) return;
			if (!gameOver) update();
			draw();
			frameId = requestAnimationFrame(loop);
		}

		function endGame() {
			gameOver = true;
			wrapper.classList.add('govoid-game-over');
			if (score > hiScore) {
				hiScore = score;
				try { localStorage.setItem('govoid-game-hi', String(hiScore)); } catch (e) {}
			}
			startBtn.textContent = '[ retry ]';
			if (hintEl) hintEl.textContent = 'HI: ' + hiScore;
		}

		function startGame() {
			if (running && !gameOver) return;
			reset();
			running = true;
			startBtn.textContent = '[ running ]';
			if (hintEl) hintEl.textContent = 'SPACE / tap para saltar';
			if (frameId) cancelAnimationFrame(frameId);
			loop();
		}

		// Easter egg: footer "Govoid" link reveals the game
		var footerLink = document.querySelector('.govoid-copyright strong a');
		var gameVisible = false;

		function revealGame() {
			if (gameVisible) return;
			gameVisible = true;
			wrapper.classList.add('govoid-game-visible');
			// Resize + draw after animation starts so canvas has dimensions
			setTimeout(function () {
				resize();
				drawIdle();
				wrapper.scrollIntoView({ behavior: 'smooth', block: 'center' });
			}, 100);
		}

		if (footerLink) {
			footerLink.addEventListener('click', function (e) {
				e.preventDefault();
				revealGame();
			});
		}

		// Events
		startBtn.addEventListener('click', function (e) {
			e.preventDefault();
			startGame();
		});

		canvas.addEventListener('click', function () {
			if (!running || gameOver) {
				startGame();
			} else {
				jump();
			}
		});

		document.addEventListener('keydown', function (e) {
			if (e.code === 'Space' || e.key === ' ') {
				if (!gameVisible) return;
				var gameRect = wrapper.getBoundingClientRect();
				var inView = gameRect.top < window.innerHeight && gameRect.bottom > 0;
				if (!inView) return;
				e.preventDefault();
				if (!running || gameOver) {
					startGame();
				} else {
					jump();
				}
			}
		});

		canvas.addEventListener('touchstart', function (e) {
			if (!running || gameOver) return;
			e.preventDefault();
			jump();
		}, { passive: false });
	});

})();
