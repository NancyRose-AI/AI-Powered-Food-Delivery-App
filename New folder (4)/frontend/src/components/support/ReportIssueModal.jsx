import React, { useState } from 'react';
import { X } from 'lucide-react';
import Button from '../ui/Button';
import Input from '../ui/Input';

export default function ReportIssueModal({ onClose, user, supportEmail }) {
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!subject.trim()) newErrors.subject = 'Subject is required';
    if (!description.trim()) newErrors.description = 'Description is required';

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const mailtoLink = `mailto:${supportEmail}?subject=${encodeURIComponent(`[Foodie Support] ${subject}`)}&body=${encodeURIComponent(
      `Name: ${user?.name || 'Guest'}\n` +
      `Email: ${user?.email || 'N/A'}\n\n` +
      `Issue Description: ${description}`
    )}`;

    window.location.href = mailtoLink;
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-surface p-6 rounded-3xl w-full max-w-md shadow-2xl border border-white/10">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-black text-white italic">Report an Issue</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-white">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-muted uppercase tracking-widest mb-2 block ml-4">Subject</label>
            <Input
              placeholder="Enter subject"
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                if (errors.subject) setErrors(prev => ({ ...prev, subject: '' }));
              }}
              error={errors.subject}
            />
          </div>

          <div>
            <label className="text-xs font-bold text-muted uppercase tracking-widest mb-2 block ml-4">Description</label>
            <textarea
              className={`
                w-full rounded-3xl border border-white/5 bg-white/5 px-6 py-4 text-sm font-medium text-white transition-all
                placeholder:text-muted/60
                focus:border-brand-600/50 focus:bg-white/10 focus:outline-none focus:ring-4 focus:ring-brand-600/10
                min-h-[120px] resize-none
                ${errors.description ? 'border-rose-500/50 focus:ring-rose-500/10' : ''}
              `}
              placeholder="Describe your issue in detail..."
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors(prev => ({ ...prev, description: '' }));
              }}
            />
            {errors.description && <p className="mt-2 ml-4 text-xs font-bold text-rose-500">{errors.description}</p>}
          </div>

          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={onClose} type="button">
              Cancel
            </Button>
            <Button className="flex-1" type="submit">
              Submit
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
