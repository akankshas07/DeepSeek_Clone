import { cn } from "@/lib/utils";
import { userAuthStore } from "@/store/authStore";
import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Loader } from "../Loader";
import Markdown from "../Markdown";
import { Copy, ThumbsDown, ThumbsUp } from "lucide-react";
import toast from "react-hot-toast";

interface ChatMessageProps {
  message: {
    role: "user" | "assistant" | "system";
    content: string;
    status?: "waiting" | "streaming" | "done";
  };
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const { user } = userAuthStore();

  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    toast.success("Copied");
  };

  return (
    <div
      className={cn(
        "flex w-full items-start gap-4 p-4 rounded-xl mb-4",
        message.role === "user"
          ? "bg-blue-50 mt-6"
          : "bg-white border border-gray-200 shadow-sm"
      )}
    >
      <Avatar className="h-8 w-8 shrink-0">
        {message.role === "user" ? (
          user?.profilePicture ? (
            <AvatarImage src={user.profilePicture} alt={user.name} />
          ) : (
            <AvatarFallback>{user?.name?.[0]}</AvatarFallback>
          )
        ) : (
          <AvatarImage
            src="/images/deepseek-small-logo.svg"
            alt="deepseek"
          />
        )}
      </Avatar>

      <div className="flex-1 space-y-2">
        {message.role === "user" &&
          message.status === "waiting" && (
            <div className="text-sm text-gray-500 italic flex items-center gap-2">
              <Loader type="user" size="sm" />
              Waiting for previous response…
            </div>
          )}

        {message.role === "assistant" &&
        message.status === "streaming" ? (
          <Loader type="ai" />
        ) : (
          <div className="prose prose-sm max-w-none text-gray-800">
            <Markdown content={message.content || ""} />
            {message.status === "streaming" && (
              <span className="animate-pulse">▍</span>
            )}
          </div>
        )}

        {message.content && (
          <div className="flex items-center gap-3 pt-2">
            <Copy
              className="h-4 w-4 text-gray-500 cursor-pointer hover:text-black transition"
              onClick={() => handleCopy(message.content)}
            />

            {message.role === "assistant" && (
              <>
                <ThumbsUp className="h-4 w-4 text-gray-500 cursor-pointer hover:text-green-600 transition" />
                <ThumbsDown className="h-4 w-4 text-gray-500 cursor-pointer hover:text-red-600 transition" />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;