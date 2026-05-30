"use client";
import React, { useEffect, useRef, useState } from "react";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import { Brain, Mic, Pause, Search, Send } from "lucide-react";
import useSpeechRecognition from "@/lib/useSpeechRecognition";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  onSubmit: (message: string) => void;
  isLoading: boolean;
}

const ChatInput = ({ onSubmit, isLoading }: ChatInputProps) => {
  const [input, setInput] = useState("");
  const [isSpeechActive, setIsSpeechActive] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const { transcript, isListening } =
    useSpeechRecognition(isSpeechActive);

  useEffect(() => {
    if (transcript && !isLoading) {
      setInput((prev) =>
        prev ? `${prev} ${transcript}` : transcript
      );
    }
  }, [transcript, isLoading]);

  const submitMessage = () => {
    if (!input.trim() || isLoading) return;
    onSubmit(input.trim());
    setInput("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitMessage();
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLTextAreaElement>
  ) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitMessage();
    }
  };

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    textarea.style.height = "auto";
    textarea.style.height = `${Math.min(
      textarea.scrollHeight,
      160
    )}px`;
  }, [input]);

  return (
    <div className="w-full max-w-3xl md:ml-64 mt-4">
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border-2 border-blue-200 bg-white px-5 py-4 shadow-[0_8px_30px_rgba(59,130,246,0.12)] focus-within:border-blue-500 focus-within:shadow-[0_0_0_4px_rgba(59,130,246,0.12)] transition-all duration-200"
      >
        <Textarea
          ref={textareaRef}
          value={input}
          rows={1}
          disabled={isLoading}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            isListening ? "Listening..." : "Ask anything..."
          }
          className="min-h-[56px] max-h-[160px] resize-none border-0 bg-transparent px-0 py-2 text-[15px] shadow-none outline-none focus-visible:ring-0"
        />

        <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-10 w-10 rounded-xl bg-gray-100 hover:bg-gray-200"
            >
              <Search className="h-5 w-5 text-gray-600" />
            </Button>

            <Button
              type="button"
              size="icon"
              variant="ghost"
              className="h-10 w-10 rounded-xl bg-gray-100 hover:bg-gray-200"
            >
              <Brain className="h-5 w-5 text-gray-600" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              onClick={() => setIsSpeechActive((prev) => !prev)}
              className="h-10 w-10 rounded-xl bg-gray-100 hover:bg-gray-200"
            >
              {isListening ? (
                <Pause className="h-5 w-5 text-blue-600" />
              ) : (
                <Mic className="h-5 w-5 text-gray-600" />
              )}
            </Button>

            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || isLoading}
              className={cn(
                "h-10 w-10 rounded-xl bg-blue-600 text-white hover:bg-blue-700",
                (!input.trim() || isLoading) &&
                  "opacity-50 cursor-not-allowed"
              )}
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ChatInput;