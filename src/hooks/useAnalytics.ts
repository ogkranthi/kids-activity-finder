/**
 * Lightweight client-side analytics: tracks page views, searches, and category clicks.
 * Sends events to /api/analytics (fire-and-forget, never blocks UI).
 * Falls back gracefully if the endpoint doesn't exist yet.
 */

interface AnalyticsEvent {
  type: 'pageview' | 'search' | 'category_click' | 'card_open' | 'save_toggle' | 'waitlist_signup';
  payload?: Record<string, string | number | boolean>;
}

function sendEvent(event: AnalyticsEvent): void {
  // Fire and forget — never await, never throw
  fetch('/api/analytics', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...event, ts: Date.now() }),
  }).catch(() => { /* silently ignore */ });
}

export function useAnalytics() {
  const trackPageView = () => sendEvent({ type: 'pageview' });

  const trackSearch = (query: string, resultCount: number) => {
    if (!query) return;
    sendEvent({ type: 'search', payload: { query: query.slice(0, 100), resultCount } });
  };

  const trackCategoryClick = (category: string) =>
    sendEvent({ type: 'category_click', payload: { category } });

  const trackCardOpen = (activityId: string, title: string) =>
    sendEvent({ type: 'card_open', payload: { activityId, title: title.slice(0, 80) } });

  const trackSaveToggle = (activityId: string, saved: boolean) =>
    sendEvent({ type: 'save_toggle', payload: { activityId, saved } });

  const trackWaitlistSignup = (zip: string) =>
    sendEvent({ type: 'waitlist_signup', payload: { zip } });

  return {
    trackPageView,
    trackSearch,
    trackCategoryClick,
    trackCardOpen,
    trackSaveToggle,
    trackWaitlistSignup,
  };
}
