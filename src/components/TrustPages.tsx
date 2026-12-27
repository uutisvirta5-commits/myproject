import { FormEvent, useState } from 'react';
import { ArrowLeft, CheckCircle2, Send } from 'lucide-react';
import { Lang, TrustPageId } from '../shared/types';
import { TRUST_CONTENT, UI } from '../shared/i18n';
import { AdSlot } from './AdSlot';

interface TrustPageProps {
  page: TrustPageId;
  lang: Lang;
  onGoHome: () => void;
}

export function TrustPage({ page, lang, onGoHome }: TrustPageProps) {
  const content = TRUST_CONTENT[page][lang];
  const strings = UI[lang];

  return (
    <article className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
      <button
        type="button"
        onClick={onGoHome}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink transition-colors mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
        {strings.homeLink}
      </button>

      <header className="mb-10 pb-8 border-b border-border">
        <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink [text-wrap:balance]">
          {content.title}
        </h1>
        <p className="mt-3 text-base text-ink-muted leading-relaxed">
          {content.description}
        </p>
        {content.updated && (
          <p className="mt-3 text-xs text-ink-soft">{content.updated}</p>
        )}
      </header>

      <div className="space-y-8">
        {content.sections.map((section) => (
          <section key={section.heading} className="space-y-3">
            <h2 className="text-xl font-semibold tracking-tight text-ink">
              {section.heading}
            </h2>
            {section.paragraphs.map((p, idx) => (
              <p key={idx} className="text-[15px] text-ink-muted leading-[1.75]">
                {p}
              </p>
            ))}
            {section.bullets && (
              <ul className="list-disc ps-5 space-y-2 text-[15px] text-ink-muted leading-relaxed">
                {section.bullets.map((b, idx) => (
                  <li key={idx}>{b}</li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {/* Google AdSense: Editorial / Trust Page Slot */}
      <AdSlot placement="trust-mid" lang={lang} className="mt-10" />

      {page === 'contact' && <ContactForm lang={lang} />}
    </article>
  );
}

function ContactForm({ lang }: { lang: Lang }) {
  const c = UI[lang].contact;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMsg = message.trim();
    if (
      trimmedName.length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail) ||
      trimmedMsg.length < 10
    ) {
      setErrorMsg(c.validationError);
      setStatus('error');
      return;
    }

    setStatus('submitting');
    const finalSubject = subject.trim() || 'Calculator Website Contact';
    const payload = {
      name: trimmedName,
      email: trimmedEmail,
      subject: finalSubject,
      message: trimmedMsg,
      lang,
    };

    try {
      const formspreeEndpoint = (import.meta.env.VITE_FORMSPREE_ENDPOINT || '').trim();
      const web3FormsKey = (import.meta.env.VITE_WEB3FORMS_KEY || '').trim();

      if (/^https:\/\/formspree\.io\/f\/[a-zA-Z0-9]+$/i.test(formspreeEndpoint)) {
        const res = await fetch(formspreeEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          throw new Error(c.errorGeneric);
        }
      } else if (web3FormsKey) {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: web3FormsKey,
            from_name: trimmedName,
            email: trimmedEmail,
            subject: finalSubject,
            message: `${trimmedMsg}\n\n(Lang: ${lang})`,
            botcheck: '',
          }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.success) {
          throw new Error(c.errorGeneric);
        }
      } else {
        // Direct zero-config email delivery (works on Netlify, GitHub Pages, and local previews)
        const res = await fetch('https://formsubmit.co/ajax/uutisvirta5@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            _replyto: trimmedEmail,
            _subject: `[calculator] ${finalSubject}`,
            _template: 'table',
            _honey: '',
            language: lang,
            message: trimmedMsg,
          }),
        });
        const data = await res.json().catch(() => null);
        const msg = String(data?.message || '').toLowerCase();
        const isOk =
          res.ok &&
          (data?.success === true ||
            data?.success === 'true' ||
            msg.includes('activation') ||
            msg.includes('activate'));
        if (!isOk) {
          throw new Error(c.errorGeneric);
        }
      }

      setStatus('success');
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : c.errorGeneric);
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className="mt-10 bg-surface border border-border rounded-2xl p-8 text-center space-y-3">
        <CheckCircle2 className="w-10 h-10 text-sage mx-auto" />
        <h3 className="text-lg font-semibold text-ink">{c.successTitle}</h3>
        <p className="text-sm text-ink-muted max-w-md mx-auto leading-relaxed">
          {c.successBody}
        </p>
        <button
          type="button"
          onClick={() => setStatus('idle')}
          className="mt-4 px-4 py-2 text-sm font-medium text-accent bg-accent-soft hover:bg-[#DFECF9] rounded-xl transition-colors cursor-pointer"
        >
          {c.sendAnother}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-10 bg-surface border border-border rounded-2xl p-6 sm:p-8 space-y-5"
      noValidate
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="space-y-1.5">
          <label htmlFor="ct-name" className="block text-sm font-medium text-ink">
            {c.nameLabel}
          </label>
          <input
            id="ct-name"
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={c.namePlaceholder}
            className="w-full py-2.5 px-3.5 bg-canvas border border-border rounded-xl text-sm text-ink placeholder:text-ink-soft focus:border-accent focus:bg-surface focus:outline-none transition-colors"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="ct-email" className="block text-sm font-medium text-ink">
            {c.emailLabel}
          </label>
          <input
            id="ct-email"
            type="email"
            required
            maxLength={160}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={c.emailPlaceholder}
            className="w-full py-2.5 px-3.5 bg-canvas border border-border rounded-xl text-sm text-ink placeholder:text-ink-soft focus:border-accent focus:bg-surface focus:outline-none transition-colors"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="ct-subject" className="block text-sm font-medium text-ink">
          {c.subjectLabel}
        </label>
        <input
          id="ct-subject"
          type="text"
          maxLength={180}
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder={c.subjectPlaceholder}
          className="w-full py-2.5 px-3.5 bg-canvas border border-border rounded-xl text-sm text-ink placeholder:text-ink-soft focus:border-accent focus:bg-surface focus:outline-none transition-colors"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="ct-message" className="block text-sm font-medium text-ink">
          {c.messageLabel}
        </label>
        <textarea
          id="ct-message"
          required
          rows={5}
          maxLength={3000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={c.messagePlaceholder}
          className="w-full p-3.5 bg-canvas border border-border rounded-xl text-sm text-ink placeholder:text-ink-soft focus:border-accent focus:bg-surface focus:outline-none transition-colors resize-y"
        />
      </div>

      {status === 'error' && errorMsg && (
        <p className="text-sm text-[#B45309] font-medium" role="alert">
          {errorMsg}
        </p>
      )}

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-accent hover:bg-accent-hover disabled:opacity-60 rounded-xl transition-colors cursor-pointer"
      >
        <Send className="w-4 h-4 rtl:-scale-x-100" />
        {status === 'submitting' ? c.sending : c.sendButton}
      </button>
    </form>
  );
}
