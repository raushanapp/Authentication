# Architecture Diagrams & Visual Explanations

## 1. Current Architecture (Monolithic)

```
┌─────────────────────────────────────────────────────────────┐
│                         Fastify Server                       │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │            POST /account/signup Handler                │ │
│  │  ┌────────────────────────────────────────────────────┐│ │
│  │  │ 1. Zod Validation                                  ││ │
│  │  │ 2. Manual Validation (Email, Password)             ││ │
│  │  │ 3. Database Lookup (checkEmail)                    ││ │
│  │  │ 4. Password Hashing                                ││ │
│  │  │ 5. Database Create                                 ││ │
│  │  │ 6. Session Create                                  ││ │
│  │  │ 7. Cookie Management                               ││ │
│  │  │ 8. Error Handling (mixed)                          ││ │
│  │  │ 9. Redirect                                        ││ │
│  │  └────────────────────────────────────────────────────┘│ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │            POST /account/signin Handler                │ │
│  │  ┌────────────────────────────────────────────────────┐│ │
│  │  │ Similar structure but different logic              ││ │
│  │  │ HIGH CODE DUPLICATION!                             ││ │
│  │  └────────────────────────────────────────────────────┘│ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │            GET /welcome Handler                        │ │
│  │  ┌────────────────────────────────────────────────────┐│ │
│  │  │ Similar pattern repeated again                     ││ │
│  │  └────────────────────────────────────────────────────┘│ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                 Database Layer                         │ │
│  │  ┌──────────────┐  ┌──────────────┐                   │ │
│  │  │ SQLiteUser   │  │SQLiteSession │                   │ │
│  │  │  Repository  │  │  Repository  │                   │ │
│  │  └──────────────┘  └──────────────┘                   │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                               │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                 Utilities (Scattered)                  │ │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐               │ │
│  │  │  Auth    │ │ Hashing  │ │Validation│               │ │
│  │  └──────────┘ └──────────┘ └──────────┘               │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘

PROBLEMS:
❌ Monolithic handlers (too much logic)
❌ Code duplication (copy-paste)
❌ Hard to test (can't test without HTTP)
❌ Mixed concerns (HTTP + Business + DB)
❌ Error handling scattered
❌ Difficult to maintain
```

---

## 2. Refactored Architecture (Layered + DI)

```
┌──────────────────────────────────────────────────────────────────┐
│                      Fastify Server                              │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │                    HTTP Layer                              │  │
│  │  ┌────────────────┐  ┌────────────────┐ ┌──────────────┐ │  │
│  │  │ SignupHandler  │  │ SigninHandler  │ │WelcomeHandler│ │  │
│  │  │                │  │                │ │              │ │  │
│  │  │ 1. Parse Input │  │ 1. Parse Input │ │ 1. Auth Check│ │  │
│  │  │ 2. Call Service│  │ 2. Call Service│ │ 2. Call Svc  │ │  │
│  │  │ 3. Set Cookie  │  │ 3. Set Cookie  │ │ 3. Render    │ │  │
│  │  │ 4. Redirect    │  │ 4. Redirect    │ │ 4. Respond   │ │  │
│  │  └────────────────┘  └────────────────┘ └──────────────┘ │  │
│  └────────────────────────────────────────────────────────────┘  │
│                              ↓                                     │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │              Middleware Layer                              │  │
│  │  ┌────────────────┐  ┌──────────────┐  ┌──────────────┐   │  │
│  │  │ Auth Middleware│  │ ErrorHandler │  │FlashCookie   │   │  │
│  │  │                │  │              │  │              │   │  │
│  │  │• Check Session │  │• Catch Errors│  │• Clear Flash │   │  │
│  │  │• Attach User   │  │• Log Errors  │  │• Set Message │   │  │
│  │  │• Validate JWT  │  │• Return 401  │  │              │   │  │
│  │  └────────────────┘  └──────────────┘  └──────────────┘   │  │
│  └────────────────────────────────────────────────────────────┘  │
│                              ↓                                     │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │              Service Layer                                 │  │
│  │  ┌────────────────┐  ┌──────────────┐  ┌──────────────┐   │  │
│  │  │ AuthService    │  │SessionService│  │ValidationSvc │   │  │
│  │  │                │  │              │  │              │   │  │
│  │  │• signup()      │  │• createSess()│  │• validateEmail   │  │
│  │  │• signin()      │  │• getSession()│  │• validatePassword│  │
│  │  │• handles logic │  │• validates   │  │• validateInput   │  │
│  │  │• throws errors │  │  session     │  │                  │  │
│  │  └────────────────┘  └──────────────┘  └──────────────┘   │  │
│  └────────────────────────────────────────────────────────────┘  │
│                              ↓                                     │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │              Error Classes                                 │  │
│  │  ┌────────────┐  ┌──────────────┐  ┌──────────────┐       │  │
│  │  │Validation  │  │DuplicateEmail│  │InvalidCreds  │       │  │
│  │  │Error       │  │Error         │  │Error         │       │  │
│  │  └────────────┘  └──────────────┘  └──────────────┘       │  │
│  │                                                              │  │
│  │        All extend ApplicationError with:                   │  │
│  │        • code (string identifier)                          │  │
│  │        • statusCode (HTTP status)                          │  │
│  │        • message (user message)                            │  │
│  └────────────────────────────────────────────────────────────┘  │
│                              ↓                                     │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │              Repository Layer                              │  │
│  │  ┌────────────────┐  ┌──────────────┐                     │  │
│  │  │UserRepository  │  │SessionRepository                   │  │
│  │  │                │  │              │                     │  │
│  │  │• create()      │  │• create()    │                     │  │
│  │  │• findByEmail() │  │• get()       │                     │  │
│  │  │• get()         │  │              │                     │  │
│  │  │Interface impl  │  │Interface impl│                     │  │
│  │  └────────────────┘  └──────────────┘                     │  │
│  └────────────────────────────────────────────────────────────┘  │
│                              ↓                                     │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │              Database Layer                                │  │
│  │                   SQLite                                   │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │              Dependency Injection Container                │  │
│  │                                                              │  │
│  │  Provides all services + repositories to handlers          │  │
│  │  • Singleton instances                                     │  │
│  │  • Easy to mock for testing                                │  │
│  │  • Centralized configuration                               │  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘

BENEFITS:
✅ Clear separation of concerns
✅ Testable components
✅ Reusable services
✅ Centralized error handling
✅ DRY code (no duplication)
✅ Easy to maintain
✅ Follows SOLID principles
✅ Scalable architecture
```

