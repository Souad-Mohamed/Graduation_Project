import { GraphQLEnumType, GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLString } from "graphql";
import { HydratedDocument } from "mongoose";
import { IUser } from "../../../DB/models/user.model";


export const UserType = new GraphQLObjectType({
    name: "user",
    fields: {
        _id: { type: new GraphQLNonNull(GraphQLID) },
        fName: { type: new GraphQLNonNull(GraphQLString) },
        lName: { type: new GraphQLNonNull(GraphQLString) },
        fullName: {
            type: new GraphQLNonNull(GraphQLString), resolve: (parent: HydratedDocument<IUser>) => {
                return parent.gender == "male" ? parent.fName + " " + parent.lName : parent.fName + " " + parent.lName
            }
        },
        email: { type: new GraphQLNonNull(GraphQLString) },
        password: { type: new GraphQLNonNull(GraphQLString) },
        gender: {
            type: new GraphQLNonNull(new GraphQLEnumType({
                name: "genderr",
                values: {
                    male: { value: "male" },
                    female: { value: "female" },
                }
            }))
        },
        age: { type: new GraphQLNonNull(GraphQLInt) },
        phone: { type: new GraphQLNonNull(GraphQLString) },
        friends: { type: new GraphQLList(GraphQLID) },

    }
})