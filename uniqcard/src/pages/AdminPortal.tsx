import React, { useState, useEffect } from 'react';
import { Shield, Users, Database, Settings, AlertCircle, CheckCircle2, Loader2, Trash2, Eye, Search, MessageSquare, Edit, X, Save, User } from 'lucide-react';
import { cn } from '../lib/utils';
import { collection, query, onSnapshot, deleteDoc, doc, updateDoc, orderBy, limit, serverTimestamp } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { UserProfile, LeadItem, ContentItem, UserRecord } from '../types';
import { useAuthState } from 'react-firebase-hooks/auth';

const ADMIN_EMAILS = ['pranavdorge@gmail.com'];

export default function AdminPortal() {
  const [user] = useAuthState(auth);
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [allContent, setAllContent] = useState<ContentItem[]>([]);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'profiles' | 'content' | 'leads' | 'stats' | 'users'>('profiles');
  const [editingProfile, setEditingProfile] = useState<UserProfile | null>(null);
  const [saving, setSaving] = useState(false);

  const isAdmin = user && user.email && ADMIN_EMAILS.includes(user.email.toLowerCase());

  useEffect(() => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }

    const qProfiles = query(collection(db, 'profiles'), orderBy('createdAt', 'desc'));
    const qLeads = query(collection(db, 'leads'), orderBy('createdAt', 'desc'));
    const qContent = query(collection(db, 'content'), orderBy('publishedAt', 'desc'));
    const qUsers = query(collection(db, 'users'), orderBy('lastLogin', 'desc'));

    const unsubProfiles = onSnapshot(qProfiles, (snap) => {
      setProfiles(snap.docs.map(d => ({ id: d.id, ...d.data() } as UserProfile)));
    });

    const unsubLeads = onSnapshot(qLeads, (snap) => {
      setLeads(snap.docs.map(d => ({ id: d.id, ...d.data() } as LeadItem)));
    });

    const unsubUsers = onSnapshot(qUsers, (snap) => {
      setUsers(snap.docs.map(d => d.data() as UserRecord));
    });

    const unsubContent = onSnapshot(qContent, (snap) => {
      setAllContent(snap.docs.map(d => ({ id: d.id, ...d.data() } as ContentItem)));
      setLoading(false);
    });

    return () => {
      unsubProfiles();
      unsubLeads();
      unsubContent();
      unsubUsers();
    };
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="flex h-[calc(100vh-64px)] w-full flex-col items-center justify-center p-4 text-center">
        <Shield className="mb-4 h-16 w-16 text-slate-200" />
        <h1 className="mb-2 text-2xl font-bold text-slate-900">Access Denied</h1>
        <p className="text-slate-500">You do not have administrative privileges to access this portal.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-64px)] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    );
  }

  const filteredProfiles = profiles.filter(p => 
    p.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.ownerEmail?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredContent = allContent.filter(c => 
    c.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const toggleVerification = async (id: string, current: boolean) => {
    try {
      await updateDoc(doc(db, 'profiles', id), { verified: !current });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'profiles');
    }
  };

  const deleteProfile = async (id: string) => {
    if (!confirm('Are you sure you want to delete this profile? This action cannot be undone.')) return;
    try {
      await deleteDoc(doc(db, 'profiles', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'profiles');
    }
  };

  const deleteContent = async (id: string) => {
    if (!confirm('Are you sure you want to delete this content?')) return;
    try {
      await deleteDoc(doc(db, 'content', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'content');
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProfile) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'profiles', editingProfile.id), {
        ...editingProfile,
        updatedAt: serverTimestamp()
      });
      setEditingProfile(null);
      alert('Profile updated successfully!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'profiles');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 p-6 md:p-12">
      <div className="mx-auto max-w-7xl">
        <header className="mb-12 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="mb-2 text-4xl font-black text-slate-900">Admin Portal</h1>
            <p className="text-lg text-slate-500">Centralized control over the entire platform.</p>
          </div>
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input 
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-full bg-white px-12 py-3 shadow-sm outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </header>

        {/* Tabs */}
        <div className="mb-8 flex gap-4 border-b border-slate-200">
          <TabButton active={activeTab === 'profiles'} onClick={() => setActiveTab('profiles')} label="Profiles" icon={Users} />
          <TabButton active={activeTab === 'users'} onClick={() => setActiveTab('users')} label="Users" icon={User} />
          <TabButton active={activeTab === 'content'} onClick={() => setActiveTab('content')} label="Content" icon={Database} />
          <TabButton active={activeTab === 'leads'} onClick={() => setActiveTab('leads')} label="Leads" icon={MessageSquare} />
          <TabButton active={activeTab === 'stats'} onClick={() => setActiveTab('stats')} label="Stats" icon={AlertCircle} />
        </div>

        {activeTab === 'profiles' && (
          <div className="grid gap-8">
            <div className="grid gap-8 md:grid-cols-4">
              <StatCard label="Total Profiles" icon={Users} count={profiles.length} color="bg-blue-500" />
              <StatCard label="Verified Creators" icon={CheckCircle2} count={profiles.filter(p => p.verified).length} color="bg-purple-500" />
              <StatCard label="Published" icon={Eye} count={profiles.filter(p => p.status === 'published').length} color="bg-green-500" />
              <StatCard label="Drafts" icon={AlertCircle} count={profiles.filter(p => p.status === 'draft').length} color="bg-slate-500" />
            </div>

            <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-400">
                      <th className="px-8 py-4">Creator</th>
                      <th className="px-8 py-4">Owner Email</th>
                      <th className="px-8 py-4">Status</th>
                      <th className="px-8 py-4">Verified</th>
                      <th className="px-8 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredProfiles.map(p => (
                      <tr key={p.id} className="group hover:bg-slate-50">
                        <td className="px-8 py-4">
                          <div className="flex items-center gap-3">
                            <img src={p.profileImage} alt="" className="h-10 w-10 rounded-xl object-cover" />
                            <div>
                              <p className="font-bold text-slate-900">{p.fullName}</p>
                              <p className="text-xs text-slate-400">/{p.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-4">
                          <p className="text-sm text-slate-600 font-medium">{p.ownerEmail || 'N/A'}</p>
                        </td>
                        <td className="px-8 py-4">
                          <span className={cn(
                            "rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wider",
                            p.status === 'published' ? "bg-green-100 text-green-600" : "bg-slate-100 text-slate-500"
                          )}>
                            {p.status}
                          </span>
                        </td>
                        <td className="px-8 py-4">
                          <button 
                            onClick={() => toggleVerification(p.id, p.verified)}
                            className={cn(
                              "flex h-6 w-6 items-center justify-center rounded-full transition-all",
                              p.verified ? "bg-purple-100 text-purple-600" : "bg-slate-100 text-slate-300"
                            )}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        </td>
                        <td className="px-8 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button onClick={() => setEditingProfile(p)} className="p-2 text-slate-400 hover:text-blue-600">
                              <Edit className="h-4 w-4" />
                            </button>
                            <a href={`/${p.slug}`} target="_blank" rel="noopener noreferrer" className="p-2 text-slate-400 hover:text-purple-600">
                              <Eye className="h-4 w-4" />
                            </a>
                            <button onClick={() => deleteProfile(p.id)} className="p-2 text-slate-400 hover:text-red-600">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="grid gap-8">
            <div className="grid gap-8 md:grid-cols-4">
              <StatCard label="Total Users" icon={Users} count={users.length} color="bg-blue-500" />
              <StatCard label="Active Today" icon={CheckCircle2} count={users.filter(u => {
                const lastLogin = u.lastLogin?.toDate?.() || new Date(u.lastLogin);
                return lastLogin > new Date(Date.now() - 24 * 60 * 60 * 1000);
              }).length} color="bg-green-500" />
            </div>

            <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-400">
                      <th className="px-8 py-4">User</th>
                      <th className="px-8 py-4">Email</th>
                      <th className="px-8 py-4">Last Login</th>
                      <th className="px-8 py-4 text-right">UID</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {users.filter(u => 
                      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      u.displayName.toLowerCase().includes(searchTerm.toLowerCase())
                    ).map(u => (
                      <tr key={u.uid} className="hover:bg-slate-50">
                        <td className="px-8 py-4">
                          <div className="flex items-center gap-3">
                            <img src={u.photoURL} alt="" className="h-8 w-8 rounded-full object-cover" />
                            <span className="font-bold text-slate-900">{u.displayName}</span>
                          </div>
                        </td>
                        <td className="px-8 py-4 text-slate-600">{u.email}</td>
                        <td className="px-8 py-4 text-slate-400 text-xs">
                          {u.lastLogin?.toDate ? u.lastLogin.toDate().toLocaleString() : new Date(u.lastLogin).toLocaleString()}
                        </td>
                        <td className="px-8 py-4 text-right font-mono text-[10px] text-slate-300">
                          {u.uid}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'content' && (
          <div className="grid gap-8">
            <div className="grid gap-8 md:grid-cols-4">
              <StatCard label="Total Content" icon={Database} count={allContent.length} color="bg-blue-500" />
              <StatCard label="Reels" icon={Eye} count={allContent.filter(c => c.type === 'reel').length} color="bg-pink-500" />
              <StatCard label="Blogs" icon={Eye} count={allContent.filter(c => c.type === 'blog').length} color="bg-purple-500" />
              <StatCard label="Carousels" icon={Eye} count={allContent.filter(c => c.type === 'carousel').length} color="bg-green-500" />
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredContent.map(content => (
                <div key={content.id} className="overflow-hidden rounded-3xl bg-white shadow-sm">
                  <div className="aspect-video w-full bg-slate-100">
                    <img src={content.thumbnailUrl} alt="" className="h-full w-full object-cover" />
                  </div>
                  <div className="p-6">
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="font-black text-slate-900">{content.title}</h3>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{content.type}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-slate-500">Views: {content.views.toLocaleString()}</p>
                      <button onClick={() => deleteContent(content.id)} className="text-slate-400 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'leads' && (
          <div className="grid gap-8">
            <div className="grid gap-8 md:grid-cols-4">
              <StatCard label="Total Leads" icon={MessageSquare} count={leads.length} color="bg-pink-500" />
              <StatCard label="New" icon={AlertCircle} count={leads.filter(l => l.status === 'new').length} color="bg-blue-500" />
              <StatCard label="Contacted" icon={CheckCircle2} count={leads.filter(l => l.status === 'contacted').length} color="bg-green-500" />
              <StatCard label="Website Source" icon={Search} count={leads.filter(l => l.source === 'website').length} color="bg-slate-500" />
            </div>

            <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-100 text-xs font-bold uppercase tracking-wider text-slate-400">
                      <th className="px-8 py-4">Name</th>
                      <th className="px-8 py-4">Email</th>
                      <th className="px-8 py-4">Message</th>
                      <th className="px-8 py-4">Date</th>
                      <th className="px-8 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {leads.map(lead => (
                      <tr key={lead.id} className="hover:bg-slate-50">
                        <td className="px-8 py-4 font-bold text-slate-900">{lead.name}</td>
                        <td className="px-8 py-4 text-slate-500">{lead.email}</td>
                        <td className="px-8 py-4 text-slate-500 line-clamp-1 max-w-xs">{lead.message}</td>
                        <td className="px-8 py-4 text-slate-400">{new Date(lead.createdAt).toLocaleDateString()}</td>
                        <td className="px-8 py-4 text-right">
                          <button onClick={async () => {
                            await updateDoc(doc(db, 'leads', lead.id), { status: lead.status === 'new' ? 'contacted' : 'new' });
                          }} className={cn(
                            "rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider",
                            lead.status === 'new' ? "bg-blue-100 text-blue-600" : "bg-green-100 text-green-600"
                          )}>
                            {lead.status}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div className="grid gap-8">
            <div className="grid gap-8 md:grid-cols-2">
              <div className="rounded-3xl bg-white p-8 shadow-sm">
                <h3 className="mb-6 text-xl font-black text-slate-900">Platform Overview</h3>
                <div className="space-y-4">
                  <StatRow label="Total Users" value={profiles.length} />
                  <StatRow label="Verified Ratio" value={`${((profiles.filter(p => p.verified).length / profiles.length) * 100).toFixed(1)}%`} />
                  <StatRow label="Total Content Items" value={allContent.length} />
                  <StatRow label="Total Leads Generated" value={leads.length} />
                </div>
              </div>
              <div className="rounded-3xl bg-white p-8 shadow-sm">
                <h3 className="mb-6 text-xl font-black text-slate-900">Content Breakdown</h3>
                <div className="space-y-4">
                  <StatRow label="Reels" value={allContent.filter(c => c.type === 'reel').length} />
                  <StatRow label="Blogs" value={allContent.filter(c => c.type === 'blog').length} />
                  <StatRow label="Carousels" value={allContent.filter(c => c.type === 'carousel').length} />
                </div>
              </div>
            </div>
          </div>
        )}
        {/* Edit Profile Modal */}
        {editingProfile && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white p-8 shadow-2xl">
              <div className="mb-8 flex items-center justify-between">
                <h2 className="text-2xl font-black text-slate-900">Edit Profile (Admin)</h2>
                <button onClick={() => setEditingProfile(null)} className="rounded-full p-2 hover:bg-slate-100">
                  <X className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-6">
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Full Name</label>
                    <input 
                      type="text" 
                      value={editingProfile.fullName}
                      onChange={e => setEditingProfile({...editingProfile, fullName: e.target.value})}
                      className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Slug</label>
                    <input 
                      type="text" 
                      value={editingProfile.slug}
                      onChange={e => setEditingProfile({...editingProfile, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')})}
                      className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Headline</label>
                  <input 
                    type="text" 
                    value={editingProfile.headline}
                    onChange={e => setEditingProfile({...editingProfile, headline: e.target.value})}
                    className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Bio</label>
                  <textarea 
                    rows={4}
                    value={editingProfile.bio}
                    onChange={e => setEditingProfile({...editingProfile, bio: e.target.value})}
                    className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Status</label>
                    <select 
                      value={editingProfile.status}
                      onChange={e => setEditingProfile({...editingProfile, status: e.target.value as any})}
                      className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Verified</label>
                    <div className="flex items-center gap-4 py-4">
                      <button 
                        type="button"
                        onClick={() => setEditingProfile({...editingProfile, verified: !editingProfile.verified})}
                        className={cn(
                          "flex h-10 w-20 items-center rounded-full px-1 transition-all",
                          editingProfile.verified ? "bg-purple-600 justify-end" : "bg-slate-200 justify-start"
                        )}
                      >
                        <div className="h-8 w-8 rounded-full bg-white shadow-sm" />
                      </button>
                      <span className="text-sm font-bold text-slate-600">{editingProfile.verified ? 'Verified' : 'Unverified'}</span>
                    </div>
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={saving}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 py-4 font-bold text-white transition-all hover:bg-slate-800 disabled:opacity-50"
                >
                  {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
                  Save Changes
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function TabButton({ active, onClick, label, icon: Icon }: { active: boolean, onClick: () => void, label: string, icon: any }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold transition-all",
        active ? "border-purple-600 text-purple-600" : "border-transparent text-slate-400 hover:text-slate-600"
      )}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}

function StatRow({ label, value }: { label: string, value: string | number }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-50 py-2 last:border-0">
      <span className="text-slate-500">{label}</span>
      <span className="font-black text-slate-900">{value}</span>
    </div>
  );
}

function StatCard({ label, icon: Icon, count, color }: { label: string, icon: any, count: number | string, color: string }) {
  return (
    <div className="rounded-3xl bg-white p-8 shadow-sm">
      <div className={cn("mb-6 flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg", color)}>
        <Icon className="h-7 w-7" />
      </div>
      <h3 className="mb-1 text-xl font-black text-slate-900">{label}</h3>
      <p className="text-sm font-bold text-slate-400">{count}</p>
    </div>
  );
}
