import * as db from '../../utils/db.js';
import Boom from '@hapi/boom';
import SupabaseService from '../../utils/supabase.js';

class UsersHandler {
  constructor(){
    this._supabase = new SupabaseService();
  }
  getProfileHandler = async (request, h) => {
    const creds = request.auth.credentials;
    // const user = db.getUserById(creds.sub);
    const user = await this._supabase.getUserById(creds.sub);
    if (!user) return Boom.notFound('User not found');
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      avatar: user.avatar
    }
  }
};

export default UsersHandler;