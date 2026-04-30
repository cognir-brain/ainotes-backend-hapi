import Joi from 'joi';

const routes = (handler) => [
  {
    method: 'POST',
    path: '/api/auth/register',
    handler: handler.registerHandler,
    options: {
      auth: false,
      validate: {
        payload: Joi.object({
          email: Joi.string().email().required(),
          password: Joi.string().min(6).required(),
          name: Joi.string().required(),
          avatar: Joi.string().uri().optional()
        })
      }
    },
  },
  {
    method: 'POST',
    path: '/api/auth/login',
    handler: handler.loginHandler,
    options: {
      auth: false,
      validate: {
        payload: Joi.object({
          email: Joi.string().email().required(),
          password: Joi.string().required()
        })
      }
    },
  },
  {
    method: ['GET', 'POST'],
    path: '/api/auth/google',
    handler: handler.loginGoogleHandler,
    options: { auth: 'google' },
  },
  {
    method: 'POST',
    path: '/api/auth/refresh',
    handler: handler.refreshTokenHandler,
    options: { auth: false },
  },
  {
    method: 'POST',
    path: '/api/auth/logout',
    handler: handler.logoutHandler,
    options: { auth: false },
  }
]

export default routes;