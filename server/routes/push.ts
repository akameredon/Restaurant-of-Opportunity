import express from 'express';
import { supabase } from '../db.js';
import webpush from 'web-push';

const router = express.Router();

// Only set VAPID details if they exist in env to prevent crashing on boot
if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
  webpush.setVapidDetails(
    'mailto:hello@restaurantofopportunity.com',
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY
  );
}

router.post('/subscribe', async (req, res) => {
  const { userId, subscription } = req.body;

  if (!userId || !subscription) {
    return res.status(400).json({ error: 'userId and subscription are required' });
  }

  const { error } = await supabase
    .from('users')
    .update({ push_subscription: subscription })
    .eq('id', userId);

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json({ success: true });
});

export default router;
