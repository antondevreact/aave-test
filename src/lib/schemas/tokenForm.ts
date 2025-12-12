import { z } from "zod";

export const tokenFormSchema = z.object({
  token: z.string().min(1, "Select a token"),
  amount: z
    .string()
    .min(1, "Enter amount")
    .refine((v) => Number(v) > 0, "Amount must be greater than zero"),
});

export type FormSchema = z.infer<typeof tokenFormSchema>;
