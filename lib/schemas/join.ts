import { z } from "zod"
import { DISPOSABLE_MESSAGE, isDisposableEmail } from "@/lib/disposable"

export const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(80, "That’s a little long. Try a shorter version."),
  email: z
    .email("That doesn’t look like an email address.")
    .refine((e) => !isDisposableEmail(e), DISPOSABLE_MESSAGE),
  phone: z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a 10-digit Indian mobile number.")),
  consent: z.literal(true, "Please agree to continue."),
})

export type SignUpInput = z.input<typeof signUpSchema>
export type SignUpValues = z.output<typeof signUpSchema>
