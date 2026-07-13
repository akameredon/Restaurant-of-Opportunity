import express from 'express';
import multer from 'multer';
import { supabase } from '../db.js';
import { callTranscribeTag } from '../ai/call.js';

const router = express.Router();
const upload = multer({ 
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB limit
  storage: multer.memoryStorage()
});

router.post('/', upload.single('audio'), async (req, res) => {
  // Use SSE
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive'
  });

  const sendEvent = (data: any) => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  };

  if (!req.file) {
    sendEvent({ type: 'error', error: { type: 'invalid_audio', reason: 'No audio file uploaded' } });
    res.end();
    return;
  }

  const userId = req.body.userId;
  if (!userId) {
    sendEvent({ type: 'error', error: { type: 'unknown_error', message: 'Missing userId' } });
    res.end();
    return;
  }

  sendEvent({ type: 'status', status: 'uploading' });

  // Get categories from DB
  const { data: categories, error: dbError } = await supabase
    .from('categories')
    .select('name');

  const existingCategories = categories ? categories.map(c => c.name) : [];
  
  sendEvent({ type: 'status', status: 'processing', startedAt: Date.now() });

  // Transcribe and tag
  const result = await callTranscribeTag({
    audioBuffer: req.file.buffer,
    mimeType: req.file.mimetype || 'audio/webm',
    existingCategories,
    maxTokens: 500,
    timeoutMs: 30000
  });

  if (result.error) {
    sendEvent({ type: 'error', error: result.error });
  } else if (result.ok) {
    sendEvent({ type: 'complete', transcript: result.ok.transcript, tags: result.ok.tags });
  }

  res.end();
});

export default router;
