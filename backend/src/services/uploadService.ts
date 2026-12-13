import { supabase } from "../config/supabase.js";

export async function uploadProductImage(file: {
  buffer: Buffer;
  mimetype: string;
}): Promise<string> {
  const extension =
    file.mimetype === "image/jpeg"
      ? "jpg"
      : file.mimetype === "image/png"
        ? "png"
        : "webp";
  const fileName = `${Date.now()}-${Math.floor(Math.random() * 1_000_000_000)}.${extension}`;
  const filePath = `products/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(filePath, file.buffer, {
      contentType: file.mimetype,
    });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage
    .from("product-images")
    .getPublicUrl(filePath);

  return data.publicUrl;
}
