import path, { resolve } from 'path'
import { config } from 'dotenv'
config({ path: resolve("./config/.env") })
import express, { Request, Response, NextFunction } from "express"
import cors from "cors"
import helmet from "helmet"
import { rateLimit } from "express-rate-limit"
import AppError from './utils/classError'
import userRouter from './modules/users/user.controller'
import checkConnection from './DB/connectionDB'
import { createGetFilePresignedUrl, deleteFile, deleteFiles, getFile, listFiles } from './utils/s3.config'
import { promisify } from 'util'
import { pipeline } from 'stream'
import postRouter from './modules/posts/post.controller'
import { initializeGetway } from './modules/getway/geteway'
import chatRouter from './modules/chat/chat.controller'
import { createHandler } from 'graphql-http/lib/use/express'
import { schemaGQL } from './modules/graghql/schema.gql'
import { Authentication } from './middleware/authentication'
const app: express.Application = express()
const port = process.env.PORT

const limiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 10,
  message: {
    error: "Game Over 😝 "
  },
  statusCode: 429,
  legacyHeaders: false,
  skipSuccessfulRequests: true

})

const writePipeLine=promisify(pipeline)





const bootstrap = () => {

  app.use(express.json())
  
  const allowedOrigins = [ "http://localhost:4200",
    "http://localhost:3000",
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    "http://localhost:5173",
  null];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  }
}));

  app.use(helmet())
  app.use(limiter)



  
app.all("/graphql",createHandler({schema:schemaGQL,context:(req)=>({req})}))

  app.use("/users", userRouter)
  app.use("/posts", postRouter)
  app.use("/chat",chatRouter)
  // app.use("/comments",commentRouter)
  checkConnection()
  app.get("/", (req: Request, res: Response, next: NextFunction) => {
    res.status(200).json({
      message: "Welcome on my social media app..... 🙄👻"
    });
  });

  // app.get("/upload/lists",async(req:Request,res:Response,next:NextFunction)=>{
  //  const result = await deleteFolderByPrefix()
  //   return res.status(200).json({message:"success" ,result:resp})
  // })

  // app.get("/upload/delete",async(req:Request,res:Response,next:NextFunction)=>{
  //   // const {path}=req.params as unknown as {path:string[]}
  //   // const key=path.join("/") 
  
  //   const result= await deleteFiles({
  //     urls:[
  //       "Social Media App/user/68d080caa1e6a84b0525713f/3b9f18a0-658c-4c83-b96d-951c0b55d628_WhatsApp Image 2023-11-02 at 20.40.16_004924b2.jpg",
  //       "Social Media App/user/68d080caa1e6a84b0525713f/3368da70-ef89-41c8-ab4e-b2848f6a96b2_2694688abe5d9bdb9506ab4ab6221564.jpg"
  //     ],
  //   })
   
  //   return res.status(200).json({message:"success" ,result})
  // })

  // app.get("/upload/delete/*path",async(req:Request,res:Response,next:NextFunction)=>{
  //   const {path}=req.params as unknown as {path:string[]}
  //   const key=path.join("/") 
  
  //   const result= await deleteFile({
  //     Key:key,
  //   })
   
  //   return res.status(200).json({message:"success" ,result})
  // })



  // app.get("/upload/pre-signed/*path",async(req:Request,res:Response,next:NextFunction)=>{
  //   const {path}=req.params as unknown as {path:string[]}
  //   const {downloadName}=req.query as unknown as {downloadName:string}
  //   const key=path.join("/") 
  
  //   const url= await createGetFilePresignedUrl({
  //     Key:key,
  //     downloadName
  //   })
   
  //   return res.status(200).json({message:"success" ,url})
  // })

app.get("/upload/*path",async(req:Request,res:Response,next:NextFunction)=>{
  const {path}=req.params as unknown as {path:string[]}
  // const {downloadName}=req.query as unknown as {downloadName:string}
  const key=path.join("/") 
  const result=await getFile({
      	  Key:key
  })
  const stream=result.Body as  NodeJS.ReadableStream
  res.set("cross-origin-resource-policy","cross-origin")
  res.set("Content-Type", result?.ContentType || "application/octet-stream" )
    stream.pipe(res)
  // res.setHeader("Content-Type", result?.ContentType!)
  // if(downloadName){
  //   res.setHeader("Content-Disposition", `attachment; filename=${downloadName}`)
  // }
 
  // return res.status(200).json({message:"success" ,stream})
})
//____________________________________________________________-



  app.use('{/*demo}', (req: Request, res: Response, next: NextFunction) => {
    throw new AppError(`Url Not Found ${req.originalUrl} 😝`, 404);
  })

  app.use((err: AppError, req: Request, res: Response, next: NextFunction) => {
    return res.status(err.statusCode as unknown as number||500).json({ message: err.message, stack: err.stack, });
  })

   const server=app.listen(port, () => {
    console.log(`server is running on port ${port} 👻🔪`)
  })

 
 

  initializeGetway(server)

   
}

export default bootstrap