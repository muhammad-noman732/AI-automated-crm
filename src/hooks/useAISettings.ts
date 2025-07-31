import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';

// Interface for AI settings
export interface AISettings {
  autoLeadScoring: boolean;
  autoDealScoring: boolean;
  smartCallScheduling: boolean;
  autoSummaryGeneration: boolean;
  aiChatAssistant: boolean;
}

// Default settings when user hasn't configured anything
const defaultAISettings: AISettings = {
  autoLeadScoring: true,
  autoDealScoring: true,
  smartCallScheduling: true,
  autoSummaryGeneration: true,
  aiChatAssistant: true,
};

export const useAISettings = () => {
  const { user } = useAuth();
  const [aiSettings, setAiSettings] = useState<AISettings>(defaultAISettings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load AI settings from database when component mounts
  useEffect(() => {
    if (!user) return;
    
    const loadAISettings = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Load settings from localStorage
        const storedSettings = localStorage.getItem(`ai-settings-${user.id}`);
        if (storedSettings) {
          const settings = JSON.parse(storedSettings);
          setAiSettings({ ...defaultAISettings, ...settings });
        } else {
          setAiSettings(defaultAISettings);
        }
      } catch (err) {
        console.error('Error in loadAISettings:', err);
        setError('Failed to load AI settings');
        setAiSettings(defaultAISettings);
      } finally {
        setLoading(false);
      }
    };
    
    loadAISettings();
  }, [user]);

  // Update a specific AI setting
  const updateAISetting = async (settingKey: keyof AISettings, value: boolean) => {
    if (!user) return;
    
    try {
      setError(null);
      
      // Update local state immediately for responsive UI
      setAiSettings(prev => ({ ...prev, [settingKey]: value }));
      
      // Save to localStorage for now (working approach)
      const updatedSettings = { ...aiSettings, [settingKey]: value };
      localStorage.setItem(`ai-settings-${user.id}`, JSON.stringify(updatedSettings));
      
    } catch (err) {
      console.error('Error in updateAISetting:', err);
      setError('Failed to update AI setting');
      // Revert local state if error occurred
      setAiSettings(prev => ({ ...prev, [settingKey]: !value }));
    }
  };

  // Check if a specific AI feature is enabled
  const isFeatureEnabled = (featureKey: keyof AISettings): boolean => {
    return aiSettings[featureKey];
  };

  // Reset all AI settings to defaults
  const resetAISettings = async () => {
    if (!user) return;
    
    try {
      setError(null);
      
      // Remove settings from localStorage
      localStorage.removeItem(`ai-settings-${user.id}`);
      
      // Reset local state to defaults (all OFF)
      setAiSettings(defaultAISettings);
    } catch (err) {
      console.error('Error in resetAISettings:', err);
      setError('Failed to reset AI settings');
    }
  };

  // Clear existing AI settings and start fresh (for debugging)
  const clearAISettings = async () => {
    if (!user) return;
    
    try {
      setError(null);
      
      // Remove settings from localStorage
      localStorage.removeItem(`ai-settings-${user.id}`);
      
      // Set all settings to true (ON) - default state
      setAiSettings({
        autoLeadScoring: true,
        autoDealScoring: true,
        smartCallScheduling: true,
        autoSummaryGeneration: true,
        aiChatAssistant: true,
      });
    } catch (err) {
      console.error('Error in clearAISettings:', err);
      setError('Failed to clear AI settings');
    }
  };

  return {
    aiSettings,
    loading,
    error,
    updateAISetting,
    isFeatureEnabled,
    resetAISettings,
    clearAISettings,
  };
}; 