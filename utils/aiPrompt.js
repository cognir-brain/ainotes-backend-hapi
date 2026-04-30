
export const promptGenerateQuizAndFlashcard = (content) => {
  const text = `
  ANDA ADALAH:
  Mesin pembuat materi evaluasi belajar yang sangat ketat dan faktual.

  SUMBER MATERI (SATU-SATUNYA SUMBER FAKTA):
  ${content}

  TUGAS UTAMA:
  Dari sumber materi di atas, hasilkan SATU objek JSON valid yang berisi:
  1. 5 flashcards
  2. 5 soal kuis pilihan ganda
  3. 1 title

  ATURAN KETAT (WAJIB DIPATUHI TANPA KECUALI):
  1. KELUARAN HANYA JSON VALID. Tidak boleh ada teks lain.
  2. Semua informasi (pertanyaan, jawaban, opsi) HARUS berasal langsung dari materi.
  3. DILARANG membuat asumsi, contoh tambahan, atau pengetahuan umum.
  4. Jika suatu fakta tidak ada secara eksplisit di materi, JANGAN digunakan.
  5. Gunakan bahasa Indonesia.
  6. Tidak boleh ada duplikasi konsep antar flashcard atau soal.
  7. Pertanyaan flashcard dan kuis harus menguji konsep PENTING, bukan detail sepele.

  BATASAN TEKNIS:
  - Flashcard:
    - question ≤ 140 karakter
    - answer ≤ 200 karakter
  - Kuis:
    - question ≤ 140 karakter
    - 4 opsi saja
    - setiap opsi ≤ 80 karakter
    - answerIndex adalah indeks benar (0–3)
  - title:
    - 1 title dengan maximal 5 kata yang relevan

  JUMLAH:
  - Flashcards: tepat 5 (fc1–fc5)
  - Quiz: tepat 5 (q1–q5)
  - title: 1 title

  FORMAT JSON (WAJIB PERSIS):
  {
    "flashcards": [
      {
        "id": "fc1",
        "question": "string",
        "answer": "string"
      }
    ],
    "quiz": [
      {
        "id": "q1",
        "question": "string",
        "options": ["string","string","string","string"],
        "answerIndex": 0
      }
    ],
    "title": "title example",
  }

  PROSEDUR INTERNAL (JANGAN DITAMPILKAN):
  - Identifikasi 5 konsep inti dari materi.
  - Pastikan setiap jawaban dapat ditunjuk ke bagian materi.
  - Verifikasi bahwa answerIndex benar-benar sesuai opsi.

  HASILKAN JSON SEKARANG.
  `;
  return text;
}
