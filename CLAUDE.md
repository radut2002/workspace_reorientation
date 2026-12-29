# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Common Development Commands

### Running the Application
- `npm start` - Start the application with language file generation
- `npm run dev` - Start development server with nodemon and hot reload
- `npm run debug` - Start application with Node.js inspector for debugging

### Testing
- `npm test` - Run all tests (unit and e2e)
- `npm run unitTest` - Run only unit tests
- `npm run e2eTest` - Run only end-to-end tests
- `npm run testUnitCoverage` - Run unit tests with coverage report
- `npm run testWithReport` - Generate HTML test report

### Database Management
- `npm run dbMigrations` - Apply pending database migrations
- `npm run dbMigrationsRevertLast` - Revert the last migration
- `npm run dbMigrationsStatus` - Check migration status

### Code Quality
- `npm run sonarqube-scanner` - Run SonarQube analysis with test coverage
- `npm run license-checker` - Generate license compliance report
- `npm run audit-node-modules` - Security audit of dependencies

## Architecture Overview

This is a Node.js healthcare application (Reorientation/TransfertClinique) for transferring low-priority patients from emergency departments to collaborating clinics.

### Technology Stack
- **Backend**: Node.js + Express.js
- **Frontend**: jQuery/JavaScript with Pug templating
- **Database**: MongoDB with Mongoose ODM
- **UI Framework**: Metronic template
- **Internationalization**: i18n-2 for multi-language support (French/English)

### Core Architecture Patterns

**MVC Structure**:
- `routes/` - Express route handlers (controllers)
- `lib/models/` - Mongoose schemas and data models
- `views/` - Pug templates (views)
- `lib/` - Business logic managers and utilities

**Key Manager Classes**:
- `userManager.js` - User authentication and management
- `placeManager.js` - Healthcare facility management
- `rdvManager.js` - Appointment scheduling
- `scheduleManager.js` - Calendar and scheduling logic
- `complaintManager.js` - Medical complaint/pathology handling
- `auditEventManager.js` - System auditing

**Security & Middleware**:
- Uses helmet, xss-clean, hpp, and mongo-sanitize for security
- CSRF protection with csurf
- Session management with client-sessions
- Role-based access control via `lib/roles.js`

### Environment Configuration

The application requires a `.env` file with database credentials, API keys, and configuration variables. See `.env.example` for required variables.

### Database Migrations

Database schema changes are managed through migrate-mongo. Migration files are in `db/migrations/`. Always run migrations before starting development.

### Internationalization

Language files are in `i18n/` with support for French (fr), English (en), and French-Canadian (fr-FR). Use `npm run createLanguageFiles` to rebuild language resources.

### Testing Strategy

- Unit tests in `test/unit/` focus on individual managers and utilities
- E2E tests in `test/e2e/` test full application workflows
- Test helpers are available in `test/` for common setup patterns

### Documentation

Comprehensive technical documentation is available in `documentation/` covering:
- Database setup and management
- Application configuration
- Deployment pipelines
- Testing procedures