import { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

export function useUserId() {
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    async function initUser() {
      // 1. Check local storage for deviceToken
      let token = localStorage.getItem('device_token');
      if (!token) {
        token = uuidv4();
        localStorage.setItem('device_token', token);
      }

      // 2. onboard to get userId
      try {
        const res = await fetch('/api/users/onboard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ deviceToken: token }),
        });
        const data = await res.json();
        if (data.userId) {
          setUserId(data.userId);
          localStorage.setItem('user_id', data.userId);
        }
      } catch (err) {
        console.error('Failed to onboard user', err);
        // Fallback to local storage if API fails, though API shouldn't fail
        const cached = localStorage.getItem('user_id');
        if (cached) setUserId(cached);
      }
    }

    initUser();
  }, []);

  return userId;
}
