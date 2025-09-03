import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAnalytics } from '@/hooks/useAnalytics';

interface AnalyticsProviderProps {
  children: React.ReactNode;
}

export const AnalyticsProvider = ({ children }: AnalyticsProviderProps) => {
  const location = useLocation();
  const { trackPageView, isValidDomain } = useAnalytics();

  useEffect(() => {
    // Only track if we're on a valid domain
    if (isValidDomain) {
      trackPageView();
    }
  }, [location.pathname, trackPageView, isValidDomain]);

  return <>{children}</>;
};