export function checkEmail(email: string): string[] {
  const errors: string[] = [];

  // Basic email validation regex (RFC 5322 simplified)
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(email)) {
    errors.push("Please enter a valid email address");
  }

  if (email.length < 5) {
    errors.push("Email must be at least 5 characters long");
  }

  if (email.length > 254) {
    errors.push("Email must not exceed 254 characters");
  }

  return errors;
}
