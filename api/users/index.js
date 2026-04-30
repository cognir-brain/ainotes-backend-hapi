import UsersHandler from "./handler.js";
import routes from "./routes.js";

const usersPlugin = {
  name: "users",
  version: "1.0.0",
  register: async (server, {}) => {
    const handler = new UsersHandler();
    server.route(routes(handler));
  }
}

export default usersPlugin;