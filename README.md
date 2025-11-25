# ArgusISR - SOC Wall Dashboard

<div align="center">

```
┌─┐┬─┐┌─┐┬ ┬┌─┐  ╦╔═╗╦═╗
├─┤├┬┘│ ┬│ │└─┐  ║╚═╗╠╦╝
┴ ┴┴└─└─┘└─┘└─┘  ╩╚═╝╩╚═
```

**Intelligence, Surveillance, Reconnaissance**

A secure, extensible SOC wall dashboard framework for Security Operations Centers

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](https://www.gnu.org/licenses/gpl-3.0)
[![Node.js](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen)](https://nodejs.org/)
[![RHEL Compatible](https://img.shields.io/badge/RHEL-8.10%20%7C%209.6-red)](https://www.redhat.com/en/technologies/linux-platforms/enterprise-linux)

</div>

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Quick Start](#quick-start)
- [Installation](#installation)
- [Configuration](#configuration)
- [Usage](#usage)
- [Security](#security)
- [Development](#development)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

**ArgusISR** (named after Argus Panoptes, the all-seeing giant of Greek mythology) is an open-source SOC wall dashboard framework designed for Security Operations Centers worldwide. It provides a configurable 3×2 panel layout optimized for large display walls, with real-time updates, multiple themes, and extensive customization options.

### Target Audience
- Security Operations Centers (SOCs)
- Managed Security Service Providers (MSSPs)
- Enterprise Security Teams
- Government Security Operations

### Design Philosophy
- **SIEM-agnostic** - Works with any SIEM vendor
- **Secure by design** - Multiple authentication methods, RBAC, mTLS support
- **Highly configurable** - JSON-based configuration, no hardcoded values
- **Open source** - GPL-3.0 licensed for community benefit

---

## Features

### 🎨 Dashboard

- **3×2 Panel Grid Layout** - Six configurable panels
- **Three Preset Layouts**:
  - Layout 1: Six equal panels
  - Layout 2: 2×2 large panel on left
  - Layout 3: 2×2 large panel on right
- **Real-time Updates** via WebSocket
- **Panel Health Monitoring** with LED-style indicators
- **Five Military/Cyber Themes**:
  - Tactical Dark (OD green & amber on black)
  - Cyber Blue (electric blue matrix aesthetic)
  - Red Alert (high contrast red warning theme)
  - Night Ops (pure black with dim red for low-light)
  - Command Center (professional military with gold accents)

### 🛡️ Security

- **Multiple Authentication Methods**:
  - Entra ID SSO with RBAC
  - Local auth fallback
  - mTLS for kiosk mode
- **Per-User/Kiosk Security Policies**
- **IP Whitelisting** (global and per-user)
- **Rate Limiting** with automatic IP blocking
- **CSRF Protection**
- **Security Headers** (HSTS, CSP, X-Frame-Options, etc.)
- **Session Management** with configurable timeouts
- **Comprehensive Audit Logging**

### 📊 Panels

Six pre-built panel types included:

1. **Threat Map** - Visual threat indicator grid
2. **World Clocks** - Six time zones (Adelaide, GMT, London, Virginia, Melbourne, Perth)
3. **Service Status** - Service health monitoring
4. **News Feed** - Security news aggregation (ACSC, Bleeping Computer, Hacker News)
5. **Splunk Graphs** - Analytics integration point
6. **YouTube Embed** - Live stream capability

### 🎯 Profiles

Four dashboard profiles for different scenarios:

- **Normal Operations** - Standard 6-panel view
- **Incident Mode** - Red alert theme with 2×2 focus panel
- **Briefing Mode** - Professional theme for presentations
- **Visitor Mode** - Limited panel view for guests

---

## Quick Start

### Prerequisites

- Node.js 18+ and npm 8+
- RHEL 8.10, RHEL 9.6, or compatible Linux distribution
- (Optional) Docker or Podman for containerized deployment

### Installation (Bare Metal)

```bash
# Clone repository
git clone https://github.com/sweets9/SOCDashboard.git
cd SOCDashboard

# Install dependencies
npm install

# Run in test mode (development)
npm run dev

# Access dashboard
# Navigate to http://localhost:3000/dashboard
```

### Installation (Docker)

```bash
# Clone repository
git clone https://github.com/sweets9/SOCDashboard.git
cd SOCDashboard

# Build and run with Docker Compose
docker-compose up -d

# Access dashboard
# Navigate to https://localhost:3443/dashboard
```

### Installation (Podman - RHEL Preferred)

```bash
# Clone repository
git clone https://github.com/sweets9/SOCDashboard.git
cd SOCDashboard

# Build and run with Podman Compose
podman-compose up -d

# Access dashboard
# Navigate to https://localhost:3443/dashboard
```

---

## Configuration

### Configuration Files

All configuration is in `/config` directory:

| File | Purpose |
|------|---------|
| `panels.json` | Panel definitions and settings |
| `auth.json` | Authentication configuration |
| `ssl.json` | HTTPS/TLS settings |
| `security.json` | Security controls configuration |
| `profiles.json` | Dashboard profiles |
| `themes.json` | Theme definitions |
| `logging.json` | Logging destinations |
| `users.json` | Per-user/kiosk security policies |

### Enable HTTPS

1. Generate or obtain SSL certificates:

```bash
# Use your own certificates
cp /path/to/server.key certs/
cp /path/to/server.crt certs/
cp /path/to/ca.crt certs/
chmod 600 certs/*.key
chmod 644 certs/*.crt
```

2. Edit `config/ssl.json`:

```json
{
  "enabled": true,
  "keyPath": "./certs/server.key",
  "certPath": "./certs/server.crt",
  "caPath": "./certs/ca.crt",
  "minVersion": "TLSv1.2"
}
```

---

## Usage

### Test Mode

For development and testing:

```bash
# Start in test mode (disables all security)
npm run dev
```

**⚠️ WARNING:** Never use test mode in production! It disables authentication, HTTPS requirements, rate limiting, and all security controls.

### Production Mode

```bash
# Start normally
npm start

# Or via systemd
sudo systemctl start argusisr
```

### Access Points

- **Dashboard:** `https://localhost:3443/dashboard`
- **Admin Console:** `https://localhost:3443/admin`
- **Health Check:** `https://localhost:3443/health`

### CLI Commands

```bash
npm start              # Start server
npm run dev            # Development mode (test mode)
npm run lint           # Code linting
npm run sbom           # Generate SBOM
npm audit              # Security audit
```

---

## Security

### Security Features

- ✅ Multiple authentication methods
- ✅ RBAC with Entra ID groups
- ✅ mTLS for kiosk authentication
- ✅ Per-user security policies
- ✅ IP whitelisting
- ✅ Rate limiting & brute force protection
- ✅ CSRF protection
- ✅ Security headers (HSTS, CSP, etc.)
- ✅ Session management
- ✅ Comprehensive audit logging
- ✅ Container security hardening
- ✅ SELinux support

### Best Practices

1. Always use HTTPS in production
2. Enable Entra ID SSO for user authentication
3. Use mTLS for kiosk authentication
4. Monitor audit logs regularly
5. Keep dependencies updated (`npm audit`)
6. Run as non-root user
7. Apply SELinux policies on RHEL

See [SECURITY.md](SECURITY.md) for details.

---

## Development

### Setup

```bash
git clone https://github.com/sweets9/SOCDashboard.git
cd SOCDashboard
npm install
npm run dev
```

### Code Quality

```bash
npm run lint           # Check code
npm run lint:fix       # Auto-fix issues
npm test               # Run tests
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution guidelines.

---

## License

ArgusISR is licensed under the **GNU General Public License v3.0** (GPL-3.0).

See [LICENSE](LICENSE) for full license text.

---

## Support

- **Issues:** [GitHub Issues](https://github.com/sweets9/SOCDashboard/issues)
- **Security:** See [SECURITY.md](SECURITY.md)
- **Contributing:** See [CONTRIBUTING.md](CONTRIBUTING.md)

---

<div align="center">

**Made with 🛡️ for Security Operations Centers Worldwide**

</div>
