import { z } from "zod";

const INVALID_PRODUCT_MESSAGE = "name, price, stock, dan image harus valid";

export const productSchema = z.object(
  {
    name: z
      .string({ error: INVALID_PRODUCT_MESSAGE })
      .trim()
      .min(1, { error: INVALID_PRODUCT_MESSAGE }),
    price: z
      .int({ error: INVALID_PRODUCT_MESSAGE })
      .min(0, { error: INVALID_PRODUCT_MESSAGE }),
    stock: z
      .int({ error: INVALID_PRODUCT_MESSAGE })
      .min(0, { error: INVALID_PRODUCT_MESSAGE }),
    image: z
      .string({ error: INVALID_PRODUCT_MESSAGE })
      .nullable()
      .optional(),
  },
  { error: INVALID_PRODUCT_MESSAGE },
);
