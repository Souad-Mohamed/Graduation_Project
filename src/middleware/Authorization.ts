import { NextFunction, Request, Response } from "express"
import { roleType } from "../DB/models/user.model"
import { GraphQLError } from "graphql"






export const Authorization = ({accessRoles = []}: {accessRoles:roleType[]}) => {
    return (req:Request,res:Response,next:NextFunction) => {
        if (!accessRoles.includes(req?.user?.role!)) {
        throw new Error("unauthorized", { cause: 401 })
  
      }
      return next()
    }
  }


  export const AuthorizationGQL = async({accessRoles = [],role}: {accessRoles:roleType[],role:roleType}) => {
   
        if (!accessRoles.includes(role)) {
        throw new GraphQLError("unauthorized", {extensions:{
          code:401,
          message:"unauthorized"
        }})
  
      }
      return true
    }
  