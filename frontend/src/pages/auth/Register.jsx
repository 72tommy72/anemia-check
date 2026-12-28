import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../api/client.js';
import { useAuth } from '../../auth/AuthContext.jsx';
import AuthShell from '../../components/AuthShell.jsx';
import Icon from '../../components/Icon.jsx';
import { useToast } from '../../components/Toasts.jsx';
import { useAction } from '../../hooks/useAction.js';
import { useAsync } from '../../hooks/useAsync.js';
import { useFields } from '../../hooks/useFields.js';
import { errorText } from '../../lib/errors.js';
import { cx } from '../../lib/format.js';
import { passwordRules } from '../../lib/passwords.js';
import { getLanguage, t, useLanguage } from '../../i18n/index.jsx';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const { setLastEmail } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, bindField] = useFields({ fullName: '', email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  // Typing in a field clears the message from the last attempt.
  const bind = (name) => ({
    ...bindField(name),
    onChange: (event) => {
      bindField(name).onChange(event);
      setFieldErrors((current) => ({ ...current, [name]: undefined }));
    },
  });
  const [language, setLanguage] = useState(getLanguage); // starts as the app's language
  const [accepted, setAccepted] = useState(false);
  const disclaimerBox = useRef(null);
  const { language: appLanguage } = useLanguage();

  // Switching the app's language also switches the disclaimer and the email language.
  useEffect(() => {
    setLanguage(appLanguage);
    setAccepted(false);
  }, [appLanguage]);

  const disclaimer = useAsync(() => api(`/users/disclaimer?lang=${language}`), [language]);
  const text = disclaimer.data?.data;
  const disclaimerText = disclaimer.error
    ? `${errorText(disclaimer.error)} ${t('The disclaimer is needed to create an account.')}`
    : (text?.text ?? t('Loading…'));

  const rules = passwordRules(form.password);
  const mismatch = form.confirmPassword !== '' && form.confirmPassword !== form.password;
  // Ready once the disclaimer text has arrived. The form stays clickable either way: the submit
  // handler explains what is missing instead of returning silently.
  const ready = Boolean(text);

  const [busy, run] = useAction((err) => {
    if (err.code === 'DISCLAIMER_OUTDATED') {
      setAccepted(false);
      disclaimer.retry();
    }
    toast(errorText(err), 'error');
  });

  const changeLanguage = (event) => {
    setLanguage(event.target.value);
    setAccepted(false); // the text changes, so it has to be accepted again
  };

  const submit = (event) => {
    event.preventDefault();
    if (busy) return;
    const problems = {};
    if (!form.fullName.trim()) problems.fullName = t('Enter your full name');
    if (!EMAIL_PATTERN.test(form.email.trim())) problems.email = t('Enter a valid email address');
    if (!rules.len || !rules.letter || !rules.number) {
      problems.password = t('The password needs at least 8 characters, a letter and a number');
    }
    if (form.confirmPassword !== form.password) problems.confirmPassword = t('Passwords do not match');
    if (!accepted) problems.accepted = t('Accept the disclaimer to continue');
    if (!ready) {
      problems.disclaimer = disclaimer.error
        ? errorText(disclaimer.error)
        : t('The disclaimer is still loading. Try again in a moment.');
    }
    setFieldErrors(problems);
    const first = Object.values(problems)[0];
    if (first) {
      toast(first, 'error');
      return;
    }
    run(async () => {
      const body = {
        userName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
        language,
        acceptedDisclaimer: true,
        disclaimerVersion: text.version,
      };
      const { data } = await api('/auth/register', { method: 'POST', body });
      setLastEmail(body.email);
      if (!data.activationEmailSent) toast(t('Account created, but the email could not be sent. Use resend.'), 'error');
      navigate('/check-email');
    });
  };

  return (
    <AuthShell
      headline={t('Accurate, private eye screening at your fingertips.')}
      subline={t('Take a clear photo of your inner lower eyelid and get a screening estimate.')}
      wide
    >
      <div className="mb-5 lg:mb-4">
        <h2 className="font-headline-lg text-headline-lg font-semibold text-[#1F1F1F]">{t('Create your account')}</h2>
        <p className="font-body-sm text-body-sm text-[#6B6B6B] mt-1.5">{t('Create an account to save your screening results.')}</p>
      </div>
      {/* Two columns from lg so the whole form, disclaimer included, fits without page scroll. */}
      <form className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-x-5 lg:gap-y-2.5" onSubmit={submit}>
        <div className="flex flex-col space-y-1.5">
          <label className="font-label-sm text-label-sm text-[#1F1F1F] font-medium" htmlFor="fullName">{t('Full name')}</label>
          <div className="relative">
            <input autoComplete="name" className="w-full h-11 px-3.5 rounded-[10px] bg-white text-on-surface font-body-md text-body-md shadow-sm outline-none focus:ring-2 focus:ring-[#630E2B]/20 transition-all placeholder:text-[#6B6B6B]" id="fullName" maxLength="30" name="fullName" placeholder={t('Dr. Alex Morgan')} type="text" {...bind('fullName')} />
          </div>
          {fieldErrors.fullName && (
            <p className="font-caption text-caption text-[#B3261E]" data-testid="error-fullName">{fieldErrors.fullName}</p>
          )}
        </div>
        <div className="flex flex-col space-y-1.5">
          <label className="font-label-sm text-label-sm text-[#1F1F1F] font-medium" htmlFor="email">{t('Email address')}</label>
          <div className="relative">
            <input className="w-full h-11 px-3.5 rounded-[10px] bg-white text-on-surface font-body-md text-body-md shadow-sm outline-none focus:ring-2 focus:ring-[#630E2B]/20 transition-all placeholder:text-[#6B6B6B]" id="email" name="email" placeholder={t('alex@example.com')} type="email" {...bind('email')} />
          </div>
          {fieldErrors.email && (
            <p className="font-caption text-caption text-[#B3261E]" data-testid="error-email">{fieldErrors.email}</p>
          )}
        </div>
        <div className="flex flex-col space-y-1.5">
          <label className="font-label-sm text-label-sm text-[#1F1F1F] font-medium" htmlFor="password">{t('Password')}</label>
          <div className="relative flex items-center">
            <input autoComplete="new-password" className="w-full h-11 ps-3.5 pe-10 rounded-[10px] bg-white text-on-surface font-body-md text-body-md shadow-sm outline-none focus:ring-2 focus:ring-[#630E2B]/20 transition-all" id="password" name="password" type={showPassword ? 'text' : 'password'} {...bind('password')} />
            <button aria-label={t('Show or hide password')} className="absolute end-3 text-[#6B6B6B] hover:text-[#1F1F1F] transition-colors p-1 flex items-center justify-center" data-testid="togglePassword" id="togglePassword" type="button" onClick={() => setShowPassword((shown) => !shown)}>
              <Icon name={showPassword ? 'visibility_off' : 'visibility'} className="text-[20px]" id="passwordEyeIcon" />
            </button>
          </div>
          {fieldErrors.password && (
            <p className="font-caption text-caption text-[#B3261E]" data-testid="error-password">{fieldErrors.password}</p>
          )}
        </div>
        <div className="flex flex-col space-y-1.5">
          <label className="font-label-sm text-label-sm text-[#1F1F1F] font-medium" htmlFor="confirmPassword">{t('Confirm password')}</label>
          <div className="relative flex items-center">
            <input autoComplete="new-password" className="w-full h-11 ps-3.5 pe-10 rounded-[10px] bg-white text-on-surface font-body-md text-body-md shadow-sm outline-none focus:ring-2 focus:ring-[#630E2B]/20 transition-all" id="confirmPassword" name="confirmPassword" type="password" {...bind('confirmPassword')} />
          </div>
          {mismatch && (
            <div className="flex items-center gap-1.5 mt-1 text-[#B3261E]" data-testid="mismatch">
              <Icon name="info" className="text-[15px] leading-none" />
              <span className="font-caption text-caption text-[#B3261E] font-medium">{t('Passwords do not match')}</span>
            </div>
          )}
          {!mismatch && fieldErrors.confirmPassword && (
            <p className="font-caption text-caption text-[#B3261E]" data-testid="error-confirmPassword">{fieldErrors.confirmPassword}</p>
          )}
        </div>
        {/* The password rules get their own row so the two field columns stay level. */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 ps-0.5 lg:col-span-2">
          <div className={cx('flex items-center gap-2 text-[#1F7A4D]', rules.len && 'rule-met')} data-rule="len">
            <Icon name={rules.len ? 'check' : 'radio_button_unchecked'} className="text-[16px] leading-none" style={{ fontVariationSettings: '\'FILL\' 1' }} />
            <span className="font-caption text-caption text-[#1F7A4D] font-medium">{t('At least 8 characters')}</span>
          </div>
          <div className={cx('flex items-center gap-2 text-[#1F7A4D]', rules.letter && 'rule-met')} data-rule="letter">
            <Icon name={rules.letter ? 'check' : 'radio_button_unchecked'} className="text-[16px] leading-none" style={{ fontVariationSettings: '\'FILL\' 1' }} />
            <span className="font-caption text-caption text-[#1F7A4D] font-medium">{t('Contains a letter')}</span>
          </div>
          <div className={cx('flex items-center gap-2 text-[#6B6B6B]', rules.number && 'rule-met')} data-rule="number">
            <Icon name={rules.number ? 'check' : 'radio_button_unchecked'} className="text-[16px] leading-none text-[#6B6B6B]" />
            <span className="font-caption text-caption text-[#6B6B6B]">{t('Contains a number')}</span>
          </div>
        </div>
        <div className="flex flex-col space-y-1.5">
          <label className="font-label-sm text-label-sm text-[#1F1F1F] font-medium flex items-center gap-1.5" htmlFor="languageSelect">
            <Icon name="language" className="text-[18px] text-[#630E2B]" />
            {' '}
            {t('Language for emails')}
          </label>
          <div className="relative">
            <select className="w-full h-11 ps-3.5 pe-10 rounded-[10px] bg-white text-on-surface font-body-md text-body-md shadow-sm appearance-none outline-none focus:ring-2 focus:ring-[#630E2B]/20 cursor-pointer transition-all" id="languageSelect" name="language" value={language} onChange={changeLanguage}>
              <option value="en">English</option>
              <option value="ar">العربية</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 end-0 flex items-center px-3.5 text-[#6B6B6B]">
              <Icon name="expand_more" className="text-[20px]" />
            </div>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <div className="flex items-center h-5 mt-0.5">
            <input className="w-5 h-5 rounded-[4px] bg-white text-[#630E2B] focus:ring-2 focus:ring-[#630E2B]/20 cursor-pointer accent-[#630E2B] transition-colors" id="disclaimerCheckbox" name="disclaimer" type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
          </div>
          <label className="font-caption text-caption text-[#1F1F1F] leading-tight select-none cursor-pointer" htmlFor="disclaimerCheckbox">
            {t('I have read and accept the')} {' '} <button className="text-[#630E2B] font-medium underline hover:text-[#8A1F42] transition-colors inline" data-testid="showDisclaimer" type="button" onClick={() => disclaimerBox.current.scrollIntoView({ behavior: 'smooth', block: 'center' })}>
              {t('medical disclaimer')}
            </button>
          </label>
        </div>
        {/* The full text, on the page: no inner scroll box. */}
        <div className="lg:col-span-2 bg-[#FAF7F8] rounded-lg px-3 py-2.5 text-xs text-[#6B6B6B] font-caption leading-relaxed select-text" data-testid="disclaimerText" ref={disclaimerBox} dir={text ? (text.language === 'ar' ? 'rtl' : 'ltr') : 'auto'}>
          {disclaimerText}
        </div>
        <div className="space-y-2 lg:col-span-2">
          <button className={cx('w-full h-11 rounded-[10px] bg-[#630E2B] text-white font-body-md text-body-md font-medium shadow-sm transition-all flex items-center justify-center gap-2', busy && 'opacity-50')} data-testid="submit" disabled={busy} id="submitBtn" type="submit">
            <span>{t('Create account')}</span>
          </button>
          {!ready && (
            <p className="font-caption text-caption text-[#B3261E] text-center mt-2" data-testid="helper" id="buttonHelperText">
              {disclaimer.error ? errorText(disclaimer.error) : t('The disclaimer is still loading. Try again in a moment.')}
              {' '}
              <button className="underline font-medium" type="button" onClick={() => disclaimer.retry()}>
                {t('Try again')}
              </button>
            </p>
          )}
          {ready && !accepted && (
            <p className="font-caption text-caption text-[#6B6B6B] text-center mt-2" data-testid="helper" id="buttonHelperText">
              {t('Accept the disclaimer to continue')}
            </p>
          )}
        </div>
        <div className="text-center lg:col-span-2">
          <p className="font-body-sm text-body-sm text-[#6B6B6B]">
            {t('Already have an account?')}
            {' '}
            <button className="text-[#630E2B] font-medium hover:underline ms-1" data-testid="toLogin" type="button" onClick={() => navigate('/login')}>
              {t('Log in')}
            </button>
          </p>
        </div>
      </form>
    </AuthShell>
  );
}
