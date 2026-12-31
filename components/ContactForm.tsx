'use client';

import { useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { SITE } from '@/lib/site';

export function ContactForm() {
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('Bug report');
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const mailtoHref = `mailto:${SITE.email}?subject=${encodeURIComponent(
    `[PixelBench] ${topic}${name ? ` — ${name}` : ''}`
  )}&body=${encodeURIComponent(message)}`;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E5E7EB] bg-[#F8F9FA] p-4">
        <div>
          <p className="text-xs font-medium text-[#4B5563]">Direct Email</p>
          <a
            href={`mailto:${SITE.email}`}
            className="mt-0.5 block break-all text-sm font-semibold text-[#1D4ED8] hover:underline"
          >
            {SITE.email}
          </a>
        </div>
        <button
          type="button"
          onClick={copyEmail}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-medium text-[#111827] hover:bg-[#F3F4F6]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[#1D4ED8]" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-[#4B5563]" aria-hidden="true" />
              <span>Copy address</span>
            </>
          )}
        </button>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          window.location.href = mailtoHref;
        }}
        className="space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="contact-name" className="block text-sm font-medium text-[#111827]">
              Your Name
            </label>
            <input
              id="contact-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Optional"
              className="mt-1.5 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-[#9CA3AF]"
            />
          </div>

          <div>
            <label htmlFor="contact-topic" className="block text-sm font-medium text-[#111827]">
              Topic
            </label>
            <select
              id="contact-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="mt-1.5 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827]"
            >
              <option value="Bug report">Bug report</option>
              <option value="Feature request">Feature request</option>
              <option value="Privacy question">Privacy question</option>
              <option value="General feedback">General feedback</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="contact-msg" className="block text-sm font-medium text-[#111827]">
            Message
          </label>
          <textarea
            id="contact-msg"
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tell us what happened, which browser you are using, or what tool you would like to see next."
            className="mt-1.5 w-full rounded-md border border-[#D1D5DB] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-[#9CA3AF]"
          />
        </div>

        <button
          type="submit"
          className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-[#1D4ED8] px-5 py-2 text-sm font-medium text-white hover:bg-[#1E40AF]"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          <span>Open in Email App</span>
        </button>
      </form>
    </div>
  );
}
