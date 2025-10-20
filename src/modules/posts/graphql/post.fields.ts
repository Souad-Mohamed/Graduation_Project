

import { GraphQLEnumType, GraphQLID, GraphQLInt, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLSchema, GraphQLString } from "graphql"
import { PostType } from "./post.type";
import postService from "../post.service";
import { PostArgs } from "./post.args";



class PostFields {
    constructor() {

    }

    query = () => {
        return {
           getPostsGQL:{
            type:new GraphQLList(PostType),
            resolve:postService.getPostsGQL
           }
        }
    };

    mutation = () => {
        return {
            likePostGQL: {
                type: PostType,
                args:PostArgs,
                resolve: postService.likePostGQL
            }
        }
    }

}
export default new PostFields()
