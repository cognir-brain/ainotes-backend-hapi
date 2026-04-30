// // routes/authRoutes.js
// import Boom from '@hapi/boom';
// import Joi from 'joi';
// import * as db from '../utils/db.js';
// import * as auth from '../utils/auth.js';
// import dotenv from 'dotenv';
// dotenv.config();

// const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// export default function registerAuthRoutes(server) {

//   // =========================
//   // REGISTER (LOCAL)
//   // =========================
//   server.route({
//     method: 'POST',
//     path: '/api/auth/register',
//     options: {
//       auth: false,
//       validate: {
//         payload: Joi.object({
//           email: Joi.string().email().required(),
//           password: Joi.string().min(6).required(),
//           name: Joi.string().optional(),
//           avatar: Joi.string().uri().optional() // avatar URL optional
//         })
//       }
//     },
//     handler: async (request, h) => {
//       const { email, password, name, avatar } = request.payload;

//       if (db.getUserByEmail(email)) {
//         return Boom.conflict('Email already registered');
//       }

//       const passwordHash = await auth.hashPassword(password);

//       const user = db.createUser({
//         email,
//         passwordHash,
//         name,
//         avatar: avatar || null,
//         roles: ['user']
//       });

//       return h.response({
//         user: {
//           id: user.id,
//           email: user.email,
//           name: user.name,
//           avatar: user.avatar
//         }
//       }).code(201);
//     }
//   });

//   // =========================
//   // LOGIN (LOCAL)
//   // =========================
//   server.route({
//     method: 'POST',
//     path: '/api/auth/login',
//     options: {
//       auth: false,
//       validate: {
//         payload: Joi.object({
//           email: Joi.string().email().required(),
//           password: Joi.string().required()
//         })
//       }
//     },
//     handler: async (request, h) => {
//       const { email, password } = request.payload;

//       const user = db.getUserByEmail(email);
//       if (!user) return Boom.unauthorized('Invalid credentials');

//       const ok = await auth.comparePassword(password, user.password_hash);
//       if (!ok) return Boom.unauthorized('Invalid credentials');

//       const accessToken = auth.signAccessToken(user);
//       const { token: refreshToken, expiresAt } =
//         auth.storeRefreshTokenForUser(user.id);

//       h.state('refresh_token', refreshToken, {
//         ttl: expiresAt * 1000 - Date.now(),
//         isHttpOnly: true,
//         isSecure: process.env.NODE_ENV === 'production',
//         isSameSite: 'Lax',
//         path: '/'
//       });

//       return {
//         accessToken,
//         expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || '15m',
//         user: {
//           id: user.id,
//           email: user.email,
//           name: user.name,
//           avatar: user.avatar,
//           roles: user.roles
//         }
//       };
//     }
//   });

//   // =========================
//   // GOOGLE LOGIN (BELL)
//   // =========================
//   server.route({
//     method: ['GET', 'POST'],
//     path: '/api/auth/google',
//     options: { auth: 'google' },
//     handler: async (request, h) => {

//       const profile = request.auth.credentials?.profile;
//       if (!profile) {
//         return Boom.unauthorized('No profile from Google');
//       }
//       console.log(profile);

//       const googleId = profile.id;

//       const email = Array.isArray(profile.email)
//         ? profile.email[0]?.value
//         : profile.email;

//       const name =
//         profile.displayName ||
//         `${profile.name?.givenName || ''} ${profile.name?.familyName || ''}`.trim();

//       // Ambil avatar dari Google
//       const avatar =
//         profile.raw?.picture ||
//         profile.picture ||
//         null;

//       console.log('avatar',avatar);

//       let user = db.getUserByGoogleId(googleId);

//       if (!user && email) {
//         user = db.getUserByEmail(email);
//       }

//       if (!user) {
//         user = db.createUser({
//           email: email || `google_${googleId}@noemail`,
//           name,
//           googleId,
//           avatar,
//           roles: ['user']
//         });
//       } else {
//         if (!user.google_id) {
//           db.updateUserGoogleId(user.id, googleId);
//         }

//         // Update avatar jika kosong
//         if (!user.avatar && avatar) {
//           db.updateUserAvatar(user.id, avatar);
//         }
//       }

//       const accessToken = auth.signAccessToken(user);
//       const { token: refreshToken, expiresAt } =
//         auth.storeRefreshTokenForUser(user.id);

//       h.state('refresh_token', refreshToken, {
//         ttl: expiresAt * 1000 - Date.now(),
//         isHttpOnly: true,
//         isSecure: process.env.NODE_ENV === 'production',
//         isSameSite: 'Lax',
//         path: '/'
//       });

//       return h.redirect(`${FRONTEND_URL}/auth/success`);
//     }
//   });

//   // =========================
//   // REFRESH TOKEN
//   // =========================
//   server.route({
//     method: 'POST',
//     path: '/api/auth/refresh',
//     options: { auth: false },
//     handler: async (request, h) => {

//       const refreshToken = request.state?.refresh_token;
//       if (!refreshToken) return Boom.unauthorized('No refresh token');

//       const row = db.getRefreshToken(refreshToken);
//       if (!row || row.revoked) {
//         return Boom.unauthorized('Invalid refresh token');
//       }

//       const now = Math.floor(Date.now() / 1000);
//       if (row.expires_at < now) {
//         return Boom.unauthorized('Refresh token expired');
//       }

//       const user = db.getUserById(row.user_id);
//       if (!user) return Boom.unauthorized('User not found');

//       const accessToken = auth.signAccessToken(user);

//       return {
//         accessToken,
//         expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || '15m',
//         user: {
//           id: user.id,
//           email: user.email,
//           name: user.name,
//           avatar: user.avatar,
//           roles: user.roles
//         }
//       };
//     }
//   });

//   // =========================
//   // LOGOUT
//   // =========================
//   server.route({
//     method: 'POST',
//     path: '/api/auth/logout',
//     options: { auth: false },
//     handler: async (request, h) => {

//       const refreshToken = request.state?.refresh_token;

//       if (refreshToken) {
//         db.revokeRefreshToken(refreshToken);
//       }

//       h.unstate('refresh_token');

//       return { ok: true };
//     }
//   });
// }
