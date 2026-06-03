import type { Request, Response } from "express";

import { AuthService } from "./auth.service.js";

export class AuthController {
  constructor(private readonly authService = new AuthService()) {}

  login = async (req: Request, res: Response) => {
    const user = await this.authService.login(req.body);

    res.status(200).json({
      success: true,
      data: { user },
    });
  };
}
