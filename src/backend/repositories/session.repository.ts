import { v4 as uuidv4 } from "uuid";
import { getDatabase } from "./database.js";
import { User } from "../config/types.js";
import { z } from "zod";

const SessionResultSchema = z.object({
  user_id: z.number().int().positive(),
});

export interface ISessionRepository {
  create(userId: number): Promise<string>;
  get(sessionId: string): Promise<User | undefined>;
}

export class SessionRepository implements ISessionRepository {
  private db = getDatabase();

  async create(userId: number): Promise<string> {
    const sessionId = uuidv4();
    const insert = this.db.prepare(
      "INSERT INTO sessions(session_id, user_id) VALUES (?, ?)",
    );
    insert.run(sessionId, userId);
    return sessionId;
  }

  async get(sessionId: string): Promise<User | undefined> {
    const stmt = this.db.prepare(
      "SELECT user_id FROM sessions WHERE session_id = ?",
    );
    const result = stmt.get(sessionId);

    if (!result) return undefined;

    const validated = SessionResultSchema.parse(result);

    // Get user from database
    const userStmt = this.db.prepare("SELECT * FROM users WHERE id = ?");
    const userResult = userStmt.get(validated.user_id);

    if (!userResult) return undefined;

    return userResult as User;
  }
}
