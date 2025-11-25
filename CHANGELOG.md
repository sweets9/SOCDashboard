# Changelog

All notable changes to ArgusISR will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2025-11-25

### Added
- Initial release of ArgusISR SOC Wall Dashboard Framework
- Express server with HTTP/HTTPS support
- 3x2 panel grid layout system with three preset layouts
- Six pre-built panel pages:
  - Threat Map with animated indicators
  - World Clocks for Adelaide, GMT, London, Virginia, Melbourne, Perth
  - Service Status monitoring placeholder
  - Security News Feed with RSS aggregation placeholders
  - Splunk Graphs integration point
  - YouTube Stream embed placeholder
- Admin console UI framework
- Dashboard UI with military/cyber aesthetic (Tactical Dark theme)
- Five theme options: Tactical Dark, Cyber Blue, Red Alert, Night Ops, Command Center
- Four dashboard profiles: Normal, Incident, Briefing, Visitor
- WebSocket service for real-time updates
- Logging service with support for:
  - Local file logging with rotation
  - TLS Syslog
  - Splunk HEC
- Configuration system with JSON config files
- Test mode for development
- Docker and Podman container support
- Systemd service files for RHEL 8.10 / 9.6
- GitHub Actions CI/CD workflows
- ESLint configuration for code quality
- Security headers and basic middleware
- Health check endpoint

### Documentation
- Initial README.md with quick start guide
- SECURITY.md with security policy
- CONTRIBUTING.md with contribution guidelines
- This CHANGELOG.md

[Unreleased]: https://github.com/sweets9/SOCDashboard/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/sweets9/SOCDashboard/releases/tag/v0.1.0
