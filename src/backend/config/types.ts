import { z } from "zod";

export const SignupRequestSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  agreedToTerms: z.string().optional(),
});

export const SigninRequestSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

export type SignupRequest = z.infer<typeof SignupRequestSchema>;
export type SigninRequest = z.infer<typeof SigninRequestSchema>;

export interface User {
  id: number;
  email: string;
  hashedPassword: string;
  agreedToTerms: boolean;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  redirectUrl?: string;
}
