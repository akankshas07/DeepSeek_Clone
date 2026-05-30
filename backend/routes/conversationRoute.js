const express = require("express");
const {
  sendMessage,
} = require("../controllers/conversationController");

const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// ✅ ONLY SEND MESSAGE (STREAM)
router.post("/:chatId/messages", authMiddleware, sendMessage);

module.exports = router;