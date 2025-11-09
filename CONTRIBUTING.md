# Contributing to Digital Receptionist

Thank you for your interest in contributing to the Digital Receptionist project! This document provides guidelines and instructions for contributing.

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for all contributors.

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported in [Issues](https://github.com/mrinzamamasghar/digital-receptionist/issues)
2. If not, create a new issue with:
   - Clear title and description
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details (OS, Node version, etc.)
   - Relevant logs or screenshots

### Suggesting Features

1. Check existing issues and discussions
2. Create a new issue with:
   - Clear feature description
   - Use case and benefits
   - Potential implementation approach

### Pull Requests

1. **Fork the repository**
   ```bash
   git clone https://github.com/mrinzamamasghar/digital-receptionist.git
   cd digital-receptionist
   ```

2. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make your changes**
   - Follow the code style guidelines
   - Add tests for new features
   - Update documentation

4. **Test your changes**
   ```bash
   npm test
   npm run lint
   npm run build
   ```

5. **Commit your changes**
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

6. **Push to your fork**
   ```bash
   git push origin feature/your-feature-name
   ```

7. **Create a Pull Request**
   - Provide clear description of changes
   - Link related issues
   - Ensure all checks pass

## Development Guidelines

### Code Style

- Use TypeScript for all new code
- Follow the existing code structure
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions small and focused

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add new feature
fix: bug fix
docs: documentation changes
style: formatting, missing semicolons, etc.
refactor: code refactoring
test: adding tests
chore: maintenance tasks
```

### TypeScript Guidelines

```typescript
// Use interfaces for object types
interface User {
  id: string;
  name: string;
  email: string;
}

// Use explicit return types
function getUser(id: string): Promise<User> {
  // implementation
}

// Avoid using 'any'
// Instead, use proper types or 'unknown'
function processData(data: unknown): void {
  // implementation
}
```

### Testing

- Write unit tests for new features
- Ensure test coverage stays above 80%
- Test edge cases and error conditions

```typescript
// Example test structure
describe('AppointmentService', () => {
  it('should create appointment with valid data', async () => {
    // Arrange
    const appointmentData = { /* ... */ };
    
    // Act
    const result = await service.create(appointmentData);
    
    // Assert
    expect(result).toBeDefined();
    expect(result.status).toBe('scheduled');
  });
});
```

### Documentation

- Update README.md for user-facing changes
- Add JSDoc comments for public APIs
- Update DEPLOYMENT.md for infrastructure changes
- Include examples in documentation

## Project Structure

```
digital-receptionist/
├── src/
│   ├── controllers/     # Request handlers
│   ├── models/          # Database models
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── middleware/      # Express middleware
│   ├── utils/           # Utility functions
│   └── database/        # Database configuration
├── config/              # Configuration files
├── scripts/             # Utility scripts
├── tests/               # Test files
└── docs/                # Additional documentation
```

## Review Process

1. **Automated Checks**: All PRs must pass:
   - Linting (ESLint)
   - Type checking (TypeScript)
   - Tests (Jest)
   - Build process

2. **Code Review**: Maintainers will review:
   - Code quality and style
   - Test coverage
   - Documentation
   - Performance implications

3. **Approval**: At least one maintainer approval required

## Getting Help

- 💬 Join discussions in [GitHub Discussions](https://github.com/mrinzamamasghar/digital-receptionist/discussions)
- 📧 Email: support@yourdomain.com
- 📖 Check existing documentation

## Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Given credit in relevant documentation

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Questions?

Feel free to ask questions by:
- Opening a discussion
- Commenting on relevant issues
- Reaching out to maintainers

Thank you for contributing! 🎉

