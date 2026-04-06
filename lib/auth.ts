import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import GoogleProvider from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import { compare } from "bcrypt";   
export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) token.id = user.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        (session.user as { id?: string }).id = token.id as string;
      }
      return session;
    },
  },
  providers: [
    
      GoogleProvider({
         clientId : process.env.GOOGLE_CLIENT_ID , 
         clientSecret : process.env.GOOGLE_CLIENT_SECRET! ,
      }),
      Credentials({
        name:"Credentials",
        credentials:{
          email:{label:"Email",type:"email"},
          password: { label: "Password", type: "password" },
        },
        async authorize(credentials){
          const email = credentials?.email;
          const password = credentials?.password;

          if (typeof email !== "string" || typeof password !== "string") {
          return null;
          }

          const user = await prisma.user.findUnique({
            where:{
              email
            },
          })

          if (!user || !user.password) {
          return null;
          }
         
          const isValidPassword = await compare(password, user.password);
          if (!isValidPassword) {
          return null;
          }

          return { id: user.id, email: user.email, name: user.name };
        }
      })
    
  ],
});
