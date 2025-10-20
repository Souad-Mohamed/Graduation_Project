import z from "zod";

export const sendMessageSchema = z.strictObject({
  content: z.string().min(1, "Content is required and must be at least 1 character long").max(1000),
  sendTo: z.string().min(1, "sendTo (user id) is required"),

});

export const createGroupChatSchema={
  body:z.strictObject({
    group:z.string().min(1,"group name is required"),
    participants:z.array(z.string().min(1,"participant id is required"))
  }).required().refine((data) => {
            return data.participants.every((item) => {
                return new Set(data.participants).size === data.participants.length
            })
        }, { message: "duplicate participant id" }).optional(),
}