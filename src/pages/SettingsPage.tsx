import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Settings, Database, Bot, Bell, Shield, Zap } from "lucide-react";
import { useNotificationPreferences, useUpdateCalendarEvent, useUpdateNotificationPreferences } from "@/hooks/useSupabaseQuery";
import { useAuth } from "@/contexts/AuthContext";
import NotificationSettings from "@/components/features/settings/NotificationSettings";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import DownloadUserData from '@/components/features/leads/DownloadUserData';
import ConnectGmail from '@/components/features/calendar/ConnectGmail';
import { useAISettings } from "@/hooks/useAISettings";

export default function SettingsPage() {
  const { user } = useAuth();
  const { aiSettings, updateAISetting, loading: aiSettingsLoading, clearAISettings } = useAISettings();
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [qrCode, setQrCode] = useState(null);
  const [enrollFactorId, setEnrollFactorId] = useState(null);
  const [otp, setOtp] = useState("");
  const { sessionTimeout, setSessionTimeout, showTimeoutWarning, setShowTimeoutWarning } = useAuth();
  const [countdown, setCountdown] = useState(60);;
  const [newPassword , setNewPassword] = useState<string>('');
  const [currentPassword , setCurrentPassword] = useState('');
  const [confirmNewPassword , setConfirmNewPassword] = useState('')
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [changing, setChanging] = useState(false);

  // Gmail connection state for Integration Hub
  const [gmailConnected, setGmailConnected] = useState(false);
  const [gmailEmail, setGmailEmail] = useState('');

  useEffect(() => {
    // Check for Gmail token in localStorage
    const token = localStorage.getItem('gmail_token');
    setGmailConnected(!!token);
    if (token) {
      // Optionally fetch Gmail profile to show connected email
      fetch('https://gmail.googleapis.com/gmail/v1/users/me/profile', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => res.json())
        .then(profile => setGmailEmail(profile.emailAddress || ''))
        .catch(() => setGmailEmail(''));
    } else {
      setGmailEmail('');
    }
  }, []);

  const handleDisconnectGmail = () => {
    localStorage.removeItem('gmail_token');
    setGmailConnected(false);
    setGmailEmail('');
    alert('Gmail disconnected.');
  };


  // On mount, set toggle state based on TOTP factor
  useEffect(() => {
    if (!user) return;
    const factors = user.factors || [];
    const totpFactor = factors.find(f => f.factor_type === 'totp');
    setTwoFactorEnabled(!!totpFactor);
  }, [user]);

  // Toggle handler
  const handleToggle2FA = async (enabled: boolean) => {
    setTwoFactorEnabled(enabled);
    if (enabled) {
      // Enroll TOTP
      const { data: enrollData, error } = await supabase.auth.mfa.enroll({ factorType: 'totp' });
      if (error) {
        alert("Error enrolling in 2FA: " + error.message);
        return;
      }
      setQrCode(enrollData.totp.qr_code);
      setEnrollFactorId(enrollData.id);
    } else {
      // Unenroll TOTP
      const factors = user?.factors || [];
      const totpFactor = factors.find(f => f.factor_type === 'totp');
      if (totpFactor) {
        await supabase.auth.mfa.unenroll({ factorId: totpFactor.id });
      }
      setQrCode(null);
      setEnrollFactorId(null);
    }
  };

  const handleEnable2FA = () => {
    if (!user?.email) return;
    const domain = "dev-yz5ccd3fl8o1m6dk.us.auth0.com";
    const clientId = "eoBASBOGnjFbRUHCdS4UWJtnNR6kZ4Xe";
    const redirectUri = window.location.origin + "/settings";
    const url = `https://${domain}/authorize?client_id=${clientId}&response_type=token&redirect_uri=${encodeURIComponent(redirectUri)}&scope=openid%20profile%20email&screen_hint=enroll&login_hint=${encodeURIComponent(user.email)}`;
    window.location.href = url;
  };

  const handleVerifyEnroll = async (e) => {
    e.preventDefault();
    // Step 1: Start the challenge
    const { data: challengeData, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: enrollFactorId });
    if (challengeError) {
      alert("Challenge error: " + challengeError.message);
      return;
    }
    const challengeId = challengeData.id;

    // Step 2: Verify the code
    const { error } = await supabase.auth.mfa.verify({
      factorId: enrollFactorId,
      challengeId,
      code: otp,
    });
    if (error) {
      alert("Invalid code: " + error.message);
    } else {
      alert("2FA enabled!");
      setQrCode(null);
      setEnrollFactorId(null);
      setOtp("");
    }
  };

  // Countdown for warning modal
  useEffect(() => {
    if (showTimeoutWarning) {
      setCountdown(60);
      const interval = setInterval(() => {
        setCountdown((c) => {
          if (c <= 1) {
            clearInterval(interval);
            return 0;
          }
          return c - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [showTimeoutWarning]);

  const handleTimeoutChange = (e) => {
    const value = Number(e.target.value);
    setSessionTimeout(value);
    localStorage.setItem('sessionTimeout', String(value));
  };

  // Change password logic
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSuccess('');
    setChanging(true);

    if (!currentPassword || !newPassword || !confirmNewPassword) {
      setPasswordError('All fields are required.');
      setChanging(false);
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('New passwords do not match.');
      setChanging(false);
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      setChanging(false);
      return;
    }
    
    // Supabase does not require current password for update, but you may want to re-authenticate the user for extra security
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        setPasswordError(error.message);
      } else {
        setPasswordSuccess('Password updated successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
        setShowChangePassword(false);
      }
    } catch (err) {
      setPasswordError('Failed to update password.');
    }
    setChanging(false);
  };



  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your CRM preferences and integrations</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Salesforce Integration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="h-5 w-5" />
              Salesforce Integration
            </CardTitle>
            <CardDescription>Connect and sync with your Salesforce CRM</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Connection Status</p>
                <p className="text-sm text-muted-foreground">Last sync: 5 minutes ago</p>
              </div>
              <Badge className="bg-success/10 text-success border-success/20">Connected</Badge>
            </div>
            
            <Separator />
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Auto-sync leads</span>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Real-time notifications</span>
                <Switch defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Sync calendar events</span>
                <Switch />
              </div>
            </div>
            
            <Button variant="outline" className="w-full">Reconnect Salesforce</Button>
          </CardContent>
        </Card>

        {/* AI Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              Einstein AI Settings
            </CardTitle>
            <CardDescription>Configure AI assistant and automation</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">AI Assistant</p>
                <p className="text-sm text-muted-foreground">Powered by Einstein AI</p>
              </div>
              <Badge className="bg-ai-secondary text-ai-primary border-ai-primary/20">Active</Badge>
            </div>
            
            <Separator />
            
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Lead Scoring</span>
                <Switch 
                  checked={aiSettings.autoLeadScoring}
                  onCheckedChange={(checked) => updateAISetting('autoLeadScoring', checked)}
                  disabled={aiSettingsLoading}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Deal Scoring</span>
                <Switch 
                  checked={aiSettings.autoDealScoring}
                  onCheckedChange={(checked) => updateAISetting('autoDealScoring', checked)}
                  disabled={aiSettingsLoading}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Schedule Calls</span>
                <Switch 
                  checked={aiSettings.smartCallScheduling}
                  onCheckedChange={(checked) => updateAISetting('smartCallScheduling', checked)}
                  disabled={aiSettingsLoading}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">Prepare Summary</span>
                <Switch 
                  checked={aiSettings.autoSummaryGeneration}
                  onCheckedChange={(checked) => updateAISetting('autoSummaryGeneration', checked)}
                  disabled={aiSettingsLoading}
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">AI Chat</span>
                <Switch 
                  checked={aiSettings.aiChatAssistant}
                  onCheckedChange={(checked) => updateAISetting('aiChatAssistant', checked)}
                  disabled={aiSettingsLoading}
                />
              </div>
            </div>
            
            <Button 
              variant="outline" 
              className="w-full" 
              onClick={clearAISettings}
              disabled={aiSettingsLoading}
            >
              Reset AI Settings (All ON)
            </Button>
          </CardContent>
        </Card>

        {/* Notifications */}
        <NotificationSettings />

        {/* Security */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Security & Privacy
            </CardTitle>
            <CardDescription>Protect your data and account</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm">Two-factor authentication</span>
                <Switch
                  checked={twoFactorEnabled}
                  onCheckedChange={handleToggle2FA}
                />
              </div>
              {qrCode && (
                <div>
                  <img src={qrCode} alt="Scan this QR code with your authenticator app" />
                  <form onSubmit={handleVerifyEnroll} className="flex gap-2 mt-2">
                    <input
                      type="text"
                      value={otp}
                      onChange={e => setOtp(e.target.value)}
                      placeholder="Enter code from app"
                      required
                    />
                    <Button type="submit">Verify</Button>
                  </form>
                </div>
              )}
              <div className="flex items-center justify-between">
                <span className="text-sm">Session timeout</span>
                <select
                  value={String(sessionTimeout)}
                  onChange={handleTimeoutChange}
                  className="ml-2 border rounded px-2 py-1"
                >
                  <option value={15}>15 min</option>
                  <option value={30}>30 min</option>
                  <option value={60}>60 min</option>
                </select>
              </div>
            </div>
            
            <Separator />
            
            <div className="mt-6">
              <button
                className="w-full bg-primary text-white py-2 rounded hover:bg-primary/90 mb-2"
                onClick={() => setShowChangePassword((v) => !v)}
              >
                Change Password
              </button>
              {showChangePassword && (
                <form onSubmit={handleChangePassword} className="bg-white p-4 rounded shadow mt-2">
                  <div className="mb-3">
                    <label className="block text-sm mb-1">Current Password</label>
                    <input
                      type="password"
                      className="w-full border rounded px-2 py-1"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      autoComplete="current-password"
                    />
                  </div>
                  <div className="mb-3">
                    <label className="block text-sm mb-1">New Password</label>
                    <input
                      type="password"
                      className="w-full border rounded px-2 py-1"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      autoComplete="new-password"
                    />
                  </div>
                  <div className="mb-3">
                    <label className="block text-sm mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      className="w-full border rounded px-2 py-1"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      autoComplete="new-password"
                    />
                  </div>
                  {passwordError && <div className="text-red-600 text-sm mb-2">{passwordError}</div>}
                  {passwordSuccess && <div className="text-green-600 text-sm mb-2">{passwordSuccess}</div>}
                  <button
                    type="submit"
                    className="w-full bg-primary text-white py-2 rounded hover:bg-primary/90"
                    disabled={changing}
                  >
                    {changing ? 'Changing...' : 'Update Password'}
                  </button>
                </form>
              )}
            </div>

            <DownloadUserData />
          </CardContent>
        </Card>
      </div>

      {/* Integration Hub */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Integration Hub
          </CardTitle>
          <CardDescription>Connect with your favorite tools and platforms</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h4 className="font-medium">Gmail</h4>
                <p className="text-sm text-muted-foreground">Email integration</p>
                {gmailConnected && gmailEmail && (
                  <p className="text-xs text-muted-foreground mt-1">Connected as {gmailEmail}</p>
                )}
              </div>
              {gmailConnected ? (
                <Button size="sm" variant="outline" onClick={handleDisconnectGmail}>
                  Disconnect
                </Button>
              ) : (
                <ConnectGmail onToken={token => {
                  localStorage.setItem('gmail_token', token);
                  setGmailConnected(true);
                  // Optionally fetch Gmail profile
                  fetch('https://gmail.googleapis.com/gmail/v1/users/me/profile', {
                    headers: { Authorization: `Bearer ${token}` }
                  })
                    .then(res => res.json())
                    .then(profile => setGmailEmail(profile.emailAddress || ''))
                    .catch(() => setGmailEmail(''));
                }} />
              )}
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h4 className="font-medium">Slack</h4>
                <p className="text-sm text-muted-foreground">Team notifications</p>
              </div>
              <Badge className="bg-success/10 text-success">Connected</Badge>
            </div>
            
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <h4 className="font-medium">Zapier</h4>
                <p className="text-sm text-muted-foreground">Workflow automation</p>
              </div>
              <Button size="sm" variant="outline">Connect</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Warning Modal */}
      {showTimeoutWarning && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white rounded-lg shadow-lg p-8 max-w-sm w-full text-center">
            <h2 className="text-xl font-bold mb-2">Session Expiring Soon</h2>
            <p className="mb-4">You will be logged out in <span className="font-semibold">{countdown}</span> seconds due to inactivity.</p>
            <button
              className="bg-primary text-white px-4 py-2 rounded hover:bg-primary/90"
              onClick={() => setShowTimeoutWarning(false)}
            >
              Stay Logged In
            </button>
          </div>
        </div>
      )}
    </div>
  );
}