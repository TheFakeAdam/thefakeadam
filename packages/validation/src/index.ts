import { z } from "zod";

// Shared Zod schemas (web + API). Example: portfolio contact form.
export const contactSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.email(),
  message: z.string().min(10).max(2000),
});

export type ContactInput = z.infer<typeof contactSchema>;
