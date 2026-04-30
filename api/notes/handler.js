import path from "path";
import fs from "fs";
import * as auth from "../../utils/auth.js";
import crypto from 'crypto';
import { bufferToText, streamToBuffer } from "../../utils/extract.js";
import SupabaseService from "../../utils/supabase.js";
import Boom from '@hapi/boom';
import { generateQuizAndFlashcard } from "../../utils/openai.js";
// import { getUserByEmail } from "../../utils/db.js";


const UPLOAD_DIR = path.resolve("uploads");
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR);
}

class NotesHandler {
  constructor() {
    this._supabase = new SupabaseService();
  }

  createNoteHandler = async (request, h) => {
    try {
      const payload = request.payload;
      const row = request.auth.credentials;

      if (!row) {
        return Boom.unauthorized('Invalid credentials');
      }
      // const user = await this._supabase.getUserByEmail(row.email);
      console.log(row);
      const note = {
        id: crypto.randomUUID(),
        user_id: row.sub,
        type: payload.type,
        content: payload.content,
        youtube_link: payload.youtubeLink,
        filename: null,
        bahasa: payload.bahasa || "id",
        style_bahasa: payload.styleBahasa || "santai",
        created_at: new Date().toISOString(),
      };

      if (payload.file) {
        const fileStream = payload.file;
        const ext = path.extname(fileStream.hapi.filename);
        const filename = `${note.id}${ext}`;
        const buffer = await streamToBuffer(fileStream);
        const extractedText = await bufferToText(
          buffer,
          fileStream.hapi.filename,
          fileStream.hapi.headers['content-type']
        );
        note.content = extractedText;
        note.filename = filename;
      }

      console.log("Log create");
      const { flashcards, quiz, title } = await generateQuizAndFlashcard(note.content);
      console.log("Title: ", title);
      note.title = title || "Test";
      await this._supabase.createFlashcard({ "id": note.id, 'flashcards': flashcards });
      await this._supabase.createQuiz({ "id": note.id, "quizs": quiz });
      await this._supabase.addNotes(note);


      return h.response({
        status: "success",
        message: "Note create successfully",
        data: {
          noteId: note.id,
        }
      }).code(201)
    } catch (error) {
      return h.response({
        status: "fail",
        message: "Failled to create note",
      }).code(500);
    }
  }

  getNoteByIdHandler = async (request, h) => {
    const { id } = request.params;
    const note = await this._supabase.getNoteById(id);
    return { notes: note };
  }

  getNotesHistory = async (request, h) => {
    const row = request.auth.credentials;
    const user_id = row.sub;
    const history = await this._supabase.getHistoryByUserId(user_id);
    return history;
  }
}

export default NotesHandler;