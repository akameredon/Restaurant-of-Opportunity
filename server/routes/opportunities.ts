import express from 'express';
import { supabase } from '../db.js';

const router = express.Router();

router.get('/match', async (req, res) => {
  const { userId, limit = 5 } = req.query;

  if (!userId) {
    return res.status(400).json({ error: 'userId is required' });
  }

  // Get user tags
  const { data: user, error: userError } = await supabase
    .from('users')
    .select('tags')
    .eq('id', userId as string)
    .single();

  if (userError || !user) {
    return res.status(404).json({ error: 'User not found' });
  }

  // We need to fetch opportunities where the opportunity category name is inside the user's tags array.
  // In a real app we'd do a more complex matching, or match category_id.
  // For V1, we'll fetch categories first
  const { data: categories } = await supabase.from('categories').select('id, name');
  
  let matchingCategoryIds: string[] = [];
  if (categories && user.tags.length > 0) {
    const userTagsLower = user.tags.map(t => t.toLowerCase());
    matchingCategoryIds = categories
      .filter(c => userTagsLower.includes(c.name.toLowerCase()))
      .map(c => c.id);
  }

  let query = supabase
    .from('opportunities')
    .select('*')
    .eq('status', 'active');
  
  if (matchingCategoryIds.length > 0) {
    query = query.in('category_id', matchingCategoryIds);
  }
  
  const { data: opportunities, error: oppError } = await query
    .limit(Number(limit))
    .order('created_at', { ascending: false });

  if (oppError) {
    return res.status(500).json({ error: oppError.message });
  }

  // Log "served" interactions
  if (opportunities && opportunities.length > 0) {
    const interactionsToInsert = opportunities.map(opp => ({
      user_id: userId,
      opportunity_id: opp.id,
      action: 'served'
    }));
    await supabase.from('interactions').insert(interactionsToInsert);
  }

  res.json({ opportunities });
});

export default router;
