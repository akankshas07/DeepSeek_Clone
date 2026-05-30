const express = require("express");
const router = express.Router();

const {
  getChats,
  getChat,
  createChat,
  deleteChat,
} = require("../controllers/chatController");

const authMiddleware = require("../middleware/authMiddleware");

// apply auth middleware
router.use(authMiddleware);

/* =========================
   TEST MESSAGE ROUTE
   ========================= */
router.post("/messages", async (req, res) => {
  console.log("✅ /messages route hit");
  console.log(req.body);

  return res.status(200).json({
    message: "Hello 👋 backend is working!",
  });
});


/* =========================
   CHAT ROUTES
   ========================= */

// get all chats
router.get("/", getChats);

// create new chat
router.post("/", createChat);

// get a specific chat
router.get("/:id", getChat);

// delete a specific chat
router.delete("/:id", deleteChat);

module.exports = router;
