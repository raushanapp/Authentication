# Authentication App

A modern, type-safe authentication system built with **Fastify**, **TypeScript**, and **SQLite**.

## ✨ Features

- ✅ User Registration (Sign Up)
- ✅ User Login (Sign In)
- ✅ Session Management (UUID-based)
- ✅ Protected Routes
- ✅ Real-time Form Validation
- ✅ Password Hashing (Bcrypt)
- ✅ Responsive UI (Tailwind CSS + DaisyUI)
- ✅ Type-Safe (Full TypeScript)

## 🛠 Technology Stack

### Backend
- **Fastify** - Fast web framework
- **TypeScript** - Type safety
- **SQLite** - Lightweight database
- **Bcrypt** - Password hashing
- **Zod** - Schema validation
- **Nunjucks** - Template engine

### Frontend
- **TypeScript** - Type-safe frontend
- **Tailwind CSS** - Styling
- **DaisyUI** - Component library
- **Vanilla JS** - No framework overhead

### DevOps
- **pnpm** - Package manager
- **Parcel** - Bundler
- **Nodemon** - File watcher
- **Jest** - Testing framework

## 📋 Getting Started

```bash
# Install dependencies
pnpm install

# Run dev server (all tasks)
pnpm dev

# Run specific tasks
pnpm dev:backend      # Fastify server
pnpm dev:frontend     # Parcel bundler
pnpm dev:tailwind     # Tailwind watcher
pnpm dev:reload       # Live reload

# Run tests
pnpm test

# Type check
pnpm check
```

## 📚 Documentation

Complete project documentation is in the [`docs/`](/docs) folder:

### Quick Start
- **[DOCUMENTATION_INDEX.md](docs/DOCUMENTATION_INDEX.md)** ⭐ **START HERE**
  - Navigation guide for all documents
  - Multiple reading paths
  - Quick help links

### Comprehensive Guides
- **[PROJECT_ANALYSIS_AND_REFACTORING.md](docs/PROJECT_ANALYSIS_AND_REFACTORING.md)**
  - Current architecture analysis
  - 5 design patterns explained
  - Refactoring strategy
  - Security & testing

- **[REFACTORING_IMPLEMENTATION_GUIDE.md](docs/REFACTORING_IMPLEMENTATION_GUIDE.md)**
  - Ready-to-use code examples
  - Step-by-step implementation
  - 50+ code blocks
  - Testing examples

- **[ARCHITECTURE_DIAGRAMS.md](docs/ARCHITECTURE_DIAGRAMS.md)**
  - Visual architecture diagrams
  - Data flow comparisons
  - Design pattern explanations
  - ASCII diagrams

### Quick Reference
- **[QUICK_REFERENCE.md](docs/QUICK_REFERENCE.md)**
  - Cheat sheet
  - Quick lookup tables
  - Refactoring checklist
  - Development commands

## 🔐 Security

- 🔒 Bcrypt password hashing (10 salt rounds)
- 🔒 UUID-based sessions
- 🔒 Cookie-based authentication
- 🔒 Input validation (Zod)
- 🔒 Email format validation
- 🔒 Unique email constraint

## 📊 Project Structure

```
src/
├── backend/
│   ├── server.ts .............. Routes
│   ├── db.ts .................. Database
│   ├── auth.ts ................ Password hashing
│   ├── flash.ts ............... Flash messages
│   └── templates/ ............. HTML templates
├── frontend/
│   ├── signup.ts .............. Signup form logic
│   ├── signin.ts .............. Signin form logic
│   └── field_error.ts ......... Error display
├── shared/
│   ├── email_rules.ts ......... Email validation
│   ├── password_rules.ts ...... Password validation
│   └── username_rules.ts ...... Username validation
└── ...

docs/
├── DOCUMENTATION_INDEX.md ................. Navigation guide
├── PROJECT_ANALYSIS_AND_REFACTORING.md ... Complete analysis
├── REFACTORING_IMPLEMENTATION_GUIDE.md ... Code examples
├── ARCHITECTURE_DIAGRAMS.md .............. Visual guides
├── QUICK_REFERENCE.md .................... Cheat sheet
└── FILES_CREATED_SUMMARY.txt ............ Summary
```

## 🚀 Next Steps

1. **Read the documentation** in [`docs/`](/docs) folder
2. **Choose a reading path** based on your role (see DOCUMENTATION_INDEX.md)
3. **Understand the current state** (PROJECT_ANALYSIS_AND_REFACTORING.md)
4. **Plan refactoring** (5 phases, 12-18 hours)
5. **Implement improvements** (follow REFACTORING_IMPLEMENTATION_GUIDE.md)

## 📖 Recommended Reading Path

### For Developers (65 minutes):
1. QUICK_REFERENCE.md (5 min)
2. PROJECT_ANALYSIS_AND_REFACTORING.md (20 min)
3. REFACTORING_IMPLEMENTATION_GUIDE.md (40 min)
4. Start implementing Phase 1

### For Visual Learners (45 minutes):
1. QUICK_REFERENCE.md (5 min)
2. ARCHITECTURE_DIAGRAMS.md (20 min)
3. PROJECT_ANALYSIS_AND_REFACTORING.md (20 min)

### For Quick Overview (5 minutes):
1. QUICK_REFERENCE.md (5 min)
2. Focus on "Project at a Glance" section

## 🔄 Architecture

**Current:** Monolithic (all logic in server.ts)

**Proposed:** Layered architecture
```
HTTP Layer (Handlers)
  ↓
Middleware Layer (Auth, Errors)
  ↓
Service Layer (Business Logic)
  ↓
Repository Layer (Database Queries)
  ↓
Database Layer (SQLite)
```

## 🎯 Refactoring Plan

### Phase 1: Foundation (2-3 hours)
- Create error classes
- Implement DI container
- Create services

### Phase 2: Code Organization (2-3 hours)
- Extract handlers
- Separate validation logic
- Improve repositories

### Phase 3: Robustness (1-2 hours)
- Add error handler middleware
- Add auth middleware
- Input sanitization

### Phase 4: Testing (2-3 hours)
- Unit tests
- Integration tests
- E2E tests

### Phase 5: Performance (2-3 hours)
- Connection pooling
- Caching
- Rate limiting

**Total: 12-18 hours for full refactoring**

## 📝 License

(MIT OR Apache-2.0)
