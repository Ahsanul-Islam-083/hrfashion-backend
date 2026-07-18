import pdf from "pdf-parse";

export async function extractTextFromPdfUrl(url: string): Promise<string> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch PDF: ${response.statusText}`);
    }
    
    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    
    const data = await pdf(buffer);
    
    // Truncate to ~4000 characters to keep prompt sizes reasonable
    let text = data.text || "";
    if (text.length > 4000) {
      text = text.substring(0, 4000) + "... [truncated]";
    }
    
    return text;
  } catch (err) {
    console.error("Error extracting PDF text:", err);
    return "Could not extract text from the provided resume.";
  }
}
