import Icon from './Icon.jsx';
import EyeScanArt from './EyeScanArt.jsx';
import Logo from './Logo.jsx';
import { cx } from '../lib/format.js';
import { t } from '../i18n/index.jsx';

/**
 * The shell shared by every signed-out page: a full-height illustration panel
 * beside the form card. Login, register and forgot password all use it, in
 * both languages, so the three pages read as one product.
 *
 * The panel takes the full viewport height (min-h-screen on the wrapper), so
 * there is no gap under it and the card is centred in its column.
 */
export default function AuthShell({ headline, subline, children, wide = false }) {
  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-surface">
      <div className="relative w-full lg:w-[45%] bg-gradient-to-br from-primary-container via-primary-container to-secondary flex flex-col justify-between p-6 sm:p-10 lg:px-12 lg:py-10 xl:px-16 xl:py-12 text-on-primary overflow-hidden">
        <div className="absolute -top-24 -start-24 w-96 h-96 rounded-full bg-secondary-container/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -end-20 w-80 h-80 rounded-full bg-primary/30 blur-2xl pointer-events-none" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-surface-container-lowest/15 backdrop-blur-sm p-2 flex items-center justify-center shadow-inner">
            <Logo className="w-full h-full" />
          </div>
          <div>
            <span className="font-headline-md text-headline-md tracking-tight block text-on-primary font-bold">Anemia Check</span>
            {' '}
            <span className="font-caption text-caption text-primary-fixed tracking-wide uppercase text-[11px] font-semibold">{t('Non-Invasive Screening')}</span>
          </div>
        </div>
        <div className="relative z-10 my-auto py-6 lg:py-8 flex flex-col items-center mx-auto w-full max-w-md lg:max-w-[min(32rem,calc((100vh-26rem)*4/3))]">
          <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-surface-container-lowest/10 backdrop-blur-md p-4 shadow-xl flex items-center justify-center">
            <EyeScanArt />
            <div className="absolute bottom-4 start-4 end-4 px-4 py-2.5 rounded-lg bg-tertiary-container/85 backdrop-blur-md text-on-tertiary flex items-center gap-3 text-start">
              <Icon name="verified" className="text-secondary-container text-xl" style={{ fontVariationSettings: '\'FILL\' 1' }} />
              <p className="font-caption text-caption text-surface-container-lowest leading-tight">{t('Photo-based screening of the inner lower eyelid.')}</p>
            </div>
          </div>
          <div className="mt-6 lg:mt-8 text-center lg:text-start w-full">
            <h1 className="font-headline-lg text-headline-lg text-on-primary font-semibold tracking-tight leading-snug">{headline}</h1>
            <p className="mt-2 font-body-sm text-body-sm text-primary-fixed-dim leading-relaxed max-w-md">{subline}</p>
          </div>
        </div>
      </div>
      <div className="w-full lg:w-[55%] bg-surface flex items-center justify-center p-6 sm:p-8">
        <div
          className={cx(
            'w-full bg-surface-container-lowest rounded-2xl p-6 sm:p-8 shadow-[0_4px_20px_-2px_rgba(99,14,43,0.06),0_2px_8px_-1px_rgba(0,0,0,0.04)]',
            wide ? 'max-w-[440px] lg:max-w-[600px]' : 'max-w-[420px]',
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
