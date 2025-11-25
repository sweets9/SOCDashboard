const express = require('express');
const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const session = require('express-session');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const compression = require('compression');
const configLoader = require('./utils/configLoader');
const logger = require('./services/loggingService');
const websocketService = require('./services/websocketService');

// ASCII Art Banner
const displayBanner = (version, port, isHttps, testMode) => {
  const banner = `
╔══════════════════════════════════════════════════════════════╗
║  ┌─┐┬─┐┌─┐┬ ┬┌─┐  ╦╔═╗╦═╗                                  ║
║  ├─┤├┬┘│ ┬│ │└─┐  ║╚═╗╠╦╝    Intelligence, Surveillance,   ║
║  ┴ ┴┴└─└─┘└─┘└─┘  ╩╚═╝╩╚═        Reconnaissance             ║
║                                                              ║
║  SOC Wall Dashboard Framework v${version.padEnd(28)}║
╠══════════════════════════════════════════════════════════════╣
║  Server: ${(isHttps ? 'HTTPS' : 'HTTP').padEnd(50)}║
║  Port:   ${String(port).padEnd(50)}║
║  Status: OPERATIONAL                                         ║
${testMode ? '║                                                              ║\n║  ⚠️  TEST MODE ENABLED - SECURITY DISABLED ⚠️               ║' : ''}
╚══════════════════════════════════════════════════════════════╝
`;
  console.log(banner);
};

class ArgusISRServer {
  constructor() {
    this.app = express();
    this.server = null;
    this.port = parseInt(process.env.ARGUS_PORT || '3000');
    this.testMode = process.env.ARGUS_TEST_MODE === 'true' || process.argv.includes('--test-mode');
    this.version = require('../package.json').version;

    // Check if test mode is allowed
    if (this.testMode && process.env.NODE_ENV === 'production') {
      console.error('ERROR: Test mode cannot be enabled in production!');
      process.exit(1);
    }
  }

  async initialize() {
    logger.info('Initializing ArgusISR Server', {
      version: this.version,
      testMode: this.testMode
    });

    // Load configurations
    this.loadConfigurations();

    // Setup middleware
    this.setupMiddleware();

    // Setup routes
    this.setupRoutes();

    // Setup error handling
    this.setupErrorHandling();

    // Start server
    await this.startServer();
  }

  loadConfigurations() {
    this.sslConfig = configLoader.get('ssl');
    this.securityConfig = configLoader.get('security');
    this.authConfig = configLoader.get('auth');
    this.panelsConfig = configLoader.get('panels');
    this.profilesConfig = configLoader.get('profiles');
    this.themesConfig = configLoader.get('themes');
    this.loggingConfig = configLoader.get('logging');
    this.usersConfig = configLoader.get('users');
  }

  setupMiddleware() {
    // Compression
    this.app.use(compression());

    // JSON and URL-encoded parsing
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Cookie parser
    this.app.use(cookieParser());

    // Session management
    const sessionSecret = this.authConfig.session.secret || this.generateSecret();
    this.app.use(session({
      secret: sessionSecret,
      name: this.authConfig.session.cookieName,
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: this.authConfig.session.secureCookie && this.sslConfig.enabled,
        httpOnly: true,
        sameSite: this.authConfig.session.sameSite,
        maxAge: this.authConfig.session.absoluteTimeout
      }
    }));

    // Security headers
    if (!this.testMode || !this.securityConfig.testMode.disableHttpsRequirement) {
      this.app.use(helmet({
        hsts: this.securityConfig.headers.hsts,
        noSniff: this.securityConfig.headers.noSniff,
        xssFilter: true,
        referrerPolicy: { policy: this.securityConfig.headers.referrerPolicy }
      }));
    }

    // Test mode banner middleware
    if (this.testMode) {
      this.app.use((req, res, next) => {
        res.locals.testMode = true;
        next();
      });
      logger.warn('TEST MODE ACTIVE - Security controls disabled', { test_mode: true });
    }

    // Request logging
    this.app.use((req, res, next) => {
      logger.info(`${req.method} ${req.path}`, {
        ip: req.ip,
        userAgent: req.get('user-agent')
      });
      next();
    });

