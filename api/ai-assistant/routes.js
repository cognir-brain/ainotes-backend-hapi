
const routes = (handler) => [
  {
    method: 'POST',
    path: '/api/chat',
    handler: handler.generateTextHandler,
    options: { auth: false },
  },
  {
    method: 'GET',
    path: '/api/flashcard-and-quiz/{id}',
    handler: handler.flashcarAndQuizdHandler,
    options: { auth: false },
  },
]

export default routes;