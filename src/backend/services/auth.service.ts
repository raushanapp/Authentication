import { UserRepository, IUserRepository } from "../repositories/user.repository.js";
import { SessionRepository, ISessionRepository } from "../repositories/session.repository.js";
import { User, SignupRequest, SigninRequest } from "../config/types.js";
import { hashPassword, comparePassword } from "../auth.js";
import {
  ValidationError,
  UnauthorizedError,
  ConflictError,
} from "../errors/AppError.js";
import { checkEmail } from "../../shared/email_rules.js";
import { checkComplexity } from "../../shared/password_rules.js";

export interface IAuthService {
  signup(request: SignupRequest): Promise<{ user: User; sessionId: string }>;
  signin(request: SigninRequest): Promise<{ user: User; sessionId: string }>;
}

export class AuthService implements IAuthService {
  constructor(
    private userRepository: IUserRepository = new UserRepository(),
    private sessionRepository: ISessionRepository = new SessionRepository(),
  ) {}

  async signup(request: SignupRequest): Promise<{
    user: User;
    sessionId: string;
  }> {
    // Validate email
    const emailErrors = checkEmail(request.email);
    if (emailErrors.length > 0) {
      throw new ValidationError(emailErrors.join(", "), "/signup");
    }

    // Validate password
    const passwordErrors = checkComplexity(request.password);
    if (passwordErrors.length > 0) {
      throw new ValidationError(passwordErrors.join(", "), "/signup");
    }

    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(request.email);
    if (existingUser) {
      throw new ConflictError(
        "Email already registered. Please sign in instead.",
        "/signin",
      );
    }

    // Hash password
    const hashedPasswordObj = await hashPassword(request.password);
    const hashedPassword = hashedPasswordObj.hashed;

    // Create user
    const user = await this.userRepository.create({
      email: request.email,
      hashedPassword,
      agreedToTerms: !!request.agreedToTerms,
    });

    // Create session
    const sessionId = await this.sessionRepository.create(user.id);

    return { user, sessionId };
  }

  async signin(request: SigninRequest): Promise<{
    user: User;
    sessionId: string;
  }> {
    // Validate email
    const emailErrors = checkEmail(request.email);
    if (emailErrors.length > 0) {
      throw new ValidationError(emailErrors.join(", "), "/signin");
    }

    // Find user
    const user = await this.userRepository.findByEmail(request.email);
    if (!user) {
      throw new UnauthorizedError(
        "Invalid email or password",
        "/signin",
      );
    }

    // Compare password
    const passwordMatch = await comparePassword(
      request.password,
      { hashed: user.hashedPassword },
    );
    if (!passwordMatch) {
      throw new UnauthorizedError(
        "Invalid email or password",
        "/signin",
      );
    }

    // Create session
    const sessionId = await this.sessionRepository.create(user.id);

    return { user, sessionId };
  }
}
