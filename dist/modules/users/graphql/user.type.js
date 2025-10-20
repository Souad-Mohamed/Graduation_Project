"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserType = void 0;
const graphql_1 = require("graphql");
exports.UserType = new graphql_1.GraphQLObjectType({
    name: "user",
    fields: {
        _id: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLID) },
        fName: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        lName: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        fullName: {
            type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString), resolve: (parent) => {
                return parent.gender == "male" ? parent.fName + " " + parent.lName : parent.fName + " " + parent.lName;
            }
        },
        email: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        password: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        gender: {
            type: new graphql_1.GraphQLNonNull(new graphql_1.GraphQLEnumType({
                name: "genderr",
                values: {
                    male: { value: "male" },
                    female: { value: "female" },
                }
            }))
        },
        age: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLInt) },
        phone: { type: new graphql_1.GraphQLNonNull(graphql_1.GraphQLString) },
        friends: { type: new graphql_1.GraphQLList(graphql_1.GraphQLID) },
    }
});