    // Static files
    this.app.use(express.static(path.join(__dirname, 'public')));
  }

  setupRoutes() {
    // Health check endpoint
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        version: this.version,
        timestamp: new Date().toISOString(),
        testMode: this.testMode
      });
    });

    // Root redirect
    this.app.get('/', (req, res) => {
      res.redirect('/dashboard');
    });

    // Dashboard route
    this.app.get('/dashboard', (req, res) => {
      res.sendFile(path.join(__dirname, 'public/dashboard/index.html'));
    });

    // Admin route
    this.app.get('/admin', (req, res) => {
      res.sendFile(path.join(__dirname, 'public/admin/index.html'));
    });

    // API routes (will be implemented)
    this.app.use('/api', this.createApiRouter());

    // Panel routes
    this.app.get('/panels/:panelName', (req, res) => {
      const panelPath = path.join(__dirname, 'public/panels', `${req.params.panelName}.html`);
      if (fs.existsSync(panelPath)) {
        res.sendFile(panelPath);
      } else {
        res.status(404).send('Panel not found');
      }
    });
  }

  createApiRouter() {
    const router = express.Router();

    // Status endpoint
    router.get('/status', (req, res) => {
      res.json({
        version: this.version,
        uptime: process.uptime(),
        testMode: this.testMode,
        profiles: Object.keys(this.profilesConfig.profiles),
        currentProfile: this.profilesConfig.defaultProfile
      });
    });

    // Profiles endpoint
    router.get('/profiles', (req, res) => {
      res.json(this.profilesConfig.profiles);
    });

    // Panels endpoint
    router.get('/panels', (req, res) => {
      res.json(this.panelsConfig.panels);
    });

    // Themes endpoint
    router.get('/themes', (req, res) => {
      res.json(this.themesConfig.themes);
    });

    // Config endpoints
    router.get('/config/:configName', (req, res) => {
      const config = configLoader.get(req.params.configName);
      if (config) {
        res.json(config);
      } else {
        res.status(404).json({ error: 'Configuration not found' });
      }
    });

    return router;
  }

  setupErrorHandling() {
    // 404 handler
    this.app.use((req, res) => {
      res.status(404).json({ error: 'Not found' });
    });

    // Error handler
    this.app.use((err, req, res, next) => {
      logger.error('Server error', {
        error: err.message,
        stack: err.stack,
        path: req.path
      });

      res.status(err.status || 500).json({
        error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message
      });
    });
  }

  async startServer() {
    return new Promise((resolve, reject) => {
      if (this.sslConfig.enabled && !this.testMode) {
        // HTTPS server
        try {
          const httpsOptions = {
            key: fs.readFileSync(this.sslConfig.keyPath),
            cert: fs.readFileSync(this.sslConfig.certPath),
            minVersion: this.sslConfig.minVersion
          };

          if (this.sslConfig.caPath && fs.existsSync(this.sslConfig.caPath)) {
            httpsOptions.ca = fs.readFileSync(this.sslConfig.caPath);
          }

          this.server = https.createServer(httpsOptions, this.app);
          this.server.listen(this.port, () => {
            displayBanner(this.version, this.port, true, this.testMode);
            logger.info(`HTTPS Server listening on port ${this.port}`);
            websocketService.initialize(this.server);
            resolve();
          });
        } catch (error) {
          logger.error('Failed to start HTTPS server', { error: error.message });
          reject(error);
        }
      } else {
        // HTTP server
        this.server = http.createServer(this.app);
        this.server.listen(this.port, () => {
          displayBanner(this.version, this.port, false, this.testMode);
          logger.info(`HTTP Server listening on port ${this.port}`);
          if (!this.testMode) {
            logger.warn('Running without HTTPS - not recommended for production');
          }
          websocketService.initialize(this.server);
          resolve();
        });
      }

      this.server.on('error', (error) => {
        logger.error('Server error', { error: error.message });
        reject(error);
      });
    });
  }

  generateSecret() {
    const crypto = require('crypto');
    return crypto.randomBytes(32).toString('hex');
  }

  async shutdown() {
    logger.info('Shutting down ArgusISR Server');
    if (this.server) {
      await new Promise((resolve) => {
        this.server.close(resolve);
      });
    }
    logger.info('Server shutdown complete');
  }
}

// Start server if run directly
if (require.main === module) {
  const server = new ArgusISRServer();
  server.initialize().catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });

  // Graceful shutdown
  process.on('SIGTERM', async () => {
    await server.shutdown();
    process.exit(0);
  });

  process.on('SIGINT', async () => {
    await server.shutdown();
    process.exit(0);
  });
}

module.exports = ArgusISRServer;
