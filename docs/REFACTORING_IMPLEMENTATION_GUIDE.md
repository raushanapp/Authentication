# Step-by-Step Refactoring Implementation Guide

## Phase 1: Create Custom Error Classes (Step 1 of Refactoring)

### File: `src/backend/errors/ApplicationError.ts`

```typescript
export class ApplicationError extends Error {
  constructor(
    public code: string,
    public statusCode: number,
    public message: string
  ) {
    super(message);
    this.name = this.constructor.name;
    Object.setPrototypeOf(this, ApplicationError.prototype);
  }
}
```

### File: `src/backend/errors/ValidationError.ts`

```typescript
import { ApplicationError } from './ApplicationError.js';

export class ValidationError extends ApplicationError {
  constructor(public fields: Record<string, string[]>) {
    super(
      'VALIDATION_ERROR',
      400,
      'Validation failed'
    );
    Object.setPrototypeOf(this, ValidationError.prototype);
  }

  addField(field: string, error: string): void {
    if (!this.fields[field]) {
      this.fields[field] = [];
    }
    this.fields[field].push(error);
  }
}
```

### File: `src/backend/errors/DuplicateEmailError.ts`

```typescript
import { ApplicationError } from './ApplicationError.js';

export class DuplicateEmailError extends ApplicationError {
  constructor() {
    super(
      'DUPLICATE_EMAIL',
      409,
      'That email address is already registered'
    );
    Object.setPrototypeOf(this, DuplicateEmailError.prototype);
  }
}
```

### File: `src/backend/errors/InvalidCredentialsError.ts`

```typescript
import { ApplicationError } from './ApplicationError.js';

export class InvalidCredentialsError extends ApplicationError {
  constructor() {
    super(
      'INVALID_CREDENTIALS',
      401,
      'Invalid email or password'
    );
    Object.setPrototypeOf(this, InvalidCredentialsError.prototype);
  }
}
```

### File: `src/backend/errors/index.ts`

```typescript
export { ApplicationError } from './ApplicationError.js';
export { ValidationError } from './ValidationError.js';
export { DuplicateEmailError } from './DuplicateEmailError.js';
export { InvalidCredentialsError } from './InvalidCredentialsError.js';
```

---

## Phase 1: Create Dependency Injection Container

### File: `src/backend/config/Container.ts`

```typescript
import Database from 'better-sqlite3';
import {
  SqliteUserRepository,
  SqliteSession,
  connect,
  newDb,
} from '../db.js';
import { AuthService } from '../services/AuthService.js';
import { SessionService } from '../services/SessionService.js';
import { ValidationService } from '../services/ValidationService.js';

export interface IContainer {
  userRepository: SqliteUserRepository;
  sessionRepository: SqliteSession;
  authService: AuthService;
  sessionService: SessionService;
  validationService: ValidationService;
  db: Database.Database;
}

export class Container implements IContainer {
  public db: Database.Database;
  public userRepository: SqliteUserRepository;
  public sessionRepository: SqliteSession;
  public authService: AuthService;
  public sessionService: SessionService;
  public validationService: ValidationService;

  constructor(dbPath: string) {
    // Initialize database
    this.db = connect(dbPath);
    newDb(this.db);

    // Initialize repositories
    this.userRepository = new SqliteUserRepository(this.db);
    this.sessionRepository = new SqliteSession(this.db);

    // Initialize services
    this.validationService = new ValidationService();
    this.sessionService = new SessionService(this.sessionRepository);
    this.authService = new AuthService(
      this.userRepository,
      this.sessionService,
      this.validationService
    );
  }

  close(): void {
    this.db.close();
  }
}
```

---

## Phase 2: Create Service Layer

### File: `src/backend/services/ValidationService.ts`

```typescript
import { ValidationError } from '../errors/ValidationError.js';

export class ValidationService {
  validateEmail(email: string): string[] {
    const errors: string[] = [];

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      errors.push('Please enter a valid email address');
    }

    if (email.length < 5) {
      errors.push('Email must be at least 5 characters long');
    }

    if (email.length > 254) {
      errors.push('Email must not exceed 254 characters');
    }

    return errors;
  }

  validatePassword(password: string): string[] {
    const errors: string[] = [];

    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    // Add more rules as needed
    // - Uppercase letters
    // - Lowercase letters
    // - Numbers
    // - Special characters

    return errors;
  }

  validateSignupInput(email: string, password: string, agreedToTerms: boolean): void {
    const errors = new ValidationError({});

    const emailErrors = this.validateEmail(email);
    if (emailErrors.length > 0) {
      errors.fields['email'] = emailErrors;
    }

    const passwordErrors = this.validatePassword(password);
    if (passwordErrors.length > 0) {
      errors.fields['password'] = passwordErrors;
    }

    if (!agreedToTerms) {
      errors.fields['agreedToTerms'] = ['You must agree to the terms'];
    }

    if (Object.keys(errors.fields).length > 0) {
      throw errors;
    }
  }

  validateSigninInput(email: string, password: string): void {
    const errors = new ValidationError({});

    const emailErrors = this.validateEmail(email);
    if (emailErrors.length > 0) {
      errors.fields['email'] = emailErrors;
    }

    if (password.length < 6) {
      errors.fields['password'] = ['Password is required'];
    }

    if (Object.keys(errors.fields).length > 0) {
      throw errors;
    }
  }
}
```

