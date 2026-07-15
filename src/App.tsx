import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { toast } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { Navigation } from "@/components/layout/Navigation";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import Index from "./pages/Index";
import LeadsPage from "./pages/LeadsPage";
import AssistantPage from "./pages/AssistantPage";
import DealsPage from "./pages/DealsPage";
import CalendarPage from "./pages/CalendarPage";
import MessagesPage from "./pages/MessagesPage";
import SettingsPage from "./pages/SettingsPage";
import AuthPage from "./pages/AuthPage";
import NotFound from "./pages/NotFound";
import LandingPage from "./pages/LandingPage";

const queryClient = new QueryClient();

// MFA Challenge Component
const AuthMFA = () => {
  const [code, setCode] = useState('');
  const [factorId, setFactorId] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [loading, setLoading] = useState(false);
  const { signOut } = useAuth();

  useEffect(() => {
    const setupMFA = async () => {
      try {
        // Get MFA factors
        const { data: factorsData, error: factorsError } = await supabase.auth.mfa.listFactors();
        
        if (factorsError) {
          toast.error('Error retrieving MFA factors: ' + factorsError.message);
          return;
        }

        const totpFactors = factorsData?.totp || [];
        
        if (totpFactors.length === 0) {
          toast.error('No MFA factors found.');
          return;
        }

        // Create challenge
        const factor = totpFactors[0];
        const { data: challengeData, error: challengeError } = await supabase.auth.mfa.challenge({
          factorId: factor.id,
        });

        if (challengeError) {
          toast.error('MFA Challenge failed: ' + challengeError.message);
          return;
        }

        setFactorId(factor.id);
        setChallengeId(challengeData.id);
      } catch (err) {
        toast.error('Error setting up MFA challenge.');
      }
    };

    setupMFA();
  }, []);

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.mfa.verify({
        factorId,
        challengeId,
        code,
      });

      if (error) {
        toast.error('Invalid OTP: ' + error.message);
        setLoading(false);
        return;
      }

      if (data?.session) {
        toast.success('Successfully verified!');
        await supabase.auth.setSession(data.session);
        // The app will automatically redirect due to auth state change
      } else {
        toast.error('No session returned after OTP verification.');
        setLoading(false);
      }
    } catch (err) {
      toast.error('Error verifying OTP.');
      setLoading(false);
    }
  };

  const handleBackToLogin = async () => {
    await signOut();
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="max-w-md w-full p-6 bg-card shadow-lg rounded-xl">
        <h2 className="text-2xl font-bold mb-4 text-center">Two-Factor Authentication</h2>
        <p className="text-sm text-muted-foreground mb-4 text-center">
          Enter the 6-digit code from your authenticator app
        </p>
        <form onSubmit={handleVerifyOtp}>
          <input
            type="text"
            placeholder="6-digit OTP"
            className="w-full p-3 mb-4 border rounded-lg"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
            autoFocus
            maxLength={6}
            pattern="[0-9]{6}"
          />
          <button
            type="submit"
            className="w-full bg-primary text-primary-foreground py-3 rounded-lg hover:bg-primary/90 mb-3"
            disabled={loading}
          >
            {loading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>
        
        <div className="text-center">
          <button
            onClick={handleBackToLogin}
            className="text-sm text-muted-foreground hover:text-foreground underline"
          >
            Back to Login
          </button>
        </div>
      </div>
    </div>
  );
};

// App with MFA wrapper
const AppWithMFA = () => {
  const [readyToShow, setReadyToShow] = useState(false);
  const [showMFAScreen, setShowMFAScreen] = useState(false);
  const { user, loading } = useAuth();

  useEffect(() => {
    const checkMFA = async () => {
      if (!user) {
        setReadyToShow(true);
        return;
      }

      try {
        const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
        
        if (error) {
          // If there's an error checking MFA, assume no MFA is required
          setShowMFAScreen(false);
          setReadyToShow(true);
          return;
        }

        
        if (data.nextLevel === 'aal2' && data.nextLevel !== data.currentLevel) {
          setShowMFAScreen(true);
        } else {
          setShowMFAScreen(false);
        }
      } catch (err) {
        // If there's an exception, assume no MFA is required
        setShowMFAScreen(false);
      } finally {
        setReadyToShow(true);
      }
    };

    if (!loading) {
      checkMFA();
    }
  }, [user, loading]);

  if (!readyToShow || loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (showMFAScreen) {
    return <AuthMFA />;
  }

  return <AppContent />;
};

// Main app content
const AppContent = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="md:ml-64 p-6">
        <Routes>
          <Route path="/dashboard" element={<Index />} />
          <Route path="/leads" element={<LeadsPage />} />
          <Route path="/assistant" element={<AssistantPage />} />
          <Route path="/deals" element={<DealsPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  );
};

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/auth" replace />;
  }
  
  return <>{children}</>;
};

const PublicRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  if (user) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/auth" element={
              <PublicRoute>
                <AuthPage />
              </PublicRoute>
            } />
            {/* Protected dashboard routes */}
            <Route path="/*" element={
              <ProtectedRoute>
                <AppWithMFA />
              </ProtectedRoute>
            } />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
