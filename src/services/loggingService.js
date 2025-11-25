const winston = require('winston');
const SyslogTransport = require('winston-syslog').Syslog;
const path = require('path');
const fs = require('fs');
const axios = require('axios');
const configLoader = require('../utils/configLoader');

class LoggingService {
  constructor() {
    this.logger = null;
    this.splunkQueue = [];
    this.splunkTimer = null;
    this.initialize();
  }

  initialize() {
    const config = configLoader.get('logging');

    const transports = [];

    // File transport
    if (config.destinations.file.enabled) {
      const logDir = path.dirname(config.destinations.file.path);
      if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
      }

      transports.push(
        new winston.transports.File({
          filename: config.destinations.file.path,
          maxsize: this.parseSize(config.destinations.file.maxSize),
          maxFiles: config.destinations.file.maxFiles,
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json()
          )
        })
      );
    }

    // Console transport (always enabled for development)
    transports.push(
      new winston.transports.Console({
        format: winston.format.combine(
          winston.format.colorize(),
          winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
          winston.format.printf(({ timestamp, level, message, ...meta }) => {
            const metaStr = Object.keys(meta).length ? JSON.stringify(meta) : '';
            return `${timestamp} [${level}]: ${message} ${metaStr}`;
          })
        )
      })
    );

    // Syslog transport
    if (config.destinations.syslog.enabled) {
      transports.push(
        new SyslogTransport({
          host: config.destinations.syslog.host,
          port: config.destinations.syslog.port,
          protocol: config.destinations.syslog.protocol,
          facility: config.destinations.syslog.facility,
          app_name: config.destinations.syslog.appName,
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json()
          )
        })
      );
    }

    this.logger = winston.createLogger({
      level: config.level,
      transports
    });

    // Splunk HEC batching
    if (config.destinations.splunk.enabled) {
      this.setupSplunkBatching(config.destinations.splunk);
    }
  }

  parseSize(sizeStr) {
    const units = { k: 1024, m: 1024 * 1024, g: 1024 * 1024 * 1024 };
    const match = sizeStr.match(/^(\d+)([kmg])$/i);
    if (match) {
      return parseInt(match[1]) * units[match[2].toLowerCase()];
    }
    return parseInt(sizeStr);
  }

  setupSplunkBatching(splunkConfig) {
    this.splunkConfig = splunkConfig;
    this.splunkTimer = setInterval(() => {
      this.flushSplunkQueue();
    }, splunkConfig.batchInterval);
  }

  async flushSplunkQueue() {
    if (this.splunkQueue.length === 0) {
      return;
    }

    const events = this.splunkQueue.splice(0, this.splunkConfig.batchSize);
    const payload = events.map(event => JSON.stringify({
      time: Date.now() / 1000,
      host: require('os').hostname(),
      source: this.splunkConfig.source,
      sourcetype: this.splunkConfig.sourcetype,
      index: this.splunkConfig.index,
      event
    })).join('\n');

    try {
      await axios.post(
        this.splunkConfig.url,
        payload,
        {
          headers: {
            'Authorization': `Splunk ${this.splunkConfig.token}`,
            'Content-Type': 'application/json'
          }
        }
      );
    } catch (error) {
      console.error('Failed to send logs to Splunk HEC:', error.message);
    }
  }

  log(level, message, meta = {}) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...meta
    };

    this.logger.log(level, message, meta);

    // Add to Splunk queue if enabled
    const config = configLoader.get('logging');
    if (config.destinations.splunk.enabled) {
      this.splunkQueue.push(logEntry);
    }
  }

  info(message, meta = {}) {
    this.log('info', message, meta);
  }

  warn(message, meta = {}) {
    this.log('warn', message, meta);
  }

  error(message, meta = {}) {
    this.log('error', message, meta);
  }

  debug(message, meta = {}) {
    this.log('debug', message, meta);
  }

  // Security event logging
  logAuthAttempt(success, username, ip, method = 'local') {
    this.info('Authentication attempt', {
      event_type: 'auth_attempt',
      result: success ? 'success' : 'failure',
      username,
      source_ip: ip,
      auth_method: method
    });
  }

  logConfigChange(user, action, details) {
    this.info('Configuration change', {
      event_type: 'config_change',
      user,
      action,
      details
    });
  }

  logApiKeyUsage(keyId, endpoint, ip) {
    this.info('API key usage', {
      event_type: 'api_key_usage',
      key_id: keyId,
      endpoint,
      source_ip: ip
    });
  }

  logAlertAcknowledgment(alertId, user, ip) {
    this.info('Alert acknowledged', {
      event_type: 'alert_ack',
      alert_id: alertId,
      user,
      source_ip: ip
    });
  }

  logWebSocketConnection(sessionId, ip, action = 'connect') {
    this.info(`WebSocket ${action}`, {
      event_type: 'websocket',
      action,
      session_id: sessionId,
      source_ip: ip
    });
  }
}

module.exports = new LoggingService();
