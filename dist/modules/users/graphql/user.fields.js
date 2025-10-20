"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const graphql_1 = require("graphql");
const user_type_1 = require("./user.type");
const user_service_1 = __importDefault(require("../user.service"));
class UserFields {
    constructor() {
    }
    query = () => {
        return {
            getOneUser: {
                type: user_type_1.UserType,
                resolve: user_service_1.default.getOneUser
            },
        };
    };
    mutation = () => {
        return {
            creatOneUser: {
                type: user_type_1.UserType,
                args: {
                    fName: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
                    lName: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
                    email: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
                    password: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
                    age: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLInt) },
                    gender: {
                        type: new graphql_1.GraphQLNonNull(new graphql_1.GraphQLEnumType({
                            name: "gender",
                            values: {
                                male: { value: "male" },
                                female: { value: "female" },
                            }
                        }))
                    },
                    phone: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
                },
                resolve: user_service_1.default.creatOneUser
            }
        };
    };
}
exports.default = new UserFields();
