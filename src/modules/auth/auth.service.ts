import { ApiError } from "../../common/errors/api-error.js";
import { verifyPassword } from "../../utils/password.js";
import { createApiToken } from "../../utils/api-token.js";
import { AuthRepository } from "./auth.repository.js";
import type { LoginInput } from "./auth.schemas.js";

const invalidCredentialsError = new ApiError(
  401,
  "INVALID_CREDENTIALS",
  "Invalid email or password",
);

export class AuthService {
  constructor(private readonly authRepository = new AuthRepository()) {}

  async login(input: LoginInput) {
    console.log("[auth.login] Checking User table for email:", input.email);

    const user = await this.authRepository.findActiveUserByEmail(input.email);

    if (!user) {
      console.log("[auth.login] No active user found for email:", input.email);
      throw invalidCredentialsError;
    }

    console.log("[auth.login] Active user found:", {
      email: user.email,
      id: user.id,
      role: user.role,
    });

    if (!verifyPassword(input.password, user.passwordHash)) {
      console.log("[auth.login] Password check failed for email:", input.email);
      throw invalidCredentialsError;
    }

    console.log("[auth.login] Password check passed for email:", input.email);

    const apiAccessToken = createApiToken({
      id: user.id,
      role: user.role,
    });

    return {
      id: user.id,
      email: user.email,
      name: user.fullName,
      role: user.role,
      apiAccessToken,
    };
  }
}
