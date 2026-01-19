require("dotenv").config();

const app = require("./app");
const { connectDB } = require("./config/db");
const { PORT } = require("./config/env");

(async () => {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`🚀 API running on http://localhost:${PORT}`));
  } catch (err) {
    console.error(" Server failed to respond:", err);
    process.exit(1);
  }
})();