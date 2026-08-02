'use client';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import Link from 'next/link';
import { Factory, Lock, LogOut, Mail, Phone, Building2, Package, FileText, Clock, CheckCircle2, RefreshCw } from 'lucide-react';

export default function AdminPage() {
  const [token, setToken] = useState(null);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [data, setData] = useState({ rfqs: [], contacts: [] });
  const [tab, setTab] = useState('rfqs');

  useEffect(() => {
    const t = typeof window !== 'undefined' ? sessionStorage.getItem('admin_token') : null;
    if (t) { setToken(t); fetchData(t); }
  }, []);

  const login = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Login failed');
      sessionStorage.setItem('admin_token', d.token);
      setToken(d.token);
      fetchData(d.token);
      toast.success('Signed in');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchData = async (t) => {
    try {
      const res = await fetch('/api/admin/enquiries', { headers: { 'x-admin-password': t } });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Failed');
      setData(d);
    } catch (err) {
      toast.error(err.message);
      if (err.message === 'Unauthorized') logout();
    }
  };

  const logout = () => {
    sessionStorage.removeItem('admin_token');
    setToken(null);
    setPassword('');
  };

  const markStatus = async (type, id, status) => {
    try {
      const res = await fetch(`/api/admin/enquiries/${type}/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json', 'x-admin-password': token }, body: JSON.stringify({ status }) });
      if (!res.ok) throw new Error('Update failed');
      toast.success('Status updated');
      fetchData(token);
    } catch (err) { toast.error(err.message); }
  };

  const uploadPricingFile = async (e) => {
    e.preventDefault();
    if (!selectedFile || !token) return;
    setUploading(true);
    setUploadMessage('');

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      const res = await fetch('/api/admin/pricing/upload', { method: 'POST', headers: { 'x-admin-password': token }, body: formData });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Upload failed');
      setUploadMessage(`${d.rowCount} rows updated successfully. Latest file: ${d.updatedAt}`);
      toast.success('Pricing list updated');
      setSelectedFile(null);
      e.target.reset();
    } catch (err) {
      setUploadMessage(err.message);
      toast.error(err.message);
    } finally {
      setUploading(false);
    }
  };

  if (!token) {
    return (
      <main className="min-h-screen flex items-center justify-center px-6">
        <div className="absolute inset-0 gradient-radial pointer-events-none" />
        <form onSubmit={login} className="relative w-full max-w-md p-8 rounded-2xl bg-slate-900/70 border border-slate-800 backdrop-blur-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
              <Factory className="w-5 h-5 text-slate-950" strokeWidth={2.5} />
            </div>
            <div>
              <div className="font-display font-bold text-xl">TRED<span className="text-amber-500">.in</span> Admin</div>
              <div className="text-xs text-slate-400">Sales Enquiries Dashboard</div>
            </div>
          </div>
          <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">Admin Password</label>
          <div className="mt-2 relative">
            <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input type="password" required autoFocus value={password} onChange={e => setPassword(e.target.value)} className="w-full pl-10 pr-4 py-3 rounded-lg bg-slate-950/60 border border-slate-700 focus:border-amber-500 outline-none text-slate-100" placeholder="Enter password" />
          </div>
          <button type="submit" disabled={loading} className="mt-6 w-full py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold disabled:opacity-60">
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
          <Link href="/" className="mt-4 block text-center text-xs text-slate-500 hover:text-amber-500">← Back to website</Link>
        </form>
      </main>
    );
  }

  const items = tab === 'rfqs' ? data.rfqs : data.contacts;

  return (
    <main className="min-h-screen">
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
              <Factory className="w-5 h-5 text-slate-950" strokeWidth={2.5} />
            </div>
            <div>
              <div className="font-display font-bold">TRED<span className="text-amber-500">.in</span> Admin</div>
              <div className="text-xs text-slate-500">Enquiries Dashboard</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => fetchData(token)} className="p-2 rounded-lg hover:bg-slate-800"><RefreshCw className="w-4 h-4" /></button>
            <Link href="/" className="text-sm text-slate-400 hover:text-amber-500">View site</Link>
            <button onClick={logout} className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-red-400"><LogOut className="w-4 h-4" /> Logout</button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-400">Total RFQs</div>
              <FileText className="w-5 h-5 text-amber-500" />
            </div>
            <div className="mt-2 font-display text-3xl font-bold">{data.rfqs.length}</div>
          </div>
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-400">Contact Messages</div>
              <Mail className="w-5 h-5 text-amber-500" />
            </div>
            <div className="mt-2 font-display text-3xl font-bold">{data.contacts.length}</div>
          </div>
          <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-400">New Today</div>
              <Clock className="w-5 h-5 text-amber-500" />
            </div>
            <div className="mt-2 font-display text-3xl font-bold">
              {[...data.rfqs, ...data.contacts].filter(x => new Date(x.createdAt).toDateString() === new Date().toDateString()).length}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 mb-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="font-display text-2xl font-bold">Motor Pricing Upload</div>
              <p className="mt-1 text-sm text-slate-400">Upload a new Excel master file to replace the current pricing snapshot automatically.</p>
            </div>
            <form onSubmit={uploadPricingFile} className="flex flex-col gap-3 md:flex-row md:items-center">
              <input type="file" accept=".xls,.xlsx,.csv" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-200" />
              <button type="submit" disabled={!selectedFile || uploading} className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-semibold disabled:opacity-60">{uploading ? 'Uploading...' : 'Upload Excel'}</button>
            </form>
          </div>
          {uploadMessage && <div className="mt-3 text-sm text-amber-400">{uploadMessage}</div>}
        </div>

        <div className="flex gap-2 mb-6">
          <button onClick={() => setTab('rfqs')} className={`px-4 py-2 rounded-lg text-sm font-semibold ${tab === 'rfqs' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>RFQs ({data.rfqs.length})</button>
          <button onClick={() => setTab('contacts')} className={`px-4 py-2 rounded-lg text-sm font-semibold ${tab === 'contacts' ? 'bg-amber-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>Contact Messages ({data.contacts.length})</button>
        </div>

        <div className="space-y-4">
          {items.length === 0 && (
            <div className="p-10 rounded-2xl bg-slate-900/40 border border-slate-800 border-dashed text-center text-slate-500">
              No {tab === 'rfqs' ? 'RFQs' : 'contact messages'} yet. Submissions from your website will appear here.
            </div>
          )}
          {items.map(e => (
            <div key={e.id} className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="font-display font-bold text-lg">{e.name}</div>
                    <span className={`px-2 py-0.5 text-xs rounded-md font-semibold ${e.status === 'new' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'}`}>{e.status}</span>
                    {e.product && <span className="px-2 py-0.5 text-xs rounded-md bg-slate-800 border border-slate-700 text-slate-300">{e.product}</span>}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-400">
                    {e.company && <span className="inline-flex items-center gap-1"><Building2 className="w-3.5 h-3.5" /> {e.company}</span>}
                    <a href={`mailto:${e.email}`} className="inline-flex items-center gap-1 hover:text-amber-500"><Mail className="w-3.5 h-3.5" /> {e.email}</a>
                    {e.phone && <a href={`tel:${e.phone}`} className="inline-flex items-center gap-1 hover:text-amber-500"><Phone className="w-3.5 h-3.5" /> {e.phone}</a>}
                    {e.country && <span>🌏 {e.country}</span>}
                  </div>
                </div>
                <div className="text-xs text-slate-500">{new Date(e.createdAt).toLocaleString()}</div>
              </div>

              {(e.quantity || e.specifications) && (
                <div className="mt-4 grid md:grid-cols-2 gap-3 text-sm">
                  {e.quantity && <div className="p-3 rounded-lg bg-slate-950/60"><span className="text-slate-500">Quantity: </span><span className="text-slate-200">{e.quantity}</span></div>}
                  {e.specifications && <div className="p-3 rounded-lg bg-slate-950/60"><span className="text-slate-500">Specs: </span><span className="text-slate-200">{e.specifications}</span></div>}
                </div>
              )}
              <div className="mt-4 p-4 rounded-lg bg-slate-950/60 text-sm text-slate-300 leading-relaxed whitespace-pre-wrap">{e.message}</div>

              {e.status === 'new' && (
                <div className="mt-4 flex gap-2">
                  <button onClick={() => markStatus(tab === 'rfqs' ? 'rfq' : 'contact', e.id, 'reviewed')} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mark as reviewed
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
