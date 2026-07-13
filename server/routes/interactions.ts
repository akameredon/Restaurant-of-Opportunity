import express from 'express';
import { supabase } from '../db.js';

const router = express.Router();

router.post('/', async (req, res) => {
  const { userId, opportunityId, action } = req.body;

  if (!userId || !opportunityId || !action) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  if (!['served', 'asked_about', 'applied', 'dismissed'].includes(action)) {
    return res.status(400).json({ error: 'Invalid action' });
  }

  const { error } = await supabase.from('interactions').insert([{
    user_id: userId,
    opportunity_id: opportunityId,
    action
  }]);

  if (error) {
    return res.status(500).json({ error: error.message });
  }

  res.json({ success: true });
});

export default router;
