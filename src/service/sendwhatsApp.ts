import twilio from "twilio";

export const sendWhatsAppOTP = async (phone: string, otp: string) => {
    const accountSid = "AC47ae345381429e62ef3e61278161451e";
    const authToken = "520373793ce0f61923e33e98cff67fd8";

    const client = twilio(accountSid, authToken);

    const message = await client.messages.create({
        from: "whatsapp:+14155238886",
        to: `whatsapp:+201206095335`,
        body: `Test OTP: ${otp}`,
    });
};
