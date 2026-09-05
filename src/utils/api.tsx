import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export interface ApiNotification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
}

// Global Event Target for notifications
const notificationEventTarget = new EventTarget();

export const apiNotificationSystem = {
  notify: (notification: Omit<ApiNotification, 'id'>) => {
    const id = Math.random().toString(36).substring(2, 9);
    const event = new CustomEvent('api-notification', {
      detail: { ...notification, id }
    });
    notificationEventTarget.dispatchEvent(event);
    return id;
  },
  
  success: (message: string, title = 'Success') => {
    return apiNotificationSystem.notify({ type: 'success', title, message });
  },
  
  error: (message: string, title = 'API Error') => {
    return apiNotificationSystem.notify({ type: 'error', title, message });
  },
  
  warning: (message: string, title = 'Warning') => {
    return apiNotificationSystem.notify({ type: 'warning', title, message });
  },
  
  info: (message: string, title = 'Notification') => {
    return apiNotificationSystem.notify({ type: 'info', title, message });
  }
};

// Client-side cache for GET requests to achieve sub-200ms page transitions
const clientApiCache = new Map<string, { bodyText: string; status: number; statusText: string; headers: HeadersInit; timestamp: number }>();

/**
 * Custom fetch wrapper that intercepts failures and fires elegant user notifications.
 * Implements a standard fetch signature so it acts as a drop-in replacement.
 */
export async function apiFetch(
  input: RequestInfo | URL,
  init?: RequestInit & { suppressNotifications?: boolean; cacheTtlMs?: number }
): Promise<Response> {
  const urlString = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
  const method = (init?.method || 'GET').toUpperCase();
  const cacheTtlMs = init?.cacheTtlMs;

  // Serve from cache if valid GET request with cacheTtlMs specified
  if (method === 'GET' && cacheTtlMs && cacheTtlMs > 0) {
    const cached = clientApiCache.get(urlString);
    if (cached && (Date.now() - cached.timestamp < cacheTtlMs)) {
      return new Response(cached.bodyText, {
        status: cached.status,
        statusText: cached.statusText,
        headers: cached.headers
      });
    }
  }

  try {
    const response = await fetch(input, init);

    if (response.ok && method === 'GET' && cacheTtlMs && cacheTtlMs > 0) {
      const clone = response.clone();
      clone.text().then(text => {
        clientApiCache.set(urlString, {
          bodyText: text,
          status: response.status,
          statusText: response.statusText,
          headers: Array.from(response.headers.entries()),
          timestamp: Date.now()
        });
      }).catch(() => {});
    }
    
    if (!response.ok) {
      // Gracefully handle HTTP status code failures (4xx, 5xx)
      let errorMessage = `Server responded with status ${response.status}: ${response.statusText}`;
      
      try {
        // Try to parse rich error details returned by server JSON
        const clone = response.clone();
        const data = await clone.json();
        if (data && typeof data === 'object') {
          errorMessage = data.error || data.message || data.details || errorMessage;
        }
      } catch {
        // Fallback to text body if JSON parsing fails
        try {
          const clone = response.clone();
          const text = await clone.text();
          if (text && text.length < 150) {
            errorMessage = text;
          }
        } catch {}
      }
      
      console.error(`[API Fetch Fail] URL: ${urlString} | Status: ${response.status} | Error: ${errorMessage}`);
      
      if (!init?.suppressNotifications) {
        apiNotificationSystem.notify({
          type: 'error',
          title: 'Service Request Failed',
          message: errorMessage
        });
      }
    }
    
    return response;
  } catch (error: any) {
    // Gracefully handle raw network failures, CORS, DNS issues or offline states
    const isOffline = !navigator.onLine;
    const errorMsg = isOffline 
      ? 'No internet connection detected. Please verify your connection.'
      : error.message || 'The server could not be reached or request was blocked.';
      
    console.error(`[API Connectivity Exception] URL: ${urlString} | Detail:`, error);
    
    if (!init?.suppressNotifications) {
      apiNotificationSystem.notify({
        type: 'error',
        title: isOffline ? 'Internet Offline' : 'API Connectivity Failure',
        message: `${errorMsg} (Endpoint: ${urlString.split('?')[0]})`
      });
    }
    
    throw error; // Rethrow to let callers preserve local catch workflow
  }
}

/**
 * Beautiful, floating notification toast controller that hooks into App lifecycle.
 */
export function GlobalNotificationContainer() {
  const [notifications, setNotifications] = useState<ApiNotification[]>([]);

  useEffect(() => {
    const handleNotification = (event: Event) => {
      const customEvent = event as CustomEvent<ApiNotification>;
      const detail = customEvent.detail;
      
      setNotifications((prev) => [...prev, detail]);
      
      const duration = detail.duration || 5000;
      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== detail.id));
      }, duration);
    };

    notificationEventTarget.addEventListener('api-notification', handleNotification);
    return () => {
      notificationEventTarget.removeEventListener('api-notification', handleNotification);
    };
  }, []);

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <div className="fixed top-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none">
      <AnimatePresence>
        {notifications.map((n) => {
          // Determine status-specific colors
          const iconColors = {
            success: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/20',
            error: 'text-rose-400 bg-rose-950/40 border-rose-500/20',
            warning: 'text-amber-400 bg-amber-950/40 border-amber-500/20',
            info: 'text-indigo-400 bg-indigo-950/40 border-indigo-500/20'
          };

          return (
            <motion.div
              key={n.id}
              layout
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
              className="pointer-events-auto bg-slate-900/95 backdrop-blur-md border border-slate-800 rounded-xl p-4 shadow-2xl flex items-start gap-3 text-sm overflow-hidden relative"
            >
              {/* Status color bar accent */}
              <div 
                className={`absolute left-0 top-0 bottom-0 w-1 ${
                  n.type === 'success' ? 'bg-emerald-500' :
                  n.type === 'error' ? 'bg-rose-500' :
                  n.type === 'warning' ? 'bg-amber-500' : 'bg-indigo-500'
                }`}
              />

              <div className="flex-1 min-w-0 pl-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-100 tracking-tight text-sm">
                    {n.title}
                  </span>
                  <button
                    onClick={() => removeNotification(n.id)}
                    className="text-slate-500 hover:text-slate-300 transition-colors p-0.5 rounded-md hover:bg-slate-800/50 cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
                <p className="text-slate-300 text-xs font-medium leading-relaxed select-text">
                  {n.message}
                </p>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
