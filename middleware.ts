import { NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

const publicRoutes = ["/","/login","/register","/pricing"];
const protectedPrefixes = ["/dashboard","/analysis","/resume"];
const isPublicPath = (pathname:string )=>publicRoutes.includes(pathname);

const isProtectedPath = (pathname: string) =>protectedPrefixes.some((prefix) => pathname.startsWith(prefix));


export default async function middleware(req: Request & { nextUrl: URL }) {
    const pathname = req.nextUrl.pathname;  // current URL
    const token = await getToken({
      req: req as never,
      secret: process.env.NEXTAUTH_SECRET,
    });
    const isLoggedIn = !!token;

    if(isPublicPath(pathname)){
        return NextResponse.next();
    } 
    
    //Creates /login URL and adds callbackUrl so user can be sent back after login.
    if(isProtectedPath(pathname) && !isLoggedIn){
       const loginUrl = new URL("/login", req.nextUrl.origin);
       loginUrl.searchParams.set("callbackUrl", pathname);
       return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

//Controls where middleware runs
export const config = {
  matcher: [
    "/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|css|js|map)$).*)",
  ],
};




