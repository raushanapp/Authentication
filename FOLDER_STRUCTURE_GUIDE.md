# 📁 Folder Structure & Code Organization Guide

## Current Structure

```
src/
├── backend/
│   ├── server.ts ................ 239 lines (TOO BIG! 🔴)
│   ├── db.ts .................... 104 lines
│   ├── auth.ts .................. Password hashing
│   ├── flash.ts ................. Flash messages
│   └── templates/
│       ├── signup.njk
│       ├── signin.njk
│       ├── welcome.njk
│       ├── header.njk
│       ├── main.njk
│       ├── server_message.njk
│       ├── devserver.njk
│       └── index.css
├── frontend/
│   ├── signup.ts ................ Form validation
│   ├── signin.ts ................ Form validation
│   └── field_error.ts ........... Error display
└── shared/
    ├── email_rules.ts ........... Email validation
    ├── password_rules.ts ........ Password validation
    └── username_rules.ts ........ Username validation
```

---

## 🎯 Problems with Current Structure

### Problem #1: Monolithic server.ts (239 lines)
```
❌ Single file doing multiple things:
   • Route definitions (10+ routes)
   • Middleware setup
   • Database operations
   • Validation logic
   • Error handling
   • Flash message handling
```

**Impact:** 
- Hard to find code (which route is signin?)
- Difficult to test (can't test one route)
- Tight coupling (everything depends on everything)
- Difficult to debug (too much to understand)

---

### Problem #2: Mixed Concerns in db.ts
```
❌ Database layer doing multiple things:
   • Database connection
   • User queries
   • Session management
   • No separation of repositories
```

**Impact:**
- Hard to mock for testing
- Difficult to understand data flow
- Tight coupling between user and session operations

---

### Problem #3: No Service Layer
```
❌ Business logic lives in routes:
   • Validation happens in handlers
   • Database operations happen in handlers
   • No reusable services
```

**Impact:**
- Code duplication (same validation in signup/signin)
- Hard to test business logic
- Difficult to change rules later

---

### Problem #4: No Error Handling Layer
```
❌ Errors handled inconsistently:
   • Some routes use try-catch
   • Some don't
   • No centralized error handling
   • Generic error messages
```

**Impact:**
- Crashes when unexpected errors occur
- Poor user experience
- Hard to debug

---

### Problem #5: Unclear File Organization
```
❌ Not obvious where to add new features:
   • Where do I add a new route?
   • Where do I add business logic?
   • Where do I add validation?
   • Where do I add error handling?
```

**Impact:**
- Steep learning curve for new developers
- Inconsistent code style
- Difficult to onboard

---

## ✅ Recommended Structure

```
src/
├── backend/
│   ├── server.ts .......................... Setup only (50 lines max)
│   ├── types.ts ........................... Type definitions
│   ├── schemas.ts ......................... Zod validation schemas
│   ├── constants.ts ....................... App constants
│   │
│   ├── middleware/
│   │   ├── index.ts ....................... Export all middleware
│   │   ├── auth.middleware.ts ............ Session validation
│   │   ├── error.middleware.ts .......... Error handling
│   │   └── logging.middleware.ts ........ Request logging
│   │
│   ├── handlers/
│   │   ├── index.ts ....................... Export all handlers
│   │   ├── auth.handler.ts .............. Signup/Login routes
│   │   ├── user.handler.ts .............. User routes
│   │   └── welcome.handler.ts .......... Welcome page
│   │
│   ├── services/
│   │   ├── index.ts ....................... Export all services
│   │   ├── auth.service.ts .............. Auth business logic
│   │   ├── user.service.ts .............. User business logic
│   │   ├── session.service.ts .......... Session management
│   │   └── flash.service.ts ............ Flash message logic
│   │
│   ├── repositories/
│   │   ├── index.ts ....................... Export all repos
│   │   ├── user.repository.ts .......... User database queries
│   │   ├── session.repository.ts ....... Session database queries
│   │   └── database.ts .................. DB connection singleton
│   │
│   ├── errors/
│   │   ├── index.ts ....................... Export all errors
│   │   ├── AppError.ts .................. Base error class
│   │   ├── ValidationError.ts .......... Validation errors
│   │   ├── AuthenticationError.ts ...... Auth errors
│   │   └── NotFoundError.ts ............ 404 errors
│   │
│   ├── utils/
│   │   ├── index.ts ....................... Export utilities
│   │   ├── validators.ts ............... Validation functions
│   │   ├── sanitizers.ts ............... Input sanitization
│   │   ├── formatters.ts ............... Data formatting
│   │   └── logger.ts ................... Logging setup
│   │
│   ├── config/
│   │   ├── index.ts ....................... Export config
│   │   ├── database.config.ts .......... DB settings
│   │   ├── server.config.ts ........... Server settings
│   │   └── constants.ts ............... App constants
│   │
│   ├── templates/
│   │   ├── pages/
│   │   │   ├── signup.njk .............. Signup page
│   │   │   ├── signin.njk .............. Signin page
│   │   │   └── welcome.njk ............ Welcome page
│   │   ├── layouts/
│   │   │   └── main.njk ............... Main layout
│   │   ├── components/
│   │   │   ├── header.njk ............. Header component
│   │   │   ├── footer.njk ............. Footer component
│   │   │   └── form.njk ............... Form component
│   │   └── styles/
│   │       └── index.css
│   │
│   └── __tests__/
│       ├── unit/
│       │   ├── services/
│       │   ├── repositories/
│       │   └── utils/
│       └── integration/
│           ├── handlers/
│           └── flows/
│
├── frontend/
│   ├── utils/
│   │   ├── validators.ts ............... Shared validators
│   │   ├── formatters.ts ............... Data formatting
│   │   └── logger.ts ................... Client logging
│   ├── components/
│   │   ├── form/
│   │   │   ├── SignupForm.ts .......... Signup form
│   │   │   ├── SigninForm.ts .......... Signin form
│   │   │   └── FormField.ts ........... Field component
│   │   └── ui/
│   │       ├── Button.ts
│   │       ├── Input.ts
│   │       └── ErrorMessage.ts
│   ├── pages/
│   │   ├── signup.ts .................. Signup page logic
│   │   └── signin.ts .................. Signin page logic
│   └── __tests__/
│       ├── components/
│       └── utils/
│
└── shared/
    ├── types.ts ........................ Shared types
    ├── constants.ts ................... Shared constants
    ├── validators/
    │   ├── email.validator.ts ........ Email validation
    │   ├── password.validator.ts ..... Password validation
    │   └── username.validator.ts ..... Username validation
    └── errors/
        └── ValidationError.ts ........ Shared error types
```

---

## 🔍 Detailed Layer Breakdown

### Layer 1: Handlers (Entry Points)
```typescript
// src/backend/handlers/auth.handler.ts
// Responsibilities:
// - Receive HTTP requests
// - Parse request data
// - Call services
// - Return responses

fastify.post("/account/signup", async (request, reply) => {
  const data = request.body; // Parse
  const sessionId = await authService.signup(data); // Call service
  setSessionCookie(reply, sessionId); // Return
  return reply.redirect("/welcome");
});
```

**Benefits:**
- Thin layer (5-10 lines per route)
- Easy to test with mock services
- Clear request/response flow
- Easy to add middleware

---

### Layer 2: Services (Business Logic)
```typescript
// src/backend/services/auth.service.ts
// Responsibilities:
// - Validate input
// - Implement business rules
// - Coordinate with repositories
// - Handle errors

class AuthService {
  async signup(data: SignupRequest): Promise<string> {
    // Validate
    validateEmail(data.email);
    validatePassword(data.password);
    
    // Check business rules
    const existing = await userRepo.findByEmail(data.email);
    if (existing) throw new ConflictError();
    
    // Execute
    const user = await userRepo.create(newUser);
    const sessionId = await sessionRepo.create(user.id);
    return sessionId;
  }
}
```

**Benefits:**
- Reusable business logic
- Easy to test without HTTP
- Clear separation of concerns
- Easy to change business rules

---

### Layer 3: Repositories (Data Access)
```typescript
// src/backend/repositories/user.repository.ts
// Responsibilities:
// - Execute database queries
// - Map DB results to domain objects
// - Handle data transformation

class UserRepository {
  async findByEmail(email: string): Promise<User | undefined> {
    const sanitized = sanitizeEmail(email);
    const row = this.db.prepare("SELECT * FROM users WHERE email = ?")
      .get(sanitized);
    
    if (!row) return undefined;
    
    return this.mapRowToUser(row);
  }
}
```

**Benefits:**
- Clear data access patterns
- Easy to swap databases (SQLite → PostgreSQL)
- Easy to mock for testing
- Encapsulates SQL queries

---

### Layer 4: Middleware (Cross-Cutting Concerns)
```typescript
// src/backend/middleware/error.middleware.ts
// Responsibilities:
// - Catch errors from handlers/services
// - Log errors
// - Format error responses

fastify.setErrorHandler(async (error, request, reply) => {
  if (error instanceof ValidationError) {
    return reply.status(400).send({ error: error.message });
  }
  if (error instanceof NotFoundError) {
    return reply.status(404).send({ error: error.message });
  }
  // Generic error handling
});
```

**Benefits:**
- Consistent error handling
- Centralized logging
- Easy to add monitoring
- Safe error boundaries

---

## 📊 Comparison: Before vs After

### Before (Current)
```
Single server.ts (239 lines)
├── All routes mixed together
├── Database operations in routes
├── Validation in routes
├── Error handling scattered
└── Hard to understand and test
```

### After (Recommended)
```
Layered architecture (many small files)
├── Handlers (thin, easy to test)
├── Services (business logic, reusable)
├── Repositories (data access, mockable)
├── Middleware (cross-cutting concerns)
└── Clear separation, easy to understand and test
```

---

## 🎯 Scalability Benefits

### Current Structure (Not Scalable)
```
❌ Adding a new feature:
  1. Find route in server.ts (hard - 239 lines)
  2. Add validation (duplicated elsewhere?)
  3. Add database query (mixed with routes)
  4. Hope it doesn't break existing features (no tests)
  5. Result: Slow, error-prone, risky
```

### Recommended Structure (Highly Scalable)
```
✅ Adding a new feature:
  1. Create handler (5 lines - clear location)
  2. Create service (business logic - reusable)
  3. Create repository (data access - testable)
  4. Write tests (easy with layered structure)
  5. Result: Fast, safe, confident
```

---

## 🔧 Migration Path

### Phase 1: Create New Structure (No breaking changes)
```
Step 1: Create all new directories
Step 2: Create error classes
Step 3: Create services (call old functions internally)
Step 4: Create repositories (call old db functions)
Step 5: Create handlers (call new services)
Step 6: Setup middleware
Step 7: Update server.ts to use new structure
```

### Phase 2: Migrate Routes One by One
```
Route 1: Signup
  - Create handler
  - Create service
  - Test
  - Switch server.ts to use new handler
  
Route 2: Signin
  - Create handler
  - Create service
  - Test
  - Switch server.ts to use new handler
  
... repeat for other routes
```

### Phase 3: Deprecate Old Code
```
Once all routes migrated:
- Remove old inline logic from server.ts
- Remove old functions
- Keep server.ts for setup only
```

---

## 📂 File Organization Principles

### Principle 1: Single Responsibility
```
❌ WRONG:
  // server.ts (200+ lines)
  - Define routes
  - Handle auth
  - Query database
  - Format responses
  
✅ RIGHT:
  // handlers/auth.handler.ts
  - Receive request
  - Call service
  - Return response
  
  // services/auth.service.ts
  - Business logic
  - Validation
  - Coordinate with repos
  
  // repositories/user.repository.ts
  - Database queries
  - Data transformation
```

### Principle 2: Dependency Injection
```
❌ WRONG:
  class AuthService {
    constructor() {
      this.db = new Database(); // Tight coupling
    }
  }
  
✅ RIGHT:
  class AuthService {
    constructor(private userRepo: UserRepository) {}
      // Loose coupling, easy to mock
  }
```

### Principle 3: Layered Architecture
```
Request Flow:
  HTTP Request
      ↓
  Handler (thin router)
      ↓
  Middleware (auth, errors)
      ↓
  Service (business logic)
      ↓
  Repository (data access)
      ↓
  Database
```

### Principle 4: Clear Naming
```
✅ GOOD:
  - auth.handler.ts (not authHandler.ts or handlers/auth.ts)
  - UserRepository class (not UserDB or userRepository)
  - ValidationError class (not ValidationException)
  
❌ BAD:
  - authHandler.ts (unclear what it handles)
  - UserDB class (not a database, accesses database)
  - Validation.ts (what is this file?)
```

---

## 🚀 Why This Structure?

### For Understanding
```
New developer joining:
  "I need to add a signup route"
  
  Current (Confusing):
    1. Where do I look? server.ts is 239 lines!
    2. What do I add? Everything is mixed together
    3. How do I test? Can't without HTTP
  
  Recommended (Clear):
    1. Where? Go to handlers/auth.handler.ts (obvious location)
    2. What? Create handler, service, repository (clear pattern)
    3. How? Service is testable without HTTP
```

### For Maintainability
```
Two years later, need to change email validation:
  
  Current (Risky):
    1. Search for "checkEmail" (might be in server.ts, db.ts, etc.)
    2. Change it (might break signup AND signin!)
    3. Hope nothing else depends on it
  
  Recommended (Safe):
    1. Go to validators/email.validator.ts (single location)
    2. Change it (all handlers automatically use new logic)
    3. Run tests to confirm
```

### For Scalability
```
App grows to 50 routes:
  
  Current (Nightmare):
    - Single server.ts with 2000+ lines
    - Takes 10 minutes just to find one route
    - Any change risks breaking multiple routes
  
  Recommended (Clean):
    - 50 handler files (one per route, 10 lines each)
    - Each handler is independent and testable
    - Changes are isolated and safe
```

---

## 📋 Implementation Checklist

### Step 1: Create Directory Structure
```bash
mkdir -p src/backend/{handlers,services,repositories,middleware,errors,utils,config}
mkdir -p src/backend/templates/{pages,layouts,components}
mkdir -p src/frontend/{components,pages,utils}
mkdir -p src/shared/validators
```

### Step 2: Create Base Classes
```bash
touch src/backend/errors/AppError.ts
touch src/backend/services/base.service.ts
touch src/backend/repositories/base.repository.ts
```

### Step 3: Create Database Layer
```bash
touch src/backend/repositories/database.ts
touch src/backend/repositories/user.repository.ts
touch src/backend/repositories/session.repository.ts
```

### Step 4: Create Service Layer
```bash
touch src/backend/services/auth.service.ts
touch src/backend/services/user.service.ts
touch src/backend/services/session.service.ts
```

### Step 5: Create Handler Layer
```bash
touch src/backend/handlers/auth.handler.ts
touch src/backend/handlers/user.handler.ts
touch src/backend/handlers/welcome.handler.ts
```

### Step 6: Create Middleware
```bash
touch src/backend/middleware/auth.middleware.ts
touch src/backend/middleware/error.middleware.ts
```

### Step 7: Update server.ts
```bash
# Keep only setup code
# Import and register handlers
# Import and register middleware
```

---

## 🎯 Benefits Summary

| Benefit | Current | Recommended |
|---------|---------|-------------|
| **Finding Code** | Search 239 lines | Go to handlers/ folder |
| **Adding Route** | 10+ lines in server.ts | Create handler (5 lines) |
| **Testing** | Need full HTTP | Mock service layer |
| **Code Reuse** | Copy-paste | Use services |
| **Error Handling** | Scattered try-catch | Centralized middleware |
| **Team Growth** | Steep learning curve | Clear patterns |
| **Scaling to 100 routes** | 2000+ line file | 100 small files |
| **Changing business logic** | Risky, affects many places | Safe, isolated change |

---

## 📚 Additional Improvements

### 1. Add index.ts files for exports
```typescript
// src/backend/handlers/index.ts
export { setupAuthRoutes } from './auth.handler.js';
export { setupUserRoutes } from './user.handler.js';
```

### 2. Add constants file
```typescript
// src/backend/config/constants.ts
export const SALT_ROUNDS = 10;
export const SESSION_EXPIRES = 24 * 60 * 60 * 1000; // 24 hours
export const MAX_LOGIN_ATTEMPTS = 5;
```

### 3. Add logging configuration
```typescript
// src/backend/utils/logger.ts
export const createLogger = (name: string) => ({
  info: (msg: string) => console.log(`[${name}] ${msg}`),
  error: (msg: string, err: Error) => console.error(`[${name}] ${msg}`, err),
});
```

### 4. Add environment validation
```typescript
// src/backend/config/environment.ts
function validateEnvironment() {
  const required = ['COOKIE_SECRET', 'DATABASE_PATH'];
  for (const key of required) {
    if (!process.env[key]) {
      throw new Error(`Missing: ${key}`);
    }
  }
}
```

---

## 🏆 Conclusion

### Why This Matters

**Current Structure:** Easy to start, hard to scale
- Good for learning
- Good for prototypes
- Bad for production
- Bad for teams

**Recommended Structure:** Harder to start, easy to scale
- Better for maintenance
- Better for teams
- Better for growth
- Better for production

### Next Steps

1. Read this guide (you're doing it! ✅)
2. Create the new directory structure
3. Start migrating one handler at a time
4. See how tests become easier
5. Enjoy building at scale

---

**Remember:** The goal is not to have perfect code today, but to have code that's easy to improve tomorrow.

