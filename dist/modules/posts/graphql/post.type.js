"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostType = void 0;
const graphql_1 = require("graphql");
exports.PostType = new graphql_1.GraphQLObjectType({
    name: "Post",
    fields: {
        content: { type: graphql_1.GraphQLString },
        attachments: { type: new graphql_1.GraphQLList(graphql_1.GraphQLString) },
        assetFolderId: { type: graphql_1.GraphQLString },
        tags: { type: new graphql_1.GraphQLList(graphql_1.GraphQLID) },
        likes: { type: new graphql_1.GraphQLList(graphql_1.GraphQLID) },
        createdBy: { type: graphql_1.GraphQLID },
    }
});
