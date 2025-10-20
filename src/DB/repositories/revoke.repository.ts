import { HydratedDocument, Model } from "mongoose";

import { DbRepository } from "./db.repository";
import AppError from "../../utils/classError";
import { IUser } from "../models/user.model";
import { IRevokeToken } from "../models/revoke-token.model";


export class RevokeTokenRepository extends DbRepository<IRevokeToken> {
    constructor(protected readonly model: Model<IRevokeToken>) {
        super(model)
    }
    
}