import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Briefcase, MapPin, Phone, ArrowRight, Loader2, Info } from 'lucide-react';
import { Opportunity } from '../types';

export default function Menu() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const userId = localStorage.getItem('user_id');

  useEffect(() => {
    if (!userId) {
      navigate('/');
      return;
    }

    async function fetchMatches() {
      try {
        const res = await fetch(`/api/opportunities/match?userId=${userId}&limit=5`);
        if (!res.ok) throw new Error('Failed to fetch matches');
        const data = await res.json();
        setOpportunities(data.opportunities || []);
      } catch (err) {
        setError('Could not load your menu right now.');
      } finally {
        setLoading(false);
      }
    }

    fetchMatches();
  }, [userId, navigate]);

  const logAction = async (oppId: string, action: 'asked_about' | 'applied' | 'dismissed') => {
    try {
      await fetch('/api/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, opportunityId: oppId, action })
      });
    } catch (err) {
      console.error('Failed to log action');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <Loader2 className="w-10 h-10 text-slate-400 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6 text-center">
        <p className="text-red-500 mb-4">{error}</p>
        <button onClick={() => window.location.reload()} className="px-6 py-2 bg-slate-900 text-white rounded-lg">Try Again</button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 pb-20 font-sans">
      <div className="max-w-md mx-auto space-y-6">
        <header className="mb-8">
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight mb-1">Your Menu</h1>
          <p className="text-slate-600">Fresh opportunities based on what you need.</p>
        </header>

        {opportunities.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-8 text-center">
            <Info className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-800 tracking-tight mb-2">Nothing fresh today</h3>
            <p className="text-slate-500 mb-6">We don't have any exact matches right now, but we'll check again soon.</p>
            <button 
              onClick={() => navigate('/')}
              className="text-indigo-600 font-bold hover:underline"
            >
              Update your skills or needs
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {opportunities.map((opp) => (
              <div key={opp.id} className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm hover:border-indigo-300 transition-colors">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-bold text-slate-800 leading-tight tracking-tight">{opp.title}</h3>
                </div>
                
                <p className="text-slate-600 text-sm mb-4 line-clamp-2">{opp.description}</p>
                
                <div className="flex items-center gap-4 text-xs font-medium text-slate-500 mb-5">
                  {opp.location && (
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{opp.location}</span>
                    </div>
                  )}
                  {opp.source && (
                    <div className="flex items-center gap-1">
                      <Briefcase className="w-4 h-4" />
                      <span>{opp.source}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <a 
                    href={`tel:${opp.contact_info}`}
                    onClick={() => logAction(opp.id, 'applied')}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-4 rounded-md font-medium transition-colors flex items-center justify-center gap-2 text-sm"
                  >
                    <Phone className="w-4 h-4" />
                    Call to Apply
                  </a>
                  <button 
                    onClick={() => logAction(opp.id, 'dismissed')}
                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 px-4 rounded-md font-medium transition-colors text-sm"
                  >
                    Not for me
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
