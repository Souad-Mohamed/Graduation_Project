

import { GraphQLEnumType, GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLSchema, GraphQLString } from "graphql"
import { UserType } from "./user.type"
import userService from "../user.service"




class UserFields {
    constructor() {

    }

    query = () => {
        return {
            getOneUser: {
                type: UserType,
                // args: {
                //     id: { type: new GraphQLNonNull(GraphQLID) }
                // },
                resolve: userService.getOneUser
            },
            // getAllUsers: {
            //     type: new GraphQLList(UserType),
            //     resolve: userService.getAllUsers
            // }
        }
    };

    mutation = () => {
        return {
            creatOneUser: {
                type: UserType,
                args: {
                    fName: { type: new GraphQLNonNull(GraphQLString) },
                    lName: { type: new GraphQLNonNull(GraphQLString) },
                    email: { type: new GraphQLNonNull(GraphQLString) },
                    password: { type: new GraphQLNonNull(GraphQLString) },
                    age: { type: new GraphQLNonNull(GraphQLInt) },
                    gender: {
                        type: new GraphQLNonNull(new GraphQLEnumType({
                            name: "gender",
                            values: {
                                male: { value: "male" },
                                female: { value: "female" },
                            }
                        }))
                    },
                    phone: { type: new GraphQLNonNull(GraphQLString) },
                },
                resolve: userService.creatOneUser
            }
        }
    }

}
export default new UserFields()
