declare namespace Express {
  interface Request {
    user?: {
      id: string;
      institutionId?: string | null;
      role: string;
    };
  }
}
