import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import heroIllustration from '../assets/hero-illustration.png';
import './LandingPage.css';

export function LandingPage() {
    const { t } = useTranslation();
    const [mobileNavOpen, setMobileNavOpen] = useState(false);

    useEffect(() => {
        document.body.style.background = '#F5F5F0';
        return () => {
            document.body.style.background = '';
        };
    }, []);

    return (
        <div className="ivory-landing-wrapper">
            

<div className="card">

  {/* ── NAV ──────────────────────────────────────── */}
  <nav aria-label="Main navigation">
    <Link to="/" className="nav-logo" aria-label="Notare home">Notare</Link>
    <button
      className="nav-hamburger"
      onClick={() => setMobileNavOpen(!mobileNavOpen)}
      aria-label="Toggle navigation menu"
      aria-expanded={mobileNavOpen}
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        {mobileNavOpen ? (
          <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>
        ) : (
          <><line x1="3" y1="7" x2="21" y2="7"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="17" x2="21" y2="17"/></>
        )}
      </svg>
    </button>
    <ul className={`nav-links${mobileNavOpen ? ' mobile-open' : ''}`} role="list">
      <li><a href="#features" onClick={() => setMobileNavOpen(false)}>{t('landing.features')}</a></li>
      <li><a href="#pricing" onClick={() => setMobileNavOpen(false)}>{t('landing.pricing')}</a></li>
      <li><Link to="/login" className="nav-login" onClick={() => setMobileNavOpen(false)}>{t('landing.logIn')}</Link></li>
    </ul>
    <Link to="/register" className="nav-cta">{t('landing.getStartedFree')}</Link>
    {mobileNavOpen && <Link to="/register" className="nav-cta-mobile">{t('landing.getStartedFree')}</Link>}
  </nav>

  {/* ── HERO ─────────────────────────────────────── */}
  <section className="hero" aria-label="Hero">

    {/* LEFT */}
    <div className="hero-left">
      <div className="hero-top">
        <div className="eyebrow-pill">{t('landing.eyebrow')}</div>

        <h1 className="hero-title">
          {t('landing.heroTitle1')}<br />
          {t('landing.heroTitle2')}<br />
          {t('landing.heroTitle3')}
        </h1>

        <p className="hero-sub">
          {t('landing.heroSub')}
        </p>

        <Link to="/register" className="btn-black">
          {t('landing.startOffice')}
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </Link>
      </div>

      <div className="hero-bottom">
        <div className="avatars">
          <div className="avatar av1">M</div>
          <div className="avatar av2">E</div>
          <div className="avatar av3">A</div>
        </div>
        <div className="proof-text">
          <strong>{t('landing.proofNotaries')}</strong>
          {t('landing.proofJoined')}
        </div>
      </div>
    </div>

    {/* RIGHT — illustration zone */}
    <div className="hero-right">

            {/* Crosshair detail */}
      <div className="crosshair"></div>

      {/* Notary illustration */}
      <img src={heroIllustration} alt="Notare — notarial objects illustration" style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center bottom' }} loading="lazy" />

    </div>{/* /hero-right */}
  </section>{/* /hero */}

  {/* ── STATS ──────────────────────────────────────── */}
  <section className="stats-row" aria-label="Statistics">
    <div className="stat-col">
      <div className="stat-number">{t('landing.stat1')}</div>
      <div className="stat-label">{t('landing.stat1Label')}</div>
    </div>
    <div className="stat-col">
      <div className="stat-number">{t('landing.stat2')}</div>
      <div className="stat-label">{t('landing.stat2Label')}</div>
    </div>
    <div className="stat-col">
      <div className="stat-number">{t('landing.stat3')}</div>
      <div className="stat-label">{t('landing.stat3Label')}</div>
    </div>
  </section>

  {/* ── FEATURES ───────────────────────────────────── */}
  <section id="features" className="features-strip" aria-label="Features">
    <div className="feature-item">
      <div className="feature-icon-box">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <rect x="2" y="2" width="14" height="14" rx="2" stroke="white" strokeWidth="1.5"/>
          <line x1="5" y1="7" x2="13" y2="7" stroke="white" strokeWidth="1.2"/>
          <line x1="5" y1="10" x2="10" y2="10" stroke="white" strokeWidth="1.2"/>
        </svg>
      </div>
      <div className="feature-title">{t('landing.featureCaseMgmt')}</div>
      <p className="feature-desc">{t('landing.featureCaseDesc')}</p>
    </div>
    <div className="feature-item">
      <div className="feature-icon-box">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <path d="M4 14L4 4L10 4L14 8L14 14Z" stroke="white" strokeWidth="1.5"/>
          <path d="M10 4L10 8L14 8" stroke="white" strokeWidth="1.2"/>
        </svg>
      </div>
      <div className="feature-title">{t('landing.featureTemplates')}</div>
      <p className="feature-desc">{t('landing.featureTemplatesDesc')}</p>
    </div>
    <div className="feature-item">
      <div className="feature-icon-box">
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
          <circle cx="9" cy="9" r="6" stroke="white" strokeWidth="1.5"/>
          <path d="M9 6V9L11 11" stroke="white" strokeWidth="1.3" strokeLinecap="round"/>
        </svg>
      </div>
      <div className="feature-title">{t('landing.featureFees')}</div>
      <p className="feature-desc">{t('landing.featureFeesDesc')}</p>
    </div>
  </section>

  {/* ── SECTION 2 ───────────────────────────────────── */}
  <section className="section-2" aria-label="Case management overview">
    <div className="section-2-left">
      <div className="eyebrow-pill" style={{ width: 'fit-content' }}>{t('landing.caseloadEyebrow')}</div>
      <h2 className="section-title">
        {t('landing.caseloadTitle1')}<br />
        <em>{t('landing.caseloadTitle2')}</em>
      </h2>
      <p className="section-sub">{t('landing.caseloadSub')}</p>
      <Link to="/register" className="btn-black">
        {t('landing.tryItNow')}
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </Link>
    </div>

    <div className="section-2-right">
      <div style={{ fontSize: '12px', color: '#aaa', letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: '14px' }}>Recent Cases</div>
      <div className="case-rows">
        <div className="case-row">
          <div className="case-row-ref">NOT/2026/0024</div>
          <div className="case-row-name">Jean-Pierre Habimana</div>
          <div className="case-row-type">Acte de vente</div>
          <div className="case-badge signed">Signed</div>
        </div>
        <div className="case-row">
          <div className="case-row-ref">NOT/2026/0023</div>
          <div className="case-row-name">INYANGE Ltd</div>
          <div className="case-row-type">Articles of Assoc.</div>
          <div className="case-badge review">In Review</div>
        </div>
        <div className="case-row">
          <div className="case-row-ref">NOT/2026/0022</div>
          <div className="case-row-name">Aline Mukamana</div>
          <div className="case-row-type">Power of Attorney</div>
          <div className="case-badge pending">Pending</div>
        </div>
        <div className="case-row">
          <div className="case-row-ref">NOT/2026/0021</div>
          <div className="case-row-name">Patrick Nzeyimana</div>
          <div className="case-row-type">Affidavit</div>
          <div className="case-badge signed">Signed</div>
        </div>
      </div>
    </div>
  </section>

  {/* ── PRICING ────────────────────────────────────── */}
  <section id="pricing" className="pricing-section" aria-label="Pricing">
    <div className="pricing-header">
      <div className="pricing-eyebrow">{t('landing.pricing')}</div>
      <h2 className="section-title" style={{ maxWidth: '400px' }}>{t('landing.pricingTitle')}<br /><em>{t('landing.pricingBilled')}</em></h2>
    </div>
    <div className="pricing-grid">
      <div className="pricing-card">
        <div className="pricing-plan">{t('landing.starter')}</div>
        <div className="pricing-price"><span className="pricing-currency">RWF </span>25,000</div>
        <div className="pricing-period">{t('landing.perMonth')}</div>
        <div className="pricing-divider"></div>
        <ul className="pricing-feats">
          <li>1 user (notary)</li>
          <li>50 cases / month</li>
          <li>5 deed templates</li>
          <li>5GB cloud storage</li>
          <li className="off">Clerk accounts</li>
          <li className="off">Advanced reports</li>
        </ul>
        <Link to="/register" className="btn-pricing-ghost">{t('landing.getStartedFree')}</Link>
      </div>

      <div className="pricing-card featured">
        <div className="pricing-plan">{t('landing.professional')}</div>
        <div className="pricing-price"><span className="pricing-currency" style={{ color: 'rgba(255,255,255,.5)' }}>RWF </span>75,000</div>
        <div className="pricing-period">{t('landing.perMonth')}</div>
        <div className="pricing-divider"></div>
        <ul className="pricing-feats">
          <li>3 users (notary + clerks)</li>
          <li>Unlimited cases</li>
          <li>All 8 templates + custom</li>
          <li>25GB storage</li>
          <li>Auto fee calculation</li>
          <li>CSV / PDF reports</li>
        </ul>
        <Link to="/register" className="btn-pricing-white">{t('landing.startNow')}</Link>
      </div>

      <div className="pricing-card">
        <div className="pricing-plan">{t('landing.firm')}</div>
        <div className="pricing-price"><span className="pricing-currency">RWF </span>200,000</div>
        <div className="pricing-period">{t('landing.perMonth')}</div>
        <div className="pricing-divider"></div>
        <ul className="pricing-feats">
          <li>10 users</li>
          <li>Multi-notary office</li>
          <li>Analytics dashboard</li>
          <li>100GB storage</li>
          <li>API access</li>
          <li>Priority support</li>
        </ul>
        <Link to="/register" className="btn-pricing-ghost">{t('landing.contactUs')}</Link>
      </div>
    </div>
  </section>

  {/* ── FINAL CTA ───────────────────────────────────── */}
  <section className="cta-strip" aria-label="Call to action">
    <div className="cta-strip-left">
      <div className="cta-strip-eyebrow">{t('landing.readyPaperless')}</div>
      <div className="cta-strip-title">
        {t('landing.ctaTitle1')}<br />
        <em>{t('landing.ctaTitle2')}</em>
      </div>
    </div>
    <div className="cta-strip-right">
      <Link to="/register" className="btn-white">
        {t('landing.createFreeOffice')}
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M3 7h8M8 4l3 3-3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </Link>
      <span className="cta-note">{t('landing.ctaNote')}</span>
    </div>
  </section>

</div>{/* /card */}




        </div>
    );
}

export default LandingPage;
