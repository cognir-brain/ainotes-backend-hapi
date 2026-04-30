import Boom from '@hapi/boom';
import * as db from '../../utils/db.js';
import * as auth from '../../utils/auth.js';
import SupabaseService from '../../utils/supabase.js';

class AuthHandler{
  constructor() {
    this._supabaseDB = new SupabaseService();
  }
  registerHandler = async (request, h) => {
    const { email, password, name, avatar } = request.payload;

    if (db.getUserByEmail(email)) {
      return Boom.conflict('Email already registered');
    }

    const passwordHash = await auth.hashPassword(password);

    const user = db.createUser({
      email,
      passwordHash,
      name,
      avatar: avatar || 'default',
      role: ['user']
    });

    return h.response({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar
      }
    }).code(201);
  }

  loginHandler = async (request, h) => {
    const { email, password } = request.payload;

    const user = db.getUserByEmail(email);
    if (!user) return Boom.unauthorized('Invalid credentials');

    const ok = await auth.comparePassword(password, user.password_hash);
    if (!ok) return Boom.unauthorized('Invalid credentials');

    const accessToken = auth.signAccessToken(user);
    const { token: refreshToken, expiresAt } = auth.storeRefreshTokenForUser(user.id);
    
    h.state('refresh_token', refreshToken, {
      ttl: expiresAt * 1000 - Date.now(),
      isHttpOnly: true,
      isSecure: process.env.NODE_ENV === 'production',
      isSameSite: 'Lax',
      path: '/'
    });

    return {
      accessToken,
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || '15m',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        avatar: user.avatar,
        role: user.role
      }
    };
  }

  loginGoogleHandler = async (request, h) => {
    const profile = request.auth.credentials?.profile;
    if (!profile) return Boom.unauthorized('No profile from Google');

    const googleId = profile.id;

    const email = Array.isArray(profile.email) ? profile.email[0]?.value : profile.email;
    const name = profile.displayName || `${profile.name?.givenName || ''} ${profile.name?.familyName || ''}`.trim();

    const avatar = profile.raw?.picture || profile.picture || 'default';

    // let user = db.getUserByGoogleId(googleId);
    const userData = {
      name: profile.displayName,
      email: profile.email,
      avatar: profile.raw.picture,
      provider: "google",
      provider_id: profile.id,
      role: ["user"]
    }
    let user = await this._supabaseDB.getUserByEmail(userData);

    // if (!user & email) {
    //   user = db.getUserByEmail(email);
    // }

    if (!user) {
      // user = db.createUser({
      //   email: email || `google_${googleId}@noemail`,
      //   name,
      //   googleId,
      //   avatar,
      //   roles: ['user']
      // });
      user = await this._supabaseDB.addUser(userData);
    } 
    // else {
    //   if (!user.google_id) {
    //     db.updateUserGoogleId(user.id, googleId);
    //   }

    //   if (!user.avatar && avatar) {
    //     db.updateUserAvatar(user.id, avatar);
    //   }
    // }
    
    const accessToken = auth.signAccessToken(user);

    const { token: refreshToken, expiresAt } = await auth.storeRefreshTokenForUser(user.id);
    h.state('refresh_token', refreshToken, {
      ttl: Math.max(0, expiresAt * 1000 - Date.now()),
      isHttpOnly: true,
      isSecure: process.env.NODE_ENV === 'production',
      isSameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
      path: '/'
    });

    return h.redirect(
      `${process.env.FRONTEND_URL}/auth/success?access_token=${accessToken}`
    );
  }

  refreshTokenHandler = async (request, h) => {
  try {

    const refreshToken = request.state?.refresh_token;
    if (!refreshToken) {
      return Boom.unauthorized('No refresh token');
    }

    const row = await this._supabaseDB.getRefreshToken(refreshToken);

    if (!row || row.revoked) {
      return Boom.unauthorized('Invalid refresh token');
    }

    const now = Math.floor(Date.now() / 1000);
    if (row.expires_at < now) {
      return Boom.unauthorized('Refresh token expired');
    }

    const user = await this._supabaseDB.getUserById(row.user_id);

    if (!user) {
      return Boom.unauthorized('User not found');
    }

    const accessToken = auth.signAccessToken(user);

    return {
      accessToken,
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || '15m',
      user
    };

  } catch (err) {
    console.error("REFRESH ERROR:", err);
    return h.response({ error: err.message }).code(500);
  }
};


  logoutHandler = async (request, h) => {
    const refreshToken = request.state?.refresh_token;
    // const row = db.getRefreshToken(refreshToken);
    // const user = db.getUserById(row.user_id);

    if (refreshToken) {
      db.revokeRefreshToken(refreshToken);
    }

    h.unstate('refresh_token');
    // await this._supabaseDB.deleteUser(user);
    return { ok: true };
  }
};

export default AuthHandler;
