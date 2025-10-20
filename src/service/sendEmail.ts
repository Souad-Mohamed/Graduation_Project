
import nodemailer from 'nodemailer';
import Mail from 'nodemailer/lib/mailer';


export const sendEmail = async ( mailOptions:Mail.Options ) => {
    const transporter = nodemailer.createTransport({
        port: 465,
        secure: true,
        service: "gmail",
        auth: {
            user: process.env.EMAIL,
            pass: process.env.PASSWORD,
        },
    });

    const info = await transporter.sendMail({
        from: `"Social App" <${process.env.EMAIL}>`,
        ...mailOptions
        // to: to || process.env.TEST_EMAIL,
        // subject: subject || "Hello 👻",
        // text: "Hello world?",
        // html: html || "<b>Hello world?</b>",
        // attachments: attachments || [
        //     {
        //         filename: "index.html",
        //         path: "./index.html"
        //     }
        // ]

    })
   console.log("Message sent:", info.messageId);
}


export const generateOTP= async ()=>{
    return Math.floor(Math.random()*(999999-100000+1)+100000)
}