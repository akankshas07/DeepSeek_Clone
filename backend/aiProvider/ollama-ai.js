const { Ollama } = require("ollama");

const ollama = new Ollama({
  host: "http://127.0.0.1:11434",
});

exports.getOllamaStream = async (messages) => {
  return await ollama.chat({
    model: "llama3",
    messages,
    stream: true,
  });
};


/*const axios = require("axios");

const getOllamaReply = async (message) => {
  const res = await axios.post(
    "http://localhost:11434/api/generate",
    {
      model: "llama3",
      prompt: message,
      stream: false,
    }
  );

  return res.data.response;
};

module.exports = {
  getOllamaReply,
};
*/