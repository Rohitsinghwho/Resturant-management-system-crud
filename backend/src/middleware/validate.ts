import type { Request, Response, NextFunction } from "express";
import type { ZodSchema } from "zod";
export function validate(schema: ZodSchema, source: "body" | "query" = "body") {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      return res.status(400).json({
        error: {
          code: "VALIDATION_FAILED",
          message: result.error.issues
            .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
            .join("; "),
        },
      });
    }

    if (source === "body") {     
      req.body = result.data;
    } else {
     
      Object.keys(req.query).forEach((key) => delete (req.query as any)[key]);
      Object.assign(req.query, result.data);
    }

    next();
  };
}