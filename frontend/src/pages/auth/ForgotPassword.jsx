import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api/client.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import AuthShell from '../../components/AuthShell.jsx';
import Icon from '../../components/Icon.jsx';
import { useToast } from '../../components/Toasts.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useFields } from '../../hooks/useFields.js';
import { cx } from '../../lib/format.js';
import { t } from '../../i18n/index.jsx';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default function ForgotPassword() {
  const { user, lastEmail, setLastEmail } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, bind] = useFields({ email: lastEmail || user?.email || '' });
  const [error, setError] = useState(null);
  const [busy, run] = useAction();

  // The message sits under the field. The browser's own bubble would cover the button.
  const submit = (event) => {
    event.preventDefault();
    const email = form.email.trim();
    if (!email) {
      setError(t('Enter your email first.'));
      return;
    }
    if (!EMAIL.test(email)) {
      setError(t('Enter a valid email address'));
      return;
    }
    setError(null);
    run(async () => {
      await api('/auth/forgot-password', { method: 'POST', body: { email } });
      setLastEmail(email);
      toast(t('If an account matches this email, a code has been sent to it.'));
      navigate('/reset-password');
    });
  };

  return (
    <AuthShell
      headline={t("Let's get you back in.")}
      subline={t("We'll email you a 6-digit code to reset your password.")}
    >
      <div className="flex items-center justify-between gap-3 mb-5">
        <Link className="inline-flex items-center gap-1 text-primary-container font-label-md text-label-md hover:text-primary transition-colors group" to={user ? '/settings/password' : '/login'}>
          <Icon name="arrow_back" className="text-[18px] transition-transform group-hover:-translate-x-1 rtl:group-hover:translate-x-1" />
          <span>{t('Back to log in')}</span>
        </Link>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-low text-on-surface-variant font-label-sm text-label-sm whitespace-nowrap">
          <span className="w-1.5 h-1.5 rounded-full bg-primary-container animate-pulse" />
          {' '}
          {t('Step 1 of 2')}
        </span>
      </div>
      <div className="mb-5">
        <div className="w-11 h-11 rounded-lg bg-primary-fixed flex items-center justify-center text-primary-container mb-3 shadow-sm">
          <Icon name="lock_reset" className="text-[24px]" />
        </div>
        <h2 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">{t('Forgot your password?')}</h2>
        <p className="font-body-sm text-body-sm text-on-surface-variant mt-1.5">
          {t("Enter your email and we'll send you a 6-digit verification code to reset your password.")}
        </p>
      </div>
      <form className="space-y-3" id="recovery-form" noValidate onSubmit={submit}>
        <div>
          <label className="font-label-sm text-label-sm text-on-surface flex items-center gap-1 mb-1.5" htmlFor="recovery-email">
            {t('Email address')}
            <span className="text-secondary text-[12px]">*</span>
          </label>
          <div className="relative rounded-lg bg-surface-container-lowest transition-all">
            <div className="absolute inset-y-0 start-0 ps-3.5 flex items-center pointer-events-none text-on-surface-variant">
              <Icon name="mail" className="text-[20px]" />
            </div>
            <input aria-describedby={error ? 'recovery-email-error' : undefined} aria-invalid={error ? 'true' : undefined} autoComplete="email" className="w-full h-11 ps-11 pe-3.5 rounded-lg bg-surface-container-lowest text-on-surface font-body-md text-body-md placeholder:text-[#6B6B6B] focus:outline-none focus:bg-surface-container-lowest shadow-sm transition-all" id="recovery-email" name="email" placeholder={t('name@example.com')} style={{ boxShadow: '0 0 0 1px #DAC0C4' }} type="email" {...bind('email')} />
          </div>
          {error && (
            <p className="mt-1.5 flex items-center gap-1.5 font-caption text-caption text-error" data-testid="emailError" id="recovery-email-error" role="alert">
              <Icon name="error" className="text-[16px] leading-none" style={{ fontVariationSettings: '\'FILL\' 1' }} />
              <span>{error}</span>
            </p>
          )}
        </div>
        <div className="pt-1">
          <button className={cx('w-full h-11 rounded-xl bg-primary-container text-on-primary font-body-lg text-body-lg font-medium flex items-center justify-center gap-2 transition-all duration-150 hover:bg-primary active:scale-[0.98] shadow-sm cursor-pointer', 'disabled:opacity-60')} id="submit-btn" type="submit" disabled={busy}>
            <span id="btn-text">{t('Send code')}</span>
            <Icon name="arrow_forward" className="text-[20px]" id="btn-icon" />
          </button>
        </div>
      </form>
      <div className="mt-4 p-3 rounded-lg bg-surface-container-low flex items-start gap-2">
        <Icon name="schedule" className="text-[18px] text-primary-container mt-0.5 shrink-0" />
        <p className="font-caption text-caption text-on-surface-variant leading-relaxed">
          {t('If an account exists for this email, the code arrives within a minute. Make sure to check your spam or junk folder.')}
        </p>
      </div>
    </AuthShell>
  );
}
