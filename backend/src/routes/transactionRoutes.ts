import { Router } from "express";
import {
  createTransaction,
  getTransactions,
} from "../controllers/transactionController.js";

export const transactionRoutes = Router();

transactionRoutes.get("/", getTransactions);
transactionRoutes.post("/", createTransaction);
