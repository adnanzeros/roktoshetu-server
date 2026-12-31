import app from "./app.js";
import { env } from "./config/env.js";
if (!env.VERCEL) app.listen(env.PORT || 5000, () => console.log(`API on port ${env.PORT || 5000}`));
export default app;
