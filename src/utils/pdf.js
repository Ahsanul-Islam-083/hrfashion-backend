import { extractText, getDocumentProxy } from "unpdf";
export async function extractTextFromPdfUrl(url) {
    const res = await fetch(url);
    const buffer = await res.arrayBuffer();
    const pdf = await getDocumentProxy(new Uint8Array(buffer));
    const { text } = await extractText(pdf, { mergePages: true });
    return text.slice(0, 4000);
}
//# sourceMappingURL=pdf.js.map