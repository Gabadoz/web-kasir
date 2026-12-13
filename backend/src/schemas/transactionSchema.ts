import { z } from "zod";

const ITEMS_MESSAGE = "items wajib berupa array tidak kosong";
const INVALID_ITEM_MESSAGE =
  "productId, quantity, dan paid harus bilangan bulat yang valid";

const transactionItemSchema = z.object(
  {
    productId: z
      .int({ error: INVALID_ITEM_MESSAGE })
      .positive({ error: INVALID_ITEM_MESSAGE }),
    quantity: z
      .int({ error: INVALID_ITEM_MESSAGE })
      .positive({ error: INVALID_ITEM_MESSAGE }),
  },
  { error: INVALID_ITEM_MESSAGE },
);

export const createTransactionSchema = z.object(
  {
    items: z
      .array(transactionItemSchema, { error: ITEMS_MESSAGE })
      .min(1, { error: ITEMS_MESSAGE }),
    paid: z
      .int({ error: INVALID_ITEM_MESSAGE })
      .nonnegative({ error: INVALID_ITEM_MESSAGE }),
  },
  { error: ITEMS_MESSAGE },
);
