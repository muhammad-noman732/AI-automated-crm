import { useState } from "react";
import { Message } from "@/components/MessageList";
import { Button } from "@/components/ui/button";

export default function ThreadView({
  contact,
  messages,
  onSendReply,
  onBack,
  sending = false,
}: {
  contact: { name?: string; company?: string };
  messages: Message[];
  onSendReply: (content: string) => void;
  onBack: () => void;
  sending?: boolean;
}) {
  const [reply, setReply] = useState("");

  return (
    <div>
      <Button variant="outline" onClick={onBack} className="mb-2">Back to Inbox</Button>
      <h2 className="text-xl font-bold mb-2">
        Conversation with {contact.name} {contact.company && <span className="text-xs text-muted-foreground">({contact.company})</span>}
      </h2>
      <div className="mb-4 space-y-2">
        {messages.map((msg) => (
          <div key={msg.id} className={`p-2 rounded ${msg.direction === "outbound" ? "bg-green-50 text-right" : "bg-gray-100 text-left"}`}>
            <div className="text-xs text-muted-foreground">{new Date(msg.created_at).toLocaleString()}</div>
            <div>{msg.content}</div>
          </div>
        ))}
      </div>
      <form
        onSubmit={e => {
          e.preventDefault();
          if (reply.trim() && !sending) {
            onSendReply(reply);
            setReply("");
          }
        }}
        className="flex gap-2"
      >
        <input
          className="flex-1 border rounded px-2 py-1"
          value={reply}
          onChange={e => setReply(e.target.value)}
          placeholder="Type your reply..."
          disabled={sending}
        />
        <Button type="submit" disabled={sending}>{sending ? "Sending..." : "Send"}</Button>
      </form>
    </div>
  );
} 