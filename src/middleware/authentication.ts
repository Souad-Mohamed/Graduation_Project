import { NextFunction, Request, Response } from "express"
import AppError from "../utils/classError"
import { decodedTokenAndFetchUser, GetSignature, TokenType } from "../utils/token"
import { GraphQLError } from "graphql"


export const Authentication =(tokentype :TokenType= TokenType.access)=>{
   return  async (req:Request, res:Response, next:NextFunction) => {
      const { authorization } = req.headers

      const [prefix, token] = authorization?.split(" ") || []

      if (!prefix || !token) {
         throw new AppError("token not exist",400)
      }

      const signature = await GetSignature(tokentype,prefix)
   if(!signature){
    throw new AppError("Invalid signature",400);
    
   }
      const decoded= await decodedTokenAndFetchUser(token,signature)
        if (!decoded){
           throw new AppError("Invalid token decoded",400)
          }
      req.user = decoded?.user
      req.decoded=decoded?.decoded
       return next()

   }



}


export const AuthenticationGQL =async(authorization:string,tokentype :TokenType= TokenType.access)=>{
      const [prefix, token] = authorization?.split(" ") || []

      if (!prefix || !token) {
         throw new GraphQLError("token not exist",{extensions:{
           code:400,
           message:"token not exist"
         }})
      }

      const signature = await GetSignature(tokentype,prefix)
   if(!signature){
    throw new GraphQLError("Invalid signature",{extensions:{
      code:400,
      message:"Invalid signature"
    }});
    
   }
      const {user,decoded}= await decodedTokenAndFetchUser(token,signature)
        
       return {user,decoded}

   }



