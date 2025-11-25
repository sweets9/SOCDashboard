# Contributing to ArgusISR

Thank you for your interest in contributing to ArgusISR! This project is an open-source contribution to the global security community, and we welcome contributions from SOC operators, security professionals, and developers worldwide.

## Code of Conduct

- Be respectful and professional
- Focus on constructive feedback
- Help create a welcoming environment for all contributors
- Remember this is used by security teams globally

## How to Contribute

### Reporting Issues

- Search existing issues first to avoid duplicates
- Provide detailed description with reproduction steps
- Include environment details (OS, Node version, deployment method)
- For security vulnerabilities, see SECURITY.md

### Suggesting Features

- Check the specification document first
- Open an issue with detailed use case
- Explain why this benefits SOC operations
- Consider SIEM vendor neutrality

### Pull Requests

1. **Fork and Clone**
   ```bash
   git fork https://github.com/sweets9/SOCDashboard.git
   cd SOCDashboard
   npm install
   ```

2. **Create Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make Changes**
   - Follow existing code style
   - Run `npm run lint` before committing
   - Test your changes in test mode
   - Update documentation as needed

4. **Test**
   ```bash
   npm run lint
   npm test
   npm start -- --test-mode
   ```

5. **Commit**
   ```bash
   git add .
   git commit -m "Add: Brief description of changes"
   ```

   Commit message format:
   - `Add:` New features
   - `Fix:` Bug fixes
   - `Update:` Changes to existing features
   - `Docs:` Documentation only
   - `Refactor:` Code refactoring
   - `Test:` Adding tests
   - `Security:` Security improvements

6. **Push and Create PR**
   ```bash
   git push origin feature/your-feature-name
   ```
   Then create Pull Request on GitHub

### Code Style

- Use ESLint configuration provided
- Follow existing patterns and conventions
- Use descriptive variable names
- Add comments for complex logic
- Keep functions focused and concise
- Use `const` by default, `let` when necessary, never `var`

### Testing

- Test in development (test mode)
- Test with HTTPS enabled
- Test in Docker container
- Verify ESLint passes
- Check logs for errors

### Documentation

- Update README.md if adding user-facing features
- Update configuration files with comments
- Add JSDoc comments for complex functions
- Update CHANGELOG.md

## Development Setup

### Prerequisites
- Node.js 18+
- npm 8+
- Git
- Docker or Podman (optional)

### Quick Start
```bash
# Install dependencies
npm install

# Run in test mode
npm run dev

# Run linter
npm run lint
npm run lint:fix

# Generate SBOM
npm run sbom
```

### Project Structure
```
src/
  routes/       - Express route handlers
  middleware/   - Express middleware
  services/     - Business logic services
  utils/        - Utility functions
  cli/          - CLI tools
  public/       - Frontend assets
config/         - Configuration files
```

## Priorities

Focus areas for contributions:

1. **SIEM Integration** - Connectors for various SIEM platforms
2. **Panel Content** - New useful panel types for SOC ops
3. **Security Hardening** - Additional security features
4. **Documentation** - Deployment guides for various environments
5. **Accessibility** - Improving usability
6. **Performance** - Optimization and efficiency

## Review Process

- All PRs require review before merging
- CI must pass (lint, tests, container build)
- Security implications will be carefully reviewed
- Breaking changes require discussion

## License

By contributing, you agree that your contributions will be licensed under the GPL-3.0 license.

## Questions?

- Open an issue for discussion
- Check existing documentation
- Review specification in project description

Thank you for contributing to ArgusISR! 🛡️
