
const routes = (handler) => [
  {
    method: 'GET',
    path: '/api/user/profile',
    options: { auth: 'jwt' },
    handler: handler.getProfileHandler
  },
];

export default routes;