import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/auth.service.js";
import { SignupRequestSchema, SigninRequestSchema } from "../config/types.js";
import { SESSION_COOKIE, FLASH_MSG_COOKIE } from "../config/constants.js";

const authService = new AuthService();

export async function signupHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const request = SignupRequestSchema.parse(req.body);
    const { sessionId } = await authService.signup(request);

    res.cookie(SESSION_COOKIE, sessionId, { httpOnly: true });
    res.cookie(FLASH_MSG_COOKIE, "Account created successfully!", {
      maxAge: 5000,
    });

    res.redirect("/welcome");
  } catch (error) {
    next(error);
  }
}

export async function signinHandler(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const request = SigninRequestSchema.parse(req.body);
    const { sessionId } = await authService.signin(request);

    res.cookie(SESSION_COOKIE, sessionId, { httpOnly: true });
    res.cookie(FLASH_MSG_COOKIE, "Logged in successfully!", {
      maxAge: 5000,
    });

    res.redirect("/welcome");
  } catch (error) {
    next(error);
  }
}

export function signoutHandler(
  _req: Request,
  res: Response,
  next: NextFunction,
): void {
  try {
    res.clearCookie(SESSION_COOKIE);
    res.cookie(FLASH_MSG_COOKIE, "Logged out successfully!", {
      maxAge: 5000,
    });

    res.redirect("/");
  } catch (error) {
    next(error);
  }
}
