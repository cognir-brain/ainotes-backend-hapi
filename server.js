// server.js
import 'dotenv/config';
import Hapi from '@hapi/hapi';
import Bell from '@hapi/bell';
import HapiAuthJwt2 from 'hapi-auth-jwt2';

// Plugin
import authPlugin from './api/auth/index.js';
import notesPlugin from './api/notes/index.js';
import aiAssistantPlugin from './api/ai-assistant/index.js';
import usersPlugin from './api/users/index.js';

// import registerAuthRoutes from './routes/authRoutes.js';
import registerUserRoutes from './routes/userRoutes.js';
import * as db from './utils/db.js';
import SupabaseService from './utils/supabase.js';

const supabase = new SupabaseService();

const init = async () => {
  const server = Hapi.server({
    port: process.env.PORT || 3000,
    host: 'localhost',
    routes: {
      cors: {
        origin: ['https://cognir-ainotes-prod.vercel.app', 'http://localhost:5173'],
        credentials: true
      }
    },
    // debug: {
    //   request: ['error'],
    //   log: ['error']
    // }
  });

  // cookie config for refresh token
  server.state('refresh_token', {
    ttl: null,
    isHttpOnly: true,
    isSecure: process.env.NODE_ENV === 'production',
    isSameSite: 'Lax',
    path: '/'
  });

  await server.register([Bell, HapiAuthJwt2]);

  // JWT strategy
  server.auth.strategy('jwt', 'jwt', {
    key: process.env.JWT_SECRET || 'dev_secret',
    validate: async (decoded, request, h) => {
      // const user = db.getUserById(decoded.sub);
      const user = await supabase.getUserById(decoded.sub);
      if (!user) return { isValid: false };
      const creds = {
        sub: user.id,
        email: user.email,
        role: ['user']
      };
      return { isValid: true, credentials: creds };
    },
    verifyOptions: { algorithms: ['HS256'] }
  });

  // Bell (Google) strategy
  server.auth.strategy('google', 'bell', {
    provider: 'google',
    password: process.env.BELL_COOKIE_PASSWORD || 'cookie_password_dev_at_least_32_chars_please',
    isSecure: process.env.NODE_ENV === 'production',
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    location: process.env.PUBLIC_URL,
  });

  // default auth strategy for protected routes
  server.auth.default('jwt');

  // Plugin
  await server.register([
    { plugin: authPlugin, options: {} },
    { plugin: notesPlugin, options: {} },
    { plugin: aiAssistantPlugin, options: {} },
    { plugin: usersPlugin, options: {} },
  ]);
  server.events.on('response', (request) => {
    console.log(request.response);
  });

  await server.start();
  console.log(`Server running at: ${server.info.uri}`);
};

process.on('unhandledRejection', (err) => {
  console.error(err);
  process.exit(1);
});

init();
