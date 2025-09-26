# Contributing to TrainMore

Thank you for considering contributing to TrainMore! This document outlines the process for contributing to this open-source BJJ training attendance PWA.

## Code of Conduct

Please be respectful and inclusive. We welcome contributors from all backgrounds and experience levels.

## How to Contribute

### Reporting Issues

1. Check if the issue already exists in our [Issues](https://github.com/trainmore-app/trainmore/issues)
2. If not, create a new issue with:
   - Clear, descriptive title
   - Detailed description of the problem
   - Steps to reproduce (if applicable)
   - Expected vs actual behavior
   - Screenshots (if helpful)
   - Environment details (browser, device, etc.)

### Suggesting Features

1. Check [Issues](https://github.com/trainmore-app/trainmore/issues) and [Discussions](https://github.com/trainmore-app/trainmore/discussions) first
2. Create a new issue with the "feature request" label
3. Describe:
   - The problem you're trying to solve
   - Your proposed solution
   - Any alternatives considered
   - Mockups or examples (if helpful)

### Contributing Code

#### Getting Started

1. **Fork the repository**
   ```bash
   # Click the "Fork" button on GitHub, then:
   git clone https://github.com/YOUR-USERNAME/trainmore.git
   cd trainmore
   ```

2. **Set up development environment**
   ```bash
   npm install
   cp .env.example .env
   # Edit .env with your settings
   npm start
   ```

3. **Create a feature branch**
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b fix/issue-description
   ```

#### Development Guidelines

- **Code Style**: Follow existing code patterns
- **Commit Messages**: Use clear, descriptive commit messages
- **Testing**: Test your changes thoroughly
- **Documentation**: Update documentation if needed

#### Pull Request Process

1. **Before submitting:**
   - Ensure your code works locally
   - Test on different devices/browsers if UI changes
   - Update documentation if needed
   - Make sure your branch is up to date with main

2. **Submit the PR:**
   - Clear, descriptive title
   - Detailed description of changes
   - Link to related issues
   - Screenshots/videos for UI changes
   - Mark as draft if work in progress

3. **After submitting:**
   - Respond to review feedback promptly
   - Make requested changes
   - Keep the PR updated with main branch

## Development Setup

### Prerequisites
- Node.js 16+
- npm or yarn
- Git

### Local Development
```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your configuration

# Start development server
npm run dev

# Or start production server
npm start
```

### Database Setup (Optional)
- Create a PlanetScale account
- Import `database/schema.sql`
- Update `.env` with connection details

The app works without a database using local fallback.

## Project Structure

```
trainmore/
├── index.html              # Main PWA interface
├── manifest.json           # PWA manifest
├── sw.js                  # Service worker
├── server.js              # Node.js backend
├── package.json           # Dependencies
├── css/styles.css         # Custom styles
├── js/app.js             # Frontend logic
├── database/schema.sql    # Database schema
└── icons/                # PWA icons
```

## Technology Stack

- **Frontend**: Vanilla JavaScript, HTML, CSS, Tailwind
- **Backend**: Node.js, Express
- **Database**: MySQL (PlanetScale compatible)
- **PWA**: Service Worker, Web Push API

## Areas for Contribution

### 🚀 High Priority
- Push notification implementation
- Enhanced UI/UX with better Tailwind styling
- Mobile responsiveness improvements
- Accessibility (a11y) enhancements

### 🛠️ Medium Priority
- Session editing and cancellation
- Student management features
- Attendance history and analytics
- Data export functionality

### 💡 Ideas Welcome
- Multi-gym support
- Instructor scheduling
- Payment integration
- Social features
- Gamification elements

## Review Process

1. **Automated Checks**: Code style, basic tests
2. **Maintainer Review**: Functionality, design, performance
3. **Community Review**: Usability, edge cases
4. **Merge**: After approval and successful checks

## Questions?

- **General Discussion**: [GitHub Discussions](https://github.com/trainmore-app/trainmore/discussions)
- **Specific Issues**: [GitHub Issues](https://github.com/trainmore-app/trainmore/issues)
- **Real-time Chat**: Check README for community links

## Recognition

Contributors will be:
- Listed in release notes
- Credited in the contributors section
- Invited to join the core team (for significant contributions)

---

Thank you for helping make TrainMore better for the BJJ community! 🥋