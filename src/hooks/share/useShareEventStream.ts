import { useEffect, useRef, useState } from 'react';

/**
 * useShareEventStream Hook - Connects to real-time event stream for share page
 * Provides live updates for payment status changes and other split events
 */
export function useShareEventStream(shareCode: string | null) {
  const eventSourceRef = useRef<EventSource | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    if (!shareCode) {
      setIsConnected(false);
      return;
    }

    // Create event source connection
    const eventSource = new EventSource(`/api/events/public/${shareCode}`);
    eventSourceRef.current = eventSource;

    // Handle connection events
    eventSource.onopen = () => {
      console.log('Event stream connected for share code:', shareCode);
      setIsConnected(true);
    };

    eventSource.onerror = (error) => {
      console.error('Event stream error:', error);
      setIsConnected(false);
    };

    // Handle incoming events
    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        console.log('Received event:', data);

        // Handle different event types
        switch (data.type) {
          case 'connected':
            console.log('Connected to event stream');
            setIsConnected(true);
            break;
          case 'payment_status_changed':
            // This would trigger a refetch of the share data
            // The actual refetch logic would be handled by the component using this hook
            console.log('Payment status changed:', data);
            break;
          default:
            console.log('Unknown event type:', data.type);
        }
      } catch (error) {
        console.error('Error parsing event data:', error);
      }
    };

    // Cleanup on unmount
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
      setIsConnected(false);
    };
  }, [shareCode]);

  // Return the connection status and event source
  return {
    isConnected,
    eventSource: eventSourceRef.current,
  };
}
