import express from 'express';
import { supabase } from '../db.js';

const router = express.Router();

router.post('/onboard', async (req, res) => {
  const { deviceToken, phoneNumber } = req.body;
  if (!deviceToken) {
    return res.status(400).json({ error: 'deviceToken is required' });
  }

  // Upsert user based on device token
  let { data: user, error } = await supabase
    .from('users')
    .select('id')
    .eq('device_token', deviceToken)
    .single();

  if (error || !user) {
    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert([{ device_token: deviceToken, phone_number: phoneNumber }])
      .select('id')
      .single();
    
    if (insertError) {
      return res.status(500).json({ error: insertError.message });
    }
    user = newUser;
  }

  res.json({ userId: user.id });
});

router.post('/:userId/tags', async (req, res) => {
  const { userId } = req.params;
  const { tags } = req.body;

  if (!Array.isArray(tags)) {
    return res.status(400).json({ error: 'tags must be an array of strings' });
  }

  const { error } = await supabase
    .from('users')
    .update({ tags, last_active_at: new Date().toISOString() })
    .eq('id', userId);

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json({ success: true });
});

export default router;
