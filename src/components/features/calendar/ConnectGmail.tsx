import { useState, useEffect } from "react";

const CLIENT_ID = "606667939822-pn7h3o8vdcr4jeqjb5co0tfvklcfjv5j.apps.googleusercontent.com";
const SCOPES = "https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.send";

export default function ConnectGmail({ onToken }: { onToken: (token: string) => void }) {
  const [gisReady, setGisReady] = useState(false);

  useEffect(() => {
    function check() {
      if (window.google?.accounts?.oauth2) setGisReady(true);
      else setTimeout(check, 100);
    }
    check();
  }, []);

  const handleConnect = () => {
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
      callback: (resp: any) => {
        if (resp.access_token) {
          onToken(resp.access_token);
        } else {
          alert("Google login failed");
        }
      },
    });
    client.requestAccessToken();
  };

  return (
    <button onClick={handleConnect} disabled={!gisReady} className="px-4 py-2 bg-blue-600 text-white rounded">
      Connect with Gmail
    </button>
  );
} 