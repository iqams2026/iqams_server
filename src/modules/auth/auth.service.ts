import { ApiError } from "../../common/errors/api-error.js";
import { verifyPassword } from "../../utils/password.js";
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
    const user = await this.authRepository.findActiveUserByEmail(input.email);

    if (!user || !verifyPassword(input.password, user.passwordHash)) {
      throw invalidCredentialsError;
    }

    return {
      id: user.id,
      email: user.email,
      name: user.fullName,
      role: user.role,
    };
  }
}
