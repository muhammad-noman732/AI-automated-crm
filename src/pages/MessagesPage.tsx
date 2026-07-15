import { useState, useEffect, useRef } from "react";
import MessageList, { Message } from "@/components/features/messages/MessageList";
import ThreadView from "@/components/features/messages/ThreadView";
import ConnectGmail from "@/components/features/calendar/ConnectGmail";
import { useContacts } from "@/hooks/useSupabaseQuery";
import { useToast } from "@/hooks/use-toast";

// Helper to send email via Gmail API
async function sendGmailMessage(token: string, to: string, subject: string, body: string) {
  const email =
    `To: ${to}\r\n` +
    `Subject: ${subject}\r\n` +
    `Content-Type: text/plain; charset=\"UTF-8\"\r\n\r\n` +
    `${body}`;
  const encodedEmail = btoa(email).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const res = await fetch(
    "https://gmail.googleapis.com/gmail/v1/users/me/messages/send",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ raw: encodedEmail }),
    }
  );
  return await res.json();
}

export default function MessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [gmailToken, setGmailToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendStatus, setSendStatus] = useState<string | null>(null);
  const { data: contacts = [] } = useContacts();
  const { toast } = useToast();
  // Move useRef to top level
  const prevMessageIdsRef = useRef<string[]>([]);

  // Persist Gmail token in localStorage
  useEffect(() => {
    const token = localStorage.getItem('gmail_token');
    if (token) setGmailToken(token);
  }, []);
  useEffect(() => {
    if (gmailToken) localStorage.setItem('gmail_token', gmailToken);
  }, [gmailToken]);

  // Fetch Gmail messages and filter by CRM contacts
  useEffect(() => {
    if (!gmailToken || contacts.length === 0) return;
    setLoading(true);
    const CONTACT_EMAILS = contacts.map((c: any) => c.email?.toLowerCase()).filter(Boolean);
    async function fetchGmailMessages(token: string) {
      try {
        const res = await fetch(
          "https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=50",
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (res.status === 401) {
          // Token expired or invalid
          localStorage.removeItem('gmail_token');
          setGmailToken(null);
          setLoading(false);
          return;
        }
        const data = await res.json();
        if (!data.messages) {
          setMessages([]);
          setLoading(false);
          return;
        }
        const details = await Promise.all(
          data.messages.map((msg: any) =>
            fetch(
              `https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=metadata&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Subject`,
              { headers: { Authorization: `Bearer ${token}` } }
            ).then(res => res.json())
          )
        );
        const filtered = details.filter((msg: any) => {
          const headers = msg.payload.headers;
          const from = (headers.find((h: any) => h.name === "From")?.value || "").toLowerCase();
          const to = (headers.find((h: any) => h.name === "To")?.value || "").toLowerCase();
          return CONTACT_EMAILS.some(email =>
            from.includes(email) || to.includes(email)
          );
        });
        const mapped: Message[] = filtered.map((msg: any, idx: number) => {
          const headers = msg.payload.headers;
          const from = headers.find((h: any) => h.name === "From")?.value || "";
          const to = headers.find((h: any) => h.name === "To")?.value || "";
          const subject = headers.find((h: any) => h.name === "Subject")?.value || "";
          const fromEmailMatch = from.match(/<(.+@.+)>/);
          const fromEmail = fromEmailMatch ? fromEmailMatch[1].toLowerCase() : from.toLowerCase();
          const direction = "inbound";
          return {
            id: msg.id,
            user_id: "user1",
            contact_id: fromEmail, // Use only the email address for threading
            subject,
            content: msg.snippet,
            direction,
            channel: "email",
            read: false,
            created_at: new Date(Number(msg.internalDate)).toISOString(),
            contact: { name: from, company: "" }
          };
        });
        // Detect new messages for toast notification
        const prevIds = prevMessageIdsRef.current;
        const newMessages = mapped.filter(m => !prevIds.includes(m.id));
        prevMessageIdsRef.current = mapped.map(m => m.id);
        setMessages(mapped);
        setLoading(false);
        // Show toast if email notifications are enabled and there are new messages
        const emailNotifPref = localStorage.getItem('notification_email');
        const emailNotifEnabled = emailNotifPref === null ? true : emailNotifPref === 'true';
        if (emailNotifEnabled && newMessages.length > 0) {
          toast({
            title: "New Email",
            description: `You have ${newMessages.length} new email${newMessages.length > 1 ? 's' : ''} in your inbox.`
          });
        }
      } catch (e) {
        setLoading(false);
      }
    }
    fetchGmailMessages(gmailToken);
  }, [gmailToken, contacts, toast]);

  const threadContact = messages.find(m => m.contact_id === selectedContactId)?.contact;
  const threadMessages = messages.filter(m => m.contact_id === selectedContactId);

  const handleReply = (msg: Message) => {
    setSelectedContactId(msg.contact_id);
    setSendStatus(null);
  };

  const handleMarkRead = (id: string) => {
    setMessages((msgs) =>
      msgs.map((m) => (m.id === id ? { ...m, read: true } : m))
    );
  };

  const handleSendReply = async (content: string) => {
    if (gmailToken && threadContact) {
      setSending(true);
      setSendStatus(null);
      try {
        let to = threadContact.name || "";
        const match = to.match(/<(.+@.+)>/);
        if (match) to = match[1];
        const subject = "Re: " + (threadMessages[0]?.subject || "");
        await sendGmailMessage(gmailToken, to, subject, content);
        setSendStatus("Email sent successfully!");
      } catch (e) {
        setSendStatus("Failed to send email.");
      }
      setSending(false);
    }
    setMessages(msgs => [
      ...msgs,
      {
        id: (msgs.length + 1).toString(),
        user_id: "user1",
        contact_id: selectedContactId!, // This is now the email address
        subject: "Re: " + (threadMessages[0]?.subject || ""),
        content,
        direction: "outbound",
        channel: "email",
        read: true,
        created_at: new Date().toISOString(),
        contact: threadContact,
      }
    ]);
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Messages</h1>
      {!gmailToken ? (
        <ConnectGmail onToken={setGmailToken} />
      ) : (
        <div className="mb-4 text-green-600">Gmail Connected!</div>
      )}
      {loading && <div className="mb-4 text-blue-600">Loading Gmail messages...</div>}
      {sendStatus && <div className="mb-4 text-blue-600">{sendStatus}</div>}
      {selectedContactId && threadContact ? (
        <ThreadView
          contact={threadContact}
          messages={threadMessages}
          onSendReply={handleSendReply}
          onBack={() => setSelectedContactId(null)}
          sending={sending}
        />
      ) : (
        <MessageList messages={messages} onReply={handleReply} onMarkRead={handleMarkRead} />
      )}
    </div>
  );
}