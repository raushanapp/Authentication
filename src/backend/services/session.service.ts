import { SessionRepository, ISessionRepository } from "../repositories/session.repository.js";
import { User } from "../config/types.js";

export interface ISessionService {
  validateSession(sessionId: string): Promise<User | undefined>;
}

export class SessionService implements ISessionService {
  constructor(
    private sessionRepository: ISessionRepository = new SessionRepository(),
  ) {}

  async validateSession(sessionId: string): Promise<User | undefined> {
    if (!sessionId || typeof sessionId !== "string") {
      return undefined;
    }

    return await this.sessionRepository.get(sessionId);
  }
}