---

## 3. Data Flow Comparison

### **Before (Monolithic - Tangled Flow)**

```
User Signup Request
        ↓
   Handler Starts
        ↓
   Parse with Zod ──────────────────────┐
        ↓                                │
  Check Agreement                       │ All mixed in
        ↓                               │ one function
 Check Email Validation ────────────────┤ hard to follow
        ↓                               │
Check Password Complexity ──────────────┤
        ↓                               │
  Database Lookup────────────────────────┤
        ↓                               │
  Hash Password ─────────────────────────┤
        ↓                               │
Database Create ──────────────────────────┤
        ↓                               │
Session Create ──────────────────────────┤
        ↓                               │
  Set Cookies ──────────────────────────┤
        ↓                               │
 Redirect/Error────────────────────────┘
```

### **After (Layered - Clear Flow)**

```
User Signup Request
        ↓
   Handler (HTTP Layer)
        ├─→ Parse Input (Zod)
        ├─→ Call authService.signup()
        │        ↓
        │   ValidationService
        │   ├─→ validateSignupInput()
        │   └─→ validateEmail()
        │   └─→ validatePassword()
        │        ↓
        │   UserRepository
        │   ├─→ findByEmail() ← Check if exists
        │   └─→ create() ← Create user
        │        ↓
        │   SessionService
        │   └─→ createSession()
        │        ↓
        │   Return SignupResult
        └─→ Set Cookie + Redirect
        
Error Handling (Any Layer)
        ↓
  Error Thrown
        ↓
  Error Handler Middleware
        ├─→ Categorize Error
        ├─→ Log if needed
        └─→ Set Flash Message + Redirect

CLEAR: Each layer does one thing!
```

---

## 4. Dependency Injection Pattern

```
┌────────────────────────────────────────────────────────────┐
│                 Container (DI)                             │
│                                                             │
│  Creates and manages all dependencies                     │
│                                                             │
│  constructor(dbPath: string) {                            │
│    this.db = connect(dbPath);                             │
│    this.userRepository = new SqliteUserRepository(db);    │
│    this.sessionRepository = new SqliteSession(db);        │
│    this.validationService = new ValidationService();     │
│    this.sessionService = new SessionService(this.sr);     │
│    this.authService = new AuthService(                    │
│      this.userRepository,                                 │
│      this.sessionService,                                 │
│      this.validationService                               │
│    );                                                      │
│  }                                                         │
└────────────────────────────────────────────────────────────┘
              ↓
┌────────────────────────────────────────────────────────────┐
│              Handlers get Container                        │
│                                                             │
│  fastifys.post('/signup', createSignupHandler(container)) │
│                                                             │
│  Handler receives:                                        │
│  • container.authService                                  │
│  • container.validationService                            │
│  • container.sessionService                               │
│  • container.userRepository                               │
│                                                             │
│  Instead of creating them itself!                         │
└────────────────────────────────────────────────────────────┘

BENEFITS:
✅ All dependencies in one place
✅ Easy to swap implementations (for testing)
✅ No tight coupling
✅ Singleton instances (share across handlers)
✅ Clean initialization
```

