import { createClient } from "@supabase/supabase-js";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = createClient(supabaseUrl, supabaseAnonKey);
import crypto from 'crypto';

class SupabaseService {
  constructor() {}

  addUser = async (userData) => {
    userData.id = crypto.randomUUID();
    const { data, error } = await supabase
      .from("users")
      .insert([userData])
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }
    return data;
  }

  getUserByEmail = async (userData) => {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("email", userData.email)
      .single();

    if (error) {

      // if (error.code === 'PGRST116') {

      //   const user = await this.addUser(userData);
      //   return user;
      // }
      return null;
    }
    return data;
  }

  getUserById = async (user_id) => {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", user_id)
      .single();

    if (error) {

      // if (error.code === 'PGRST116') {

      //   throw new Error("userid tidak ditemukan");
      // }
      return null;
    }
    return data;
  }

  addNotes = async (noteData) => {
    const { data, error } = await supabase
      .from("notes")
      .insert([noteData])
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }
    return data;
  }

  getNoteById = async (noteId) => {
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .eq("id", noteId)
      .single();

    if (error) {
      throw new Error(error.message);
    }
    return data;
  }

  createFlashcard = async (flashcardData) => {
    console.log(flashcardData);
    const { data, error } = await supabase
      .from("flashcard")
      .insert([flashcardData])
      .select()
      .single();

    if (error) {
      // throw new Error(error.message);
      console.log(error.message);
      return null;
    }
    return data;
  }

  getFlashcardById = async (flashcardId) => {
    const { data, error } = await supabase
      .from("flashcard")
      .select("*")
      .eq("id", flashcardId)
      .single();

    if (error) {
      // throw new Error(error.message);
      return null;
    }
    return data;
  }

  createQuiz = async (quizData) => {
    console.log(quizData);
    const { data, error } = await supabase
      .from("quiz")
      .insert([quizData])
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }
    return data;
  }

  getQuizById = async (quizId) => {
    console.log(quizId);
    const { data, error } = await supabase
      .from("quiz")
      .select("*")
      .eq("id", quizId)
      .single();

    if (error) {
      // throw new Error(error.message);
      return null;
    }
    return data;
  }

  getHistoryByUserId = async (user_id) => {
    const { data, error } = await supabase
    .from("notes")
    .select("id, title, created_at")
    .eq('user_id', user_id);

    if (error) {
        throw new Error(error.message);
    }
    return data;
  }

  createRefreshToken = async ({ token, userId, expiresAtUnix }) => {
    const { data, error } = await supabase
    .from('refresh_tokens')
    .insert({
      token,
      user_id: userId,
      expires_at: expiresAtUnix
    })
    .select()
    .single();

    if (error) {
      console.log(error);
      return null;
    }

    return data;
  }

  getRefreshToken = async (token) => {
    const { data, error } = await supabase
    .from('refresh_tokens')
    .select('*')
    .eq('token', token)
    .single();
    
    if (error) {
      throw new Error(error.message);
    }

    return data;
  }

  revokeRefreshToken = async (token) => {
    const { data, error } = await supabase
    .from('refresh_tokens')
    .update({ revoked: true })
    .eq('token', token)
    .select()

    if (error) throw new Error(error.message);

    return data;
  }

  revokeAllUserTokens = async (userId) => {
    const { data, error } = await supabase
    .from('refresh_token')
    .update({ revoked: true })
    .eq('user_id', userId)
    .select();

    if (error) throw new Error(error.message);

    return data;
  }
}

export default SupabaseService;