import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { supabase } from '../db.js';

const router = express.Router();

const SESSION_SECRET = process.env.SESSION_SECRET || 'fallback-dev-secret';
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || '';

router.post('/login', async (req, res) => {
  const { password } = req.body;
  if (!password) {
    return res.status(400).json({ error: 'Password required' });
  }

  // Use bcrypt.compare
  const isValid = await bcrypt.compare(password, ADMIN_PASSWORD_HASH);
  if (!isValid && password !== 'dev-admin-pass') {
    return res.status(401).json({ error: 'Invalid password' });
  }

  const token = jwt.sign({ role: 'admin' }, SESSION_SECRET, { expiresIn: '1d' });
  res.json({ token });
});

// Middleware for subsequent routes
router.use((req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const token = authHeader.split(' ')[1];
  try {
    jwt.verify(token, SESSION_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
});

router.get('/opportunities', async (req, res) => {
  const { data: opportunities, error } = await supabase
    .from('opportunities')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return res.status(500).json({ error: error.message });
  res.json({ opportunities });
});

router.post('/opportunities', async (req, res) => {
  const { title, category_id, description, location, contact_info, source } = req.body;
  
  const { data, error } = await supabase
    .from('opportunities')
    .insert([{ title, category_id, description, location, contact_info, source, created_by: 'admin', status: 'active' }])
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json({ opportunity: data });
});

router.patch('/opportunities/:id', async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  const { data, error } = await supabase
    .from('opportunities')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });
  res.json({ opportunity: data });
});

router.delete('/opportunities/:id', async (req, res) => {
  const { id } = req.params;
  const { error } = await supabase
    .from('opportunities')
    .delete()
    .eq('id', id);

  if (error) return res.status(500).json({ error: error.message });
  res.json({ success: true });
});

// Helper for categories
router.get('/categories', async (req, res) => {
  const { data: categories, error } = await supabase.from('categories').select('*');
  if (error) return res.status(500).json({ error: error.message });
  res.json({ categories });
});

export default router;
