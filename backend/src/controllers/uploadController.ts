import type { Request, Response } from "express";
import * as uploadService from "../services/uploadService.js";

export async function uploadProductImage(req: Request, res: Response) {
  try {
    if (!req.file) {
      res
        .status(400)
        .json({ message: "File gambar wajib dikirim dengan field image" });
      return;
    }

    const url = await uploadService.uploadProductImage(req.file);
    res.status(201).json({ url });
  } catch (error) {
    console.error("Gagal upload gambar:", error);
    res.status(500).json({ message: "Gagal upload gambar" });
  }
}
