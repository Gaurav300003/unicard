import React, { useState, useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { 
  collection, query, where, getDocs, addDoc, updateDoc, doc, 
  serverTimestamp, onSnapshot, deleteDoc 
} from 'firebase/firestore';
import { 
  Loader2, Database, Layout, MessageSquare, Award, 
  Briefcase, Link as LinkIcon, Plus, CheckCircle2, 
  ChevronRight, Edit3, Trash2, Globe, ExternalLink,
  ImageIcon, Save, X, Star, Instagram, Youtube,
  Menu, User as UserIconLucide, QrCode, TrendingUp,
  BarChart3
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, Cell 
} from 'recharts';
import { cn } from '../lib/utils';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { UserProfile, ContentItem, LinkItem, NotableRole, Achievement, Collaboration, Testimonial, LeadItem } from '../types';
import { motion } from 'motion/react';

export default function CreatorPortal() {
  const [user] = useAuthState(auth);
  const navigate = useNavigate();
  const location = useLocation();
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'profiles'), where('uid', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserProfile));
      setProfiles(data);
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, 'profiles');
    });
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-64px)] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    );
  }

  const activeProfile = profiles[0];

  return (
    <div className="flex min-h-[calc(100vh-64px)] bg-slate-50 relative">
      {/* Mobile Sidebar Toggle */}
      <button 
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-purple-600 text-white shadow-xl md:hidden"
      >
        {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </button>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 border-r border-slate-200 bg-white p-6 transition-transform md:relative md:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="mb-8">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">Management</h2>
        </div>
        <nav className="space-y-1">
          <SidebarLink to="/portal" icon={Layout} label="Dashboard" active={location.pathname === '/portal'} />
          <SidebarLink to="/portal/profile" icon={UserIconLucide} label="Profile" active={location.pathname === '/portal/profile'} />
          <SidebarLink to="/portal/content" icon={Database} label="Content" active={location.pathname === '/portal/content'} />
          <SidebarLink to="/portal/roles" icon={Award} label="Notable Roles" active={location.pathname === '/portal/roles'} />
          <SidebarLink to="/portal/achievements" icon={Award} label="Achievements" active={location.pathname === '/portal/achievements'} />
          <SidebarLink to="/portal/collabs" icon={Briefcase} label="Collaborations" active={location.pathname === '/portal/collabs'} />
          <SidebarLink to="/portal/links" icon={LinkIcon} label="Links & CTAs" active={location.pathname === '/portal/links'} />
          <SidebarLink to="/portal/testimonials" icon={Star} label="Testimonials" active={location.pathname === '/portal/testimonials'} />
          <SidebarLink to="/portal/leads" icon={MessageSquare} label="Leads" active={location.pathname === '/portal/leads'} />
        </nav>

        {activeProfile && (
          <div className="mt-auto pt-8">
            <a 
              href={`/${activeProfile.slug}`} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl bg-purple-50 p-4 text-purple-600 transition-all hover:bg-purple-100"
            >
              <div className="flex items-center gap-2 font-bold">
                <Globe className="h-4 w-4" />
                View Site
              </div>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8 md:p-12">
        <Routes>
          <Route path="/" element={<Dashboard profiles={profiles} user={user} />} />
          <Route path="/profile" element={<ProfileManagement profile={activeProfile} user={user} />} />
          <Route path="/content" element={<ContentManagement user={user} />} />
          <Route path="/roles" element={<RolesManagement user={user} />} />
          <Route path="/achievements" element={<AchievementsManagement user={user} />} />
          <Route path="/collabs" element={<CollabsManagement user={user} />} />
          <Route path="/links" element={<LinksManagement user={user} />} />
          <Route path="/testimonials" element={<TestimonialsManagement user={user} />} />
          <Route path="/leads" element={<LeadsManagement user={user} />} />
        </Routes>
      </main>
    </div>
  );
}

function SidebarLink({ to, icon: Icon, label, active }: { to: string, icon: any, label: string, active: boolean }) {
  return (
    <Link 
      to={to} 
      className={cn(
        "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition-all",
        active ? "bg-purple-600 text-white shadow-md shadow-purple-200" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
      )}
    >
      <Icon className="h-5 w-5" />
      {label}
    </Link>
  );
}

// --- Sub-Components ---

function Dashboard({ profiles, user }: { profiles: UserProfile[], user: any }) {
  const [seeding, setSeeding] = useState(false);
  const [content, setContent] = useState<ContentItem[]>([]);
  const [leads, setLeads] = useState<LeadItem[]>([]);

  useEffect(() => {
    if (!user) return;
    const qContent = query(collection(db, 'content'), where('uid', '==', user.uid));
    const qLeads = query(collection(db, 'leads'), where('uid', '==', user.uid));

    const unsubContent = onSnapshot(qContent, (snap) => {
      setContent(snap.docs.map(d => ({ id: d.id, ...d.data() } as ContentItem)));
    });

    const unsubLeads = onSnapshot(qLeads, (snap) => {
      setLeads(snap.docs.map(d => ({ id: d.id, ...d.data() } as LeadItem)));
    });

    return () => {
      unsubContent();
      unsubLeads();
    };
  }, [user]);

  const seedSampleData = async () => {
    if (!user) return;
    setSeeding(true);
    try {
      // 1. Create Profile
      await addDoc(collection(db, 'profiles'), {
        uid: user.uid,
        slug: 'apurva',
        fullName: 'Apurva Nemlekar',
        headline: 'Actress | Storyteller | Travel | Culture',
        bio: 'Apurva Nemlekar is a Mumbai-based actress who has established herself as a powerful performer in the Marathi television industry. She began her journey with Aabhas Ha and gradually built her career through consistent performances across television and film. Her portrayal of Shevanta in Ratris Khel Chale 2 became a cultural phenomenon, earning her widespread recognition and awards. She further expanded her reach by participating in Bigg Boss Marathi Season 4, where she emerged as the first runner-up.',
        profileImage: 'https://picsum.photos/seed/apurva/400/400',
        coverImage: 'https://picsum.photos/seed/cover/1200/400',
        location: 'Mumbai, Thane - Maharashtra',
        languages: ['English', 'Marathi', 'Hindi'],
        categories: ['Actor', 'Performer', 'Reality TV Personality'],
        verified: true,
        rating: 4.8,
        totalFollowers: 1200000,
        contactEmail: 'apurvanemlekar.work@gmail.com',
        whatsappNumber: '+91 9819308323',
        status: 'published',
        createdAt: new Date().toISOString()
      });

      // 2. Create Content
      await addDoc(collection(db, 'content'), {
        uid: user.uid,
        title: 'Hampi Travel Reel',
        type: 'reel',
        description: 'Capturing sunrise moments',
        mediaUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        thumbnailUrl: 'https://picsum.photos/seed/hampi/400/700',
        platform: 'Instagram',
        externalUrl: 'https://instagram.com/',
        views: 250000,
        likes: 18000,
        tags: ['travel', 'hampi'],
        publishedAt: new Date().toISOString(),
        status: 'published'
      });

      // 3. Create Notable Roles
      await addDoc(collection(db, 'notable_roles'), {
        uid: user.uid,
        title: 'Ratris Khel Chale 2 & 3',
        roleName: 'Shevanta (Kumudini Patankar)',
        platform: 'Zee Marathi',
        year: 2019,
        description: 'Breakthrough role that brought massive recognition across Maharashtra',
        posterUrl: 'https://picsum.photos/seed/ratris/400/400',
        featured: true,
        position: 1,
        status: 'published'
      });

      // 4. Create Achievements
      await addDoc(collection(db, 'achievements'), {
        uid: user.uid,
        title: 'Best Actress (Television)',
        organization: 'Zee Marathi Awards',
        year: 2020,
        description: 'Awarded for the role of Shevanta',
        type: 'award',
        position: 1,
        status: 'published'
      });

      // 5. Create Collaborations
      await addDoc(collection(db, 'collaborations'), {
        uid: user.uid,
        brandName: 'L\'Oreal Paris',
        campaignName: 'Revitalift Campaign',
        deliverables: '3 Reels + 5 Stories',
        campaignDate: '2023-10-15',
        featured: true,
        position: 1,
        status: 'published'
      });

      // 6. Create Links
      await addDoc(collection(db, 'links'), {
        uid: user.uid,
        label: 'My Official Website',
        url: 'https://apurvanemlekar.com',
        type: 'social',
        active: true,
        position: 1
      });

      await addDoc(collection(db, 'links'), {
        uid: user.uid,
        label: 'Book a Collaboration',
        url: 'https://uniqcard.com/book/apurva',
        type: 'booking',
        active: true,
        position: 2
      });

      // 7. Create Testimonials
      await addDoc(collection(db, 'testimonials'), {
        uid: user.uid,
        clientName: 'L\'Oreal Paris Marketing Team',
        feedback: 'Apurva is a dream to work with. Her content is authentic and resonates deeply with her audience.',
        rating: 5,
        status: 'published'
      });

    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'seed');
    } finally {
      setSeeding(false);
    }
  };

  const activeProfile = profiles[0];
  const totalViews = content.reduce((acc, curr) => acc + (curr.views || 0), 0);
  const totalLikes = content.reduce((acc, curr) => acc + (curr.likes || 0), 0);

  const chartData = content.slice(0, 5).map(c => ({
    name: c.title.substring(0, 10) + '...',
    views: c.views,
    likes: c.likes
  }));

  return (
    <div className="max-w-6xl">
      <header className="mb-12">
        <h1 className="mb-2 text-4xl font-black text-slate-900">Welcome back!</h1>
        <p className="text-lg text-slate-500">Here's what's happening with your UniqCard.</p>
      </header>

      {profiles.length === 0 ? (
        <div className="rounded-3xl bg-white p-12 text-center shadow-sm">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-purple-100 text-purple-600">
            <Plus className="h-10 w-10" />
          </div>
          <h2 className="mb-4 text-2xl font-black text-slate-900">Create your first profile</h2>
          <p className="mb-8 text-slate-500">You haven't created a profile yet. Start by seeding sample data or creating one from scratch.</p>
          <div className="flex justify-center gap-4">
            <button 
              onClick={seedSampleData}
              disabled={seeding}
              className="flex items-center gap-2 rounded-full bg-purple-600 px-8 py-4 font-bold text-white shadow-lg transition-all hover:bg-purple-700 disabled:opacity-50"
            >
              {seeding ? <Loader2 className="h-5 w-5 animate-spin" /> : <Database className="h-5 w-5" />}
              Seed Sample Data
            </button>
            <Link 
              to="/portal/profile"
              className="flex items-center gap-2 rounded-full bg-slate-900 px-8 py-4 font-bold text-white shadow-lg transition-all hover:bg-slate-800"
            >
              Create From Scratch
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Stats Grid */}
          <div className="grid gap-6 md:grid-cols-4">
            <StatCard label="Total Views" count={totalViews.toLocaleString()} icon={TrendingUp} color="bg-blue-500" />
            <StatCard label="Total Likes" count={totalLikes.toLocaleString()} icon={Star} color="bg-purple-500" />
            <StatCard label="Total Leads" count={leads.length} icon={MessageSquare} color="bg-pink-500" />
            <StatCard label="Followers" count={activeProfile.totalFollowers.toLocaleString()} icon={BarChart3} color="bg-green-500" />
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {/* Analytics Chart */}
            <div className="lg:col-span-2 rounded-3xl bg-white p-8 shadow-sm">
              <div className="mb-8 flex items-center justify-between">
                <h3 className="text-xl font-black text-slate-900">Content Performance</h3>
                <Link to="/portal/content" className="text-sm font-bold text-purple-600 hover:underline">View All</Link>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                    <Tooltip 
                      cursor={{ fill: '#f8fafc' }}
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar dataKey="views" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* QR Code Section */}
            <div className="rounded-3xl bg-white p-8 shadow-sm text-center">
              <h3 className="mb-6 text-xl font-black text-slate-900">Your QR Code</h3>
              <div className="mx-auto mb-6 flex items-center justify-center p-4 bg-slate-50 rounded-2xl w-fit">
                <QRCodeSVG 
                  value={`${window.location.origin}/${activeProfile.slug}`}
                  size={160}
                  level="H"
                  includeMargin={false}
                />
              </div>
              <p className="mb-6 text-sm text-slate-500">Scan this code to visit your public profile instantly.</p>
              <button 
                onClick={() => {
                  const svg = document.querySelector('.rounded-3xl svg');
                  if (svg) {
                    const svgData = new XMLSerializer().serializeToString(svg);
                    const canvas = document.createElement('canvas');
                    const ctx = canvas.getContext('2d');
                    const img = new Image();
                    img.onload = () => {
                      canvas.width = img.width;
                      canvas.height = img.height;
                      ctx?.drawImage(img, 0, 0);
                      const pngFile = canvas.toDataURL('image/png');
                      const downloadLink = document.createElement('a');
                      downloadLink.download = `${activeProfile.slug}-qrcode.png`;
                      downloadLink.href = pngFile;
                      downloadLink.click();
                    };
                    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
                  }
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 py-3 text-sm font-bold text-white transition-all hover:bg-slate-800"
              >
                <QrCode className="h-4 w-4" /> Download QR
              </button>
            </div>
          </div>

          {/* Recent Profiles */}
          <div className="grid gap-6 md:grid-cols-2">
            {profiles.map(p => (
              <div key={p.id} className="group relative overflow-hidden rounded-3xl bg-white p-8 shadow-sm transition-all hover:shadow-md">
                <div className="mb-6 flex items-center gap-4">
                  <img src={p.profileImage} alt={p.fullName} className="h-16 w-16 rounded-2xl object-cover" />
                  <div>
                    <h3 className="text-xl font-black text-slate-900">{p.fullName}</h3>
                    <p className="text-sm font-bold text-purple-600">/{p.slug}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className={cn(
                    "rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider",
                    p.status === 'published' ? "bg-green-100 text-green-600" : "bg-slate-100 text-slate-500"
                  )}>
                    {p.status}
                  </span>
                  <Link to="/portal/profile" className="flex items-center gap-1 text-sm font-bold text-slate-400 hover:text-purple-600">
                    Edit Profile <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, count, icon: Icon, color }: { label: string, count: string | number, icon: any, color: string }) {
  return (
    <div className="rounded-3xl bg-white p-6 shadow-sm">
      <div className={cn("mb-4 flex h-10 w-10 items-center justify-center rounded-xl text-white", color)}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">{label}</p>
      <h3 className="text-2xl font-black text-slate-900">{count}</h3>
    </div>
  );
}

function ProfileManagement({ profile, user }: { profile?: UserProfile, user: any }) {
  const [formData, setFormData] = useState<Partial<UserProfile>>(profile || {
    fullName: '',
    slug: '',
    headline: '',
    bio: '',
    location: '',
    languages: [],
    categories: [],
    contactEmail: user?.email || '',
    whatsappNumber: '',
    instagramHandle: '',
    youtubeChannel: '',
    status: 'draft'
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (profile?.id) {
        await updateDoc(doc(db, 'profiles', profile.id), {
          ...formData,
          ownerEmail: user.email,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'profiles'), {
          ...formData,
          uid: user.uid,
          ownerEmail: user.email,
          createdAt: serverTimestamp(),
          verified: false,
          rating: 0,
          totalFollowers: 0
        });
      }
      alert('Profile saved successfully!');
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'profiles');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl">
      <header className="mb-12">
        <h1 className="mb-2 text-4xl font-black text-slate-900">Profile Settings</h1>
        <p className="text-lg text-slate-500">This information will be displayed on your public UniqCard.</p>
      </header>

      <form onSubmit={handleSave} className="space-y-8 rounded-3xl bg-white p-8 shadow-sm md:p-12">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Full Name</label>
            <input 
              type="text" 
              required
              value={formData.fullName}
              onChange={e => setFormData({...formData, fullName: e.target.value})}
              className="w-full rounded-2xl bg-slate-50 px-6 py-4 text-slate-900 outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Slug (URL)</label>
            <div className="relative">
              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 font-bold">/</span>
              <input 
                type="text" 
                required
                value={formData.slug}
                onChange={e => setFormData({...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')})}
                className="w-full rounded-2xl bg-slate-50 pl-10 pr-6 py-4 text-slate-900 outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Headline</label>
          <input 
            type="text" 
            required
            placeholder="e.g. Actress | Storyteller | Travel"
            value={formData.headline}
            onChange={e => setFormData({...formData, headline: e.target.value})}
            className="w-full rounded-2xl bg-slate-50 px-6 py-4 text-slate-900 outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Bio</label>
          <textarea 
            rows={6}
            required
            value={formData.bio}
            onChange={e => setFormData({...formData, bio: e.target.value})}
            className="w-full rounded-2xl bg-slate-50 px-6 py-4 text-slate-900 outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Instagram Handle</label>
            <div className="relative">
              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 font-bold">@</span>
              <input 
                type="text" 
                value={formData.instagramHandle}
                onChange={e => setFormData({...formData, instagramHandle: e.target.value})}
                className="w-full rounded-2xl bg-slate-50 pl-10 pr-6 py-4 text-slate-900 outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">YouTube Channel URL</label>
            <input 
              type="url" 
              value={formData.youtubeChannel}
              onChange={e => setFormData({...formData, youtubeChannel: e.target.value})}
              className="w-full rounded-2xl bg-slate-50 px-6 py-4 text-slate-900 outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Location</label>
            <input 
              type="text" 
              value={formData.location}
              onChange={e => setFormData({...formData, location: e.target.value})}
              className="w-full rounded-2xl bg-slate-50 px-6 py-4 text-slate-900 outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Status</label>
            <select 
              value={formData.status}
              onChange={e => setFormData({...formData, status: e.target.value as any})}
              className="w-full rounded-2xl bg-slate-50 px-6 py-4 text-slate-900 outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <button 
          type="submit"
          disabled={saving}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-purple-600 py-4 font-bold text-white shadow-lg transition-all hover:bg-purple-700 disabled:opacity-50"
        >
          {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
          Save Profile Changes
        </button>
      </form>
    </div>
  );
}

function ContentManagement({ user }: { user: any }) {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'content'), where('uid', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ContentItem)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      await deleteDoc(doc(db, 'content', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'content');
    }
  };

  if (loading) return <Loader2 className="h-8 w-8 animate-spin text-purple-600" />;

  return (
    <div className="max-w-5xl">
      <header className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="mb-2 text-4xl font-black text-slate-900">Content Showcase</h1>
          <p className="text-lg text-slate-500">Manage your reels, blogs, and media.</p>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 rounded-full bg-purple-600 px-6 py-3 font-bold text-white shadow-lg transition-all hover:bg-purple-700"
        >
          <Plus className="h-5 w-5" /> Add Content
        </button>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map(item => (
          <div key={item.id} className="group overflow-hidden rounded-3xl bg-white shadow-sm transition-all hover:shadow-md">
            <div className="aspect-video w-full bg-slate-100">
              <img src={item.thumbnailUrl} alt={item.title} className="h-full w-full object-cover" />
            </div>
            <div className="p-6">
              <h3 className="mb-2 font-black text-slate-900">{item.title}</h3>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{item.type}</span>
                <div className="flex gap-2">
                  <button onClick={() => setEditingItem(item)} className="p-2 text-slate-400 hover:text-purple-600"><Edit3 className="h-4 w-4" /></button>
                  <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {(isAdding || editingItem) && (
        <ContentForm 
          user={user} 
          item={editingItem} 
          onClose={() => { setIsAdding(false); setEditingItem(null); }} 
        />
      )}
    </div>
  );
}

function ContentForm({ user, item, onClose }: { user: any, item: ContentItem | null, onClose: () => void }) {
  const [formData, setFormData] = useState<Partial<ContentItem>>(item || {
    title: '',
    type: 'reel',
    description: '',
    mediaUrl: '',
    thumbnailUrl: '',
    platform: 'Instagram',
    status: 'published'
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (item?.id) {
        await updateDoc(doc(db, 'content', item.id), formData);
      } else {
        await addDoc(collection(db, 'content'), {
          ...formData,
          uid: user.uid,
          views: 0,
          likes: 0,
          publishedAt: new Date().toISOString()
        });
      }
      onClose();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'content');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl"
      >
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-black text-slate-900">{item ? 'Edit Content' : 'Add Content'}</h2>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-slate-100"><X className="h-6 w-6" /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Title</label>
              <input 
                type="text" required value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Type</label>
              <select 
                value={formData.type}
                onChange={e => setFormData({...formData, type: e.target.value as any})}
                className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="reel">Reel</option>
                <option value="blog">Blog</option>
                <option value="carousel">Carousel</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Thumbnail URL</label>
            <input 
              type="url" required value={formData.thumbnailUrl}
              onChange={e => setFormData({...formData, thumbnailUrl: e.target.value})}
              className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">Description</label>
            <textarea 
              rows={3} value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <button 
            type="submit" disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-purple-600 py-4 font-bold text-white shadow-lg transition-all hover:bg-purple-700 disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />}
            {item ? 'Update Content' : 'Save Content'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}

// Placeholder components for other management modules
function RolesManagement({ user }: { user: any }) {
  const [items, setItems] = useState<NotableRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [editingItem, setEditingItem] = useState<NotableRole | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'notable_roles'), where('uid', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as NotableRole)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try { await deleteDoc(doc(db, 'notable_roles', id)); } catch (err) { handleFirestoreError(err, OperationType.DELETE, 'notable_roles'); }
  };

  if (loading) return <Loader2 className="h-8 w-8 animate-spin text-purple-600" />;

  return (
    <div className="max-w-5xl">
      <header className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="mb-2 text-4xl font-black text-slate-900">Notable Roles</h1>
          <p className="text-lg text-slate-500">Manage your acting and creative roles.</p>
        </div>
        <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 rounded-full bg-purple-600 px-6 py-3 font-bold text-white shadow-lg transition-all hover:bg-purple-700">
          <Plus className="h-5 w-5" /> Add Role
        </button>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {items.map(item => (
          <div key={item.id} className="flex items-center gap-6 rounded-3xl bg-white p-6 shadow-sm">
            <img src={item.posterUrl} className="h-24 w-24 rounded-2xl object-cover" />
            <div className="flex-1">
              <h3 className="font-black text-slate-900">{item.title}</h3>
              <p className="text-sm text-purple-600 font-bold">{item.roleName}</p>
              <p className="text-xs text-slate-400">{item.year} • {item.platform}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setEditingItem(item)} className="p-2 text-slate-400 hover:text-purple-600"><Edit3 className="h-4 w-4" /></button>
              <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>

      {(isAdding || editingItem) && (
        <RoleForm user={user} item={editingItem} onClose={() => { setIsAdding(false); setEditingItem(null); }} />
      )}
    </div>
  );
}

function RoleForm({ user, item, onClose }: { user: any, item: NotableRole | null, onClose: () => void }) {
  const [formData, setFormData] = useState<Partial<NotableRole>>(item || {
    title: '', roleName: '', platform: '', year: new Date().getFullYear(),
    description: '', posterUrl: '', featured: false, status: 'published'
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (item?.id) { await updateDoc(doc(db, 'notable_roles', item.id), formData); }
      else { await addDoc(collection(db, 'notable_roles'), { ...formData, uid: user.uid, position: 0 }); }
      onClose();
    } catch (err) { handleFirestoreError(err, OperationType.WRITE, 'notable_roles'); } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-black text-slate-900">{item ? 'Edit Role' : 'Add Role'}</h2>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-slate-100"><X className="h-6 w-6" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <input type="text" placeholder="Project Title" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
            <input type="text" placeholder="Role Name" required value={formData.roleName} onChange={e => setFormData({...formData, roleName: e.target.value})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
          </div>
          <div className="grid gap-6 md:grid-cols-2">
            <input type="text" placeholder="Platform" required value={formData.platform} onChange={e => setFormData({...formData, platform: e.target.value})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
            <input type="number" placeholder="Year" required value={formData.year} onChange={e => setFormData({...formData, year: parseInt(e.target.value)})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
          </div>
          <input type="url" placeholder="Poster Image URL" required value={formData.posterUrl} onChange={e => setFormData({...formData, posterUrl: e.target.value})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
          <textarea placeholder="Description" rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
          <button type="submit" disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-full bg-purple-600 py-4 font-bold text-white shadow-lg transition-all hover:bg-purple-700 disabled:opacity-50">
            {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />} Save Role
          </button>
        </form>
      </div>
    </div>
  );
}

function AchievementsManagement({ user }: { user: any }) {
  const [items, setItems] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'achievements'), where('uid', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Achievement)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try { await deleteDoc(doc(db, 'achievements', id)); } catch (err) { handleFirestoreError(err, OperationType.DELETE, 'achievements'); }
  };

  if (loading) return <Loader2 className="h-8 w-8 animate-spin text-purple-600" />;

  return (
    <div className="max-w-5xl">
      <header className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="mb-2 text-4xl font-black text-slate-900">Achievements</h1>
          <p className="text-lg text-slate-500">Awards, recognitions, and milestones.</p>
        </div>
        <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 rounded-full bg-purple-600 px-6 py-3 font-bold text-white shadow-lg transition-all hover:bg-purple-700">
          <Plus className="h-5 w-5" /> Add Achievement
        </button>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {items.map(item => (
          <div key={item.id} className="flex items-start gap-4 rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-purple-100 text-purple-600">
              <Award className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-black text-slate-900">{item.title}</h3>
              <p className="text-sm text-slate-400">{item.year} • {item.organization}</p>
            </div>
            <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>

      {isAdding && (
        <AchievementForm user={user} onClose={() => setIsAdding(false)} />
      )}
    </div>
  );
}

function AchievementForm({ user, onClose }: { user: any, onClose: () => void }) {
  const [formData, setFormData] = useState<Partial<Achievement>>({
    title: '', organization: '', year: new Date().getFullYear(),
    description: '', type: 'award', status: 'published'
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addDoc(collection(db, 'achievements'), { ...formData, uid: user.uid, position: 0 });
      onClose();
    } catch (err) { handleFirestoreError(err, OperationType.WRITE, 'achievements'); } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-black text-slate-900">Add Achievement</h2>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-slate-100"><X className="h-6 w-6" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <input type="text" placeholder="Achievement Title" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
          <div className="grid gap-6 md:grid-cols-2">
            <input type="text" placeholder="Organization" required value={formData.organization} onChange={e => setFormData({...formData, organization: e.target.value})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
            <input type="number" placeholder="Year" required value={formData.year} onChange={e => setFormData({...formData, year: parseInt(e.target.value)})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
          </div>
          <textarea placeholder="Description" rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
          <button type="submit" disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-full bg-purple-600 py-4 font-bold text-white shadow-lg transition-all hover:bg-purple-700 disabled:opacity-50">
            {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />} Save Achievement
          </button>
        </form>
      </div>
    </div>
  );
}

function CollabsManagement({ user }: { user: any }) {
  const [items, setItems] = useState<Collaboration[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'collaborations'), where('uid', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Collaboration)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try { await deleteDoc(doc(db, 'collaborations', id)); } catch (err) { handleFirestoreError(err, OperationType.DELETE, 'collaborations'); }
  };

  if (loading) return <Loader2 className="h-8 w-8 animate-spin text-purple-600" />;

  return (
    <div className="max-w-5xl">
      <header className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="mb-2 text-4xl font-black text-slate-900">Collaborations</h1>
          <p className="text-lg text-slate-500">Brand collaborations and campaign history.</p>
        </div>
        <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 rounded-full bg-purple-600 px-6 py-3 font-bold text-white shadow-lg transition-all hover:bg-purple-700">
          <Plus className="h-5 w-5" /> Add Collaboration
        </button>
      </header>

      <div className="grid gap-6">
        {items.map(item => (
          <div key={item.id} className="flex items-center gap-6 rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-pink-100 text-pink-600">
              <Briefcase className="h-8 w-8" />
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-black text-slate-900">{item.brandName}</h3>
              <p className="text-sm font-bold text-slate-400">{item.campaignName}</p>
              <p className="text-sm text-pink-500 font-bold">{item.deliverables}</p>
            </div>
            <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
          </div>
        ))}
      </div>

      {isAdding && (
        <CollabForm user={user} onClose={() => setIsAdding(false)} />
      )}
    </div>
  );
}

function CollabForm({ user, onClose }: { user: any, onClose: () => void }) {
  const [formData, setFormData] = useState<Partial<Collaboration>>({
    brandName: '', campaignName: '', deliverables: '',
    campaignDate: new Date().toISOString().split('T')[0],
    featured: false, status: 'published'
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addDoc(collection(db, 'collaborations'), { ...formData, uid: user.uid, position: 0 });
      onClose();
    } catch (err) { handleFirestoreError(err, OperationType.WRITE, 'collaborations'); } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-black text-slate-900">Add Collaboration</h2>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-slate-100"><X className="h-6 w-6" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <input type="text" placeholder="Brand Name" required value={formData.brandName} onChange={e => setFormData({...formData, brandName: e.target.value})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
            <input type="text" placeholder="Campaign Name" required value={formData.campaignName} onChange={e => setFormData({...formData, campaignName: e.target.value})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
          </div>
          <input type="text" placeholder="Deliverables (e.g. 3 Reels + 5 Stories)" required value={formData.deliverables} onChange={e => setFormData({...formData, deliverables: e.target.value})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
          <input type="date" required value={formData.campaignDate} onChange={e => setFormData({...formData, campaignDate: e.target.value})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
          <button type="submit" disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-full bg-purple-600 py-4 font-bold text-white shadow-lg transition-all hover:bg-purple-700 disabled:opacity-50">
            {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />} Save Collaboration
          </button>
        </form>
      </div>
    </div>
  );
}

function LinksManagement({ user }: { user: any }) {
  const [items, setItems] = useState<LinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'links'), where('uid', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LinkItem)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try { await deleteDoc(doc(db, 'links', id)); } catch (err) { handleFirestoreError(err, OperationType.DELETE, 'links'); }
  };

  if (loading) return <Loader2 className="h-8 w-8 animate-spin text-purple-600" />;

  return (
    <div className="max-w-5xl">
      <header className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="mb-2 text-4xl font-black text-slate-900">Links & CTAs</h1>
          <p className="text-lg text-slate-500">Manage your link-in-bio and action buttons.</p>
        </div>
        <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 rounded-full bg-purple-600 px-6 py-3 font-bold text-white shadow-lg transition-all hover:bg-purple-700">
          <Plus className="h-5 w-5" /> Add Link
        </button>
      </header>

      <div className="grid gap-6">
        {items.map(item => (
          <div key={item.id} className="flex items-center gap-6 rounded-3xl bg-white p-6 shadow-sm">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
              <LinkIcon className="h-6 w-6" />
            </div>
            <div className="flex-1">
              <h3 className="font-black text-slate-900">{item.label}</h3>
              <p className="text-sm text-slate-400 truncate max-w-md">{item.url}</p>
            </div>
            <div className="flex items-center gap-4">
              <span className={cn("text-xs font-bold uppercase", item.active ? "text-green-600" : "text-slate-400")}>{item.active ? 'Active' : 'Inactive'}</span>
              <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>

      {isAdding && (
        <LinkForm user={user} onClose={() => setIsAdding(false)} />
      )}
    </div>
  );
}

function LinkForm({ user, onClose }: { user: any, onClose: () => void }) {
  const [formData, setFormData] = useState<Partial<LinkItem>>({
    label: '', url: '', type: 'social', active: true
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addDoc(collection(db, 'links'), { ...formData, uid: user.uid, position: 0 });
      onClose();
    } catch (err) { handleFirestoreError(err, OperationType.WRITE, 'links'); } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-black text-slate-900">Add Link</h2>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-slate-100"><X className="h-6 w-6" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <input type="text" placeholder="Link Label" required value={formData.label} onChange={e => setFormData({...formData, label: e.target.value})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
          <input type="url" placeholder="URL" required value={formData.url} onChange={e => setFormData({...formData, url: e.target.value})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
          <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as any})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500">
            <option value="social">Social Media</option>
            <option value="collab">Collaboration</option>
            <option value="booking">Booking</option>
          </select>
          <button type="submit" disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-full bg-purple-600 py-4 font-bold text-white shadow-lg transition-all hover:bg-purple-700 disabled:opacity-50">
            {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />} Save Link
          </button>
        </form>
      </div>
    </div>
  );
}

function TestimonialsManagement({ user }: { user: any }) {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'testimonials'), where('uid', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setItems(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Testimonial)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure?')) return;
    try { await deleteDoc(doc(db, 'testimonials', id)); } catch (err) { handleFirestoreError(err, OperationType.DELETE, 'testimonials'); }
  };

  if (loading) return <Loader2 className="h-8 w-8 animate-spin text-purple-600" />;

  return (
    <div className="max-w-5xl">
      <header className="mb-12 flex items-center justify-between">
        <div>
          <h1 className="mb-2 text-4xl font-black text-slate-900">Testimonials</h1>
          <p className="text-lg text-slate-500">What brands and clients say about you.</p>
        </div>
        <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 rounded-full bg-purple-600 px-6 py-3 font-bold text-white shadow-lg transition-all hover:bg-purple-700">
          <Plus className="h-5 w-5" /> Add Testimonial
        </button>
      </header>

      <div className="grid gap-6 md:grid-cols-2">
        {items.map(item => (
          <div key={item.id} className="rounded-3xl bg-white p-8 shadow-sm">
            <div className="mb-4 flex gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={cn("h-5 w-5 fill-pink-500 text-pink-500", i >= item.rating && "fill-slate-200 text-slate-200")} />
              ))}
            </div>
            <p className="mb-6 italic text-slate-500">"{item.feedback}"</p>
            <div className="flex items-center justify-between">
              <h4 className="font-black text-slate-900">{item.clientName}</h4>
              <button onClick={() => handleDelete(item.id)} className="p-2 text-slate-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>

      {isAdding && (
        <TestimonialForm user={user} onClose={() => setIsAdding(false)} />
      )}
    </div>
  );
}

function TestimonialForm({ user, onClose }: { user: any, onClose: () => void }) {
  const [formData, setFormData] = useState<Partial<Testimonial>>({
    clientName: '', feedback: '', rating: 5, status: 'published'
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await addDoc(collection(db, 'testimonials'), { ...formData, uid: user.uid });
      onClose();
    } catch (err) { handleFirestoreError(err, OperationType.WRITE, 'testimonials'); } finally { setSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-3xl bg-white p-8 shadow-2xl">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-black text-slate-900">Add Testimonial</h2>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-slate-100"><X className="h-6 w-6" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <input type="text" placeholder="Client Name" required value={formData.clientName} onChange={e => setFormData({...formData, clientName: e.target.value})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
          <textarea placeholder="Feedback" rows={4} required value={formData.feedback} onChange={e => setFormData({...formData, feedback: e.target.value})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-400 uppercase tracking-wider">Rating (1-5)</label>
            <input type="number" min="1" max="5" required value={formData.rating} onChange={e => setFormData({...formData, rating: parseInt(e.target.value)})} className="w-full rounded-2xl bg-slate-50 px-6 py-4 outline-none focus:ring-2 focus:ring-purple-500" />
          </div>
          <button type="submit" disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-full bg-purple-600 py-4 font-bold text-white shadow-lg transition-all hover:bg-purple-700 disabled:opacity-50">
            {saving ? <Loader2 className="h-5 w-5 animate-spin" /> : <Save className="h-5 w-5" />} Save Testimonial
          </button>
        </form>
      </div>
    </div>
  );
}

function LeadsManagement({ user }: { user: any }) {
  const [leads, setLeads] = useState<LeadItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'leads'), where('uid', '==', user.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setLeads(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LeadItem)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this lead?')) return;
    try {
      await deleteDoc(doc(db, 'leads', id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'leads');
    }
  };

  if (loading) return <Loader2 className="h-8 w-8 animate-spin text-purple-600" />;

  return (
    <div className="max-w-5xl">
      <header className="mb-12">
        <h1 className="mb-2 text-4xl font-black text-slate-900">Inbound Leads</h1>
        <p className="text-lg text-slate-500">Manage enquiries from brands and fans.</p>
      </header>

      <div className="space-y-4">
        {leads.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl shadow-sm text-slate-400 font-bold">No leads yet.</div>
        ) : (
          leads.map(lead => (
            <div key={lead.id} className="rounded-3xl bg-white p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="font-black text-slate-900">{lead.name}</h3>
                <p className="text-sm text-slate-500">{lead.email} • {lead.phone || 'No phone'}</p>
                <p className="mt-2 text-sm text-slate-600 italic">"{lead.message}"</p>
              </div>
              <div className="flex items-center gap-4">
                <span className={cn(
                  "rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider",
                  lead.status === 'new' ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"
                )}>
                  {lead.status}
                </span>
                <button 
                  onClick={async () => {
                    await updateDoc(doc(db, 'leads', lead.id), { status: lead.status === 'new' ? 'contacted' : 'new' });
                  }}
                  className="text-xs font-bold text-purple-600 hover:underline"
                >
                  Mark as {lead.status === 'new' ? 'Contacted' : 'New'}
                </button>
                <button onClick={() => handleDelete(lead.id)} className="p-2 text-slate-400 hover:text-red-600 transition-colors">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
