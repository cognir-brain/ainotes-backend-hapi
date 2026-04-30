// utils/extract.js
import path from "path";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
import mammoth from "mammoth";

/**
 * Stream → Buffer
 */
// export async function streamToBuffer(stream) {
//   const chunks = [];
//   for await (const chunk of stream) {
//     chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
//   }
//   return Buffer.concat(chunks);
// }

export async function streamToBuffer(stream) {
  const chunks = [];

  for await (const chunk of stream) {
    chunks.push(chunk);
  }

  return Buffer.concat(chunks);
};

/**
 * Extract PDF text (Node.js safe)
 */
async function extractPdfText(buffer) {
  // 🔥 FIX PENTING
  const uint8Array = new Uint8Array(buffer);

  const pdf = await pdfjsLib.getDocument({
    data: uint8Array,
  }).promise;

  let text = "";

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((item) => item.str).join(" ") + "\n\n";
  }

  return text.trim();
}


/**
 * Buffer → Text
 */
export async function bufferToText(buffer, filename = "", contentType = "") {
  const ext = path.extname(filename).toLowerCase();

  if (ext === ".pdf" || contentType.includes("pdf")) {
    return extractPdfText(buffer);
  }

  if (
    ext === ".docx" ||
    contentType.includes("wordprocessingml") ||
    contentType.includes("msword")
  ) {
    const res = await mammoth.extractRawText({ buffer });
    return res.value || "";
  }

  if (ext === ".txt" || contentType.startsWith("text/")) {
    return buffer.toString("utf8");
  }

  throw new Error("Unsupported file type");
}

/**
 * Hapi helper
 */
export async function extractFromStream(stream, meta = {}) {
  const buffer = await streamToBuffer(stream);
  return bufferToText(buffer, meta.filename, meta.contentType);
}
