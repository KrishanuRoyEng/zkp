"use client";

import { useState, useEffect, useCallback } from 'react';
import { checkHealth } from '@/lib/api';

type BackendStatus = 'checking' | 'online' | 'offline';

export function useBackendStatus(pollInterval = 30000) {
    const [status, setStatus] = useState<BackendStatus>('checking');
    const [lastCheck, setLastCheck] = useState<Date | null>(null);

    const check = useCallback(async () => {
        try {
            await checkHealth();
            setStatus('online');
        } catch {
            setStatus('offline');
        }
        setLastCheck(new Date());
    }, []);

    useEffect(() => {
        check();
        const interval = setInterval(check, pollInterval);
        return () => clearInterval(interval);
    }, [check, pollInterval]);

    return { status, lastCheck, refresh: check };
}
