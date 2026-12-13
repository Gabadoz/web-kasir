import multer from "multer";
import type { NextFunction, Request, Response } from "express";

export const errorHandler = (error: Error, _req: Request, res: Response, next: NextFunction) => {
  if (error instanceof multer.MulterError) {
    const message =
      error.code === "LIMIT_FILE_SIZE"
        ? "Ukuran gambar maksimal 2 MB"
        : error.message;
    res.status(400).json({ message });
    return;
  }

  if (error.message === "Format gambar harus JPG, PNG, atau WebP") {
    res.status(400).json({ message: error.message });
    return;
  }

  next(error);
};
