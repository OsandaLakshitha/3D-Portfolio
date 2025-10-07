export class ThemeSwitcher {
  constructor() {
    this.themes = {
      cyber: {
        colors: [0x06b6d4, 0xa855f7, 0xec4899],
        name: 'Cyberpunk',
        emoji: '🌆'
      },
      matrix: {
        colors: [0x00ff00, 0x00ff41, 0x39ff14],
        name: 'Matrix',
        emoji: '💚'
      },
      sunset: {
        colors: [0xff6b6b, 0xffa500, 0xff1493],
        name: 'Sunset',
        emoji: '🌅'
      },
      ocean: {
        colors: [0x0077be, 0x00d4ff, 0x4dd0e1],
        name: 'Ocean',
        emoji: '🌊'
      },
      fire: {
        colors: [0xff4500, 0xff6347, 0xffd700],
        name: 'Fire',
        emoji: '🔥'
      }
    };
    
    this.currentTheme = 'cyber';
    this.createThemeUI();
  }

  createThemeUI() {
    const themeContainer = document.createElement('div');
    themeContainer.className = 'fixed bottom-8 right-8 z-50';
    themeContainer.innerHTML = `
      <div class="glass-morphism rounded-2xl p-4 border border-white/20">
        <div class="text-sm text-gray-400 mb-3 font-semibold uppercase tracking-wide flex items-center gap-2">
          <span>🎨</span>
          <span>Theme</span>
        </div>
        <div id="theme-buttons" class="flex flex-col gap-2">
          ${Object.entries(this.themes).map(([key, theme]) => `
            <button 
              data-theme="${key}" 
              class="theme-btn px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 hover:scale-105 flex items-center gap-2 ${key === 'cyber' ? 'bg-cyan-500/30 border-2 border-cyan-400' : 'bg-white/5 border border-white/10 hover:bg-white/10'}"
            >
              <span>${theme.emoji}</span>
              <span>${theme.name}</span>
            </button>
          `).join('')}
        </div>
      </div>
    `;
    
    document.body.appendChild(themeContainer);

    document.querySelectorAll('.theme-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const theme = e.currentTarget.dataset.theme;
        console.log('🎨 Theme button clicked:', theme);
        this.switchTheme(theme);
        
        document.querySelectorAll('.theme-btn').forEach(b => {
          b.className = 'theme-btn px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 hover:scale-105 flex items-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10';
        });
        e.currentTarget.className = 'theme-btn px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 hover:scale-105 flex items-center gap-2 bg-cyan-500/30 border-2 border-cyan-400';
      });
    });
  }

  switchTheme(themeName) {
    this.currentTheme = themeName;
    const themeData = this.themes[themeName];
    
    console.log('🎨 Switching to theme:', themeName, themeData);
    
    const event = new CustomEvent('themeChange', { 
      detail: themeData 
    });
    window.dispatchEvent(event);
    
    this.showThemeNotification(themeData);
  }

  showThemeNotification(theme) {
    const notification = document.createElement('div');
    notification.className = 'fixed top-24 right-8 z-[60] glass-morphism rounded-xl px-6 py-3 border-2 border-cyan-400 transform translate-x-96';
    notification.innerHTML = `
      <div class="flex items-center gap-3">
        <span class="text-3xl">${theme.emoji}</span>
        <div>
          <div class="font-bold text-white">${theme.name} Theme</div>
          <div class="text-sm text-gray-400">Activated!</div>
        </div>
      </div>
    `;
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
      notification.style.transform = 'translateX(0)';
    }, 10);

    setTimeout(() => {
      notification.style.transform = 'translateX(400px)';
      setTimeout(() => notification.remove(), 500);
    }, 2000);
  }

  getCurrentTheme() {
    return this.themes[this.currentTheme];
  }
}