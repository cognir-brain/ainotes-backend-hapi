import routes from "./routes.js";
import AuthHandler from "./handler.js";

const authPlugin = {
  name: 'auth',
  version: '1.0.0',
  register: async (server, { }) => {
    const handler = new AuthHandler();
    server.route(routes(handler));
  }
}

export default authPlugin;