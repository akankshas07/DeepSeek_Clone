const { getOllamaStream } = require("../aiProvider/ollama-ai");
const Chat = require("../models/Chat");
const Conversation = require("../models/Conversation");

exports.sendMessage = async (req, res) => {
  let conversation;

  try {
    const { chatId } = req.params;
    const { content } = req.body;

    if (!chatId || !content?.trim()) {
      return res.status(400).json({ error: "Invalid request" });
    }

    const chat = await Chat.findOne({
      _id: chatId,
      userId: req.user.id,
    });

    if (!chat) {
      return res.status(404).json({ error: "Chat not found" });
    }

    conversation = await Conversation.findOne({ chatId });

    if (!conversation) {
      conversation = new Conversation({
        chatId,
        userId: req.user.id,
        messages: [],
        isProcessing: false,
      });
    }

    if (conversation.isProcessing) {
      return res.status(429).json({
        error: "Assistant is responding. Please wait.",
      });
    }

    conversation.isProcessing = true;

    conversation.messages.push({
      role: "user",
      content: content.trim(),
    });

    const stream = await getOllamaStream(conversation.messages);

    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    let fullResponse = "";

    for await (const chunk of stream) {
      const text = chunk?.message?.content || "";
      if (!text) continue;

      fullResponse += text;
      res.write(text);
    }

    res.end();

    conversation.messages.push({
      role: "assistant",
      content: fullResponse,
    });

    conversation.isProcessing = false;
    await conversation.save();

    if (chat.title === "New Chat" && fullResponse.trim()) {
      chat.title = fullResponse.slice(0, 40);
      await chat.save();
    }
  } catch (error) {
    console.error("Conversation error:", error);

    if (conversation) {
      conversation.isProcessing = false;
      await conversation.save().catch((saveError) => {
        console.error("Failed to release conversation lock:", saveError);
      });
    }

    if (!res.headersSent) {
      return res.status(500).json({
        error: error?.message || "Failed to process message",
      });
    }

    res.end();
  }
};