import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { enableVisualEditing } from '@sanity/visual-editing-standalone';
import '@sanity/visual-editing-standalone/styles.css';
import { queryStore } from './queryStore';

type HistoryUpdate = { type: 'push' | 'pop' | 'replace'; url: string };

/** Connects the website to the dashboard around it: outlines, live edits and page changes. */
export default function DashboardBridge() {
  const navigate = useNavigate();
  const location = useLocation();
  const navigateRef = useRef(navigate);
  const reportRef = useRef<((update: HistoryUpdate) => void) | null>(null);
  const url = `${location.pathname}${location.search}${location.hash}`;
  const urlRef = useRef(url);
  navigateRef.current = navigate;
  urlRef.current = url;

  useEffect(() => {
    const stopEditing = enableVisualEditing({
      history: {
        subscribe: (report) => {
          reportRef.current = report;
          report({ type: 'replace', url: urlRef.current });
          return () => {
            reportRef.current = null;
          };
        },
        update: (update) => {
          if (update.type === 'pop') navigateRef.current(-1);
          else navigateRef.current(update.url, { replace: update.type === 'replace' });
        },
      },
      // Edits already arrive live; only the refresh button reloads the page
      refresh: (payload) => {
        if (payload.source !== 'manual') return Promise.resolve();
        window.location.reload();
        return new Promise(() => {});
      },
    });
    const stopLive = queryStore.enableLiveMode({});
    return () => {
      stopLive();
      stopEditing();
    };
  }, []);

  useEffect(() => {
    reportRef.current?.({ type: 'push', url });
  }, [url]);

  return null;
}
