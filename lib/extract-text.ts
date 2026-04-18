//helper to extract text from pdf 

import pdfParse from "pdf-parse/lib/pdf-parse.js";

export async function extractTextFromPdf(fileUrl:string):Promise<string> {
    //Promise<string> means function returns text later, not immediately , but why do we need it ?
    // as func is async , async func always return a promis , it means "later i will give you string"
    // without promis , ts would thibk the result is immediate , which is worng 
    
    const response = await fetch(fileUrl);
    //why fetch? uploaded file is url , to parse it we need to fownload it , for that we are using fetch 

    if(!response.ok)
    {
        throw new Error("Failed to fetch uploaded pdf");
    }
    const arrayBuffer = await response.arrayBuffer();
    //arrayBuffer is raw binary data format (bytes) from the downloaded file.
    //PDF is not plain text; it is binary.
    const buffer = Buffer.from(arrayBuffer);
    //Buffer is Node.js binary container.
    
    const parsed = await pdfParse(buffer); //so here we are getting the text 
    
    const text = parsed.text.trim(); // here we remove the extra spaces 

    if(!text)
    {
        throw new Error("PDF has no extractable text");
    }

    return text;

}

// Download PDF from URL.
// Convert to binary format parser understands.
// Parse binary and extract text.
// Validate text is not empty.
// Return usable plain text.