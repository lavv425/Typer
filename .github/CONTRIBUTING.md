# Contributing to Typer

Thank you for your interest in contributing to Typer! 🎉

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How to Contribute](#how-to-contribute)
- [Development Setup](#development-setup)
- [Testing](#testing)
- [Submitting Changes](#submitting-changes)
- [Coding Standards](#coding-standards)
- [Release Process](#release-process)

## 📜 Code of Conduct

This project adheres to a [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## 🤝 How to Contribute

### 🐛 Reporting Bugs

- Use our [Bug Report template](ISSUE_TEMPLATE/bug_report.yml)
- Search existing issues first to avoid duplicates
- Include a minimal reproduction case
- Provide all requested information

### ✨ Suggesting Features

- Use our [Feature Request template](ISSUE_TEMPLATE/feature_request.yml)
- Explain the use case and benefits
- Consider backwards compatibility
- Provide API design suggestions

### 📚 Improving Documentation

- Use our [Documentation Issue template](ISSUE_TEMPLATE/documentation.yml)
- Fix typos, improve examples, or add missing information
- Ensure examples are tested and work correctly

### ❓ Asking Questions

- Use our [Question template](ISSUE_TEMPLATE/question.yml)
- Check existing documentation and issues first
- Provide context about what you're trying to achieve

## 🛠️ Development Setup

### Prerequisites

- Node.js 20 or higher
- npm 10 or higher

### Setup Steps

1. **Fork and Clone**
   ```bash
   git clone https://github.com/YOUR_USERNAME/Typer.git
   cd Typer
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Build the Project**
   ```bash
   npm run build
   ```

4. **Run the Checks**
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run test:dist
   npm run size
   ```

### Project Structure

```
typer/
├── src/
│   ├── core.ts, validators.ts, combinators.ts, async.ts, jit.ts
│   │                         # subpath entry points, bundled independently
│   ├── index.ts, Typer.ts    # the Typer class: a facade over the modules
│   ├── Core/                 # schema compiler, parse, registries, async, code generator
│   ├── Validators/           # format, number, size and guard validators
│   ├── Combinators/          # arrayOf, objectOf, unions, transforms, …
│   ├── Utils/, Types/, Errors/, Constants/
├── tests/                    # Jest suites; tests/types/ holds the type-level suite
├── guides/                   # user documentation, published with the package
├── llms.txt                  # rules for AI assistants; llms-full.txt is generated
├── benchmarks/               # npm run bench
└── scripts/                  # size budgets, alias rewriting, llms-full.txt
```

[`CLAUDE.md`](../CLAUDE.md) lists the rules that are not obvious from the code.
They apply whether or not you use an assistant.

## 🧪 Testing

Coverage floors of 97% for lines, statements and functions and 89% for branches
are enforced by `jest.config.js`. All contributions must include tests.

Every runnable snippet in the README, the guides and `llms.txt` is executed by
`tests/docs-examples.test.ts`. If you change an example, change its test.

### Running Tests

```bash
# Run all tests
npm test

# Watch mode during development
npm run test:watch

# Coverage report
npm run test:coverage
```

### Writing Tests

- Place tests in the `tests/` directory
- Follow the existing naming convention: `feature.test.ts`
- Include both positive and negative test cases
- Test edge cases and error conditions
- Use descriptive test names

Example test structure:
```typescript
describe('Typer - Feature Name', () => {
    let typer: Typer;

    beforeEach(() => {
        typer = new Typer();
    });

    describe('method name', () => {
        it('should handle valid input', () => {
            // Test implementation
        });

        it('should throw for invalid input', () => {
            // Error case testing
        });
    });
});
```

## 📝 Submitting Changes

### Pull Request Process

1. **Create a Branch**
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/bug-description
   ```

2. **Make Changes**
   - Follow our coding standards
   - Add tests for new functionality
   - Update documentation if needed
   - Ensure all tests pass

3. **Commit Changes**
   ```bash
   git commit -m "feat: add new validation method"
   # or
   git commit -m "fix: resolve issue with type checking"
   ```

4. **Push and Create PR**
   ```bash
   git push origin your-branch-name
   ```

### Commit Message Convention

We use [Conventional Commits](https://conventionalcommits.org/):

- `feat:` - New features
- `fix:` - Bug fixes
- `docs:` - Documentation changes
- `test:` - Test additions/modifications
- `refactor:` - Code refactoring
- `perf:` - Performance improvements
- `chore:` - Maintenance tasks

### Pull Request Template

Please use our [Pull Request template](pull_request_template.md) and:

- Link to related issues
- Describe what changes were made
- Include screenshots for UI changes
- List any breaking changes
- Confirm tests pass and coverage is maintained

## 🎨 Coding Standards

### TypeScript Guidelines

- Use strict TypeScript configuration
- Prefer explicit types over `any`
- Use generics for type safety
- Follow existing code patterns

### Code Style

- Four-space indentation and semicolons. There is no formatter, so match the
  surrounding code.
- `npm run lint` must pass. The ESLint config is `eslint.config.mjs`.
- Import through the `@/` alias for the `src` root, not relative paths.
- Add JSDoc comments for every exported symbol.

### API Design Principles

- **Backwards Compatibility**: Avoid breaking changes
- **Type Safety**: Leverage TypeScript's type system
- **Performance**: Consider performance implications
- **Usability**: Keep APIs simple and intuitive
- **Consistency**: Follow existing patterns

## 🚀 Release Process

Releases are managed by maintainers:

1. **Version Bump**: Following [Semantic Versioning](https://semver.org/)
   - `MAJOR`: Breaking changes
   - `MINOR`: New features (backwards compatible)
   - `PATCH`: Bug fixes

2. **Release Notes**: Written in `CHANGELOG.md` as changes land, under the
   topmost heading

3. **npm Publish**: Run by a maintainer. `prepublishOnly` runs lint,
   typecheck, the full test suite, `test:dist` and the size budgets, and blocks
   the publish if any of them fail

## 🏷️ Issue Labels

- `bug` - Something isn't working
- `enhancement` - New feature or request
- `documentation` - Documentation improvements
- `good first issue` - Good for newcomers
- `help wanted` - Extra attention needed
- `performance` - Performance related
- `question` - Further information requested
- `needs-triage` - Needs initial review

## 💡 Getting Help

- 📖 Read the [documentation](https://lavv425.github.io/Typer/)
- 💬 Join [GitHub Discussions](https://github.com/lavv425/Typer/discussions)
- ❓ Create a [Question issue](ISSUE_TEMPLATE/question.yml)

## 🙏 Recognition

Contributors will be:
- Listed in our README
- Mentioned in release notes
- Added to the contributor graph

Thank you for contributing to Typer! 🎉