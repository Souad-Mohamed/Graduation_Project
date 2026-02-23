import { NextFunction, Request, Response } from "express";
import { ZodType } from "zod";
import AppError from "../utils/classError";

type ReqType = keyof Request;
type SchemaType = Partial<Record<ReqType, ZodType>>;

export const Validation = (schema: SchemaType) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const validationErrors: any[] = [];

    for (const key of Object.keys(schema) as ReqType[]) {
      if (!schema[key]) continue; // skip if no schema for this key

      const result = schema[key].safeParse(req[key]);
      if (!result.success) {
        validationErrors.push(result.error);
      }
    }

    if (validationErrors.length) {
      throw new AppError(validationErrors.map(err => err.format ? err.format() : err), 400);
    }

    next();
  };
};