// AuthContext.tsx
import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { User, Session } from "@supabase/supabase-js";

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<void>;
  verifyOtp: (code: string, factorId: string, challengeId: string) => Promise<any>;
  showOtpInput: boolean;
  setUser: (user: User | null) => void;
  setSession: (session: Session | null) => void;
  mfa: { challengeId: string | null; factorId: string | null };
  setShowOtpInput: (show: boolean) => void;
  setMfa: (mfa: { challengeId: string | null; factorId: string | null }) => void;
  sessionTimeout: number;
  setSessionTimeout: (minutes: number) => void;
  showTimeoutWarning: boolean;
  setShowTimeoutWarning: (show: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const DEFAULT_TIMEOUT_MINUTES = 30;
const WARNING_BEFORE_MINUTES = 1; // Show warning 1 minute before logout

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [mfa, setMfa] = useState({ challengeId: null, factorId: null });
  const [showOtpInput, setShowOtpInput] = useState(false);
  // // for logout the user in session of setting
  // ok look here in the lead page what is the issue in ai leads ,in assistance page 
  const [sessionTimeout, setSessionTimeout] = useState(
    () => Number(localStorage.getItem('sessionTimeout')) || DEFAULT_TIMEOUT_MINUTES
  );
  const [lastActivity, setLastActivity] = useState(Date.now());
  const [showTimeoutWarning, setShowTimeoutWarning] = useState(false);
  const [timeoutWarningTimer, setTimeoutWarningTimer] = useState(null);
  const [logoutTimer, setLogoutTimer] = useState(null);

  // Listen for user activity
  useEffect(() => {
    const updateActivity = () => setLastActivity(Date.now());
    window.addEventListener("mousemove", updateActivity);
    window.addEventListener("keydown", updateActivity);
    window.addEventListener("click", updateActivity);
    return () => {
      window.removeEventListener("mousemove", updateActivity);
      window.removeEventListener("keydown", updateActivity);
      window.removeEventListener("click", updateActivity);
    };
  }, []);

  // Session timeout and warning logic
  useEffect(() => {
    if (!user) {
      setShowTimeoutWarning(false);
      if (timeoutWarningTimer) clearTimeout(timeoutWarningTimer);
      if (logoutTimer) clearTimeout(logoutTimer);
      return;
    }
    // Clear any previous timers
    if (timeoutWarningTimer) clearTimeout(timeoutWarningTimer);
    if (logoutTimer) clearTimeout(logoutTimer);

    const now = Date.now();
    const timeoutMs = sessionTimeout * 60 * 1000;
    const warningMs = (sessionTimeout - WARNING_BEFORE_MINUTES) * 60 * 1000;
    const timeSinceLast = now - lastActivity;
    const timeToWarning = Math.max(warningMs - timeSinceLast, 0);
    const timeToLogout = Math.max(timeoutMs - timeSinceLast, 0);

    // Set warning timer
    const warningTimer = setTimeout(() => {
      setShowTimeoutWarning(true);
    }, timeToWarning);
    setTimeoutWarningTimer(warningTimer);

    // Set logout timer
    const logoutT = setTimeout(() => {
      setShowTimeoutWarning(false);
      signOut();
      alert("You have been logged out due to inactivity.");
    }, timeToLogout);
    setLogoutTimer(logoutT);

    // Clean up on effect re-run
    return () => {
      clearTimeout(warningTimer);
      clearTimeout(logoutT);
    };
  }, [lastActivity, sessionTimeout, user]);

  // Reset warning if user becomes active
  useEffect(() => {
    if (showTimeoutWarning) {
      const handleActivity = () => setShowTimeoutWarning(false);
      window.addEventListener("mousemove", handleActivity);
      window.addEventListener("keydown", handleActivity);
      window.addEventListener("click", handleActivity);
      return () => {
        window.removeEventListener("mousemove", handleActivity);
        window.removeEventListener("keydown", handleActivity);
        window.removeEventListener("click", handleActivity);
      };
    }
  }, [showTimeoutWarning]);

  useEffect(() => {
    const getSession = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (data?.session) {
        setSession(data.session);
        setUser(data.session.user);
        console.log("[AuthContext] Initial session loaded:", data.session);
      }
      setLoading(false);
    };

    getSession();

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      console.log("[AuthContext] Auth state changed:", event, session);
      setSession(session);
      setUser(session?.user || null);
      if (!session) {
        setShowOtpInput(false); // hide OTP UI if logged out
      }
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    setLoading(true);
    console.log("[signIn] Attempting sign-in with:", email);
  
    try {
      // Step 1: Sign in using email and password
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (signInError) {
        console.error("[signIn] Error:", signInError);
        setLoading(false);
        return { error: signInError };
      }

      // Step 2: Check Authenticator Assurance Level (AAL)
      const { data: aalData, error: aalError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      
      if (aalError) {
        console.error("[signIn] Error checking AAL:", aalError);
        setLoading(false);
        return { error: aalError };
      }

      console.log("[signIn] AAL Data:", aalData);

      // Step 3: Check if MFA is required
      if (aalData.nextLevel === 'aal2' && aalData.nextLevel !== aalData.currentLevel) {
        // MFA is required - get factors and create challenge
        const { data: factorsData, error: factorsError } = await supabase.auth.mfa.listFactors();
        
        if (factorsError) {
          console.error("[signIn] Error fetching MFA factors:", factorsError);
          setLoading(false);
          return { error: factorsError };
        }

        const totpFactors = factorsData?.totp || [];

        if (totpFactors.length === 0) {
          console.error("[signIn] No MFA factors found but MFA is required");
          setLoading(false);
          return { error: { message: 'No MFA factors found but MFA is required' } };
        }

        // Create MFA challenge
        const factor = totpFactors[0];
        const { data: challengeData, error: challengeError } = await supabase.auth.mfa.challenge({
          factorId: factor.id,
        });

        if (challengeError) {
          console.error("[signIn] MFA challenge error:", challengeError);
          setLoading(false);
          return { error: challengeError };
        }

        console.log("[signIn] MFA challenge created successfully");
        setShowOtpInput(true);
        setMfa({ factorId: factor.id, challengeId: challengeData.id });
        setLoading(false);

        return {
          mfaRequired: true,
          user: signInData.user,
          factorId: factor.id,
          challengeId: challengeData.id,
        };
      } else {
        // No MFA required - user is fully authenticated
        console.log("[signIn] User authenticated successfully without MFA");
        setUser(signInData.user);
        setSession(signInData.session);
        setShowOtpInput(false);
        setLoading(false);
        
        return { success: true, user: signInData.user };
      }
    } catch (error) {
      console.error("[signIn] Unexpected error:", error);
      setLoading(false);
      return { error: { message: 'Unexpected error during sign-in' } };
    }
  };
  
  const verifyOtp = async (code: string, factorId: string, challengeId: string) => {
    console.log("[verifyOtp] Verifying TOTP:", { code, factorId, challengeId });

    try {
      const { data, error } = await supabase.auth.mfa.verify({
        factorId,
        challengeId,
        code,
      });

      if (error) {
        console.error("[verifyOtp] MFA verification failed:", error);
        return { error };
      }

      console.log("[verifyOtp] MFA verification successful, response:", data);

      // Wait a moment for the session to be properly established
      console.log("[verifyOtp] Waiting for session to be established...");
      await new Promise(resolve => setTimeout(resolve, 1000));

      // MFA verify doesn't return a session, so we need to get the current session
      console.log("[verifyOtp] Getting current session after MFA verification...");
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error("[verifyOtp] Error getting session:", sessionError);
        return { error: { message: 'Error retrieving session after OTP verification' } };
      }

      console.log("[verifyOtp] Session data:", sessionData);
      console.log("[verifyOtp] Session present:", !!sessionData?.session);

      if (sessionData?.session) {
        console.log("[verifyOtp] Current session found, updating state...");
        setSession(sessionData.session);
        setUser(sessionData.session.user);
        setShowOtpInput(false);
        setLoading(false);
        return { success: true, session: sessionData.session };
      }

      // If still no session, check AAL to see if MFA is complete
      console.log("[verifyOtp] Checking AAL after OTP verification...");
      const { data: aalData, error: aalError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      
      if (aalError) {
        console.error("[verifyOtp] Error checking AAL:", aalError);
        return { error: { message: 'Error checking authentication level after OTP verification' } };
      }

      console.log("[verifyOtp] AAL after OTP:", aalData);
      console.log("[verifyOtp] Current AAL level:", aalData.currentLevel);

      // If AAL shows we're at level 2, we're authenticated
      if (aalData.currentLevel === 'aal2') {
        console.log("[verifyOtp] AAL2 achieved, authentication complete");
        setShowOtpInput(false);
        setLoading(false);
        return { success: true };
      }

      // If we reach here, something went wrong
      console.error("[verifyOtp] No valid session or AAL after OTP verification");
      return { error: { message: 'Authentication completed but session could not be established' } };
      
    } catch (error) {
      console.error("[verifyOtp] Unexpected error:", error);
      return { error: { message: 'Unexpected error during OTP verification' } };
    }
  };

  const signOut = async () => {
    console.log("[signOut] Signing out...");
    
    try {
      // Clear all MFA state first
      setShowOtpInput(false);
      setMfa({ challengeId: null, factorId: null });
      
      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      
      if (error) {
        console.error("[signOut] Error during sign out:", error);
      }
      
      // Clear all auth state
      setUser(null);
      setSession(null);
      setLoading(false);
      
      console.log("[signOut] Sign out completed successfully");
    } catch (error) {
      console.error("[signOut] Exception during sign out:", error);
      // Force clear state even if there's an error
      setUser(null);
      setSession(null);
      setShowOtpInput(false);
      setMfa({ challengeId: null, factorId: null });
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        signIn,
        signOut,
        verifyOtp,
        showOtpInput,
        setUser,
        setSession,
        mfa,
        setShowOtpInput,
        setMfa,
        sessionTimeout,
        setSessionTimeout,
        showTimeoutWarning,
        setShowTimeoutWarning,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
