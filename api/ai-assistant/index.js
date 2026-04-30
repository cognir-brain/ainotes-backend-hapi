import AiAssistantHandler from "./handler.js";
import routes from "./routes.js";

const aiAssistantPlugin = {
  name: "ai-assistant",
  version: "1.0.0",
  register: async (server, {}) => {
    const handler = new AiAssistantHandler();
    server.route(routes(handler));
  },
};

export default aiAssistantPlugin;
