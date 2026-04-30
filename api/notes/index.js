import NotesHandler from "./handler.js";
import routes from "./routes.js";

const notesPlugin = {
  name: "notes",
  version: "1.0.0",
  register: async (server, {}) => {
    const handler = new NotesHandler();
    server.route(routes(handler));
  },
};

export default notesPlugin;