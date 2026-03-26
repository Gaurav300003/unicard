import { useParams } from 'react-router-dom';
import { useCollectionData, useDocumentData } from 'react-firebase-hooks/firestore';
import { collection, query, where, limit, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, ContentItem, LinkItem, NotableRole, Achievement, Collaboration, Testimonial } from '../types';
import { motion } from 'motion/react';
import { 
  CheckCircle2, MapPin, Languages, Tag, 
  Play, ExternalLink, Award, Briefcase, 
  MessageSquare, Star, Instagram, Youtube, 
  MessageCircle, Loader2, AlertCircle
} from 'lucide-react';
import { cn } from '../lib/utils';
import EnquiryForm from '../components/EnquiryForm';
import AIAssistant from '../components/AIAssistant';

export default function PublicProfile() {
  const { slug } = useParams<{ slug: string }>();

  // Fetch profile by slug
  const profilesQuery = query(
    collection(db, 'profiles'),
    where('slug', '==', slug),
    where('status', '==', 'published'),
    limit(1)
  );
  const [profiles, loadingProfile, errorProfile] = useCollectionData(profilesQuery);
  const profile = profiles?.[0] as UserProfile | undefined;

  // Fetch related data if profile exists
  const uid = profile?.uid;
  
  const [content] = useCollectionData(
    uid ? query(collection(db, 'content'), where('uid', '==', uid), where('status', '==', 'published')) : null
  );
  const [links] = useCollectionData(
    uid ? query(collection(db, 'links'), where('uid', '==', uid), where('active', '==', true)) : null
  );
  const [roles] = useCollectionData(
    uid ? query(collection(db, 'notable_roles'), where('uid', '==', uid), where('status', '==', 'published')) : null
  );
  const [achievements] = useCollectionData(
    uid ? query(collection(db, 'achievements'), where('uid', '==', uid), where('status', '==', 'published')) : null
  );
  const [collaborations] = useCollectionData(
    uid ? query(collection(db, 'collaborations'), where('uid', '==', uid), where('status', '==', 'published')) : null
  );
  const [testimonials] = useCollectionData(
    uid ? query(collection(db, 'testimonials'), where('uid', '==', uid)) : null
  );

  if (loadingProfile) {
    return (
      <div className="flex h-[calc(100vh-64px)] w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex h-[calc(100vh-64px)] w-full flex-col items-center justify-center px-4 text-center">
        <AlertCircle className="mb-4 h-16 w-16 text-slate-300" />
        <h1 className="mb-2 text-2xl font-bold text-slate-900">Profile Not Found</h1>
        <p className="text-slate-500">The creator profile you are looking for does not exist or is not public.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Hero Section */}
      <section className="relative bg-white px-6 py-12 md:py-20">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-col items-center gap-8 md:flex-row md:items-start">
            <div className="relative h-48 w-48 shrink-0 overflow-hidden rounded-3xl border-4 border-white shadow-xl md:h-64 md:w-64">
              <img 
                src={profile.profileImage || 'https://picsum.photos/seed/profile/400/400'} 
                alt={profile.fullName}
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            
            <div className="flex-1 text-center md:text-left">
              <div className="mb-2 flex items-center justify-center gap-2 md:justify-start">
                <h1 className="text-3xl font-black text-slate-900 md:text-4xl">{profile.fullName}</h1>
                {profile.verified && <CheckCircle2 className="h-6 w-6 fill-pink-500 text-white" />}
              </div>
              <p className="mb-4 text-lg font-medium text-slate-500">{profile.headline}</p>
              
              <div className="mb-6 flex flex-wrap justify-center gap-4 text-sm text-slate-400 md:justify-start">
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4" />
                  {profile.location}
                </div>
                <div className="flex items-center gap-1.5">
                  <Languages className="h-4 w-4" />
                  {profile.languages.join(' | ')}
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-2 md:justify-start">
                {profile.categories.map((cat, i) => (
                  <span key={i} className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                    <Tag className="h-3 w-3" />
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="px-6 py-12">
        <div className="mx-auto max-w-4xl rounded-3xl bg-white p-8 shadow-sm md:p-12">
          <h2 className="mb-6 text-center text-3xl font-black text-slate-900">
            About <span className="text-purple-600">{profile.fullName.split(' ')[0]}</span>
          </h2>
          <div className="prose prose-slate max-w-none text-lg leading-relaxed text-slate-500">
            {profile.bio}
          </div>
        </div>
      </section>

      {/* Notable Roles */}
      {roles && roles.length > 0 && (
        <section className="px-6 py-12">
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-10 text-center text-3xl font-black text-slate-900">Notable <span className="text-purple-600">Roles</span></h2>
            <div className="space-y-8">
              {roles.sort((a, b) => (b as NotableRole).year - (a as NotableRole).year).map((role: any) => (
                <div key={role.id} className="flex flex-col gap-6 rounded-3xl bg-white p-6 shadow-sm md:flex-row md:items-center">
                  <div className="h-48 w-full shrink-0 overflow-hidden rounded-2xl md:h-32 md:w-32">
                    <img src={role.posterUrl} alt={role.title} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex-1">
                    <div className="mb-1 text-sm font-bold text-purple-600">{role.year}</div>
                    <h3 className="mb-1 text-xl font-black text-slate-900">{role.title}</h3>
                    <p className="mb-2 text-sm font-medium text-pink-500">as {role.roleName}</p>
                    <p className="text-sm text-slate-400">{role.platform}</p>
                    <p className="mt-3 text-sm text-slate-500">{role.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Achievements */}
      {achievements && achievements.length > 0 && (
        <section className="px-6 py-12">
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-10 text-center text-3xl font-black text-slate-900">Achievements & <span className="text-purple-600">Awards</span></h2>
            <div className="grid gap-6 md:grid-cols-2">
              {achievements.map((ach: any) => (
                <div key={ach.id} className="flex items-start gap-4 rounded-3xl bg-white p-6 shadow-sm">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-purple-100 text-purple-600">
                    <Award className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="mb-1 font-black text-slate-900">{ach.title}</h3>
                    <p className="mb-1 text-sm font-bold text-slate-400">{ach.year} • {ach.organization}</p>
                    <p className="text-sm text-slate-500">{ach.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Content Showcase */}
      {content && content.length > 0 && (
        <section className="px-6 py-12">
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-10 text-center text-3xl font-black text-slate-900">Content <span className="text-purple-600">Showcase</span></h2>
            <div className="grid gap-8 md:grid-cols-2">
              {content.map((item: any) => (
                <div key={item.id} className="overflow-hidden rounded-3xl bg-white shadow-sm">
                  <div className="relative aspect-[9/16] w-full overflow-hidden bg-slate-100">
                    <img src={item.thumbnailUrl} alt={item.title} className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/30 backdrop-blur-md">
                        <Play className="h-8 w-8 fill-white text-white" />
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="mb-2 text-xl font-black text-slate-900">{item.title}</h3>
                    <p className="mb-4 text-sm text-slate-500">{item.description}</p>
                    <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                      <div className="flex items-center gap-1">
                        <Instagram className="h-4 w-4" />
                        {item.platform}
                      </div>
                      <div className="flex gap-4">
                        <span>{item.views} Views</span>
                        <span>{item.likes} Likes</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Previous Collaborations */}
      {collaborations && collaborations.length > 0 && (
        <section className="px-6 py-12">
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-10 text-center text-3xl font-black text-slate-900">Previous <span className="text-purple-600">Collaborations</span></h2>
            <div className="grid gap-6">
              {collaborations.map((col: any) => (
                <div key={col.id} className="flex items-center gap-6 rounded-3xl bg-white p-6 shadow-sm">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-pink-100 text-pink-600">
                    <Briefcase className="h-8 w-8" />
                  </div>
                  <div>
                    <h3 className="mb-1 text-xl font-black text-slate-900">{col.brandName}</h3>
                    <p className="mb-1 text-sm font-bold text-slate-400">{col.campaignName}</p>
                    <p className="text-sm text-pink-500 font-bold">{col.deliverables}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Testimonials */}
      {testimonials && testimonials.length > 0 && (
        <section className="px-6 py-12">
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-10 text-center text-3xl font-black text-slate-900">What People <span className="text-purple-600">Say</span></h2>
            <div className="grid gap-8 md:grid-cols-2">
              {testimonials.map((test: any) => (
                <div key={test.id} className="rounded-3xl bg-white p-8 shadow-sm">
                  <div className="mb-4 flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={cn("h-5 w-5 fill-pink-500 text-pink-500", i >= test.rating && "fill-slate-200 text-slate-200")} />
                    ))}
                  </div>
                  <p className="mb-6 italic text-slate-500">"{test.feedback}"</p>
                  <h4 className="font-black text-slate-900">{test.clientName}</h4>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Links & CTAs */}
      {links && links.length > 0 && (
        <section className="px-6 py-12">
          <div className="mx-auto max-w-4xl">
            <h2 className="mb-10 text-center text-3xl font-black text-slate-900">Links & <span className="text-purple-600">CTAs</span></h2>
            <div className="grid gap-4">
              {links.map((link: any) => (
                <a 
                  key={link.id} 
                  href={link.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-3xl bg-white p-6 shadow-sm transition-all hover:scale-[1.02] hover:shadow-md"
                >
                  <span className="text-lg font-black text-slate-900">{link.label}</span>
                  <ExternalLink className="h-5 w-5 text-purple-600" />
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Collaborate Section */}
      <section className="px-6 py-12">
        <div className="mx-auto max-w-4xl">
          <div className="mb-12 text-center">
            <h2 className="mb-4 text-4xl font-black text-slate-900">Collaborate with <span className="text-purple-600">{profile.fullName.split(' ')[0]}</span></h2>
            <p className="text-lg text-slate-500">Looking to collaborate on travel campaigns, brand endorsements, and more.</p>
          </div>
          
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <h3 className="mb-6 text-2xl font-black text-slate-900">Get in <span className="text-purple-600">Touch</span></h3>
              <div className="mb-8 grid grid-cols-2 gap-4">
                {[
                  { label: 'Travel campaigns', icon: MapPin },
                  { label: 'Brand endorsements', icon: Briefcase },
                  { label: 'Story-driven content', icon: Play },
                  { label: 'Events & appearances', icon: Award }
                ].map((item, i) => (
                  <div key={i} className="flex flex-col items-center justify-center rounded-3xl bg-white p-6 shadow-sm">
                    <item.icon className="mb-4 h-8 w-8 text-pink-500" />
                    <span className="text-center text-xs font-bold text-slate-700">{item.label}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-4">
                {profile.whatsappNumber && (
                  <a href={`https://wa.me/${profile.whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-slate-600 shadow-sm transition-all hover:bg-slate-50">
                    <MessageCircle className="h-5 w-5 text-green-500" />
                    WhatsApp
                  </a>
                )}
                {profile.instagramHandle && (
                  <a href={`https://instagram.com/${profile.instagramHandle}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-slate-600 shadow-sm transition-all hover:bg-slate-50">
                    <Instagram className="h-5 w-5 text-pink-500" />
                    Instagram
                  </a>
                )}
                {profile.youtubeChannel && (
                  <a href={profile.youtubeChannel} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-slate-600 shadow-sm transition-all hover:bg-slate-50">
                    <Youtube className="h-5 w-5 text-red-500" />
                    YouTube
                  </a>
                )}
              </div>
            </div>

            <div className="rounded-3xl bg-white p-8 shadow-sm">
              <h3 className="mb-6 text-2xl font-black text-slate-900">Send an <span className="text-purple-600">Enquiry</span></h3>
              <EnquiryForm creatorUid={profile.uid} />
            </div>
          </div>
        </div>
      </section>

      {/* AI Assistant */}
      <AIAssistant profile={profile} />
    </div>
  );
}
