import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export type Message = {
  id: string;
  user_id: string;
  contact_id: string;
  subject: string;
  content: string;
  direction: "inbound" | "outbound";
  channel: string;
  read: boolean;
  created_at: string;
  contact?: { name?: string; company?: string };
};

export default function MessageList({ messages, onReply, onMarkRead }: {
  messages: Message[];
  onReply: (msg: Message) => void;
  onMarkRead: (id: string) => void;
}) {

  const [search, setSearch] = useState("");
  // search message based on the email name etc
  const filteredMessages = messages.filter((msg) => {
    const searchLower = search.toLowerCase();
    return (
      (msg.contact?.name?.toLowerCase() || "").includes(searchLower) ||
      (msg.subject?.toLowerCase() || "").includes(searchLower) ||
      (msg.content?.toLowerCase() || "").includes(searchLower)
    );
  });
  return (
    <div>
      <input
        type="text"
        placeholder="Search messages..."
        value={search}
        onChange={e => setSearch(e.target.value)}
        className="mb-4 p-2 border rounded w-full"
      />
      {
        !filteredMessages && 
        <div>no message found</div>
      }
      {filteredMessages.map((msg) => (
        <div
          key={msg.id}
          className={`flex items-center justify-between p-4 border rounded-lg mb-2 ${!msg.read ? "bg-blue-50" : ""}`}
        >
          <div>
            <div className="font-semibold">{msg.contact?.name || "Contact"}</div>
            <div className="text-xs text-muted-foreground">{msg.contact?.company || ""}</div>
            <div className="font-medium">{msg.subject}</div>
            <div className="text-xs">{msg.content.slice(0, 60)}...</div>
          </div>
          <div className="flex flex-col items-end gap-2">
            {!msg.read && <Badge variant="destructive">New</Badge>}
            <div className="text-xs text-muted-foreground">{new Date(msg.created_at).toLocaleString()}</div>
            <div className="flex gap-2">
              <Button size="sm" onClick={() => onReply(msg)}>Reply</Button>
              <Button size="sm" variant="outline" onClick={() => onMarkRead(msg.id)} disabled={msg.read}>
                Mark as Read
              </Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
} 