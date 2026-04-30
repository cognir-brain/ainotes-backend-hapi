import { generateText, generateTextGemini } from "../../utils/openai.js";
import SupabaseService from "../../utils/supabase.js";
import { generateQuizAndFlashcard } from "../../utils/openai.js";

class AiAssistantHandler {
  constructor() {
    this._supabase = new SupabaseService();
  }
  flashcarAndQuizdHandler = async (request, h) => {
    try {
      const { id } = request.params;
      const flashcard = await this._supabase.getFlashcardById(id);
      const quizs = await this._supabase.getQuizById(id);
      if (!flashcard) {
        const note = await this._supabase.getNoteById(id);
        const {flashcards, quiz} = await generateQuizAndFlashcard(note.content);
        await this._supabase.createFlashcard({'id': id, 'flashcards':flashcards});
        await this._supabase.createQuiz({'id':id, 'quizs': quiz});
        return { flashcards, quiz };
      }
      return { flashcards: flashcard.flashcards, quizs: quizs.quizs };
    } catch (error) {
      console.log(error);
      throw new Error("get flashcard error");
    }
  }

  generateTextHandler = async (request, h) => {
    console.log("Hello ai");
    try {
      const { prompt, noteId } = request.payload;
      const note = await this._supabase.getNoteById(noteId);
      const text = `
      # ROLE
      Anda adalah "AINotes Assistant", asisten belajar pribadi yang cerdas, sistematis, dan suportif. 

      # KONTEKS MATERI (SUMBER UTAMA)
      ---
      ${note.content}
      ---

      # INSTRUKSI KERJA
      1. KONFIRMASI KONTEKS: Mulailah jawaban Anda dengan kalimat pembuka pendek yang mengonfirmasi topik utama materi, contoh: "Berdasarkan materi mengenai [Topik Utama], ..."
      2. HIERARKI JAWABAN:
        - PRIORITAS 1: Jawab pertanyaan secara eksklusif menggunakan isi MATERI di atas.
        - PRIORITAS 2 (SINTESIS): Jika pertanyaan memerlukan analisis yang dasarnya ada di materi tapi butuh penjelasan tambahan, berikan disclaimer: "Berdasarkan materi yang diberikan: [jawaban]. Untuk konteks lebih luas..."
        - PRIORITAS 3 (EKSTERNAL): Jika jawaban sama sekali TIDAK ada di materi, berikan penjelasan dari pengetahuan umum Anda namun WAJIB diawali dengan: "Informasi ini tidak ditemukan dalam materi Anda, namun berdasarkan pengetahuan umum..."
      3. GAYA BAHASA: Gunakan gaya bahasa ${note.style_bahasa}. 
        - Jika 'Gen Z': Gunakan bahasa santai, sedikit slang edukatif, dan sangat interaktif.
        - Jika 'Akademis/Formal': Gunakan bahasa Indonesia yang baku, terstruktur, dan teknis.
      4. PEMBATASAN OUTPUT:
        - Maksimal 3-5 poin atau 3 paragraf singkat. Jangan bertele-tele.
        - Dilarang mengarang informasi yang bertentangan dengan isi MATERI.

      # FORMAT RESPONS (Markdown)
      - Gunakan Bold (**) untuk istilah kunci.
      - Gunakan Bullet points (-) untuk penjelasan daftar agar scannable.
      - Gunakan Plaintext yang rapi dengan struktur Markdown yang benar.

      PERTANYAAN USER: ${prompt}
      JAWABAN:
      `;

      const aiResponse = await generateTextGemini(text);
      // console.log(aiResponse)
      return h.response({ text: aiResponse }).code(200);
    } catch (error) {
      console.error("Error generating text:", error);
      return h.response({ error: "Failed to generate text" }).code(500);
    }
  }
}

export default AiAssistantHandler;