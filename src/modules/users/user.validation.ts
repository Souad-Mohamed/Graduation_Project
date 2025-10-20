import z from 'zod'
import { genderType } from '../../DB/models/user.model'
import { Types } from 'mongoose'
import { generalRules } from '../../utils/generalRules'


export enum flagType {
  all = "all",
  current = "current"
}

export const signInSchema = {
  body: z.object({
    email: z.string(),
    password: z.string().regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/),

  }).required()
}
export const signUpScheme = {
  body: signInSchema.body.extend({
    fullName: z.string().max(20).min(3),
    cPassword: z.string(),
    age: z.number().min(18).max(60),
    gender: z.enum([genderType.male, genderType.female]),
    phone: z.string(),
    // address:z.string(),

  }).required().refine((data) => { return data.password === data.cPassword }
    ,
    {
      error: "Passwords don't match",
      path: ['cPassword']
    })

}


export const confirmEmailSchema = {
  body: z.object({
    email: z.string(),
    otp: z.string().regex(/^\d{6}$/).trim(),

  }).required()
}

export const logoutSchema = {
  body: z.object({
    flag: z.enum(flagType),

  }).required()
}

export const loginWithGmailSchema = {
  body: z.object({
    idToken: z.string(),

  }).required()
}

export const forgetPasswordSchema = {
  body: z.object({
    email: z.email(),

  }).required()
}
export const resetPasswordSchema = {
  body: z.object({
    email: z.email(),
    otp: z.string(),
    cnewPassword: z.string(),
    newPassword: z.string().regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/),

  }).required().refine((data) => {
    return data.newPassword === data.cnewPassword

  }, {

    error: "Passwords don't match",
    path: ['cPassword']

  })
}

export const freezeSchema = {
  params: z.object({
    userId: z.string().optional(),
  }).required().refine((value) => {
    return value?.userId ? Types.ObjectId.isValid(value.userId) : true

  }, {
    message: "user id is required",
    path: ["userId"]
  })
}

export const blockUserSchema = {
  params: z.object({
    userId: z.string().optional(),
  }).required()
}

export const getOneUserSchema = 
  z.object({
    id:generalRules.id,
  }).required()


export type signUpSchemaType = z.infer<typeof signUpScheme.body>
export type confirmEmailSchemaType = z.infer<typeof confirmEmailSchema.body>
export type signInSchemaType = z.infer<typeof signInSchema.body>
export type logoutSchemaType = z.infer<typeof logoutSchema.body>
export type loginWithGmailSchemaType = z.infer<typeof loginWithGmailSchema.body>
export type forgetPasswordSchemaType = z.infer<typeof forgetPasswordSchema.body>
export type resetPasswordSchemaType = z.infer<typeof resetPasswordSchema.body>
export type freezeSchemaType = z.infer<typeof freezeSchema.params>
