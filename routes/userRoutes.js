// routes/userRoutes.js
import * as db from '../utils/db.js';
import Boom from '@hapi/boom';

export default function registerUserRoutes(server) {
  server.route({
    method: 'GET',
    path: '/api/user/profile',
    options: { auth: 'jwt' },
    handler: async (request, h) => {
      const creds = request.auth.credentials;
      const user = db.getUserById(creds.sub);
      // console.log(user);
      if (!user) return Boom.notFound('User not found');
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: (user.role || '').split(',').filter(Boolean),
        avatar: (user.avatar || null)
      };
    }
  });

  server.route({
    method: 'GET',
    path: '/api/admin/stats',
    options: {
      auth: 'jwt',
      pre: [
        (request, h) => {
          const role = request.auth.credentials.role || [];
          if (!role.includes('admin')) {
            throw Boom.forbidden('admin only');
          }
          return h.continue;
        }
      ]
    },
    handler: async (request, h) => {
      // For demo, return simple stats
      return { usersCount: 0 };
    }
  });
}
