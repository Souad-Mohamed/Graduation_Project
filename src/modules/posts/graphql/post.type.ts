import { GraphQLID, GraphQLList, GraphQLNonNull, GraphQLObjectType, GraphQLString } from "graphql";





export const PostType= new GraphQLObjectType({
    name:"Post",
    fields:{
      content:{type:GraphQLString},
      attachments:{type:new GraphQLList(GraphQLString)},
      assetFolderId:{type:GraphQLString},
      tags:{type:new GraphQLList(GraphQLID)},
      likes:{type:new GraphQLList(GraphQLID)},
      createdBy:{type:GraphQLID},
      
    }
})
