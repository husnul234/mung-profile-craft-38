import { useEffect, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';

const getSessionId = () => {
  let sessionId = sessionStorage.getItem('analytics_session_id');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    sessionStorage.setItem('analytics_session_id', sessionId);
  }
  return sessionId;
};

export const useAnalytics = () => {
  const trackView = useCallback(async (sectionName: string, itemId?: string, itemTitle?: string) => {
    const sessionId = getSessionId();
    try {
      await supabase.from('analytics_views').insert({
        session_id: sessionId,
        section_name: sectionName,
        item_id: itemId || null,
        item_title: itemTitle || null,
        user_agent: navigator.userAgent || null,
        referrer: document.referrer || null,
      } as any);
    } catch (error) {
      console.error('Analytics tracking error:', error);
    }
  }, []);

  const trackClick = useCallback(async (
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
  }, []);

  const trackTimeSpent = useCallback(async (sectionName: string, seconds: number, itemId?: string) => {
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
  }, []);

  return { trackView, trackClick, trackTimeSpent };
};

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
