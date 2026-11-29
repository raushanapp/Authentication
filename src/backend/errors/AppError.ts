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
    this.name = "ValidationError";
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string, redirectUrl?: string) {
    super(message, 401, redirectUrl);
    this.name = "UnauthorizedError";
  }
}

export class ConflictError extends AppError {
  constructor(message: string, redirectUrl?: string) {
    super(message, 409, redirectUrl);
    this.name = "ConflictError";
  }
}

export class NotFoundError extends AppError {
  constructor(message: string, redirectUrl?: string) {
    super(message, 404, redirectUrl);
    this.name = "NotFoundError";
  }
}
