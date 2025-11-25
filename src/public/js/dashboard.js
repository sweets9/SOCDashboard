// ArgusISR Dashboard Client
(function() {
  'use strict';

  const dashboard = {
    version: null,
    testMode: false,
    currentProfile: 'normal',
    ws: null,

    init() {
      this.loadVersion();
      this.checkTestMode();
      this.updateClock();
      this.initializeWebSocket();
      this.loadPanelHealthStatus();
      setInterval(() => this.updateClock(), 1000);
    },

    async loadVersion() {
      try {
        const response = await fetch('/api/status');
        const data = await response.json();
        document.getElementById('version').textContent = data.version;
        this.version = data.version;
        this.testMode = data.testMode;
        this.currentProfile = data.currentProfile;
        document.getElementById('current-profile').textContent = this.getProfileDisplayName(data.currentProfile);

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

    updateClock() {
      const now = new Date();
      const timeString = now.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
      const dateString = now.toLocaleDateString('en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      });
      document.getElementById('current-time').textContent = `${dateString} ${timeString}`;
    },

    getProfileDisplayName(profile) {
      const names = {
        'normal': 'Normal Operations',
        'incident': 'Incident Mode',
        'briefing': 'Briefing Mode',
        'visitor': 'Visitor Mode'
      };
      return names[profile] || profile.toUpperCase();
    },

    initializeWebSocket() {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;

      // WebSocket implementation will be added later
      console.log('WebSocket support ready:', wsUrl);
    },

    async loadPanelHealthStatus() {
      try {
        const response = await fetch('/api/panels');
        const data = await response.json();

        data.panels.forEach(panel => {
          const healthIndicator = document.querySelector(`#panel-${panel.id} .panel-health`);
          if (healthIndicator) {
            healthIndicator.className = 'panel-health green';
          }
        });
      } catch (error) {
        console.error('Failed to load panel status:', error);
      }
    }
  };

  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => dashboard.init());
  } else {
    dashboard.init();
  }

  // Export for console access
  window.ArgusDashboard = dashboard;
})();
