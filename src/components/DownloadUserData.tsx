import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

function sectionCsv(title, csv) {
  return `\n\n==== ${title} ====\n${csv}`;
}

export default function DownloadUserData() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleDownload = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch CSV for each table
      const { data: leadsCsv, error: leadsErr } = await supabase
        .from('leads')
        .select('*')
        .eq('user_id', user.id)
        .csv();
      if (leadsErr) throw new Error('Leads: ' + leadsErr.message);

      const { data: dealsCsv, error: dealsErr } = await supabase
        .from('deals')
        .select('*')
        .eq('user_id', user.id)
        .csv();
      if (dealsErr) throw new Error('Deals: ' + dealsErr.message);

      const { data: messagesCsv, error: messagesErr } = await supabase
        .from('messages')
        .select('*')
        .eq('user_id', user.id)
        .csv();
      if (messagesErr) throw new Error('Messages: ' + messagesErr.message);

      const { data: meetingsCsv, error: meetingsErr } = await supabase
        .from('calendar_events')
        .select('*')
        .eq('user_id', user.id)
        .csv();
      if (meetingsErr) throw new Error('Meetings: ' + meetingsErr.message);

      // Combine with section headers
      const combined =
        sectionCsv('Leads', leadsCsv) +
        sectionCsv('Deals', dealsCsv) +
        sectionCsv('Messages', messagesCsv) +
        sectionCsv('Meetings', meetingsCsv);

      // Download as a single CSV file
      const blob = new Blob([combined], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'my-crm-data.csv';
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || 'Failed to download data.');
    }
    setLoading(false);
  };

  return (
    <div className="w-full">
      <Button
        variant="outline"
        className="w-full"
        onClick={handleDownload}
        disabled={loading}
      >
        {loading ? 'Preparing CSV...' : 'Download Data'}
      </Button>
      {error && <div className="text-red-600 text-sm mt-2 text-center">{error}</div>}
    </div>
  );
} 