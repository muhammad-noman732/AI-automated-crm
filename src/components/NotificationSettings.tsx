import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Bell } from "lucide-react";
import { useUpdateNotificationPreferences } from "@/hooks/useSupabaseQuery";
import { useAuth } from "@/contexts/AuthContext";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export default function NotificationSettings() {
  const { user } = useAuth();
  const { mutate: updatePrefs, isLoading: isUpdating } = useUpdateNotificationPreferences();
  const [localPrefs, setLocalPrefs] = useState({
    new_lead: true,
    lead_update: true,
    email: true,
  });
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    async function ensureRow() {
      if (!user) return;
      const { data } = await supabase
        .from("setting_notification_preference")
        .select("*")
        .eq("user_id", user.id)
        .single();
      if (!data) {
        await supabase.from("setting_notification_preference").insert({
          user_id: user.id,
          new_lead: true,
          lead_update: true,
          email: true,
        });
      } else {
        setLocalPrefs({
          new_lead: data.new_lead ?? true,
          lead_update: data.lead_update ?? true,
          email: data.email ?? true,
        });
      }
      setInitialized(true);
    }
    ensureRow();
  }, [user]);

  const handleToggle = (key, value) => {
    setLocalPrefs({ ...localPrefs, [key]: value });
    updatePrefs({ user_id: user.id, updates: { [key]: value } });
  };

  if (!initialized) return <Card><CardContent>Loading...</CardContent></Card>;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bell className="h-5 w-5" />
          Notifications
        </CardTitle>
        <CardDescription>Manage your notification preferences</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">New lead notifications</span>
            <Switch checked={!!localPrefs.new_lead} onCheckedChange={v => handleToggle('new_lead', v)} disabled={isUpdating} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Lead update notifications</span>
            <Switch checked={!!localPrefs.lead_update} onCheckedChange={v => handleToggle('lead_update', v)} disabled={isUpdating} />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Email notifications</span>
            <Switch checked={!!localPrefs.email} onCheckedChange={v => handleToggle('email', v)} disabled={isUpdating} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
} 