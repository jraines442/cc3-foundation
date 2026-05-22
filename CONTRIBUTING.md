# Contributing to CC3

Thank you for your interest in contributing to CC3! This document provides guidelines and instructions for contributing to the project.

## Code of Conduct

We are committed to providing a welcoming and inspiring community for all. Please read our Code of Conduct before participating.

### Our Commitment

We are committed to making participation in this project a harassment-free experience for everyone. Participants are expected to be respectful and inclusive.

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check the issue list as you might find out that you don't need to create one. When you are creating a bug report, please include as many details as possible:

- **Use a clear and descriptive title**
- **Describe the exact steps which reproduce the problem**
- **Provide specific examples to demonstrate the steps**
- **Describe the behavior you observed after following the steps**
- **Explain which behavior you expected to see instead and why**
- **Include screenshots and animated GIFs if possible**
- **Include your environment details** (OS, Node version, etc.)

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, please include:

- **Use a clear and descriptive title**
- **Provide a step-by-step description of the suggested enhancement**
- **Provide specific examples to demonstrate the steps**
- **Describe the current behavior and the expected behavior**
- **Explain why this enhancement would be useful**

### Pull Requests

- Fill in the required template
- Follow the TypeScript and style guides
- Document new code with JSDoc comments
- End all files with a newline
- Avoid platform-dependent code

## Development Guidelines

### Setting Up Your Development Environment

1. Fork the repository
2. Clone your fork: `git clone https://github.com/your-username/cc3.git`
3. Create a new branch: `git checkout -b feature/my-feature`
4. Follow the setup instructions in [GETTING_STARTED.md](./GETTING_STARTED.md)

### Coding Standards

#### TypeScript/JavaScript
- Use TypeScript for all new code in the backend
- Use PascalCase for component names
- Use camelCase for variables and functions
- Use UPPER_SNAKE_CASE for constants
- Write JSDoc comments for public functions

Example:
```typescript
/**
 * Generates JWT tokens for user authentication
 * @param userId - The unique identifier of the user
 * @param email - The email address of the user
 * @returns AuthTokens object with access and refresh tokens
 */
export const generateTokens = (userId: string, email: string): AuthTokens => {
  // Implementation
};
```

#### API Endpoints
- Use RESTful conventions
- Return consistent JSON responses
- Include appropriate HTTP status codes
- Document all endpoints with examples

#### Database
- Use parameterized queries to prevent SQL injection
- Write migrations for schema changes
- Include indexes for frequently queried columns
- Document foreign key relationships

### Commit Message Guidelines

We follow the Conventional Commits specification:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat:` A new feature
- `fix:` A bug fix
- `docs:` Documentation only changes
- `style:` Changes that do not affect code meaning
- `refactor:` Code change that neither fixes a bug nor adds a feature
- `perf:` Code change that improves performance
- `test:` Adding missing tests or correcting existing tests
- `chore:` Changes to build process, dependencies, etc.

**Example:**
```
feat(auth): implement JWT token refresh mechanism

- Add refresh token generation in authentication service
- Create /api/auth/refresh endpoint
- Store refresh tokens in sessions table

Closes #123
```

### Branch Naming

Use descriptive branch names:
- `feature/user-management` for new features
- `fix/login-bug` for bug fixes
- `docs/api-guide` for documentation
- `refactor/database-queries` for refactoring

### Testing

- Write tests for all new features
- Maintain at least 80% code coverage
- Run tests before submitting a PR: `npm test`
- Update tests when modifying existing functionality

```bash
# Run tests
npm test

# Run with coverage
npm test -- --coverage

# Watch mode
npm test -- --watch
```

### Code Review Process

1. Submit a pull request with a clear description
2. At least one maintainer will review your code
3. Address feedback and make requested changes
4. Once approved, a maintainer will merge your PR

#### What we look for in reviews:
- Code quality and readability
- Adherence to project standards
- Proper error handling
- Security considerations
- Performance implications
- Test coverage
- Documentation

## Documentation

- Update README.md if you add new features
- Add JSDoc comments to functions
- Create ADR (Architecture Decision Record) for major decisions
- Update API docs when adding/modifying endpoints
- Include examples in documentation

### ADR Template

Create new file: `docs/adr/0XXX-decision-title.md`

```markdown
# ADR XXX: Decision Title

## Context
Describe the issue or question that needs a decision.

## Decision
Explain what decision was made and why.

## Consequences
Describe the resulting context after applying the decision.

## Alternatives Considered
What other options were considered and why they were rejected?
```

## Release Process

We follow semantic versioning (MAJOR.MINOR.PATCH):

1. Update version in package.json
2. Update CHANGELOG.md
3. Create a git tag: `git tag vX.Y.Z`
4. Push tag to trigger release

## Getting Help

- **Questions**: Use [GitHub Discussions](https://github.com/yourusername/cc3/discussions)
- **Bugs**: Create an [Issue](https://github.com/yourusername/cc3/issues)
- **Chat**: Join our community [Discord/Slack]

## Compensation & Recognition

- All contributors are recognized in CONTRIBUTORS.md
- Significant contributors may become maintainers
- This is a volunteer-driven open source project

## License

By contributing to CC3, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to CC3! Together, we're building the future of city software. 🏛️
