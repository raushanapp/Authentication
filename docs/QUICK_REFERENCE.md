# Quick Reference Guide

## 📊 Project at a Glance

| Aspect | Details |
|--------|---------|
| **Type** | Full-stack Authentication App |
| **Backend** | Fastify (Node.js) + TypeScript |
| **Database** | SQLite (better-sqlite3) |
| **Frontend** | TypeScript + Vanilla JS |
| **Styling** | Tailwind CSS + DaisyUI |
| **Port** | 8989 |
| **Status** | MVP working, needs refactoring |

---

## 🎯 Key Design Patterns Used

### 1. **Repository Pattern** (Database Abstraction)
```typescript
interface UserRepository {
  create(user: User): Promise<User>;
  findByEmail(email: string): Promise<User | undefined>;
  get(userId: number): Promise<User | undefined>;
}
```
**Why:** Abstract database details from business logic

### 2. **Service Layer Pattern** (Business Logic)
```typescript
class AuthService {
  async signup(email, password, agreed): Promise<SignupResult>;
  async signin(email, password): Promise<SigninResult>;
}
```
**Why:** Testable, reusable business logic

### 3. **Dependency Injection** (Loose Coupling)
```typescript
class Container {
  public authService: AuthService;
  public sessionService: SessionService;
  // All dependencies injected
}
```
**Why:** Testable, swappable implementations

### 4. **Middleware Pattern** (Cross-cutting Concerns)
```typescript
fastifys.addHook('onRequest', authMiddleware);
fastifys.setErrorHandler(globalErrorHandler);
```
**Why:** Centralized, reusable logic

### 5. **Custom Error Classes** (Type-safe Errors)
```typescript
class DuplicateEmailError extends ApplicationError;
class InvalidCredentialsError extends ApplicationError;
```
**Why:** Specific error handling, type safety

---

## 🏗️ Architecture Layers

```
┌─────────────────┐
│   HTTP Layer    │ ← Handlers (request/response)
├─────────────────┤
│ Middleware Layer│ ← Auth, errors, utilities
├─────────────────┤
│ Service Layer   │ ← Business logic
├─────────────────┤
│Repository Layer │ ← Database queries
├─────────────────┤
│ Database Layer  │ ← SQLite
└─────────────────┘
```

---

## 📁 Project Structure (Proposed)

```
src/
├── backend/
│   ├── config/
│   │   └── Container.ts .............. DI container
│   ├── errors/
│   │   ├── ApplicationError.ts ....... Base error class
│   │   ├── ValidationError.ts
│   │   ├── DuplicateEmailError.ts
│   │   └── InvalidCredentialsError.ts
│   ├── middleware/
│   │   ├── auth.ts ................... Session validation
│   │   ├── errorHandler.ts ........... Global error handling
│   │   └── flashCookie.ts ............ Cookie management
│   ├── services/
│   │   ├── AuthService.ts ............ Signup/signin logic
│   │   ├── SessionService.ts ......... Session management
│   │   └── ValidationService.ts ...... Input validation
│   ├── repositories/
│   │   ├── UserRepository.ts ......... User CRUD
│   │   ├── SessionRepository.ts ...... Session CRUD
│   │   └── IRepository.ts ............ Base interface
│   ├── handlers/
│   │   ├── signupHandler.ts
│   │   ├── signinHandler.ts
│   │   └── welcomeHandler.ts
│   ├── server.ts ..................... Route definitions
│   ├── db.ts ......................... Database connection
│   ├── auth.ts ....................... Password hashing
│   ├── flash.ts ...................... Flash messages
│   └── templates/
├── frontend/
│   ├── signup.ts ..................... Signup form logic
│   ├── signin.ts ..................... Signin form logic
│   ├── field_error.ts ................ Error display
│   └── styles
├── shared/
│   ├── email_rules.ts ................ Email validation
│   ├── password_rules.ts ............. Password validation
│   └── username_rules.ts ............. Username validation
└── ...
```

---

## 🔐 Security Features

| Feature | Implementation |
|---------|-----------------|
| **Password Hashing** | Bcrypt (10 salt rounds) |
| **Session Management** | UUID-based |
| **CSRF Protection** | Cookie secrets |
| **Email Validation** | RFC 5322 (simplified) |
| **Password Rules** | Min 8 characters |
| **Unique Emails** | Database constraint |

---

## ✨ Current Features

- ✅ User Registration (Sign Up)
- ✅ User Login (Sign In)
- ✅ Session Management
- ✅ Protected Routes
- ✅ Real-time Form Validation
- ✅ Error Messages
- ✅ Type Safety (TypeScript)
- ✅ Responsive UI (Tailwind)

---

## 🚨 Issues to Address

