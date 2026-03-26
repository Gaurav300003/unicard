import React, { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Send, CheckCircle2, Loader2 } from 'lucide-react';

interface EnquiryFormProps {
  creatorUid: string;
}

export default function EnquiryForm({ creatorUid }: EnquiryFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const path = 'leads';
      await addDoc(collection(db, path), {
        uid: creatorUid,
        ...formData,
        source: 'website',
        status: 'new',
        createdAt: serverTimestamp()
      });
      setSuccess(true);
      setFormData({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'leads');
      setError('Failed to send enquiry. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl bg-white p-12 shadow-sm">
        <CheckCircle2 className="mb-4 h-16 w-16 text-green-500" />
        <h3 className="mb-2 text-2xl font-black text-slate-900">Enquiry Sent!</h3>
        <p className="text-slate-500">Thank you for your interest. We'll get back to you soon.</p>
        <button 
          onClick={() => setSuccess(false)}
          className="mt-6 font-bold text-purple-600 hover:underline"
        >
          Send another enquiry
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow-sm md:p-12">
      <h3 className="mb-8 text-2xl font-black text-slate-900">Submit an Enquiry</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Your Name"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full rounded-2xl bg-slate-50 px-6 py-4 text-slate-900 outline-none transition-all focus:ring-2 focus:ring-purple-500"
        />
        <input
          type="email"
          placeholder="Email Address"
          required
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          className="w-full rounded-2xl bg-slate-50 px-6 py-4 text-slate-900 outline-none transition-all focus:ring-2 focus:ring-purple-500"
        />
        <input
          type="tel"
          placeholder="Phone Number"
          value={formData.phone}
          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          className="w-full rounded-2xl bg-slate-50 px-6 py-4 text-slate-900 outline-none transition-all focus:ring-2 focus:ring-purple-500"
        />
        <textarea
          placeholder="Your message (e.g., We would like to collaborate for a Maharashtra tourism campaign.)"
          required
          rows={4}
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          className="w-full rounded-2xl bg-slate-50 px-6 py-4 text-slate-900 outline-none transition-all focus:ring-2 focus:ring-purple-500"
        />
        
        {error && <p className="text-sm font-bold text-red-500">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-pink-500 to-purple-600 py-4 font-bold text-white shadow-lg transition-all hover:scale-[1.02] disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (
            <>
              Send via WhatsApp <Send className="h-5 w-5" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
