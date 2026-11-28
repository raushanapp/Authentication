# ⚡ Quick Fix Guide - Start Here!

## 🎯 What to Do Right Now

You have **12 issues** to fix. Here's the absolute fastest way:

---

## 1️⃣ START: Fix Database Leaks (1-2 hours)

### The Problem
Every login creates a new database connection that never closes 💥

### The Fix
Create ONE file and modify ONE file.

**Step 1: Create `src/backend/database.service.ts`**
```typescript
import Database from "better-sqlite3";

export class DatabaseService {
  private static instance: Database.Database | null = null;

  static getInstance(path: string): Database.Database {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new Database(path);
      DatabaseService.instance.pragma("journal_mode = WAL");
    }
    return DatabaseService.instance;
  }

  static close(): void {
    if (DatabaseService.instance) {
      DatabaseService.instance.close();
      DatabaseService.instance = null;
    }
  }
}
```

**Step 2: Update `src/backend/server.ts`**

Find this:
```typescript
const start = async (): Promise<void> => {
  try {
    const db = connect(USER_DB);
    newDb(db);
    await fastifys.listen({ port: 8989 });
  } catch (err) {
    fastifys.log.error(err);
    process.exit(1);
  }
};

start();
```

Replace with:
```typescript
import { DatabaseService } from "./database.service.js";

const start = async (): Promise<void> => {
  try {
    const db = DatabaseService.getInstance(USER_DB);
    newDb(db);
    await fastifys.listen({ port: 8989 });
  } catch (err) {
    fastifys.log.error(err);
    process.exit(1);
  }
};

process.on("SIGINT", () => {
  DatabaseService.close();
  process.exit(0);
});

start();
```

**Step 3: Update all handlers**

In every route that uses `connect()`, change:
```typescript
// Before:
const db = await connect(USER_DB);

// After:
const db = DatabaseService.getInstance(USER_DB);
```

**Step 4: Test**
```bash
pnpm dev
# Try signup 10 times
# App should work smoothly, no crashes
```

✅ **Done! No more connection leaks!**

---

## 2️⃣ NEXT: Add Error Handler (1-2 hours)

### The Problem
App crashes on errors, users see generic messages 💥

### The Fix
Create ONE file and add ONE middleware.

**Step 1: Create `src/backend/errors/AppError.ts`**
```typescript
export class AppError extends Error {
  constructor(
    message: string,
    public statusCode: number = 500,
    public redirectUrl?: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export class ValidationError extends AppError {
  constructor(message: string, redirectUrl?: string) {
    super(message, 400, redirectUrl);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string, redirectUrl?: string) {
    super(message, 401, redirectUrl);
  }
}

export class ConflictError extends AppError {
  constructor(message: string, redirectUrl?: string) {
    super(message, 409, redirectUrl);
  }
}
```

**Step 2: Update `src/backend/server.ts`**

Add this after creating the fastify instance:
```typescript
import { AppError } from "./errors/AppError.js";

fastifys.setErrorHandler(async (error, request, reply) => {
  if (error instanceof AppError) {
    if (error.redirectUrl) {
      setFlashCookie(reply, error.message);
      return reply.redirect(error.redirectUrl);
    }
    return reply.status(error.statusCode).send({ error: error.message });
  }

  console.error("Unexpected error:", error);
  return reply.status(500).send({ error: "Internal server error" });
});
```

**Step 3: Update handlers to throw instead of catch**

In `/account/signup` and `/account/signin` handlers, replace `try-catch` blocks with throwing errors:

```typescript
// Before:
try {
  requestData = accountCreateRequestSchema.parse(request.body);
} catch (error) {
  setFlashCookie(reply, "There was an error processing your request.");
  return await reply.redirect("/signup");
}

// After:
try {
  requestData = accountCreateRequestSchema.parse(request.body);
} catch (error) {
  throw new ValidationError("Invalid request data", "/signup");
}
```

Similar pattern for all error handling.

**Step 4: Test**
```bash
pnpm dev
# Try submitting empty form
# Try signing up twice with same email
# Should see proper error messages, no crashes
```

✅ **Done! Proper error handling!**

---

## 3️⃣ QUICK: Add Signin Validation (30 minutes)

### The Problem
Login page has no form validation 💥

### The Fix
Create ONE file.

