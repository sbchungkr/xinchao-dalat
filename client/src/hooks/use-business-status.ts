import { useState, useEffect, useCallback } from 'react';
import { 
  getBusinessStatus, 
  clearBusinessHoursCache,
  BusinessHoursData, 
  BusinessStatusResult 
} from '@/lib/business-hours';

// Custom hook for business status with smart timer
export function useBusinessStatus(hours: BusinessHoursData | undefined): BusinessStatusResult & { refresh: () => void } {
  const [status, setStatus] = useState<BusinessStatusResult>({
    status: 'open',
    message: '',
    nextTransitionAt: null
  });

  const calculateStatus = useCallback(() => {
    if (!hours) {
      return {
        status: 'open' as const,
        message: '',
        nextTransitionAt: null
      };
    }
    return getBusinessStatus(hours);
  }, [hours]);

  const refresh = useCallback(() => {
    if (hours) {
      clearBusinessHoursCache(hours);
    }
    setStatus(calculateStatus());
  }, [hours, calculateStatus]);

  useEffect(() => {
    // Calculate initial status
    const newStatus = calculateStatus();
    setStatus(newStatus);

    // Set up smart timer for next transition
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const scheduleNextUpdate = () => {
      const currentStatus = getBusinessStatus(hours || {});
      
      if (currentStatus.nextTransitionAt) {
        const now = new Date();
        const msUntilTransition = currentStatus.nextTransitionAt.getTime() - now.getTime();
        
        if (msUntilTransition > 0) {
          // Add 1 second buffer to ensure we're past the transition time
          timeoutId = setTimeout(() => {
            setStatus(calculateStatus());
            scheduleNextUpdate();
          }, msUntilTransition + 1000);
        }
      } else {
        // Schedule next update at midnight if no transition found
        const now = new Date();
        const midnight = new Date(now);
        midnight.setDate(midnight.getDate() + 1);
        midnight.setHours(0, 0, 0, 0);
        const msUntilMidnight = midnight.getTime() - now.getTime();
        
        timeoutId = setTimeout(() => {
          setStatus(calculateStatus());
          scheduleNextUpdate();
        }, msUntilMidnight + 1000);
      }
    };

    if (hours) {
      scheduleNextUpdate();
    }

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [hours, calculateStatus]);

  return { ...status, refresh };
}
