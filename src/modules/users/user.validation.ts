import z from 'zod'

export const sendOtpSchema = {
  body: z.object({
    phone: z.string().regex(/^(?:\+20|0)?1[0125][0-9]{8}$/).trim(),
  }).required()
}
export const verifyOtpSchema = {
  body: z.object({
    phone: z.string().regex(/^(?:\+20|0)?1[0125][0-9]{8}$/).trim(),
    otp: z.string().regex(/^\d{6}$/).trim(),
  }).required()
}

export type VerifyOtpSchemaType = z.infer<typeof verifyOtpSchema.body>
export type SendOtpSchemaType = z.infer<typeof sendOtpSchema.body>

