/**
 * ArmandOS - Retro Desktop OS Experience
 * FUN! PLAYFUL! NOT BLAND!
 */

const STICKER_EMOJIS = ['∫', 'π', '∑', '∇', 'λ', '��', '⚛️', '📐', '🧮', '∞', '√', 'Δ'];
const CALC_JOKES = [
  'LOL! Isso dá... marca uma aula! 😂',
  'ERRO 404: Conhecimento não encontrado. Marca uma aula!',
  'A resposta é... AULA COM O ARMANDO!',
  'Calculando... 🤔 Resultado: Precisas de explicações!',
  'BOOM! 💥 Matemática intensifies! Marca uma aula!',
  'Stonks! 📈 O teu potencial com aulas = infinito',
  'Esta é fácil... ou não? Marca uma aula para saber!',
];

class ArmandOS {
  constructor() {
    this.windows = new Map();
    this.activeWindow = null;
    this.zIndex = 100;
    this.soundEnabled = false;
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    this.init();
  }
  
  init() {
    this.setupClock();
    this.setupIcons();
    this.setupWindows();
    this.setupTaskbar();
    this.setupStartMenu();
    this.setupCalculator();
    this.setupTrash();
    this.setupDesktopClick();
    this.setupMobile();
    
    if (!this.prefersReducedMotion && typeof Matter !== 'undefined') {
      this.setupPhysics();
    }
    
    // Open about window on load with delay
    setTimeout(() => {
      this.openWindow('about');
    }, 500);
  }
  
  // ==================== CLOCK ====================
  setupClock() {
    const updateClock = () => {
      const now = new Date();
      const time = now.toLocaleTimeString('pt-PT', { 
        hour: '2-digit', 
        minute: '2-digit',
        timeZone: 'Europe/Lisbon'
      });
      document.getElementById('clock').textContent = time;
      const mobileClock = document.getElementById('mobile-clock');
      if (mobileClock) mobileClock.textContent = time;
    };
    updateClock();
    setInterval(updateClock, 1000);
  }
  
  // ==================== ICONS ====================
  setupIcons() {
    document.querySelectorAll('.icon[data-window]').forEach(icon => {
      icon.addEventListener('dblclick', () => {
        this.openWindow(icon.dataset.window);
      });
      icon.addEventListener('click', () => {
        // Single click just selects
        document.querySelectorAll('.icon').forEach(i => i.classList.remove('selected'));
        icon.classList.add('selected');
      });
    });
  }
  
  // ==================== WINDOWS ====================
  setupWindows() {
    document.querySelectorAll('.window').forEach(win => {
      const id = win.id.replace('window-', '');
      this.windows.set(id, win);
      this.makeWindowDraggable(win);
      
      // Close button
      win.querySelector('.close')?.addEventListener('click', () => {
        this.closeWindow(id);
      });
      
      // Minimize button
      win.querySelector('.minimize')?.addEventListener('click', () => {
        this.minimizeWindow(id);
      });
      
      // Click to bring to front
      win.addEventListener('mousedown', () => {
        this.bringToFront(win);
      });
    });
  }
  
  makeWindowDraggable(win) {
    const titlebar = win.querySelector('.window-titlebar');
    let isDragging = false;
    let startX, startY, initialX, initialY;
    
    titlebar.addEventListener('mousedown', (e) => {
      if (e.target.classList.contains('win-btn')) return;
      isDragging = true;
      startX = e.clientX;
      startY = e.clientY;
      initialX = win.offsetLeft;
      initialY = win.offsetTop;
      this.bringToFront(win);
    });
    
    document.addEventListener('mousemove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      win.style.left = initialX + dx + 'px';
      win.style.top = initialY + dy + 'px';
    });
    
