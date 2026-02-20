import jwt, { JwtPayload, SignOptions } from "jsonwebtoken"
import { userRepository } from "../DB/repositories/user.repository"
import userModel from "../DB/models/user.model"
import revokeTokenModel from "../DB/models/userProfile.model"


export enum TokenType {
    access = "access",
    refresh = "refresh"
}
const _userModel = new userRepository(userModel)
export const generateToken = async ({ payload, signature, options }: { payload: object, signature: string, options: SignOptions }): Promise<string> => {

    return jwt.sign(payload, signature, options)

}


export const verifyToken = async ({ token, signature }: { token: string, signature: string }): Promise<JwtPayload> => {

    return jwt.verify(token, signature) as JwtPayload

}


export const GetSignature = async (tokenType: TokenType, prefix: string) => {
    if (tokenType == TokenType.access) {
        if (prefix == process.env.BEARER) {
            return process.env.ACCESS_TOKEN_USER
        } else if (prefix == process.env.ADMIN) {
            return process.env.ACCESS_TOKEN_ADMIN
        } else {
            return null
        }
    }
    if (tokenType == TokenType.refresh) {
        if (prefix == process.env.BEARER) {
            return process.env.REFRESH_TOKEN_USER
        } else if (prefix == process.env.ADMIN) {
            return process.env.REFRESH_TOKEN_ADMIN
        } else {
            return null
        }
    }
    return null
}




