import { useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';

// Get or create session ID
const getSessionId = () => {
  let sessionId = sessionStorage.getItem('analytics_session_id');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    sessionStorage.setItem('analytics_session_id', sessionId);
  }
  return sessionId;
};

export const useAnalytics = () => {
  // Track page/section view
  const trackView = async (sectionName: string, itemId?: string, itemTitle?: string) => {
    const sessionId = getSessionId();
    try {
      await supabase.from('analytics_views').insert({
        session_id: sessionId,
        section_name: sectionName,
        item_id: itemId || null,
        item_title: itemTitle || null,
      });
    } catch (error) {
      console.error('Analytics tracking error:', error);
    }
  };

  // Track click event
  const trackClick = async (
    sectionName: string,
    clickType: string,
    itemId?: string,
    itemTitle?: string
  ) => {
    const sessionId = getSessionId();
    try {
      await supabase.from('analytics_clicks').insert({
        session_id: sessionId,
        section_name: sectionName,
        item_id: itemId || null,
        item_title: itemTitle || null,
        click_type: clickType,
      });
    } catch (error) {
      console.error('Analytics tracking error:', error);
    }
  };

  // Track time spent on a section
  const trackTimeSpent = async (sectionName: string, seconds: number, itemId?: string) => {
    const sessionId = getSessionId();
    try {
      await supabase.from('analytics_time_spent').insert({
        session_id: sessionId,
        section_name: sectionName,
        item_id: itemId || null,
        time_seconds: seconds,
      });
    } catch (error) {
      console.error('Analytics tracking error:', error);
    }
  };

  return { trackView, trackClick, trackTimeSpent };
};

// Hook to automatically track time spent in a section
export const useTimeTracking = (sectionName: string, itemId?: string) => {
  const startTimeRef = useRef<number>(Date.now());
  const { trackTimeSpent } = useAnalytics();

  useEffect(() => {
    startTimeRef.current = Date.now();

    return () => {
      const timeSpent = Math.floor((Date.now() - startTimeRef.current) / 1000);
      if (timeSpent > 0) {
        trackTimeSpent(sectionName, timeSpent, itemId);
      }
    };
  }, [sectionName, itemId, trackTimeSpent]);
};
