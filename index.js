(() => {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  // Outer red ring (Opera style)
  const outerGrad = ctx.createLinearGradient(0, 0, 0, 64);
  outerGrad.addColorStop(0, '#ff1b2d');
  outerGrad.addColorStop(1, '#a70014');
  ctx.beginPath();
  ctx.arc(32, 32, 30, 0, Math.PI * 2);
  ctx.fillStyle = outerGrad;
  ctx.fill();

  // Inner 3D shadow ring
  const innerGrad = ctx.createLinearGradient(0, 8, 0, 56);
  innerGrad.addColorStop(0, '#6b000d');
  innerGrad.addColorStop(1, '#ff1b2d');
  ctx.beginPath();
  ctx.ellipse(35, 32, 17, 23, 0, 0, Math.PI * 2);
  ctx.fillStyle = innerGrad;
  ctx.fill();

  // Transparent center cutout
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.ellipse(36, 32, 12, 19, 0, 0, Math.PI * 2);
  ctx.fill();

  const iconUrl = canvas.toDataURL('image/png');

  function lockIcon() {
    let link = document.querySelector("link[rel='icon'][data-jpera='true']");
    if (!link) {
      document.querySelectorAll("link[rel*='icon']").forEach(el => el.remove());
      link = document.createElement('link');
      link.rel = 'icon';
      link.type = 'image/png';
      link.setAttribute('data-jpera', 'true');
      document.head.appendChild(link);
    }
    if (link.href !== iconUrl) link.href = iconUrl;
  }

  lockIcon();
  setInterval(lockIcon, 500);
})();

