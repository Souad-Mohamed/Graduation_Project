import { EventEmitter } from "events";
import { generateOTP, sendEmail } from "../service/sendEmail";
import { emailTemplate } from "../service/email.template";
import { deleteFile, getFile } from "./s3.config";
import { userRepository } from "../DB/repositories/user.repository";
import userModel from "../DB/models/user.model";

const _userModel = new userRepository(userModel)

export const eventEmitter = new EventEmitter()

eventEmitter.on("confirmEmail", async (data) => {
    const { email,otp } = data
    await sendEmail({ to: email, subject: "Confirm Email", html: emailTemplate(otp as unknown as string, "Email Confirmation") })

})

eventEmitter.on("ForgetPassword", async (data) => {
    const { email,otp } = data
    await sendEmail({to:email,subject:"forget password",html:`<h1>${otp}</h1>`})

})

eventEmitter.on("uploadProfileImage",async(data)=>{
    const {userId,oldKey,key,expiresIn}=data
    const _userModel=new userRepository(userModel)
    setTimeout(async() => {
   try {
    await getFile({
        Key:key
      })
      await _userModel.findOneAndUpdate({_id:userId},{$unset:{temporaryProfileImage:""}})  
      if(oldKey){
        await deleteFile({Key:oldKey})
      }
   } catch (error:any) {
    console.log({error});
    if(error?.code=="NoSuchKey"){
        if(!oldKey){
          await _userModel.findOneAndUpdate({_id:userId},{$unset:{profileImage:""}})  
        }
        await _userModel.findOneAndUpdate({_id:userId},{$set:{profileImage:oldKey},$unset:{temporaryProfileImage:""}})  
    }
   }  
    }, expiresIn*1000);
})


eventEmitter.on("notify tag",async(data)=>{
    const {postId,taggedUsers}=data
   
    for (const user of taggedUsers) {
      await sendEmail({to:user.email,subject:` tagged by ${user.fName}`, html:`<h1>tagged you at post ${postId}</h1>` })
    }
})