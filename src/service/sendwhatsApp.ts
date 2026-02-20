import twilio from "twilio";

export const sendWhatsAppOTP = async (phone: string, otp: string) => {
    const accountSid = "AC47ae345381429e62ef3e61278161451e";
    const authToken = "10e630019495af99c29274e289da60fc";

    const client = twilio(accountSid, authToken);

    const message = await client.messages.create({
        from: "whatsapp:+14155238886",
        to: `whatsapp:+201206095335`,
        body: `Test OTP: ${otp}`,
    });
};
