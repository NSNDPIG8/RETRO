import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import routes from "./index.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const MONGO_URI = process.env.MONGO_URI;

// Middleware
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));
app.use(cors());

// Kiểm tra biến môi trường
if (!MONGO_URI) {
  console.error("❌ MONGO_URI chưa được cấu hình trong .env");
  process.exit(1);
}

console.log("🔄 Đang kết nối MongoDB...");

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ Kết nối MongoDB thành công!");

    // Gọi routes
    routes(app);

    app.listen(PORT, () => {
      console.log("═══════════════════════════════════════");
      console.log(`🚀 Server chạy tại http://localhost:${PORT}`);
      console.log("═══════════════════════════════════════");
    });
  })
  .catch((err) => {
    console.error("❌ Lỗi MongoDB:", err.message);
    process.exit(1);
  });