### File: `src/backend/services/SessionService.ts`

```typescript
import { SqliteSession } from '../db.js';
import { User } from '../db.js';

export class SessionService {
  constructor(private sessionRepository: SqliteSession) {}

  async createSession(userId: number): Promise<string> {
    return await this.sessionRepository.create(userId);
  }

  async getSession(sessionId: string): Promise<User | undefined> {
    return await this.sessionRepository.get(sessionId);
  }

  validateSessionExists(sessionId: string | undefined): void {
    if (!sessionId) {
      throw new Error('Session not found');
    }
  }
}
```

### File: `src/backend/services/AuthService.ts`

```typescript
import {
  SqliteUserRepository,
  User,
} from '../db.js';
import { hashPassword, comparePassword } from '../auth.js';
import { DuplicateEmailError, InvalidCredentialsError } from '../errors/index.js';
import { SessionService } from './SessionService.js';
import { ValidationService } from './ValidationService.js';

export interface SignupResult {
  success: true;
  user: User;
  sessionId: string;
}

export interface SigninResult {
  success: true;
  user: User;
  sessionId: string;
}

export class AuthService {
  constructor(
    private userRepository: SqliteUserRepository,
    private sessionService: SessionService,
    private validationService: ValidationService
  ) {}

  async signup(
    email: string,
    password: string,
    agreedToTerms: boolean
  ): Promise<SignupResult> {
    // Validate input
    this.validationService.validateSignupInput(email, password, agreedToTerms);

    // Check if user exists
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser !== undefined) {
      throw new DuplicateEmailError();
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const newUser: User = {
      id: 0,
      email,
      agreedToTerms: true,
      hashedPassword,
    };

    const user = await this.userRepository.create(newUser);

    // Create session
    const sessionId = await this.sessionService.createSession(user.id);

    return {
      success: true,
      user,
      sessionId,
    };
  }

  async signin(email: string, password: string): Promise<SigninResult> {
    // Validate input
    this.validationService.validateSigninInput(email, password);

    // Find user
    const user = await this.userRepository.findByEmail(email);
    if (user === undefined) {
      throw new InvalidCredentialsError();
    }

    // Compare password
    const passwordMatches = await comparePassword(password, user.hashedPassword);
    if (!passwordMatches) {
      throw new InvalidCredentialsError();
    }

    // Create session
    const sessionId = await this.sessionService.createSession(user.id);

    return {
      success: true,
      user,
      sessionId,
    };
  }
}
```

---

## Phase 2: Create Route Handlers

### File: `src/backend/handlers/signupHandler.ts`

```typescript
import { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { IContainer } from '../config/Container.js';
import {
  ApplicationError,
  ValidationError,
  DuplicateEmailError,
} from '../errors/index.js';

const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  agreedToTerms: z.string().optional(),
});

type SignupRequest = z.infer<typeof signupSchema>;

export function createSignupHandler(container: IContainer) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    let requestData: SignupRequest;

    try {
      requestData = signupSchema.parse(request.body);
    } catch (error) {
      throw new ApplicationError('VALIDATION_ERROR', 400, 'Invalid request data');
    }

    try {
      const result = await container.authService.signup(
        requestData.email,
        requestData.password,
        requestData.agreedToTerms === 'on'
      );

      reply.setCookie('SESSION_ID', result.sessionId, { path: '/' });
      return await reply.redirect('/welcome');
    } catch (error) {
      if (error instanceof ValidationError) {
        const message = Object.values(error.fields)
          .flat()
          .join('<br>');
        reply.setCookie('flash', message, { path: '/' });
      } else if (error instanceof DuplicateEmailError) {
        reply.setCookie('flash', error.message, { path: '/' });
      } else {
        reply.setCookie('flash', 'An error occurred', { path: '/' });
      }
      return await reply.redirect('/signup');
    }
  };
}
```

### File: `src/backend/handlers/signinHandler.ts`

