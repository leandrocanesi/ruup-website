import { useCallback } from 'react';

// Validate if we're on a legitimate domain to prevent spam tracking
const isValidDomain = () => {
  const hostname = window.location.hostname;
  const validDomains = ['ruup.com.br', 'www.ruup.com.br', 'localhost'];
  return validDomains.includes(hostname);
};

// Check if gtag is available and domain is valid
const isAnalyticsReady = () => {
  return typeof window !== 'undefined' && 
         typeof window.gtag === 'function' && 
         isValidDomain();
};

export const useAnalytics = () => {
  // Track page views with spam protection
  const trackPageView = useCallback((page_title?: string, page_location?: string) => {
    if (!isAnalyticsReady()) return;
    
    window.gtag('event', 'page_view', {
      page_title: page_title || document.title,
      page_location: page_location || window.location.href,
      hostname_verification: window.location.hostname
    });
  }, []);

  // Track custom events with validation
  const trackEvent = useCallback((action: string, category: string, label?: string, value?: number) => {
    if (!isAnalyticsReady()) return;
    
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
      hostname_verification: window.location.hostname
    });
  }, []);

  // Track business-specific events
  const trackBusinessEvent = useCallback((eventName: string, parameters?: Record<string, any>) => {
    if (!isAnalyticsReady()) return;
    
    const sanitizedParams = {
      ...parameters,
      hostname_verification: window.location.hostname,
      timestamp: new Date().toISOString()
    };
    
    window.gtag('event', eventName, sanitizedParams);
  }, []);

  // Track contact attempts
  const trackContact = useCallback((method: 'whatsapp' | 'email' | 'form') => {
    trackBusinessEvent('contact_attempt', {
      contact_method: method,
      page: window.location.pathname
    });
  }, [trackBusinessEvent]);

  // Track service interest
  const trackServiceInterest = useCallback((service: string) => {
    trackBusinessEvent('service_interest', {
      service_name: service,
      page: window.location.pathname
    });
  }, [trackBusinessEvent]);

  return {
    trackPageView,
    trackEvent,
    trackBusinessEvent,
    trackContact,
    trackServiceInterest,
    isValidDomain: isValidDomain()
  };
};

// Global gtag type declaration
declare global {
  interface Window {
    gtag: (...args: any[]) => void;
    dataLayer: any[];
  }
}