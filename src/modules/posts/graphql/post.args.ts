import { GraphQLEnumType, GraphQLID } from "graphql";


export const PostArgs = {
    postId: { type: GraphQLID },
    action: {
        type: new GraphQLEnumType({
            name: "action",
            values: {
                like: { value: "like" },
                unlike: { value: "unlike" },
            }
        }
        )
    }
}
