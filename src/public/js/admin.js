// ArgusISR Admin Client
(function() {
  'use strict';

  const admin = {
    version: null,
    testMode: false,

    init() {
      this.loadVersion();
      this.checkTestMode();
      this.setupNavigation();
      this.setupLayoutButtons();
      this.setupThemeSelector();
      this.setupQuickActions();
    },

    async loadVersion() {
      try {
        const response = await fetch('/api/status');
        const data = await response.json();
        document.getElementById('version').textContent = data.version;
        this.version = data.version;
        this.testMode = data.testMode;

        if (this.testMode) {
          document.getElementById('test-mode-banner').classList.remove('hidden');
        }
      } catch (error) {
        console.error('Failed to load version:', error);
      }
    },

    checkTestMode() {
      // Test mode indicator already handled in loadVersion
    },

    setupNavigation() {
      const navLinks = document.querySelectorAll('.nav-link');
      navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          this.navigateTo(link.getAttribute('href').substring(1));
        });
      });
    },

    navigateTo(section) {
      // Remove active class from all links and sections
      document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
      document.querySelectorAll('.admin-section').forEach(s => s.classList.add('hidden'));

      // Add active class to current
      const link = document.querySelector(`.nav-link[href="#${section}"]`);
      if (link) {
        link.classList.add('active');
      }

      const sectionEl = document.getElementById(`${section}-section`);
      if (sectionEl) {
        sectionEl.classList.remove('hidden');
        sectionEl.classList.add('active');
      }
    },

    setupLayoutButtons() {
      const layoutButtons = document.querySelectorAll('.btn-layout');
      layoutButtons.forEach(btn => {
        btn.addEventListener('click', () => {
          const layout = btn.dataset.layout;
          this.switchLayout(layout);
        });
      });
    },

    async switchLayout(layout) {
      console.log('Switching to layout:', layout);
      // API call will be implemented later
      alert(`Layout ${layout} selected (API integration pending)`);
    },

    setupThemeSelector() {
      const themeSelector = document.getElementById('theme-selector');
      if (themeSelector) {
        themeSelector.addEventListener('change', (e) => {
          this.switchTheme(e.target.value);
        });
      }
    },

    async switchTheme(theme) {
      console.log('Switching to theme:', theme);
      // API call will be implemented later
      alert(`Theme ${theme} selected (API integration pending)`);
    },

    setupQuickActions() {
      const incidentBtn = document.getElementById('btn-incident-mode');
      const refreshBtn = document.getElementById('btn-refresh-all');
      const resetBtn = document.getElementById('btn-reset-layout');

      if (incidentBtn) {
        incidentBtn.addEventListener('click', () => {
          console.log('Activating incident mode');
          alert('Incident mode activated (API integration pending)');
        });
      }

      if (refreshBtn) {
        refreshBtn.addEventListener('click', () => {
          console.log('Refreshing all panels');
          alert('All panels refreshed (API integration pending)');
        });
      }

      if (resetBtn) {
        resetBtn.addEventListener('click', () => {
          console.log('Resetting layout');
          alert('Layout reset to default (API integration pending)');
        });
      }
    }
  };

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => admin.init());
  } else {
    admin.init();
  }

  // Export for console access
  window.ArgusAdmin = admin;
})();
