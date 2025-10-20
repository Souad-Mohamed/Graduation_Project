"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthorizationGQL = exports.Authorization = void 0;
const graphql_1 = require("graphql");
const Authorization = ({ accessRoles = [] }) => {
    return (req, res, next) => {
        if (!accessRoles.includes(req?.user?.role)) {
            throw new Error("unauthorized", { cause: 401 });
        }
        return next();
    };
};
exports.Authorization = Authorization;
const AuthorizationGQL = async ({ accessRoles = [], role }) => {
    if (!accessRoles.includes(role)) {
        throw new graphql_1.GraphQLError("unauthorized", { extensions: {
                code: 401,
                message: "unauthorized"
            } });
    }
    return true;
};
exports.AuthorizationGQL = AuthorizationGQL;
