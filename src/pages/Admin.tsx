import React, { useEffect, useState } from 'react';
import { Opportunity, Category } from '../types';
import { Loader2, Plus, Trash, LogOut } from 'lucide-react';

export default function Admin() {
  const [token, setToken] = useState(localStorage.getItem('admin_token') || '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [desc, setDesc] = useState('');
  const [location, setLocation] = useState('');
  const [contact, setContact] = useState('');

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setToken(data.token);
      localStorage.setItem('admin_token', data.token);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const logout = () => {
    setToken('');
    localStorage.removeItem('admin_token');
  };

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const [oppRes, catRes] = await Promise.all([
        fetch('/api/admin/opportunities', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/categories', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      const oppData = await oppRes.json();
      const catData = await catRes.json();
      if (!oppRes.ok) throw new Error(oppData.error);
      setOpportunities(oppData.opportunities || []);
      setCategories(catData.categories || []);
      if (catData.categories?.length > 0 && !categoryId) {
        setCategoryId(catData.categories[0].id);
      }
    } catch (err: any) {
      if (err.message === 'Unauthorized' || err.message === 'Invalid or expired token') {
        logout();
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchDashboard();
    }
  }, [token]);

  const addOpportunity = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/admin/opportunities', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({
          title,
          category_id: categoryId,
          description: desc,
          location,
          contact_info: contact,
          source: 'manual'
        })
      });
      if (res.ok) {
        setTitle(''); setDesc(''); setLocation(''); setContact('');
        fetchDashboard();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteOpportunity = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try {
      await fetch(`/api/admin/opportunities/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchDashboard();
    } catch (err) {
      console.error(err);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <form onSubmit={login} className="bg-white p-8 border border-slate-200 rounded-xl shadow-sm max-w-sm w-full space-y-4">
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight mb-2">Admin Access</h1>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <input 
            type="password" 
            placeholder="Password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <button type="submit" className="w-full bg-slate-900 text-white py-2 rounded-md font-medium hover:bg-slate-800 transition-colors">Login</button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans">
      <div className="max-w-4xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">Admin Dashboard</h1>
          <button onClick={logout} className="text-slate-500 hover:text-slate-900 flex items-center gap-2">
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </header>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-1 bg-white border border-slate-200 p-6 rounded-xl shadow-sm h-fit">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Plus className="w-5 h-5 text-indigo-600" />
              Add Opportunity
            </h2>
            <form onSubmit={addOpportunity} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
                <input required value={title} onChange={e => setTitle(e.target.value)} className="w-full px-3 py-2 border rounded-md text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <select required value={categoryId} onChange={e => setCategoryId(e.target.value)} className="w-full px-3 py-2 border rounded-md text-sm bg-white">
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                <textarea required value={desc} onChange={e => setDesc(e.target.value)} rows={3} className="w-full px-3 py-2 border rounded-md text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                <input value={location} onChange={e => setLocation(e.target.value)} className="w-full px-3 py-2 border rounded-md text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Contact Phone/Email</label>
                <input required value={contact} onChange={e => setContact(e.target.value)} className="w-full px-3 py-2 border rounded-md text-sm" />
              </div>
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded-md font-medium transition-colors">Add Opportunity</button>
            </form>
          </div>

          <div className="md:col-span-2">
            <h2 className="text-lg font-bold text-slate-800 tracking-tight mb-4">Active Opportunities ({opportunities.length})</h2>
            {loading ? (
              <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>
            ) : (
              <div className="space-y-4">
                {opportunities.map(opp => (
                  <div key={opp.id} className="bg-white p-5 border border-slate-200 rounded-xl shadow-sm hover:border-indigo-300 transition-colors flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-slate-800 tracking-tight">{opp.title}</h3>
                      <p className="text-sm text-slate-500 mt-1 line-clamp-2">{opp.description}</p>
                      <div className="text-xs text-slate-400 mt-2 flex gap-4">
                        <span>Loc: {opp.location || 'N/A'}</span>
                        <span>Contact: {opp.contact_info}</span>
                      </div>
                    </div>
                    <button onClick={() => deleteOpportunity(opp.id)} className="text-red-400 hover:text-red-600 p-2">
                      <Trash className="w-5 h-5" />
                    </button>
                  </div>
                ))}
                {opportunities.length === 0 && <p className="text-slate-500">No opportunities added yet.</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
