import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mic, Square, Loader2, Check } from 'lucide-react';
import { useUserId } from '../hooks/useUserId';

export default function Onboarding() {
  const [status, setStatus] = useState<'idle' | 'recording' | 'uploading' | 'processing' | 'complete' | 'error'>('idle');
  const [tags, setTags] = useState<string[]>([]);
  const [transcript, setTranscript] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const navigate = useNavigate();
  const userId = useUserId();

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        await uploadAudio(audioBlob);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setStatus('recording');
    } catch (err) {
      console.error(err);
      setErrorMsg('Could not access microphone. Please check permissions.');
      setStatus('error');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const uploadAudio = async (blob: Blob) => {
    if (!userId) {
      setErrorMsg('User ID not initialized.');
      setStatus('error');
      return;
    }

    setStatus('uploading');
    const formData = new FormData();
    formData.append('audio', blob, 'voice-note.webm');
    formData.append('userId', userId);

    try {
      const response = await fetch('/api/voice-notes', {
        method: 'POST',
        body: formData,
      });
      
      const reader = response.body?.getReader();
      if (!reader) throw new Error('No readable stream');
      const decoder = new TextDecoder();
      
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value, { stream: true });
        const events = chunk.split('\n\n').filter(Boolean);
        
        for (const event of events) {
          if (event.startsWith('data: ')) {
            const data = JSON.parse(event.slice(6));
            if (data.type === 'status') {
              setStatus(data.status);
            } else if (data.type === 'complete') {
              setTranscript(data.transcript);
              setTags(data.tags);
              setStatus('complete');
            } else if (data.type === 'error') {
              setErrorMsg(data.error?.message || data.error?.reason || 'Failed to process audio');
              setStatus('error');
            }
          }
        }
      }
    } catch (err) {
      setErrorMsg('Network error. Please try again.');
      setStatus('error');
    }
  };

  const confirmTags = async () => {
    if (!userId) return;
    try {
      await fetch(`/api/users/${userId}/tags`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tags })
      });
      navigate('/menu');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-sm p-8 text-center space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight mb-2">Welcome to Restaurant of Opportunity</h1>
          <p className="text-slate-600">Tell us what you're looking for or what you're good at.</p>
        </div>

        {status === 'idle' || status === 'error' ? (
          <div className="space-y-4">
            <button 
              onClick={startRecording}
              className="w-24 h-24 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full flex items-center justify-center mx-auto transition-colors shadow-lg hover:shadow-xl active:scale-95"
              aria-label="Start recording"
            >
              <Mic className="w-10 h-10" />
            </button>
            <p className="text-sm text-slate-500">Tap to record</p>
            {status === 'error' && <p className="text-red-500 text-sm mt-2">{errorMsg}</p>}
          </div>
        ) : status === 'recording' ? (
          <div className="space-y-4">
            <button 
              onClick={stopRecording}
              className="w-24 h-24 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center mx-auto transition-colors shadow-lg hover:shadow-xl active:scale-95 animate-pulse"
              aria-label="Stop recording"
            >
              <Square className="w-8 h-8" fill="currentColor" />
            </button>
            <p className="text-sm font-medium text-red-500">Recording...</p>
          </div>
        ) : status === 'uploading' || status === 'processing' ? (
          <div className="space-y-4 flex flex-col items-center py-6">
            <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
            <p className="text-slate-600 font-medium animate-pulse" aria-live="polite">
              {status === 'uploading' ? 'Uploading...' : 'Still listening...'}
            </p>
          </div>
        ) : status === 'complete' ? (
          <div className="space-y-6 text-left">
            <div className="bg-slate-100 p-4 rounded-xl">
              <p className="text-slate-700 italic">"{transcript}"</p>
            </div>
            
            <div>
              <p className="font-medium text-slate-900 mb-3">Sounds like you're interested in:</p>
              <div className="flex flex-wrap gap-2">
                {tags.length > 0 ? tags.map(tag => (
                  <span key={tag} className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-sm font-medium">
                    {tag}
                  </span>
                )) : (
                  <p className="text-slate-500 italic text-sm">We couldn't quite catch any specific tags. Let's see everything.</p>
                )}
              </div>
            </div>

            <button 
              onClick={confirmTags}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-md font-medium transition-colors flex items-center justify-center gap-2"
            >
              <Check className="w-5 h-5" />
              Yes, that's right
            </button>
            
            <button 
              onClick={() => { setStatus('idle'); setTags([]); }}
              className="w-full text-slate-500 hover:text-slate-700 text-sm font-medium"
            >
              No, let me try again
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
