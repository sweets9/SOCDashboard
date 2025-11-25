# Security Policy

## Reporting Security Vulnerabilities

**DO NOT** open public issues for security vulnerabilities.

Instead, please report security vulnerabilities by:
1. Emailing the project maintainers directly
2. Using GitHub's private vulnerability reporting feature
3. Providing detailed description and proof-of-concept (if safe to do so)

We take security seriously and will respond to verified vulnerabilities promptly.

## Security Features

ArgusISR includes multiple security controls:

### Authentication & Authorization
- Entra ID SSO with RBAC (configurable)
- Local auth fallback with secure password generation
- mTLS for kiosk authentication
- Per-user/kiosk security policies
- Session management with timeouts

### Network Security
- HTTPS/TLS 1.2+ support
- IP whitelisting (global and per-user)
- Certificate-based authentication for kiosks
- Security headers (HSTS, CSP, X-Frame-Options, etc.)

### Input Validation
- Sanitization of all user inputs
- Strict validation on configuration parsing
- URL validation for panel sources
- Webhook payload validation

### Session Security
- Secure, httpOnly cookies
- CSRF protection on state-changing operations
- Configurable idle and absolute timeouts
- Immediate session invalidation on logout

### Rate Limiting
- Protection against brute force attacks
- Configurable thresholds and block duration
- IP-based blocking with admin override

### Logging & Auditing
- Comprehensive security event logging
- Authentication attempt tracking (success/failure)
- Configuration change audit trail
- API key usage logging
- Support for remote syslog and Splunk HEC

### Container Security
- Non-root user execution
- Read-only root filesystem where possible
- Security options (no-new-privileges)
- SELinux label support for RHEL/Podman
- Health checks

### Secrets Management
- Secrets stored with restrictive file permissions (0600)
- No hardcoded credentials
- Environment variable support
- Gitignored sensitive files

## Test Mode Warning

**NEVER use test mode in production!**

Test mode disables:
- Authentication
- mTLS
- IP whitelist
- Rate limiting
- CSRF protection
- HTTPS requirement

Test mode is for development only and will refuse to start if `NODE_ENV=production`.

## Security Best Practices

### Deployment
1. **Always use HTTPS** in production
2. **Enable all security controls** (disable test mode)
3. **Use strong passwords** for local auth
4. **Rotate API keys** regularly
5. **Keep secrets secure** (proper file permissions)
6. **Use mTLS** for kiosk authentication
7. **Enable IP whitelisting** where appropriate
8. **Run as non-root user** (argus user)
9. **Apply SELinux policies** on RHEL
10. **Monitor audit logs** regularly

### Configuration
- Review default configurations before deployment
- Set appropriate session timeouts
- Configure RBAC groups correctly
- Validate SSL certificate chains
- Use internal CA for mTLS certificates

### Network
- Deploy behind reverse proxy for additional security
- Use firewall rules to restrict access
- Isolate on dedicated VLAN if possible
- Monitor network traffic

### Updates
- Keep Node.js updated (use LTS versions)
- Run `npm audit` regularly
- Update dependencies when security patches available
- Subscribe to security advisories

## Compliance

ArgusISR is designed with security in mind for use in:
- Government security operations
- Enterprise SOCs
- Managed security service providers (MSSPs)
- Critical infrastructure protection

Consider your organization's specific compliance requirements:
- Access control policies
- Data retention requirements
- Encryption standards
- Audit logging mandates

## Security Headers

Default security headers applied:
- `Strict-Transport-Security` (when HTTPS enabled)
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY` (except panel iframes)
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` (restrictive defaults)
- `Content-Security-Policy` (configurable, report-only by default)

## Known Limitations

- Local auth is fallback only; Entra ID SSO recommended for production
- Certificate revocation checking depends on proper CRL configuration
- WebSocket connections do not support mTLS client certificates directly
- CSRF protection uses synchronizer tokens (not double-submit cookies)

## Dependency Security

Run regular security audits:
```bash
npm audit
npm audit fix  # Use cautiously, may introduce breaking changes
```

Generate SBOM for supply chain security:
```bash
npm run sbom
```

## Incident Response

If a security incident occurs:
1. Isolate affected systems immediately
2. Review audit logs for indicators of compromise
3. Check session management for unauthorized access
4. Rotate all credentials and API keys
5. Apply security patches
6. Document and report as per organizational policy

## Contact

For security concerns or questions:
- Create an issue on GitHub (non-sensitive topics only)
- Contact project maintainers directly (for vulnerabilities)

## Acknowledgments

We thank security researchers who responsibly disclose vulnerabilities.

---

**Last Updated:** 2025-11-25
**Version:** 0.1.0