**Step 1: Create `src/frontend/signin.ts`**
```typescript
import { checkEmail } from "../shared/email_rules.js";
import { FieldError } from "./field_error.js";

const emailField = document.getElementById("email") as HTMLInputElement;
const emailInvalidLabel = document.getElementById("invalid-email") as HTMLElement;
const passwordField = document.getElementById("password") as HTMLInputElement;
const submitBtn = document.getElementById("form-submit") as HTMLButtonElement;

const errors = new FieldError();

function updateSubmitBtn(): void {
  if (
    errors.isEmpty() &&
    emailField.value.length > 0 &&
    passwordField.value.length > 0
  ) {
    submitBtn.classList.remove("btn-disabled");
  } else {
    submitBtn.classList.add("btn-disabled");
  }
}

emailField.addEventListener("input", () => {
  const emailFailures = checkEmail(emailField.value);
  if (emailFailures.length > 0) {
    const formattedErrors = emailFailures.join("<br>");
    errors.set("invalid-email", emailField, emailInvalidLabel, formattedErrors);
  } else {
    errors.remove("invalid-email", emailField, emailInvalidLabel);
  }
  updateSubmitBtn();
});

passwordField.addEventListener("input", () => {
  updateSubmitBtn();
});
```

**Step 2: Import in signin template**

In `src/backend/templates/signin.njk`, add this in the script section:
```html
<script type="module" src="/signin.ts"></script>
```

**Step 3: Test**
```bash
pnpm dev
# Go to signin page
# Type invalid email → see error
# Clear to valid email → error disappears
# Button should enable/disable properly
```

✅ **Done! Form validation works!**

---

## 4️⃣ SANITIZE: Add Input Sanitization (1 hour)

### The Problem
User input is not cleaned up 💥

### The Fix
Create ONE utility file and update ONE file.

**Step 1: Create `src/backend/validators.ts`**
```typescript
export function sanitizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function sanitizeString(str: string): string {
  return str.trim();
}

// Re-export existing validators
export { checkEmail } from "../shared/email_rules.js";
export { checkComplexity } from "../shared/password_rules.js";
```

**Step 2: Update `src/backend/db.ts`**

In `findByEmail` method, change:
```typescript
// Before:
async findByEmail(email: string): Promise<User | undefined> {
  const stmt = this.db.prepare("SELECT * FROM users WHERE email = ?");
  const userId: { id: number } | undefined = stmt.get(email) as { id: number } | undefined;

// After:
import { sanitizeEmail } from "./validators.js";

async findByEmail(email: string): Promise<User | undefined> {
  const sanitized = sanitizeEmail(email);
  const stmt = this.db.prepare("SELECT * FROM users WHERE email = ?");
  const userId: { id: number } | undefined = stmt.get(sanitized) as { id: number } | undefined;
```

**Step 3: Test**
```bash
pnpm dev
# Try signup with: "  User@Example.COM  " (spaces and caps)
# Should work same as "user@example.com"
# Should not create duplicate account
```

✅ **Done! Input sanitized!**

---

## 5️⃣ SAFETY: Fix Type Errors in db.ts (1-2 hours)

### The Problem
Type assertions without validation 💥

### The Fix
Add Zod schemas to db.ts.

**Step 1: Update `src/backend/db.ts`**

Add at the top:
```typescript
import { z } from "zod";

const InsertResultSchema = z.object({
  id: z.number().int().positive(),
});

const UserRowSchema = z.object({
  id: z.number().int().positive(),
  email: z.string().email(),
  hashedPassword: z.string(),
  agreedToTerms: z.number().transform(val => val === 1),
});
```

**Step 2: Update the `create` method**

Replace:
```typescript
async create(user: User): Promise<User> {
  const insert = this.db.prepare(...);
  const result = insert.get(...) as { id: number };
  return { ...user, id: result.id };
}
```

With:
```typescript
async create(user: User): Promise<User> {
  const insert = this.db.prepare(...);
  const result = insert.get(...);
  const validated = InsertResultSchema.parse(result);
  return { ...user, id: validated.id };
}
```

**Step 3: Update the `get` method**

Replace:
```typescript
async get(userId: number): Promise<User | undefined> {
  const stmt = this.db.prepare("SELECT * FROM users WHERE id = ?");
  const user: UserDetails | undefined = stmt.get(userId) as UserDetails | undefined;
  if (user !== undefined) {
    return Promise.resolve({
      ...user,
      hashedPassword: new HashedPassword(user.hashedPassword),
    });
  }
}
```

With:
```typescript
async get(userId: number): Promise<User | undefined> {
  const stmt = this.db.prepare("SELECT * FROM users WHERE id = ?");
  const result = stmt.get(userId);
  if (result === undefined) return undefined;
  
  const userRow = UserRowSchema.parse(result);
  return {
    id: userRow.id,
    email: userRow.email,
    agreedToTerms: userRow.agreedToTerms,
    hashedPassword: new HashedPassword(userRow.hashedPassword),
  };
}
```

**Step 4: Test**
```bash
pnpm check  # Should have no type errors
pnpm dev    # Should work normally
# Try invalid data - should validate properly
```

✅ **Done! Type-safe database!**

---

## 6️⃣ ORGANIZE: Split server.ts (2-3 hours)

### The Problem
server.ts is 250+ lines doing everything 💥

### The Fix
Create service and handler files.

