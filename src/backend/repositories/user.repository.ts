import { getDatabase } from "./database.js";
import { User } from "../config/types.js";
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

export interface IUserRepository {
  create(user: Omit<User, "id">): Promise<User>;
  findByEmail(email: string): Promise<User | undefined>;
  get(userId: number): Promise<User | undefined>;
}

export class UserRepository implements IUserRepository {
  private db = getDatabase();

  async create(user: Omit<User, "id">): Promise<User> {
    const insert = this.db.prepare(
      "INSERT INTO users(email, hashedPassword, agreedToTerms) VALUES (?, ?, ?) RETURNING id",
    );
    const result = insert.get(
      user.email,
      user.hashedPassword,
      user.agreedToTerms ? 1 : 0,
    );

    const validated = InsertResultSchema.parse(result);
    return {
      ...user,
      id: validated.id,
    };
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const sanitized = email.trim().toLowerCase();
    const stmt = this.db.prepare("SELECT * FROM users WHERE email = ?");
    const result = stmt.get(sanitized);

    if (!result) return undefined;

    const userRow = UserRowSchema.parse(result);
    return userRow;
  }

  async get(userId: number): Promise<User | undefined> {
    const stmt = this.db.prepare("SELECT * FROM users WHERE id = ?");
    const result = stmt.get(userId);

    if (!result) return undefined;

    const userRow = UserRowSchema.parse(result);
    return userRow;
  }
}
