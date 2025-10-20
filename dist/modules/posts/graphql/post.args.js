"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostArgs = void 0;
const graphql_1 = require("graphql");
exports.PostArgs = {
    postId: { type: graphql_1.GraphQLID },
    action: {
        type: new graphql_1.GraphQLEnumType({
            name: "action",
            values: {
                like: { value: "like" },
                unlike: { value: "unlike" },
            }
        })
    }
};