    document.addEventListener('mouseup', () => {
      isDragging = false;
      // Check if over trash
      if (isDragging === false && this.isOverTrash(win)) {
        this.trashWindow(win);
      }
    });
  }
  
  bringToFront(win) {
    this.zIndex++;
    win.style.zIndex = this.zIndex;
    this.activeWindow = win;
    this.updateTaskbar();
  }
  
  openWindow(id) {
    const win = this.windows.get(id);
    if (!win) return;
    
    win.hidden = false;
    win.classList.remove('minimized');
    this.bringToFront(win);
    this.updateTaskbar();
  }
  
  closeWindow(id) {
    const win = this.windows.get(id);
    if (!win) return;
    
    win.hidden = true;
    this.updateTaskbar();
  }
  
  minimizeWindow(id) {
    const win = this.windows.get(id);
    if (!win) return;
    
    win.classList.add('minimized');
    win.hidden = true;
    this.updateTaskbar();
  }
  
  updateTaskbar() {
    const container = document.getElementById('taskbar-windows');
    container.innerHTML = '';
    
    this.windows.forEach((win, id) => {
      if (win.hidden) return;
      
      const btn = document.createElement('button');
      btn.className = 'taskbar-item';
      if (win === this.activeWindow) btn.classList.add('active');
      btn.textContent = win.querySelector('.window-title').textContent;
      btn.addEventListener('click', () => {
        if (win.classList.contains('minimized')) {
          win.classList.remove('minimized');
          win.hidden = false;
        }
        this.bringToFront(win);
      });
      container.appendChild(btn);
    });
  }
  
  // ==================== TRASH ====================
  setupTrash() {
    this.trashIcon = document.getElementById('trash-icon');
  }
  
  isOverTrash(win) {
    if (!this.trashIcon) return false;
    const trash = this.trashIcon.getBoundingClientRect();
    const winRect = win.getBoundingClientRect();
    
    return (
      winRect.left < trash.right &&
      winRect.right > trash.left &&
      winRect.top < trash.bottom &&
      winRect.bottom > trash.top
    );
  }
  
  trashWindow(win) {
    win.classList.add('trashed');
    setTimeout(() => {
      win.classList.remove('trashed');
      // Show silly message
      const id = win.id.replace('window-', '');
      alert('🗑️ Não podes apagar isto! O conhecimento é para sempre! 📚');
      // Move window back
      win.style.left = '200px';
      win.style.top = '150px';
    }, 500);
  }
  
  // ==================== START MENU ====================
  setupStartMenu() {
    const startBtn = document.getElementById('start-btn');
    const startMenu = document.getElementById('start-menu');
    
    startBtn.addEventListener('click', () => {
      startMenu.hidden = !startMenu.hidden;
      startBtn.classList.toggle('active', !startMenu.hidden);
    });
    
    document.addEventListener('click', (e) => {
      if (!startBtn.contains(e.target) && !startMenu.contains(e.target)) {
        startMenu.hidden = true;
        startBtn.classList.remove('active');
      }
    });
    
    startMenu.querySelectorAll('.start-item').forEach(item => {
      item.addEventListener('click', () => {
        this.openWindow(item.dataset.window);
        startMenu.hidden = true;
        startBtn.classList.remove('active');
      });
    });
  }
  
  // ==================== TASKBAR ====================
  setupTaskbar() {
    const soundToggle = document.getElementById('sound-toggle');
    soundToggle.addEventListener('click', () => {
      this.soundEnabled = !this.soundEnabled;
      soundToggle.textContent = this.soundEnabled ? '🔊' : '🔇';
    });
  }
  
  // ==================== CALCULATOR ====================
  setupCalculator() {
    const display = document.getElementById('calc-display');
    const jokeEl = document.getElementById('calc-joke');
    let current = '0';
    let operator = null;
    let previous = null;
    
    document.querySelectorAll('.calc-btn[data-val]').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.val;
        
        if ('+-*/'.includes(val)) {
          operator = val;
          previous = parseFloat(current);
          current = '0';
        } else {
          if (current === '0') {
            current = val;
          } else {
            current += val;
          }
        }
        display.value = current;
      });
    });
    
    document.getElementById('calc-clear')?.addEventListener('click', () => {
      current = '0';
      operator = null;
      previous = null;
      display.value = '0';
      jokeEl.textContent = '';
    });
    
    document.getElementById('calc-equals')?.addEventListener('click', () => {
      // Instead of real calculation, show joke
      const joke = CALC_JOKES[Math.floor(Math.random() * CALC_JOKES.length)];
      jokeEl.textContent = joke;
      display.value = '???';
    });
  }
  
  // ==================== DESKTOP CLICK - SPAWN STICKERS ====================
  setupDesktopClick() {
    if (this.prefersReducedMotion) return;
    
    document.getElementById('desktop').addEventListener('click', (e) => {
      // Only spawn on empty desktop area
      if (e.target.id === 'desktop' || e.target.classList.contains('hero-text') || e.target.closest('.hero-text')) {
        this.spawnSticker(e.clientX, e.clientY);
      }
    });
  }
  
  // ==================== PHYSICS ====================
  setupPhysics() {
    const { Engine, Render, Runner, Bodies, Composite, Mouse, MouseConstraint } = Matter;
    
    this.engine = Engine.create({ gravity: { x: 0, y: 1 } });
    
    // Create ground at taskbar
    const ground = Bodies.rectangle(
      window.innerWidth / 2,
      window.innerHeight - 24,
      window.innerWidth * 2,
      50,
      { isStatic: true, render: { visible: false } }
    );
    
    const leftWall = Bodies.rectangle(-25, window.innerHeight / 2, 50, window.innerHeight * 2, { isStatic: true });
    const rightWall = Bodies.rectangle(window.innerWidth + 25, window.innerHeight / 2, 50, window.innerHeight * 2, { isStatic: true });
    
    Composite.add(this.engine.world, [ground, leftWall, rightWall]);
    
    // Run physics
    this.runner = Runner.create();
    Runner.run(this.runner, this.engine);
    
    this.stickerBodies = [];
    this.stickerElements = [];
    
    // Update loop
    const update = () => {
      this.stickerBodies.forEach((body, i) => {
        const el = this.stickerElements[i];
        if (el) {
          el.style.transform = `translate(${body.position.x - 16}px, ${body.position.y - 16}px) rotate(${body.angle}rad)`;
        }
      });
      requestAnimationFrame(update);
    };
    update();
    
    // Mouse constraint for dragging
    const container = document.getElementById('stickers-container');
    const mouse = Mouse.create(container);
    this.mouseConstraint = MouseConstraint.create(this.engine, {
      mouse: mouse,
      constraint: { stiffness: 0.2, render: { visible: false } }
    });
    Composite.add(this.engine.world, this.mouseConstraint);
    container.style.pointerEvents = 'auto';
  }
  
  spawnSticker(x, y) {
    if (!this.engine) return;
    
    const { Bodies, Composite } = Matter;
    const emoji = STICKER_EMOJIS[Math.floor(Math.random() * STICKER_EMOJIS.length)];
    
    const body = Bodies.circle(x, y - 50, 20, {
      restitution: 0.6,
      friction: 0.1,
      render: { visible: false }
    });
    
    Composite.add(this.engine.world, body);
    this.stickerBodies.push(body);
    
    const el = document.createElement('div');
    el.className = 'sticker';
    el.textContent = emoji;
    el.style.left = '0';
    el.style.top = '0';
    document.getElementById('stickers-container').appendChild(el);
    this.stickerElements.push(el);
    
    // Limit stickers
    if (this.stickerBodies.length > 30) {
      const oldBody = this.stickerBodies.shift();
      Composite.remove(this.engine.world, oldBody);
      const oldEl = this.stickerElements.shift();
      oldEl.remove();
    }
  }
  
  // ==================== MOBILE ====================
  setupMobile() {
    const appScreen = document.getElementById('mobile-app');
    const appContent = document.getElementById('app-content');
    const appTitle = document.querySelector('.app-title');
    
    document.querySelectorAll('.app-icon').forEach(icon => {
      icon.addEventListener('click', () => {
        const app = icon.dataset.app;
        appScreen.hidden = false;
        appTitle.textContent = icon.querySelector('span:last-child').textContent;
        
        // Load content based on app
        const sourceWindow = document.getElementById('window-' + app);
        if (sourceWindow) {
          appContent.innerHTML = sourceWindow.querySelector('.window-content').innerHTML;
        }
      });
    });
    
    document.querySelector('.app-back')?.addEventListener('click', () => {
      appScreen.hidden = true;
    });
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  new ArmandOS();
});
