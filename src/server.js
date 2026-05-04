require("dotenv").config();
const app = require("./app");

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => console.log(`✅ API: http://localhost:${PORT}`));

console.log("DB_HOST =", process.env.DB_HOST);