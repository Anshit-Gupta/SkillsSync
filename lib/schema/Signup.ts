import { z} from "zod";

export const signupSchema=z.object({
    name: z.string().min(2),
    email:z.email({message:"please enter a valid email address"}),
    password : z.string().min(6,{message:"Password must be of atleast  6 character long "}),
});