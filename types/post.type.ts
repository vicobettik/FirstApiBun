import z, { size } from "zod";

export const PostSchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string(),
  created_at: z.string()
});

export type Post = z.infer<typeof PostSchema>

export const QrGenPostSchema = z.object({
  data: z.string().min(1, "El contenido no puede estar vacío")
    .max(2000, "El contenido es demasiado largo para un QR"),
  size:z.number()
    .int()
    .min(100)
    .max(1000)
    .optional()
    .default(300),
  margin: z.number()
  .min(0)
  .max(10)
  .optional()
  .default(4),
  color: z.object({
    dark: z.string().regex(/^#[0-9A-F]{6}$/i, "Debe ser un color Hex válido").default("#000000"),
    light: z.string().regex(/^#[0-9A-F]{6}$/i, "Debe ser un color Hex válido").default("#FFFFFF"),
  }).optional(),
  errorCorrectionLevel: z
    .enum(["L", "M", "Q", "H"])
    .optional()
    .default("H"),
  // format: z.enum(["svg", "terminal", "utf8"]).default("svg"),
});


export type QRGenPost = z.infer<typeof QrGenPostSchema>;