```typescript
import { FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { IContainer } from '../config/Container.js';
import {
  ApplicationError,
  ValidationError,
  InvalidCredentialsError,
} from '../errors/index.js';

const signinSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type SigninRequest = z.infer<typeof signinSchema>;

export function createSigninHandler(container: IContainer) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    let requestData: SigninRequest;

    try {
      requestData = signinSchema.parse(request.body);
    } catch (error) {
      throw new ApplicationError('VALIDATION_ERROR', 400, 'Invalid request data');
    }

    try {
      const result = await container.authService.signin(
        requestData.email,
        requestData.password
      );

      reply.setCookie('SESSION_ID', result.sessionId, { path: '/' });
      return await reply.redirect('/welcome');
    } catch (error) {
      if (error instanceof ValidationError) {
        const message = Object.values(error.fields)
          .flat()
          .join('<br>');
        reply.setCookie('flash', message, { path: '/' });
      } else if (error instanceof InvalidCredentialsError) {
        reply.setCookie('flash', error.message, { path: '/' });
      } else {
        reply.setCookie('flash', 'An error occurred', { path: '/' });
      }
      return await reply.redirect('/signin');
    }
  };
}
```

### File: `src/backend/handlers/welcomeHandler.ts`

```typescript
import { FastifyRequest, FastifyReply } from 'fastify';
import { IContainer } from '../config/Container.js';

export function createWelcomeHandler(container: IContainer) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const sessionId = request.cookies['SESSION_ID'];

    if (!sessionId) {
      reply.setCookie('flash', 'Please sign in to continue', { path: '/' });
      return await reply.redirect('/signin');
    }

    try {
      const user = await container.sessionService.getSession(sessionId);

      if (user === undefined) {
        reply.setCookie(
          'flash',
          'Your session has expired. Please sign in again.',
          { path: '/' }
        );
        return await reply.redirect('/signin');
      }

      // Render template with user data
      const rendered = container.renderTemplate('welcome.njk', {
        email: user.email,
      });

      return await reply
        .header('Content-Type', 'text/html; charset=utf-8')
        .send(rendered);
    } catch (error) {
      reply.setCookie('flash', 'An error occurred', { path: '/' });
      return await reply.redirect('/signin');
    }
  };
}
```

---

## Phase 3: Global Error Handler Middleware

### File: `src/backend/middleware/errorHandler.ts`

```typescript
import { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ApplicationError, ValidationError } from '../errors/index.js';

export async function errorHandler(
  error: FastifyError | Error,
  request: FastifyRequest,
  reply: FastifyReply
) {
  if (error instanceof ValidationError) {
    const message = Object.values(error.fields)
      .flat()
      .join(', ');
    reply.setCookie('flash', message, { path: '/' });
    return await reply.redirect(request.url);
  }

  if (error instanceof ApplicationError) {
    reply.setCookie('flash', error.message, { path: '/' });
    if (error.statusCode === 401 || error.statusCode === 403) {
      return await reply.redirect('/signin');
    }
    return await reply.redirect(request.url);
  }

  // Log unexpected errors
  console.error('Unexpected error:', error);
  reply.setCookie('flash', 'An unexpected error occurred', { path: '/' });
  return await reply.redirect('/signin');
}
```

---

## Phase 3: Authentication Middleware

### File: `src/backend/middleware/auth.ts`

```typescript
import { FastifyRequest, FastifyReply } from 'fastify';
import { IContainer } from '../config/Container.js';
import { User } from '../db.js';

declare module 'fastify' {
  interface FastifyRequest {
    user?: User;
  }
}

export function createAuthMiddleware(container: IContainer) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const sessionId = request.cookies['SESSION_ID'];

    if (!sessionId) {
      return; // Not authenticated, but handler can decide what to do
    }

    try {
      const user = await container.sessionService.getSession(sessionId);
      if (user) {
        request.user = user;
      }
    } catch (error) {
      // Session invalid, continue
    }
  };
}

export function createProtectedRouteMiddleware(container: IContainer) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const sessionId = request.cookies['SESSION_ID'];

    if (!sessionId) {
      reply.setCookie('flash', 'Please sign in to continue', { path: '/' });
      return await reply.redirect('/signin');
    }

    try {
      const user = await container.sessionService.getSession(sessionId);
      if (!user) {
        throw new Error('Invalid session');
      }
      request.user = user;
    } catch (error) {
      reply.setCookie(
        'flash',
        'Your session has expired. Please sign in again.',
        { path: '/' }
      );
      return await reply.redirect('/signin');
    }
  };
}
```

---

## Comparison: Before and After

