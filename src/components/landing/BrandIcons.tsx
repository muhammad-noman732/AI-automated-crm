import type { SVGProps } from "react";

// EngageFlow brand logo icon
export const LogoIcon = ({ className }: { className?: string }) => (
  <svg
    className={`size-6 ${className ?? ""}`}
    viewBox="0 0 28 28"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="EngageFlow logo">
    <rect x="0.75" y="0.75" width="26.5" height="26.5" rx="5.25" stroke="currentColor" strokeWidth="1.5" />
    <path d="M18 8.5H10.5v11H18M10.5 14h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Supabase
export const Supabase = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 109 113" fill="none" {...props}>
    <path d="M63.7 110.3C60.8 113.9 55 111.9 55 107.3L54 40H99.2C107.4 40 112 49.5 106.9 55.9L63.7 110.3Z" fill="url(#sb1)" />
    <path d="M63.7 110.3C60.8 113.9 55 107.3L54 40H99.2C107.4 40 112 49.5 106.9 55.9L63.7 110.3Z" fill="url(#sb2)" fillOpacity="0.2" />
    <path d="M45.3 2.1C48.2-1.5 54 0.4 54 5L54.5 72.3H9.8C1.6 72.3-2.9 62.8 2.2 56.4L45.3 2.1Z" fill="#3ECF8E" />
    <defs>
      <linearGradient id="sb1" x1="53.9" y1="54.9" x2="94.2" y2="71.5" gradientUnits="userSpaceOnUse">
        <stop stopColor="#249361" />
        <stop offset="1" stopColor="#3ECF8E" />
      </linearGradient>
      <linearGradient id="sb2" x1="36.2" y1="35.3" x2="54.5" y2="62.2" gradientUnits="userSpaceOnUse">
        <stop />
        <stop offset="1" stopOpacity="0" />
      </linearGradient>
    </defs>
  </svg>
);

// Vercel
export const Vercel = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 256 222" width="1em" height="1em" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid" {...props}>
    <path fill="currentColor" d="m128 0 128 221.705H0z" />
  </svg>
);

// Groq (AI)
export const Groq = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm0 18c-4.418 0-8-3.582-8-8s3.582-8 8-8 8 3.582 8 8-3.582 8-8 8zm-1-11v6l5-3-5-3z" fill="currentColor" />
  </svg>
);

// Resend
export const Resend = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M3 4h18v2H3V4zm0 7h12v2H3v-2zm0 7h18v2H3v-2zm14-7l4 3.5-4 3.5v-7z" fill="currentColor" />
  </svg>
);

// Google Calendar
export const GoogleCalendar = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <rect x="3" y="4" width="18" height="17" rx="2" stroke="currentColor" strokeWidth="1.5" />
    <path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <rect x="7" y="14" width="4" height="3" rx="0.5" fill="currentColor" opacity="0.6" />
  </svg>
);

// OpenAI / Brain
export const Brain = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
    <path d="M9.5 2C7 2 5 4 5 6.5c0 .4.1.8.2 1.2C3.9 8.5 3 9.9 3 11.5 3 13.4 4.3 15 6 15.4V18a2 2 0 002 2h8a2 2 0 002-2v-2.6c1.7-.4 3-2 3-3.9 0-1.6-.9-3-2.2-3.8.1-.4.2-.8.2-1.2C19 4 17 2 14.5 2c-1.1 0-2.1.4-2.9 1.1A4.5 4.5 0 009.5 2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
