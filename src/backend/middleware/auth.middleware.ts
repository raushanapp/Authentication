import { Request, Response, NextFunction } from "express";
import { SessionService } from "../services/session.service.js";
import { SESSION_COOKIE } from "../config/constants.js";
import { User } from "../config/types.js";

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

const sessionService = new SessionService();

export async function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const sessionId = req.cookies[SESSION_COOKIE];

    if (!sessionId) {
      return next();
    }

    const user = await sessionService.validateSession(sessionId);
    if (user) {
      req.user = user;
    }

    next();
  } catch (error) {
    next(error);
  }
}
