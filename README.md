# SOC Dashboard

A secure, extensible Node.js framework for Security Operations Center (SOC) wall panel displays. Designed with security-first principles and a simple, adaptable architecture.

## Features

- **Secure by Design**: Built with Helmet.js security headers, CSP policies, and HTTPS-ready configuration
- **Extensible Widget System**: Easy-to-extend widget registry for adding custom display components
- **Multi-Panel Support**: Configurable grid layout for wall displays of any size
- **Real-Time Updates**: Client-side polling for live data updates
- **Dark Theme**: Optimized for SOC environments with reduced eye strain

## Quick Start

### Prerequisites

- Node.js 18.0.0 or higher
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/sweets9/SOCDashboard.git
cd SOCDashboard

# Install dependencies
npm install

# Start the server
npm start
```

The dashboard will be available at `http://127.0.0.1:3000`

### Configuration

Edit `config/default.js` to customize:

- Dashboard title and description
- Grid layout (columns and rows)
- Refresh intervals
- Widget defaults

### Environment Variables

- `PORT`: Server port (default: 3000)
- `HOST`: Server host (default: 127.0.0.1)

## Architecture

```
SOCDashboard/
├── src/
│   ├── server.js          # Express app with security middleware
│   └── widgetRegistry.js  # Extensible widget management
├── views/
│   ├── dashboard.ejs      # Main dashboard template
│   └── partials/widgets/  # Widget templates
├── public/
│   ├── css/dashboard.css  # Dashboard styles
│   └── js/dashboard.js    # Client-side controller
├── config/
│   └── default.js         # Default configuration
└── __tests__/             # Jest test suite
```

## Default Widgets

1. **Clock**: Real-time clock display
2. **System Status**: Service health monitoring
3. **Alert Summary**: Security alert counts by severity
4. **Threat Intelligence**: Live threat feed display
5. **Network Traffic**: Bandwidth metrics
6. **Incident Timeline**: Recent incident events

## Extending the Dashboard

### Adding a Custom Widget

```javascript
const widgetRegistry = require('./src/widgetRegistry');

widgetRegistry.register({
  id: 'my-widget',
  name: 'My Custom Widget',
  type: 'custom',
  active: true,
  refreshInterval: 30000,
  config: {
    // Widget-specific configuration
  }
});
```

### Creating a Widget Template

Add a new EJS file in `views/partials/widgets/` matching the widget type:

```ejs
<!-- views/partials/widgets/custom.ejs -->
<div class="custom-widget">
  <span><%= widget.config.message %></span>
</div>
```

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Main dashboard view |
| `/health` | GET | Health check endpoint |
| `/api/widgets` | GET | List all active widgets |
| `/api/widgets/:id` | GET | Get specific widget data |

## Security Features

- Helmet.js security headers
- Content Security Policy (CSP)
- HSTS (HTTP Strict Transport Security)
- X-Content-Type-Options
- X-Frame-Options
- Request size limiting
- No server fingerprinting

## Development

```bash
# Run tests
npm test

# Run tests with coverage
npm test -- --coverage
```

## License

This project is licensed under the GNU General Public License v3.0 - see the [LICENSE](LICENSE) file for details.