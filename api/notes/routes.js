const routes = (handler) => [
  {
    method: 'POST',
    path: '/api/notes',
    handler: handler.createNoteHandler,
    options: {
      auth: { strategy: 'jwt'},
      payload: {
        maxBytes: 10485760, // 10mb
        output: 'stream',
        parse: true,
        multipart: true,
        allow: ["application/json", "multipart/form-data"],
      },
    }
  },
  {
    method: 'GET',
    path: '/api/notes/{id}',
    handler: handler.getNoteByIdHandler,
    options: {
      auth: false,
    }
  },
  {
    method: 'GET',
    path: '/api/history',
    handler: handler.getNotesHistory,
    options: {
      auth: 'jwt',
    }
  }
]

export default routes;