### **Before (Original)**
```typescript
fastifys.post("/account/signup", async (request, reply) => {
  let requestData: AccountCreateRequest;

  try {
    requestData = accountCreateRequestSchema.parse(request.body);
  } catch (error) {
    setFlashCookie(reply, "There was an error processing your request.");
    return await reply.redirect("/signup");
  }

  if (requestData.agreedToTerms !== "on") {
    setFlashCookie(reply, "You must agree to the terms.");
    return await reply.redirect("/signup");
  }

  const usernameFailure = checkEmail(requestData.email);
  if (usernameFailure.length > 0) {
    const formattedErrors = usernameFailure.join("<br>");
    setFlashCookie(reply, formattedErrors);
    return await reply.redirect("/signup");
  }

  const passwordFailure = checkComplexity(requestData.password);
  if (passwordFailure.length > 0) {
    const formattedErrors = passwordFailure.join("<br>");
    setFlashCookie(reply, formattedErrors);
    return await reply.redirect("/signup");
  }

  const db = await connect(USER_DB);
  const userRepository = new SqliteUserRepository(db);
  const hashedPassword = await hashPassword(requestData.password);

  try {
    const newUser: User = {
      id: 0,
      email: requestData.email,
      agreedToTerms: true,
      hashedPassword,
    };
    const user = await userRepository.create(newUser);
    const sessions = new SqliteSession(db);
    const sessionId = await sessions.create(user.id);
    setSessionCookie(reply, sessionId);
    return await reply.redirect("/welcome");
  } catch (error) {
    setFlashCookie(reply, "That account already exists.");
    return await reply.redirect("/signup");
  }
});
```

### **After (Refactored)**
```typescript
// In server.ts
fastifys.post("/account/signup", createSignupHandler(container));

// In signupHandler.ts
export function createSignupHandler(container: IContainer) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const result = await container.authService.signup(
        requestData.email,
        requestData.password,
        requestData.agreedToTerms === 'on'
      );
      reply.setCookie('SESSION_ID', result.sessionId, { path: '/' });
      return await reply.redirect('/welcome');
    } catch (error) {
      // Centralized error handling
      handleSignupError(error, reply);
      return await reply.redirect('/signup');
    }
  };
}
```

**Benefits of Refactored Version:**
- ✅ Much shorter and cleaner
- ✅ All business logic in AuthService
- ✅ All validation in ValidationService
- ✅ All error handling in middleware
- ✅ Easy to test services independently
- ✅ Handler focuses only on HTTP layer

---

## Testing Examples

### **Unit Test for AuthService**
```typescript
import { AuthService } from '../services/AuthService.js';
import { DuplicateEmailError, InvalidCredentialsError } from '../errors/index.js';

describe('AuthService', () => {
  let authService: AuthService;
  let mockUserRepository: jest.Mocked<SqliteUserRepository>;
  let mockSessionService: jest.Mocked<SessionService>;
  let mockValidationService: jest.Mocked<ValidationService>;

  beforeEach(() => {
    mockUserRepository = {} as jest.Mocked<SqliteUserRepository>;
    mockSessionService = {} as jest.Mocked<SessionService>;
    mockValidationService = {} as jest.Mocked<ValidationService>;

    authService = new AuthService(
      mockUserRepository,
      mockSessionService,
      mockValidationService
    );
  });

  describe('signup', () => {
    it('should create a new user and return session', async () => {
      mockValidationService.validateSignupInput = jest.fn();
      mockUserRepository.findByEmail = jest.fn().mockResolvedValue(undefined);
      mockUserRepository.create = jest.fn().mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        hashedPassword: { hashed: 'hashed' },
        agreedToTerms: true,
      });
      mockSessionService.createSession = jest.fn().mockResolvedValue('session-id');

      const result = await authService.signup(
        'test@example.com',
        'Password123',
        true
      );

      expect(result.success).toBe(true);
      expect(result.sessionId).toBe('session-id');
      expect(mockUserRepository.create).toHaveBeenCalled();
    });

    it('should throw DuplicateEmailError if email exists', async () => {
      mockValidationService.validateSignupInput = jest.fn();
      mockUserRepository.findByEmail = jest.fn().mockResolvedValue({
        id: 1,
        email: 'test@example.com',
        hashedPassword: { hashed: 'hashed' },
        agreedToTerms: true,
      });

      await expect(
        authService.signup('test@example.com', 'Password123', true)
      ).rejects.toThrow(DuplicateEmailError);
    });
  });

  describe('signin', () => {
    it('should return session for valid credentials', async () => {
      // Test implementation
    });

    it('should throw InvalidCredentialsError for wrong password', async () => {
      // Test implementation
    });
  });
});
```

---

## Migration Checklist

- [ ] Create error classes (Phase 1)
- [ ] Create Container and DI setup (Phase 1)
- [ ] Create ValidationService (Phase 2)
- [ ] Create SessionService (Phase 2)
- [ ] Create AuthService (Phase 2)
- [ ] Create route handlers (Phase 2)
- [ ] Create error handler middleware (Phase 3)
- [ ] Create auth middleware (Phase 3)
- [ ] Update server.ts to use new handlers (Phase 3)
- [ ] Update frontend to use new API responses (Phase 3)
- [ ] Write unit tests for services (Phase 4)
- [ ] Write integration tests for handlers (Phase 4)
- [ ] Update documentation (Ongoing)
- [ ] Remove old code (After verification)

