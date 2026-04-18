// helper module for upload thing 
//upload rules + auth gurd + DB save logic 

import { prisma } from "@/lib/prisma"; 
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import {extractTextFromPdf} from "@/lib/extract-text"
import { getToken } from "next-auth/jwt";
const f = createUploadthing();



// FileRouter for your app, can contain multiple FileRoutes
export const ourFileRouter = {
  // Define as many FileRoutes as you like, each with a unique routeSlug
  resumeUploader: f({
    pdf: {
      
      maxFileSize: "4MB",
      maxFileCount: 1,
    },
  })
    // Set permissions and file types for this FileRoute
    .middleware(async ({ req }) => {
      const secret = process.env.NEXTAUTH_SECRET;
      if (!secret) {
        throw new UploadThingError("Server auth is not configured");
      }

      // This code runs on your server before upload.
      // Use request-based token extraction so auth works inside UploadThing middleware.
      const token = await getToken({
        req: req as never,
        secret,
      });

      const userId =
        typeof token?.id === "string"
          ? token.id
          : typeof token?.sub === "string"
            ? token.sub
            : null;

      if (!userId) {
        throw new UploadThingError("Unauthorized");
      }

      // Whatever is returned here is accessible in onUploadComplete as `metadata`.
      return { userId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      const normalizedFileName = file.name.toLowerCase().trim();
      const hasPdfExtension = normalizedFileName.endsWith(".pdf");
      if(!hasPdfExtension)
      {
        throw new UploadThingError("Only PDF files are allowed");
      }
      try {

        const resumeRecord = await prisma.resume.create({
          data: {
            userId: metadata.userId,
            fileName: file.name,
            fileUrl: file.ufsUrl,
            rawText: "",
          },
        });

        let extractionStatus: "success" | "failed" = "success";
        try {
          console.log("file is going to be  extracted");
          const extractedText = await extractTextFromPdf(resumeRecord.fileUrl);
          console.log("file is extracted of length: ",extractedText.length); 
            await prisma.resume.update({
              where:{ id:resumeRecord.id},
              data:{rawText:extractedText},
            });
            console.log("prsima update");
            
        } catch (error) {
          extractionStatus = "failed";
          console.error("Failed to extract/update resume text", error);
        }
        
        // Returned data is available in onClientUploadComplete on the client.
        return {
          uploadedBy: metadata.userId,
          resumeId: resumeRecord.id,
          fileUrl: resumeRecord.fileUrl,
          extractionStatus,
        };
      } catch (error) {
        console.error("Failed to save uploaded resume", error);
        throw new UploadThingError("Could not save resume record");
      }
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