(() => {
  // Clear current page and reset styles
  document.documentElement.innerHTML = '';
  document.title = 'Jpera Browser';

  // State & LocalStorage Persistence
  let jcoins = parseInt(localStorage.getItem('jpera_jcoins')) || 50;
  let ownedThemes = JSON.parse(localStorage.getItem('jpera_themes')) || ['gx-red'];
  let activeTheme = localStorage.getItem('jpera_active_theme') || 'gx-red';
  let activeSection = 'browser'; // 'browser' | 'arcade' | 'store'

  const themes = {
    'gx-red': { name: 'Jpera Crimson (Default)', accent: '#fa1e4e', bg: '#0e0e12', panel: '#181820', cost: 0 },
    'cyber-cyan': { name: 'Cyberpunk Cyan', accent: '#00f3ff', bg: '#091118', panel: '#101d29', cost: 50 },
    'toxic-green': { name: 'Matrix Venom', accent: '#39ff14', bg: '#081208', panel: '#112211', cost: 100 },
    'gold-rush': { name: 'Royal JCoin Gold', accent: '#ffd700', bg: '#141109', panel: '#241e10', cost: 250 },
    'vapor-purple': { name: 'Synthwave Violet', accent: '#bd00ff', bg: '#120918', panel: '#1f1029', cost: 150 }
  };

  function saveState() {
    localStorage.setItem('jpera_jcoins', jcoins);
    localStorage.setItem('jpera_themes', JSON.stringify(ownedThemes));
    localStorage.setItem('jpera_active_theme', activeTheme);
    updateUI();
  }

  // Inject CSS
  const style = document.createElement('style');
  document.head.appendChild(style);

  function applyThemeStyles() {
    const t = themes[activeTheme];
    style.textContent = `
      * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
      body { background: ${t.bg}; color: #fff; display: flex; height: 100vh; overflow: hidden; }
      
      /* Sidebar */
      #jpera-sidebar {
        width: 60px; background: ${t.panel}; border-right: 2px solid ${t.accent};
        display: flex; flex-direction: column; align-items: center; padding: 15px 0; gap: 20px; z-index: 10;
      }
      .j-logo {
        font-weight: 900; font-size: 24px; color: ${t.accent};
        text-shadow: 0 0 10px ${t.accent}; cursor: pointer; margin-bottom: 10px;
      }
      .nav-btn {
        width: 42px; height: 42px; border-radius: 10px; border: 1px solid transparent;
        background: rgba(255,255,255,0.05); color: #ccc; font-size: 20px; cursor: pointer;
        display: flex; align-items: center; justify-content: center; transition: 0.2s;
      }
      .nav-btn:hover, .nav-btn.active {
        border-color: ${t.accent}; color: ${t.accent}; box-shadow: 0 0 10px ${t.accent}55;
      }

      /* Main Container */
      #jpera-main { flex: 1; display: flex; flex-direction: column; height: 100vh; }

      /* Top Bar */
      #jpera-topbar {
        height: 55px; background: ${t.panel}; border-bottom: 1px solid #2a2a35;
        display: flex; align-items: center; padding: 0 15px; gap: 12px;
      }
      #url-form { flex: 1; display: flex; gap: 8px; }
      #url-input {
        flex: 1; background: ${t.bg}; border: 1px solid ${t.accent}88; color: #fff;
        padding: 8px 15px; border-radius: 20px; outline: none; font-size: 14px;
      }
      #url-input:focus { border-color: ${t.accent}; box-shadow: 0 0 8px ${t.accent}66; }
      .action-btn {
        background: ${t.accent}; color: #000; font-weight: bold; border: none;
        padding: 8px 16px; border-radius: 20px; cursor: pointer; transition: 0.2s;
      }
      .action-btn:hover { filter: brightness(1.2); }

      /* JCoins Badge */
      #jcoin-badge {
        background: rgba(255, 215, 0, 0.15); border: 1px solid #ffd700; color: #ffd700;
        padding: 6px 14px; border-radius: 20px; font-weight: bold; display: flex; align-items: center; gap: 6px;
        cursor: pointer;
      }

      /* Content Area */
      #jpera-content { flex: 1; position: relative; overflow-y: auto; }
      iframe { width: 100%; height: 100%; border: none; background: #fff; }

      /* Arcade & Store Grids */
      .section-view { padding: 30px; max-width: 1000px; margin: 0 auto; }
      .section-title { font-size: 28px; color: ${t.accent}; margin-bottom: 10px; text-transform: uppercase; letter-spacing: 1px; }
      .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 20px; margin-top: 20px; }
      .card {
        background: ${t.panel}; border: 1px solid #333; border-radius: 12px; padding: 20px;
        display: flex; flex-direction: column; justify-content: space-between; gap: 15px;
      }
      .card:hover { border-color: ${t.accent}; }
      .card h3 { color: #fff; font-size: 18px; }
      .card p { color: #aaa; font-size: 13px; }
      
      /* Mini-game Canvas Area */
      #game-stage {
        margin-top: 25px; background: ${t.panel}; border: 2px solid ${t.accent};
        border-radius: 12px; padding: 20px; text-align: center; display: none;
      }
      canvas { background: #000; border: 1px solid #444; margin-top: 10px; cursor: crosshair; }
    `;
  }

  // Build HTML Structure
  document.body.innerHTML = `
    <div id="jpera-sidebar">
      <div class="j-logo" title="Jpera Browser">J</div>
      <button class="nav-btn active" id="nav-browser" title="Web Browser">🌐</button>
      <button class="nav-btn" id="nav-arcade" title="Jpera Arcade (Earn JCoins)">🕹️</button>
      <button class="nav-btn" id="nav-store" title="Personalize Browser">🎨</button>
    </div>

    <div id="jpera-main">
      <div id="jpera-topbar">
        <button class="nav-btn" id="btn-home" title="Speed Dial">🏠</button>
        <form id="url-form">
          <input type="text" id="url-input" placeholder="Search Wikipedia or enter a URL (e.g., https://wikipedia.org)..." />
          <button type="submit" class="action-btn">GO</button>
        </form>
        <div id="jcoin-badge" title="Click to spend JCoins">🪙 <span id="jcoin-count">${jcoins}</span> JCoins</div>
      </div>

      <div id="jpera-content"></div>
    </div>
  `;

  const contentDiv = document.getElementById('jpera-content');
  const urlInput = document.getElementById('url-input');

  // Navigation Logic
  function switchSection(sec) {
    activeSection = sec;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    if (document.getElementById(`nav-${sec}`)) {
      document.getElementById(`nav-${sec}`).classList.add('active');
    }
    renderSection();
  }

  document.getElementById('nav-browser').onclick = () => switchSection('browser');
  document.getElementById('nav-arcade').onclick = () => switchSection('arcade');
  document.getElementById('nav-store').onclick = () => switchSection('store');
  document.getElementById('jcoin-badge').onclick = () => switchSection('store');
  document.getElementById('btn-home').onclick = () => {
    urlInput.value = '';
    switchSection('browser');
  };

  // URL Bar Handler
  document.getElementById('url-form').onsubmit = (e) => {
    e.preventDefault();
    let val = urlInput.value.trim();
    if (!val) return;
    if (!val.startsWith('http://') && !val.startsWith('https://')) {
      if (val.includes('.') && !val.includes(' ')) {
        val = 'https://' + val;
      } else {
        val = 'https://wikipedia.org' + encodeURIComponent(val);
      }
    }
    activeSection = 'browser';
    contentDiv.innerHTML = `<iframe src="${val}"></iframe>`;
  };

  function updateUI() {
    document.getElementById('jcoin-count').textContent = jcoins;
    applyThemeStyles();
    if (activeSection === 'store') renderStore();
  }

  // Render Sections
  function renderSection() {
    if (activeSection === 'browser') {
      contentDiv.innerHTML = `
        <div class="section-view" style="text-align:center; padding-top: 60px;">
          <h1 style="font-size: 48px; letter-spacing: 4px; margin-bottom: 10px;">JPERA</h1>
          <p style="color: #aaa; margin-bottom: 30px;">The Gaming Browser Built in Your Console • Earn JCoins in the Arcade to Customize</p>
          <div class="grid" style="max-width: 700px; margin: 0 auto;">
            <div class="card" style="cursor:pointer;" onclick="document.getElementById('url-input').value='https://wikipedia.org'; document.getElementById('url-form').dispatchEvent(new Event('submit'));">
              <h3>📚 Wikipedia</h3>
              <p>Browse free encyclopedia articles inside Jpera.</p>
            </div>
            <div class="card" style="cursor:pointer;" onclick="document.getElementById('nav-arcade').click()">
              <h3>🕹️ Jpera Arcade</h3>
              <p>Play mini-games to earn JCoins.</p>
            </div>
            <div class="card" style="cursor:pointer;" onclick="document.getElementById('nav-store').click()">
              <h3>🎨 Personalize</h3>
              <p>Spend your JCoins on custom neon browser themes.</p>
            </div>
          </div>
          <p style="color:#666; font-size:12px; margin-top:40px;">Note: Sites like YouTube or Google block iframe embedding for security, while Wikipedia and open sites load directly.</p>
        </div>
      `;
    } else if (activeSection === 'arcade') {
      renderArcade();
    } else if (activeSection === 'store') {
      renderStore();
    }
  }

  // ARCADE SECTION
  function renderArcade() {
    contentDiv.innerHTML = `
      <div class="section-view">
        <h2 class="section-title">🕹️ Jpera Arcade</h2>
        <p>Play games below to earn <b>JCoins</b>! Use JCoins in the 🎨 Personalize tab.</p>
        <div class="grid">
          <div class="card">
            <h3>🎯 Cyber Target Clicker</h3>
            <p>Click the glowing targets before time runs out. <b>+2 JCoins per hit!</b></p>
            <button class="action-btn" id="play-clicker">Play Target Clicker</button>
          </div>
          <div class="card">
            <h3>⚡ Reflex Overdrive</h3>
            <p>Wait for the box to turn GREEN, then click as fast as possible! <b>+15 JCoins per win!</b></p>
            <button class="action-btn" id="play-reflex">Play Reflex Test</button>
          </div>
          <div class="card">
            <h3>🎲 JCoin High-Low</h3>
            <p>Guess if the next number (1-100) is higher or lower. <b>+10 JCoins per streak!</b></p>
            <button class="action-btn" id="play-highlow">Play High-Low</button>
          </div>
        </div>
        <div id="game-stage"></div>
      </div>
    `;

    const stage = document.getElementById('game-stage');

    // Game 1: Target Clicker
    document.getElementById('play-clicker').onclick = () => {
      stage.style.display = 'block';
      stage.innerHTML = `
        <h3>🎯 Cyber Target Clicker — Time: <span id="tc-time">15</span>s | Session JCoins: <span id="tc-score">0</span></h3>
        <canvas id="tc-canvas" width="500" height="300"></canvas>
      `;
      const canvas = document.getElementById('tc-canvas');
      const ctx = canvas.getContext('2d');
      let timeLeft = 15;
      let earned = 0;
      let target = { x: 250, y: 150, r: 22 };

      function drawTarget() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.beginPath();
        ctx.arc(target.x, target.y, target.r, 0, Math.PI * 2);
        ctx.fillStyle = themes[activeTheme].accent;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      canvas.onclick = (e) => {
        if (timeLeft <= 0) return;
        const rect = canvas.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const dist = Math.hypot(mx - target.x, my - target.y);
        if (dist <= target.r) {
          earned += 2;
          jcoins += 2;
          saveState();
          document.getElementById('tc-score').textContent = earned;
          target.x = Math.random() * (canvas.width - 60) + 30;
          target.y = Math.random() * (canvas.height - 60) + 30;
          drawTarget();
        }
      };

      drawTarget();
      const timer = setInterval(() => {
        timeLeft--;
        const timeEl = document.getElementById('tc-time');
        if (!timeEl) return clearInterval(timer);
        timeEl.textContent = timeLeft;
        if (timeLeft <= 0) {
          clearInterval(timer);
          ctx.fillStyle = 'rgba(0,0,0,0.8)';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = '#ffd700';
          ctx.font = '24px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`Time's Up! You earned ${earned} JCoins!`, 250, 150);
        }
      }, 1000);
    };

    // Game 2: Reflex Test
    document.getElementById('play-reflex').onclick = () => {
      stage.style.display = 'block';
      stage.innerHTML = `
        <h3>⚡ Reflex Overdrive</h3>
        <div id="reflex-box" style="height:200px; background:#b91c1c; border-radius:10px; margin-top:15px; display:flex; align-items:center; justify-content:center; font-size:22px; font-weight:bold; cursor:pointer;">
          WAIT FOR GREEN...
        </div>
      `;
      const box = document.getElementById('reflex-box');
      let ready = false;
      let startTime = 0;
      const delay = Math.random() * 2500 + 1500;

      const timeout = setTimeout(() => {
        if (!document.getElementById('reflex-box')) return;
        ready = true;
        startTime = Date.now();
        box.style.background = '#15803d';
        box.textContent = 'CLICK NOW!';
      }, delay);

      box.onclick = () => {
        if (!ready) {
          clearTimeout(timeout);
          box.style.background = '#333';
          box.textContent = 'Too early! Click "Play Reflex Test" to try again.';
        } else {
          const reaction = Date.now() - startTime;
          ready = false;
          if (reaction < 450) {
            jcoins += 15;
            saveState();
            box.textContent = `${reaction}ms! Lightning fast! +15 JCoins!`;
          } else {
            box.textContent = `${reaction}ms — Too slow (need under 450ms). Try again!`;
          }
        }
      };
    };

    // Game 3: High-Low
    document.getElementById('play-highlow').onclick = () => {
      let currentNum = Math.floor(Math.random() * 90) + 5;
      stage.style.display = 'block';
      function drawHL(msg = 'Will the next number (1-100) be Higher or Lower?') {
        stage.innerHTML = `
          <h3>🎲 JCoin High-Low</h3>
          <p style="margin:10px 0;">${msg}</p>
          <div style="font-size:48px; font-weight:bold; margin:15px 0;">${currentNum}</div>
          <button class="action-btn" id="btn-higher">⬆️ Higher</button>
          <button class="action-btn" id="btn-lower">⬇️ Lower</button>
        `;
        document.getElementById('btn-higher').onclick = () => guess('high');
        document.getElementById('btn-lower').onclick = () => guess('low');
      }
      function guess(dir) {
        const nextNum = Math.floor(Math.random() * 100) + 1;
        const won = (dir === 'high' && nextNum >= currentNum) || (dir === 'low' && nextNum <= currentNum);
        currentNum = nextNum;
        if (won) {
          jcoins += 10;
          saveState();
          drawHL(`✅ Correct! It was ${nextNum}. +10 JCoins!`);
        } else {
          drawHL(`❌ Wrong! It was ${nextNum}. Try again!`);
        }
      }
      drawHL();
    };
  }

  // PERSONALIZE / STORE SECTION
  function renderStore() {
    let cardsHTML = '';
    for (const [id, theme] of Object.entries(themes)) {
      const isOwned = ownedThemes.includes(id);
      const isActive = activeTheme === id;
      let btnHTML = '';

      if (isActive) {
        btnHTML = `<button class="action-btn" style="background:#444; color:#fff;" disabled>Equipped ✓</button>`;
      } else if (isOwned) {
        btnHTML = `<button class="action-btn" onclick="window.equipJperaTheme('${id}')">Equip Theme</button>`;
      } else {
        btnHTML = `<button class="action-btn" onclick="window.buyJperaTheme('${id}')">Buy for ${theme.cost} 🪙</button>`;
      }

      cardsHTML += `
        <div class="card" style="border-color: ${theme.accent};">
          <div>
            <div style="width:100%; height:24px; background:${theme.accent}; border-radius:6px; margin-bottom:10px;"></div>
            <h3>${theme.name}</h3>
            <p>${isOwned ? 'Unlocked' : `Cost: ${theme.cost} JCoins`}</p>
          </div>
          ${btnHTML}
        </div>
      `;
    }

    contentDiv.innerHTML = `
      <div class="section-view">
        <h2 class="section-title">🎨 Personalize Jpera</h2>
        <p>Spend your hard-earned <b>JCoins</b> to customize Jpera's colors and neon accents.</p>
        <div class="grid">${cardsHTML}</div>
      </div>
    `;
  }

  window.buyJperaTheme = (id) => {
    const cost = themes[id].cost;
    if (jcoins >= cost) {
      jcoins -= cost;
      ownedThemes.push(id);
      activeTheme = id;
      saveState();
      renderStore();
    } else {
      alert(`Not enough JCoins! You need ${cost - jcoins} more JCoins. Play games in the Arcade!`);
    }
  };

  window.equipJperaTheme = (id) => {
    activeTheme = id;
    saveState();
    renderStore();
  };

  // Initialize
  applyThemeStyles();
  renderSection();
})();


