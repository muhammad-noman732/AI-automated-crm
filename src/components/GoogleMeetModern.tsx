import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

const CLIENT_ID = "606667939822-pn7h3o8vdcr4jeqjb5co0tfvklcfjv5j.apps.googleusercontent.com";
const SCOPES = "https://www.googleapis.com/auth/calendar";

// Allow TypeScript to use `window.google`
declare global { interface Window { google: any } }

export default function GoogleMeetModern({ eventId, onMeetCreated, onMeetError, disabled }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [gisReady, setGisReady] = useState(false);

  useEffect(() => {
    function check() { 
      if (window.google?.accounts?.oauth2) setGisReady(true); 
      else setTimeout(check, 100); 
    }
    check();
  }, []);

  const handleAuthAndCreate = () => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
       redirect_uri: 'http://localhost:8080/auth/google/callback',
      callback: resp => {
        if (resp.access_token) handleCreateMeet(resp.access_token);
        else {
          setError("Authentication failed");
          if (onMeetError) onMeetError("Auth failed");
        }
      },
    });
    client.requestAccessToken();
  };

  const handleCreateMeet = async accessToken => {
    setLoading(true); setError("");
    try {
      const now = new Date();
      const end = new Date(now.getTime() + 30 * 60000);
      const ev = {
        summary: "Meeting",
        start: { dateTime: now.toISOString() },
        end: { dateTime: end.toISOString() },
        conferenceData: { createRequest: { requestId: ""+Date.now(), conferenceSolutionKey: { type: "hangoutsMeet" } } }
      };

      const res = await fetch(
        "https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(ev),
        }
      );
      const data = await res.json();
      const meetLink =
        data.hangoutLink ||
        data.conferenceData?.entryPoints?.find(e => e.entryPointType === "video")?.uri ||
        "";
      if (meetLink) {
        window.open(meetLink, "_blank");
        if (onMeetCreated) onMeetCreated(meetLink, eventId);
      } else {
        throw new Error("No Meet URL");
      }
    } catch (e) {
      console.error(e);
      setError("Meet creation failed");
      if (onMeetError) onMeetError("Meet fail");
    }
    setLoading(false);
  };

  return (
    <div>
      <Button onClick={handleAuthAndCreate} disabled={loading || disabled || !gisReady} className="w-full">
        {loading ? "Creating..." : "Create & Join Google Meet"}
      </Button>
      {!gisReady && <p className="text-xs text-gray-500 mt-2">Loading Google API…</p>}
      {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
    </div>
  );
}