| Issue | Severity | Impact |
|-------|----------|--------|
| **Monolithic Handlers** | 🔴 High | Hard to test, maintain |
| **Code Duplication** | 🔴 High | Maintenance nightmare |
| **Error Handling** | 🟡 Medium | Inconsistent responses |
| **No Tests** | 🔴 High | No safety net |
| **No Logging** | 🟡 Medium | Hard to debug |
| **No Rate Limiting** | 🟡 Medium | Brute force vulnerable |

---

## 📋 Refactoring Checklist

### Phase 1: Foundation (2-3 hours)
- [ ] Create error classes
- [ ] Implement DI container
- [ ] Create services
- [ ] Add error middleware

### Phase 2: Code Organization (2-3 hours)
- [ ] Extract handlers
- [ ] Separate validation
- [ ] Improve repositories

### Phase 3: Robustness (1-2 hours)
- [ ] Input sanitization
- [ ] Error handling
- [ ] Logging

### Phase 4: Testing (2-3 hours)
- [ ] Unit tests
- [ ] Integration tests
- [ ] E2E tests

### Phase 5: Performance (2-3 hours)
- [ ] Connection pooling
- [ ] Caching
- [ ] Rate limiting

---

## 🧪 Testing Quick Start

### Unit Test Example
```typescript
describe('AuthService', () => {
  it('should create user', async () => {
    const result = await authService.signup(
      'test@example.com',
      'Password123',
      true
    );
    expect(result.success).toBe(true);
  });
});
```

### Integration Test Example
```typescript
describe('POST /account/signup', () => {
  it('should create user and session', async () => {
    const response = await fastify.inject({
      method: 'POST',
      url: '/account/signup',
      payload: { email: 'test@example.com', ... }
    });
    expect(response.statusCode).toBe(302);
  });
});
```

---

## 🔧 Development Commands

```bash
# Install dependencies
pnpm install

# Run dev server (all tasks in parallel)
pnpm dev

# Run specific tasks
pnpm dev:backend      # Fastify server
pnpm dev:frontend     # Parcel bundler
pnpm dev:tailwind     # Tailwind watcher
pnpm dev:reload       # Live reload

# Run tests
pnpm test

# Lint code
pnpm lint

# Type check
pnpm check
```

---

## 📚 Technology Justification

### Why Fastify?
✅ Fast (one of the fastest frameworks)
✅ Lightweight
✅ Great TypeScript support
✅ Plugin ecosystem

### Why SQLite?
✅ No server needed
✅ Perfect for small-medium apps
✅ Easy to backup
✅ Embedded database

### Why TypeScript?
✅ Catch errors at compile time
✅ Better IDE support
✅ Self-documenting code
✅ Refactoring safety

### Why Tailwind CSS?
✅ Utility-first (fast development)
✅ Small bundle size
✅ Dark mode support
✅ Responsive by default

---

## 🎯 Next Steps (Priority Order)

1. **Review** this documentation (you are here ✓)
2. **Phase 1** - Create error classes & DI (2-3 hours)
3. **Phase 2** - Extract services & handlers (2-3 hours)
4. **Phase 3** - Add robustness (1-2 hours)
5. **Phase 4** - Write tests (2-3 hours)
6. **Phase 5** - Performance optimization (2-3 hours)

**Total Time:** ~12-18 hours for full refactoring

---

## 📖 Key Files to Know

| File | Purpose | Lines |
|------|---------|-------|
| `server.ts` | Routes, main logic | ~230 |
| `db.ts` | Database layer | ~105 |
| `auth.ts` | Password hashing | ~25 |
| `signup.ts` | Signup form | ~65 |
| `signin.ts` | Signin form | ~55 |
| `email_rules.ts` | Email validation | ~20 |
| `password_rules.ts` | Password validation | ~12 |

**Total Code:** ~512 lines (before refactoring)

---

## 💡 Key Takeaways

1. **Current state:** Working MVP, but monolithic
2. **Main issue:** Everything in one file (server.ts)
3. **Solution:** Separate concerns using design patterns
4. **Benefit:** Testable, maintainable, scalable
5. **Effort:** Worth it! Makes future changes easy

---

## 🚀 Expected Results After Refactoring

| Metric | Before | After |
|--------|--------|-------|
| **Handler Size** | 100+ lines | 10-15 lines |
| **Code Duplication** | High | None |
| **Testability** | Difficult | Easy |
| **Maintainability** | Low | High |
| **Reusability** | None | High |
| **Error Handling** | Scattered | Centralized |
| **Learning Curve** | Steep | Gradual |

---

## 📞 Quick Help

**Q: Which file should I start with?**
A: Start with `src/backend/errors/` - Create error classes first

**Q: Where do I put business logic?**
A: In `src/backend/services/` - Create services

**Q: How do I test services?**
A: Mock repositories, test service methods directly

**Q: When do I use repositories?**
A: Whenever you need database access

**Q: What about duplicate code?**
A: Extract to services or utils, then reuse

**Q: How do I inject dependencies?**
A: Use the Container class from config/Container.ts