---

## 5. Service Layer Example

```
                    SignupHandler
                          ↓
                   authService.signup()
                    /         \
                   /           \
        ValidationService    UserRepository
        • validateEmail()      • findByEmail()
        • validatePassword()   • create()
        • validateTerms()
                   \           /
                    \         /
                 SessionService
                 • createSession()
                    
If ANY validation fails → throw ValidationError
If email exists → throw DuplicateEmailError
If password doesn't match → throw InvalidCredentialsError
Then → ErrorHandler catches it and sets flash message

ADVANTAGE: Service is testable independently!
```

---

## 6. Testing Strategy

```
┌──────────────────────────────────────────────────────┐
│          Unit Tests (Services)                       │
│                                                      │
│  AuthService.signup() ───→ ✓ Hashes password       │
│  AuthService.signin() ───→ ✓ Compares password     │
│  ValidationService ────→ ✓ Validates email        │
│  SessionService ───────→ ✓ Creates session        │
│                                                      │
│  Mock: Repositories, Database                      │
│  Real: Business logic                              │
│  Fast: Run in milliseconds                         │
└──────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────┐
│      Integration Tests (Services + DB)              │
│                                                      │
│  AuthService.signup() ───→ ✓ User in database      │
│  AuthService.signin() ───→ ✓ User can login       │
│  SessionService ───────→ ✓ Session in database    │
│                                                      │
│  Mock: Fastify                                     │
│  Real: Services, Database                          │
│  Slower: Run in seconds                            │
└──────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────┐
│      E2E Tests (Full Flow)                          │
│                                                      │
│  POST /signup ────→ ✓ User created                 │
│  POST /signin ────→ ✓ Session created              │
│  GET /welcome ───→ ✓ Shows email                   │
│  GET /logout ────→ ✓ Session destroyed             │
│                                                      │
│  Mock: Nothing                                      │
│  Real: Everything                                  │
│  Slowest: Run in many seconds                      │
└──────────────────────────────────────────────────────┘

Pyramid:
        /\
       /  \  E2E (few, slow, full flow)
      /────\
     /      \  Integration (some, medium, services)
    /────────\
   /          \  Unit (many, fast, services only)
  /────────────\
```

---

## 7. Error Handling Flow

```
                        Request
                           ↓
                    Handler / Middleware
                           ↓
                        Service
                           ↓
                       Repository
                           ↓
                       Database
                           ↓
         ┌──────────── Error Occurs ────────────┐
         ↓                                       ↓
   Expected Error              Unexpected Error
   (ValidationError)           (Database crash)
         ↓                                       ↓
   ErrorHandler                ErrorHandler
   • Known error type          • Unknown error
   • User-friendly message     • Generic message
   • Redirect                  • Log error
   • Flash message             • Alert admin
         ↓                                       ↓
    User Sees:              User Sees:
   "Invalid email"          "An error occurred"
   
BEFORE: Error handling scattered everywhere
AFTER:  One centralized ErrorHandler middleware
```

---

## 8. Clean vs Monolithic Code Comparison

### **Monolithic (Hard to Test)**
```typescript
fastifys.post("/account/signup", async (request, reply) => {
  // Can't test this without:
  // 1. Starting Fastify server
  // 2. Making HTTP request
  // 3. Creating test database
  // 4. Mocking network calls
  // 5. Parsing HTTP response
  
  // Everything mixed:
  // HTTP parsing + Validation + Business logic + DB + Cookies
});

// Can't unit test at all!
// Can't test one thing independently!
```

### **Refactored (Easy to Test)**
```typescript
class AuthService {
  async signup(email, password, agreedToTerms) {
    // CAN test without:
    // ✗ No HTTP needed
    // ✗ No server needed
    // ✗ No network needed
    // ✗ No ports needed
    
    // Just pass parameters and test logic!
  }
}

// Test like this:
const result = await authService.signup(
  'test@example.com',
  'Password123',
  true
);
expect(result.success).toBe(true);

// Fast, isolated, focused!
```

