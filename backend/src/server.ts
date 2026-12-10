import "dotenv/config";
import { createApp } from "./app.js";
import { loadConfig } from "./config/env.js";

const config = loadConfig(process.env);
const app = createApp(config);

app.listen(config.port, () => {
  console.log(`Backend running at http://localhost:${config.port}`);
});
