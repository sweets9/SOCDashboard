const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');
const logger = require('./loggingService');

class WebSocketService {
  constructor() {
    this.wss = null;
    this.clients = new Map(); // sessionId -> {ws, userId, type, connectedAt}
    this.tokenStore = new Map(); // token -> {sessionId, expiresAt}
  }

  initialize(server) {
    this.wss = new WebSocket.Server({
      server,
      path: '/ws',
      verifyClient: (info, callback) => {
        // Token verification will be implemented with auth system
        callback(true);
      }
    });

    this.wss.on('connection', (ws, req) => {
      this.handleConnection(ws, req);
    });

    logger.info('WebSocket service initialized');
  }

  handleConnection(ws, req) {
    const sessionId = uuidv4();
    const clientIp = req.socket.remoteAddress;

    // Store client info
    this.clients.set(sessionId, {
      ws,
      userId: 'anonymous',
      type: 'viewer',
      connectedAt: new Date(),
      ip: clientIp
    });

    logger.logWebSocketConnection(sessionId, clientIp, 'connect');

    // Send welcome message
    this.sendToClient(sessionId, {
      type: 'connected',
      sessionId,
      timestamp: new Date().toISOString()
    });

    // Handle messages from client
    ws.on('message', (data) => {
      this.handleMessage(sessionId, data);
    });

    // Handle disconnect
    ws.on('close', () => {
      this.handleDisconnect(sessionId);
    });

    // Handle errors
    ws.on('error', (error) => {
      logger.error('WebSocket error', {
        sessionId,
        error: error.message
      });
    });

    // Send ping every 30 seconds to keep connection alive
    const pingInterval = setInterval(() => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.ping();
      } else {
        clearInterval(pingInterval);
      }
    }, 30000);
  }

  handleMessage(sessionId, data) {
    try {
      const message = JSON.parse(data.toString());
      const client = this.clients.get(sessionId);

      if (!client) {
        return;
      }

      // Handle different message types
      switch (message.type) {
      case 'ping':
        this.sendToClient(sessionId, { type: 'pong', timestamp: new Date().toISOString() });
        break;

      case 'subscribe':
        // Handle channel subscriptions (future implementation)
        logger.info('WebSocket subscription', {
          sessionId,
          channel: message.channel
        });
        break;

      default:
        logger.warn('Unknown WebSocket message type', {
          sessionId,
          type: message.type
        });
      }
    } catch (error) {
      logger.error('Error handling WebSocket message', {
        sessionId,
        error: error.message
      });
    }
  }

  handleDisconnect(sessionId) {
    const client = this.clients.get(sessionId);

    if (client) {
      logger.logWebSocketConnection(sessionId, client.ip, 'disconnect');
      this.clients.delete(sessionId);
    }
  }

  // Send message to specific client
  sendToClient(sessionId, message) {
    const client = this.clients.get(sessionId);

    if (client && client.ws.readyState === WebSocket.OPEN) {
      try {
        client.ws.send(JSON.stringify(message));
        return true;
      } catch (error) {
        logger.error('Error sending WebSocket message', {
          sessionId,
          error: error.message
        });
        return false;
      }
    }

    return false;
  }

  // Broadcast to all connected clients
  broadcast(message) {
    const sent = [];
    const failed = [];

    this.clients.forEach((client, sessionId) => {
      if (this.sendToClient(sessionId, message)) {
        sent.push(sessionId);
      } else {
        failed.push(sessionId);
      }
    });

    logger.info('WebSocket broadcast', {
      message_type: message.type,
      sent: sent.length,
      failed: failed.length
    });

    return { sent: sent.length, failed: failed.length };
  }

  // Broadcast alert to all clients
  broadcastAlert(severity, title, message, options = {}) {
    return this.broadcast({
      type: 'alert',
      severity, // 'warning' or 'critical'
      title,
      message,
      timestamp: new Date().toISOString(),
      requireAck: severity === 'critical',
      ...options
    });
  }

  // Broadcast announcement ticker update
  broadcastAnnouncement(text, style = 'info') {
    return this.broadcast({
      type: 'announcement',
      text,
      style, // 'info', 'warning', 'critical'
      timestamp: new Date().toISOString()
    });
  }

  // Broadcast profile change
  broadcastProfileChange(profileName) {
    return this.broadcast({
      type: 'profile_change',
      profile: profileName,
      timestamp: new Date().toISOString()
    });
  }

  // Broadcast layout change
  broadcastLayoutChange(layoutId) {
    return this.broadcast({
      type: 'layout_change',
      layout: layoutId,
      timestamp: new Date().toISOString()
    });
  }

  // Broadcast theme change
  broadcastThemeChange(themeName) {
    return this.broadcast({
      type: 'theme_change',
      theme: themeName,
      timestamp: new Date().toISOString()
    });
  }

  // Broadcast panel refresh command
  broadcastPanelRefresh(panelId = null) {
    return this.broadcast({
      type: 'panel_refresh',
      panelId, // null = all panels
      timestamp: new Date().toISOString()
    });
  }

  // Broadcast panel health status update
  broadcastPanelHealth(panelId, status) {
    return this.broadcast({
      type: 'panel_health',
      panelId,
      status, // 'green', 'amber', 'red'
      timestamp: new Date().toISOString()
    });
  }

  // Broadcast screensaver activation/deactivation
  broadcastScreensaver(action) {
    return this.broadcast({
      type: 'screensaver',
      action, // 'activate' or 'deactivate'
      timestamp: new Date().toISOString()
    });
  }

  // Get connected clients info
  getConnectedClients() {
    const clients = [];

    this.clients.forEach((client, sessionId) => {
      clients.push({
        sessionId,
        userId: client.userId,
        type: client.type,
        connectedAt: client.connectedAt,
        ip: client.ip,
        duration: Date.now() - client.connectedAt.getTime()
      });
    });

    return clients;
  }

  // Disconnect specific client
  disconnectClient(sessionId) {
    const client = this.clients.get(sessionId);

    if (client) {
      try {
        client.ws.close(1000, 'Disconnected by admin');
        this.clients.delete(sessionId);
        logger.info('Client disconnected by admin', { sessionId });
        return true;
      } catch (error) {
        logger.error('Error disconnecting client', {
          sessionId,
          error: error.message
        });
        return false;
      }
    }

    return false;
  }

  // Disconnect all clients
  disconnectAll() {
    const count = this.clients.size;

    this.clients.forEach((client, sessionId) => {
      try {
        client.ws.close(1000, 'Server shutdown');
      } catch (error) {
        logger.error('Error disconnecting client', {
          sessionId,
          error: error.message
        });
      }
    });

    this.clients.clear();
    logger.info('All WebSocket clients disconnected', { count });

    return count;
  }
}

module.exports = new WebSocketService();
