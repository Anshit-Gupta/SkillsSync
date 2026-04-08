import { signupSchema } from "@/lib/schema/Signup";
import bcrypt from "bcrypt";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";


export async function POST (request : Request) {
    

    
    try {
      const body = await request.json();
      const credentials = signupSchema.safeParse(body);

      if(!credentials.success) 
      {
         return NextResponse.json({error:credentials.error.flatten()},{status:400 })
      }
       //check if email already exists
    
      const emailExist = await prisma.user.findUnique({
        where:{
            email:credentials.data.email
        }
    })
    if(emailExist)return  NextResponse.json({error:"user with this email already exists, Sign-in instead "},{status:409});
    //hash password 
        const hashedPassword= await bcrypt.hash( credentials.data.password , 12)
    
    //create user in db 
    await prisma.user.create({
        data:{
            name:credentials.data.name,
            email:credentials.data.email,
            password:hashedPassword
        }
    });

    return NextResponse.json({success:"Account created sucesfully"},{status:201});
    } catch (error) {
        console.log(error);
        return NextResponse.json({error:"Somehthing went wrong"},{status:500});
    }
    


}