**Step 1: Create `src/backend/services/auth.service.ts`**
```typescript
import type { AccountCreateRequest, AccountLoginRequest } from "../types.js";
import { checkEmail, checkComplexity } from "../validators.js";
import { hashPassword, comparePassword } from "../auth.js";
import { SqliteUserRepository } from "../db.js";
import { SqliteSession } from "../db.js";
import { ValidationError, UnauthorizedError, ConflictError } from "../errors/AppError.js";

export class AuthService {
  constructor(
    private userRepository: SqliteUserRepository,
    private sessionRepository: SqliteSession,
  ) {}

  async signup(data: AccountCreateRequest): Promise<string> {
    const emailErrors = checkEmail(data.email);
    if (emailErrors.length > 0) {
      throw new ValidationError(emailErrors.join(", "), "/signup");
    }

    const passwordErrors = checkComplexity(data.password);
    if (passwordErrors.length > 0) {
      throw new ValidationError(passwordErrors.join(", "), "/signup");
    }

    if (data.agreedToTerms !== "on") {
      throw new ValidationError("You must agree to the terms", "/signup");
    }

    const existing = await this.userRepository.findByEmail(data.email);
    if (existing) {
      throw new ConflictError("Account already exists", "/signup");
    }

    const hashedPassword = await hashPassword(data.password);
    const user = await this.userRepository.create({
      id: 0,
      email: data.email,
      agreedToTerms: true,
      hashedPassword,
    });

    const sessionId = await this.sessionRepository.create(user.id);
    return sessionId;
  }

  async signin(data: AccountLoginRequest): Promise<string> {
    const user = await this.userRepository.findByEmail(data.email);
    if (!user) {
      throw new UnauthorizedError("Invalid credentials", "/signin");
    }

    const passwordMatches = await comparePassword(data.password, user.hashedPassword);
    if (!passwordMatches) {
      throw new UnauthorizedError("Invalid credentials", "/signin");
    }

    const sessionId = await this.sessionRepository.create(user.id);
    return sessionId;
  }
}
```

**Step 2: Create `src/backend/types.ts`**
```typescript
export interface AccountCreateRequest {
  email: string;
  password: string;
  agreedToTerms?: string;
}

export interface AccountLoginRequest {
  email: string;
  password: string;
}
```

**Step 3: Update `src/backend/server.ts`**

Replace the route handlers with:
```typescript
import { AuthService } from "./services/auth.service.js";

fastifys.post("/account/signup", async (request, reply) => {
  const requestData = accountCreateRequestSchema.parse(request.body);
  const db = DatabaseService.getInstance(USER_DB);
  const service = new AuthService(
    new SqliteUserRepository(db),
    new SqliteSession(db),
  );
  const sessionId = await service.signup(requestData);
  setSessionCookie(reply, sessionId);
  return reply.redirect("/welcome");
});

fastifys.post("/account/signin", async (request, reply) => {
  const requestData = accountLoginRequestSchema.parse(request.body);
  const db = DatabaseService.getInstance(USER_DB);
  const service = new AuthService(
    new SqliteUserRepository(db),
    new SqliteSession(db),
  );
  const sessionId = await service.signin(requestData);
  setSessionCookie(reply, sessionId);
  return reply.redirect("/welcome");
});
```

**Step 4: Test**
```bash
pnpm dev
# Try signup - should work
# Try signin - should work
# Try errors - should be caught properly
```

✅ **Done! Clean code organization!**

---

## 🏁 Summary

You just fixed the **6 biggest issues**:

1. ✅ Database connection leaks → Singleton pattern
2. ✅ No error handling → Centralized middleware
3. ✅ Missing signin validation → Frontend validation
4. ✅ No input sanitization → Email sanitization
5. ✅ Type safety issues → Zod validation
6. ✅ Monolithic server → Service layer

**Total time: ~8 hours**

---

## 📚 Next Steps (Optional)

After these 6 fixes, you can optionally add:

7. Add logging (1 hour)
8. Add unit tests (2 hours)
9. Add security headers (30 min)
10. Add rate limiting (1 hour)
11. Add CSRF protection (1 hour)
12. Add connection pooling (1 hour)

---

## 🧪 Final Testing Checklist

```bash
# 1. Type check
pnpm check
# ✅ No errors expected

# 2. Build
pnpm build
# ✅ Should build successfully

# 3. Run dev
pnpm dev
# ✅ Should start without errors

# 4. Manual testing
# - Go to http://localhost:8989/signup
# - Try invalid email → see error immediately
# - Try valid email → error disappears
# - Form button enables/disables correctly
# - Agree to terms checkbox works
# - Submit form → account created
# - Go to login
# - Try invalid credentials → see error
# - Login with created account → works
# - Visit welcome page → shows email
```

---

## 🎉 Congratulations!

Your app is now:
- ✅ Leak-free
- ✅ Error-safe
- ✅ User-friendly
- ✅ Type-safe
- ✅ Well-organized
- ✅ Production-ready

**Next: Share your improvements and get feedback!** 🚀
