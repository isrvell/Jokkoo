import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Star, Clock, MapPin, Pencil, Pause, Play, Trash2 } from '../components/icons';
import Breadcrumbs from '../components/Breadcrumbs';
import MessageButton from '../components/MessageButton';
import ShareButtons from '../components/ShareButtons';
import ReportButton from '../components/ReportButton';
import VerifiedBadge from '../components/VerifiedBadge';
import { ServiceWall } from '../components/ServiceCard';
import CategoryIcon from '../components/CategoryIcon';
import { getService, getTalentServices, updateService, deleteService } from '../lib/services';
import { formatFCFA, unitLabel, errorText } from '../lib/format';
import { PROFILE_TYPE_LABEL } from '../lib/profileTypes';
import { useAuth } from '../context/AuthContext';
import { useI18n } from '../i18n/I18nContext';

export default function ServiceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, tn } = useI18n();
  const [service, setService] = useState(null);
  const [others, setOthers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getService(id)
      .then(s => {
        if (cancelled) return;
        setService(s);
        getTalentServices(s.talent_id)
          .then(list => { if (!cancelled) setOthers(list.filter(o => o.id !== s.id && o.active).slice(0, 4)); })
          .catch(() => {});
      })
      .catch(() => { if (!cancelled) setService(null); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-terra/30 border-t-terra rounded-full animate-spin" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="max-w-[600px] mx-auto px-4 py-20 text-center">
        <h1 className="text-[20px] font-bold text-cream">{t('This service is no longer available')}</h1>
        <Link to="/services" className="inline-flex items-center min-h-[44px] mt-5 px-5 rounded-full  bg-terra text-on-accent text-[14px] font-bold">{t('See other services')}</Link>
      </div>
    );
  }

  const mine = user?.id === service.talent_id;
  const { talent } = service;
  const draft = t('Hello, I am interested in your service "{title}" ({price}). Is it available?', {
    title: service.title,
    price: formatFCFA(service.price),
  });

  async function toggleActive() {
    setBusy(true);
    setError('');
    try {
      await updateService(service.id, { active: !service.active });
      setService(s => ({ ...s, active: !s.active }));
    } catch (err) {
      setError(errorText(err));
    }
    setBusy(false);
  }

  async function remove() {
    setBusy(true);
    setError('');
    try {
      await deleteService(service.id);
      navigate('/dashboard');
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  const priceBox = (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="text-[13px] text-text-secondary">{t('Starting price')}</p>
      <p className="mt-0.5 text-[26px] font-extrabold text-cream tabular-nums leading-tight">
        {formatFCFA(service.price)} <span className="text-[14px] font-semibold text-text-secondary">{unitLabel(service.priceUnit)}</span>
      </p>
      {service.deliveryDays && (
        <p className="mt-2 flex items-center gap-1.5 text-[13px] text-text-secondary">
          <Clock className="w-4 h-4" aria-hidden="true" />
          {tn(service.deliveryDays, 'Delivered in {n} day', 'Delivered in {n} days')}
        </p>
      )}
      <p className="mt-3 text-[12px] text-muted">{t('You agree on the final price and how to pay by message. Jokkoo takes no commission.')}</p>
      {!mine && (
        <div className="hidden lg:block mt-4">
          <MessageButton userId={talent.id} name={talent.name} draft={draft} primary className="w-full" />
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-brand min-h-screen">
      <div className="max-w-[1100px] mx-auto px-4 lg:px-8 py-5">
        <Breadcrumbs items={[
          { label: t('Services'), to: '/services' },
          { label: t(service.category), to: `/services?category=${encodeURIComponent(service.category)}` },
          { label: service.title },
        ]} />

        <div className="mt-4 grid lg:grid-cols-[1fr_340px] gap-6 lg:gap-10 items-start">
          <div className="min-w-0">
            <h1 className="text-[28px] lg:text-[44px] font-black text-cream leading-[0.98] tracking-[-0.04em]">{service.title}</h1>

            <Link to={`/people/${talent.id}`} className="mt-4 flex items-center gap-3 min-w-0 group">
              <img src={talent.avatar} alt="" className="w-11 h-11 rounded-full object-cover shrink-0" />
              <div className="min-w-0">
                <p className="flex items-center gap-1 text-[15px] font-bold text-cream group-hover:underline">
                  <span className="truncate">{talent.name}</span>
                  {talent.verified && <VerifiedBadge className="w-4 h-4" />}
                </p>
                <p className="flex flex-wrap items-center gap-x-2 text-[13px] text-text-secondary">
                  <span>{talent.role || t(PROFILE_TYPE_LABEL[talent.type] || 'Producer')}</span>
                  {talent.location && <span className="inline-flex items-center gap-0.5"><MapPin className="w-3.5 h-3.5" aria-hidden="true" />{talent.location}</span>}
                  {talent.rating ? (
                    <span className="inline-flex items-center gap-0.5"><Star className="w-3.5 h-3.5 text-gold fill-gold" aria-hidden="true" /><b className="text-cream">{talent.rating.toFixed(1)}</b></span>
                  ) : null}
                </p>
              </div>
            </Link>

            <div className="mt-5 aspect-[4/3] max-h-[460px] w-full rounded-2xl overflow-hidden bg-terra/[0.07] border border-border">
              {service.cover ? (
                <img src={service.cover} alt="" decoding="async" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-terra">
                  <CategoryIcon category={service.category} className="w-10 h-10" />
                  <span className="text-[14px] font-semibold">{t(service.category)}</span>
                </div>
              )}
            </div>

            <div className="lg:hidden mt-5">{priceBox}</div>

            {mine && (
              <div className="mt-5 rounded-2xl bg-surface-alt p-4">
                <p className="text-[13px] font-semibold text-cream">
                  {service.active ? t('Your service is visible to everyone.') : t('Your service is paused. Only you can see it.')}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link to={`/services/${service.id}/edit`} className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-card border border-border text-[13px] font-semibold text-cream"><Pencil className="w-4 h-4" />{t('Edit')}</Link>
                  <button onClick={toggleActive} disabled={busy} className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-card border border-border text-[13px] font-semibold text-cream disabled:opacity-50">
                    {service.active ? <><Pause className="w-4 h-4" />{t('Pause')}</> : <><Play className="w-4 h-4" />{t('Publish again')}</>}
                  </button>
                  {confirmDelete ? (
                    <button onClick={remove} disabled={busy} className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-red-600 text-white text-[13px] font-semibold disabled:opacity-50"><Trash2 className="w-4 h-4" />{t('Yes, delete')}</button>
                  ) : (
                    <button onClick={() => setConfirmDelete(true)} className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl text-[13px] font-semibold text-red-600"><Trash2 className="w-4 h-4" />{t('Delete')}</button>
                  )}
                </div>
                {error && <p className="mt-2 text-[13px] text-red-600">{error}</p>}
              </div>
            )}

            <section className="mt-6">
              <h2 className="text-[17px] font-bold text-cream">{t('About this service')}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-text-secondary whitespace-pre-line break-words">
                {service.description || t('The talent has not added a description yet. Ask your questions by message.')}
              </p>
            </section>

            <div className="mt-6 flex flex-wrap items-center gap-4">
              <ShareButtons path={`/services/${service.id}`} text={`${service.title} · ${formatFCFA(service.price)}`} />
              {!mine && <ReportButton targetType="service" targetId={service.id} />}
            </div>
          </div>

          <aside className="hidden lg:block sticky top-[calc(var(--nav-h)+16px)]">{priceBox}</aside>
        </div>

        {others.length > 0 && (
          <section className="mt-10">
            <h2 className="text-[17px] font-bold text-cream">{t('More from {name}', { name: talent.name.split(' ')[0] })}</h2>
            <ServiceWall services={others} showTalent={false} className="mt-3" />
          </section>
        )}
      </div>

      {/* Phones: the main action stays in reach, just above the tab bar. */}
      {!mine && (
        <div className="lg:hidden sticky bottom-[var(--tab-h)] z-30 bg-card border-t border-border px-4 py-2.5 flex items-center gap-3">
          <div className="min-w-0">
            <p className="text-[11px] text-text-secondary">{t('From')}</p>
            <p className="text-[16px] font-extrabold text-cream tabular-nums leading-tight">{formatFCFA(service.price)}</p>
          </div>
          <div className="flex-1">
            <MessageButton userId={talent.id} name={talent.name} draft={draft} primary className="w-full" />
          </div>
        </div>
      )}
    </div>
  );
}
