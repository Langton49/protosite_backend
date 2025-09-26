import { Request, Response, NextFunction } from "express";

export function timeoutMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
) {
  req.setTimeout(600000);
  res.setTimeout(600000);
  next();
}
