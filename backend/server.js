const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");
const connectToMongoDb = require("./config/dbConnect");
const passport = require("passport");

dotenv.config();
require("./controllers/strategy/google.strategy");

const app = express();
const PORT = process.env.PORT || 8000; // ✅ keep same as frontend

// ✅ middleware order matters
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ✅ allow frontend correctly
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
  })
);

app.use(passport.initialize());

// ✅ Routes
app.use("/api/auth", require("./routes/authRoute"));
app.use("/api/chats", require("./routes/chatRoute"));
app.use("/api/conversation", require("./routes/conversationRoute"));

// ✅ error handler (keep LAST)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: err.message || "Something went wrong" });
});

app.listen(PORT, async () => {
  await connectToMongoDb(); // ✅ ensure DB connects
  console.log(`🚀 Server running on port ${PORT}`);
});
