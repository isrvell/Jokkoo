import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Lightning, ChatCircleText, Handshake, CaretRight, Star } from '@phosphor-icons/react';
import ProjectCard from '../components/ProjectCard';
import FreelancerCard from '../components/FreelancerCard';
import TopicCard from '../components/TopicCard';
import { getProjects } from '../lib/projects';
import { getProfiles } from '../lib/profiles';
import { categories, topics } from '../data/mock';
import { useI18n } from '../i18n/I18nContext';

const spring = { type: "spring", stiffness: 100, damping: 20 };

const fadeUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { ...spring },
};

export default function Home() {
  const { t } = useI18n();
  const [featuredProjects, setFeaturedProjects] = useState([]);
  const [featuredFreelancers, setFeaturedFreelancers] = useState([]);

  useEffect(() => {
    getProjects({ limit: 6 }).then(data => setFeaturedProjects(data || [])).catch(() => setFeaturedProjects([]));
    getProfiles({ type: 'talent', limit: 5 })
      .then(data => setFeaturedFreelancers(data || []))
      .catch(() => setFeaturedFreelancers([]));
  }, []);

  return (
    <div className="bg-brand">
      {/* Noise overlay */}
      <div className="noise" />

      {/* Hero — Editorial Split on large, centered on mobile */}
      <section className="relative min-h-[100dvh] flex items-center overflow-hidden">
        {/* Ambient orb — fixed, no blur on scroll content */}
        <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-terra/[0.04] rounded-full blur-[150px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[350px] h-[350px] bg-gold/[0.03] rounded-full blur-[120px] pointer-events-none" />

        <div className="relative w-full max-w-[1200px] mx-auto px-5 lg:px-8 py-32 lg:py-0">
          <div className="lg:flex lg:items-center lg:justify-between lg:gap-20">
            {/* Left — Typography */}
            <div className="lg:w-[55%]">

              <motion.h1
                {...fadeUp}
                transition={{ ...spring, delay: 0.08 }}
                className="font-display text-[clamp(36px,12vw,48px)] sm:text-[64px] lg:text-[76px] xl:text-[88px] font-extrabold text-cream leading-[0.92] tracking-[-0.035em]"
              >
                {t('Where talent')}
                <br />
                {t('meets')} <span className="text-terra">{t('opportunity')}</span>
              </motion.h1>

              <motion.p
                {...fadeUp}
                transition={{ ...spring, delay: 0.16 }}
                className="mt-8 text-[17px] lg:text-[19px] text-text-secondary leading-[1.6] max-w-[460px]"
              >
                {t('Jokkoo connects clients with producers and influencers in Benin. Find the right person, see their price in FCFA, and agree on the details by message.')}
              </motion.p>

              <motion.div
                {...fadeUp}
                transition={{ ...spring, delay: 0.24 }}
                className="mt-12 flex flex-col sm:flex-row gap-4"
              >
                <Link
                  to="/people"
                  className="group inline-flex items-center gap-3 pl-7 pr-2 py-2 text-[14px] font-bold text-cream bg-terra/80 rounded-full btn-glass shadow-terra transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:shadow-terra-lg hover:scale-[1.02] active:scale-[0.97]"
                >
                  {t('Browse talent')}
                  <span className="w-9 h-9 bg-brand/10 rounded-full flex items-center justify-center transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-[2px] group-hover:scale-105">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </Link>
                <Link
                  to="/signup"
                  className="px-7 py-3.5 text-[14px] font-semibold text-cream border border-border rounded-full transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:border-cream/20 hover:bg-surface-alt hover:scale-[1.02] active:scale-[0.97]"
                >
                  {t('Get started free')}
                </Link>
              </motion.div>
            </div>

          </div>

          {/* Stats row */}
          <motion.div
            {...fadeUp}
            transition={{ ...spring, delay: 0.35 }}
            className="flex items-center gap-8 mt-16 text-[13px] text-text-secondary"
          >
            <span className="flex items-center gap-1.5">
              <Star className="w-4 h-4 text-gold fill-gold" />
              <strong className="text-cream">4.9/5</strong> {t('rating')}
            </span>
            <span className="w-px h-4 bg-border" />
            <span><strong className="text-cream">FR · EN</strong></span>
            <span className="w-px h-4 bg-border" />
            <span><strong className="text-cream">0 FCFA</strong> {t('commission')}</span>
          </motion.div>
        </div>
      </section>

      {/* Marquee — infinite scroll of project thumbnails */}
      <section className="border-y border-border py-6 overflow-hidden">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="flex gap-4 animate-[marquee_40s_linear_infinite]"
          style={{ width: 'max-content' }}
        >
          {[...featuredProjects, ...featuredProjects].map((project, i) => (
            <div key={`${project.id}-${i}`} className="shrink-0 w-[280px] h-[180px] rounded-2xl overflow-hidden border border-border">
              <img loading="lazy" decoding="async"
                src={project.image}
                alt={project.title}
                className="w-full h-full object-cover opacity-70 hover:opacity-100 transition-opacity duration-500"
              />
            </div>
          ))}
        </motion.div>
      </section>

      {/* Categories strip */}
      <section className="border-y border-border py-5">
        <div className="max-w-[1200px] mx-auto px-5 lg:px-8">
          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar">
            {categories.map(cat => (
              <Link
                key={cat}
                to={`/projects?category=${encodeURIComponent(cat)}`}
                className="shrink-0 px-4 py-2 text-[11px] font-semibold text-text-secondary uppercase tracking-[0.08em] hover:text-cream bg-surface-alt hover:bg-surface-elevated rounded-full border border-transparent hover:border-border transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]"
              >
                {t(cat)}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="max-w-[1200px] mx-auto px-5 lg:px-8 py-32">
        <motion.div {...fadeUp} className="flex items-end justify-between mb-14">
          <div>
            <span className="inline-block px-3 py-1 text-[10px] font-semibold text-terra uppercase tracking-[0.2em] bg-terra/[0.08] border border-terra/10 rounded-full mb-4">{t('Portfolio')}</span>
            <h2 className="font-display text-[32px] sm:text-[40px] font-extrabold text-cream tracking-[-0.02em]">{t('Standout projects')}</h2>
          </div>
          <Link to="/projects" className="group flex items-center gap-2 text-[13px] font-semibold text-text-secondary hover:text-cream transition-colors duration-500">
            {t('View all')}
            <CaretRight className="w-4 h-4 transition-transform duration-500 group-hover:translate-x-1" />
          </Link>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {featuredProjects.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ ...spring, delay: i * 0.07 }}
              className={
                i === 0 ? 'md:col-span-7 md:row-span-2' :
                i === 1 ? 'md:col-span-5' :
                i === 2 ? 'md:col-span-5' :
                i === 3 ? 'md:col-span-4' :
                i === 4 ? 'md:col-span-4' :
                'md:col-span-4'
              }
            >
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Top Independents */}
      <section className="max-w-[1200px] mx-auto px-5 lg:px-8 py-32">
        <motion.div {...fadeUp} className="flex items-end justify-between mb-14">
          <div>
            <span className="inline-block px-3 py-1 text-[10px] font-semibold text-terra uppercase tracking-[0.2em] bg-terra/[0.08] border border-terra/10 rounded-full mb-4">{t('Community')}</span>
            <h2 className="font-display text-[32px] sm:text-[40px] font-extrabold text-cream tracking-[-0.02em]">{t('Producers and influencers')}</h2>
          </div>
          <Link to="/people" className="group flex items-center gap-2 text-[13px] font-semibold text-text-secondary hover:text-cream transition-colors duration-500">
            {t('View all')}
            <CaretRight className="w-4 h-4 transition-transform duration-500 group-hover:translate-x-1" />
          </Link>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {featuredFreelancers.map((freelancer, i) => (
            <motion.div
              key={freelancer.id}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ ...spring, delay: i * 0.07 }}
              className={
                i === 0 ? 'md:col-span-5' :
                i === 1 ? 'md:col-span-4' :
                i === 2 ? 'md:col-span-3' :
                'md:col-span-5'
              }
            >
              <FreelancerCard freelancer={freelancer} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* Value Props — Double-Bezel Architecture */}
      <section className="max-w-[1200px] mx-auto px-5 lg:px-8 py-32">
        <motion.div {...fadeUp}>
          {/* Outer Shell */}
          <div className="p-2 bg-surface-alt/50 border border-border rounded-[2.5rem]">
            {/* Inner Core */}
            <div className="bg-surface-elevated rounded-[calc(2.5rem-8px)] p-12 sm:p-16 lg:p-20 shadow-[inset_0_1px_0_rgba(245,240,232,0.03)]">
              <div className="text-center mb-16">
                <span className="inline-block px-3 py-1 text-[10px] font-semibold text-terra uppercase tracking-[0.2em] bg-terra/[0.08] border border-terra/10 rounded-full mb-5">{t('Why Jokkoo')}</span>
                <h2 className="font-display text-[32px] sm:text-[40px] font-extrabold text-cream tracking-[-0.02em]">{t('Built for connections')}</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-14 lg:gap-16">
                {[
                  { icon: Lightning, title: t('Producers and influencers'), desc: t('Browse portfolios, ratings and prices in FCFA. Filter by producers, influencers or clients.') },
                  { icon: ChatCircleText, title: t('Talk directly'), desc: t('Message each other in the app to agree on the price, the timeline and how to pay.') },
                  { icon: Handshake, title: t('Free, no commission'), desc: t('Jokkoo takes nothing. You keep track of the work with missions and reviews.') },
                ].map((prop, i) => (
                  <motion.div
                    key={prop.title}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ ...spring, delay: i * 0.12 }}
                    className="text-center"
                  >
                    <div className="w-14 h-14 rounded-2xl bg-terra/[0.08] border border-terra/10 flex items-center justify-center mx-auto mb-6">
                      <prop.icon className="w-6 h-6 text-terra" weight="light" />
                    </div>
                    <h3 className="text-[17px] font-bold text-cream">{prop.title}</h3>
                    <p className="mt-3 text-[14px] text-text-secondary leading-[1.7]">{prop.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Trending */}
      <section className="max-w-[1200px] mx-auto px-5 lg:px-8 py-32">
        <motion.div {...fadeUp} className="flex items-end justify-between mb-14">
          <div>
            <span className="inline-block px-3 py-1 text-[10px] font-semibold text-terra uppercase tracking-[0.2em] bg-terra/[0.08] border border-terra/10 rounded-full mb-4">{t('Topics')}</span>
            <h2 className="font-display text-[32px] sm:text-[40px] font-extrabold text-cream tracking-[-0.02em]">{t('Trending now')}</h2>
          </div>
          <Link to="/community" className="group flex items-center gap-2 text-[13px] font-semibold text-text-secondary hover:text-cream transition-colors duration-500">
            {t('View all')}
            <CaretRight className="w-4 h-4 transition-transform duration-500 group-hover:translate-x-1" />
          </Link>
        </motion.div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {topics.map((topic, i) => (
            <motion.div
              key={topic.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ ...spring, delay: i * 0.06 }}
            >
              <TopicCard topic={topic} index={i} />
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA — Solid terra, no gradient */}
      <section className="max-w-[1200px] mx-auto px-5 lg:px-8 pb-32">
        <motion.div {...fadeUp}>
          <div className="relative overflow-hidden bg-terra rounded-[2.5rem] px-8 sm:px-16 py-20 sm:py-24">
            {/* Decorative geometry — subtle circles */}
            <div className="absolute top-0 right-0 w-72 h-72 bg-card/[0.04] rounded-full -translate-y-1/2 translate-x-1/3" />
            <div className="absolute bottom-0 left-0 w-56 h-56 bg-black/[0.06] rounded-full translate-y-1/2 -translate-x-1/4" />

            <div className="relative text-center">
              <h2 className="font-display text-[36px] sm:text-[48px] font-extrabold text-cream leading-[0.95] tracking-[-0.03em]">{t('Ready to connect?')}</h2>
              <p className="mt-6 text-[16px] text-cream/60 max-w-[400px] mx-auto leading-relaxed">
                {t('Join the clients, producers and influencers who work together on Jokkoo.')}
              </p>
              <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/signup"
                  className="group inline-flex items-center gap-3 pl-7 pr-2 py-2.5 bg-brand text-cream text-[14px] font-bold rounded-full transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-[1.02] active:scale-[0.97]"
                >
                  {t('Join as a producer or influencer')}
                  <span className="w-9 h-9 bg-cream/10 rounded-full flex items-center justify-center transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-0.5 group-hover:-translate-y-[2px] group-hover:scale-105">
                    <ArrowUpRight className="w-4 h-4" />
                  </span>
                </Link>
                <Link
                  to="/people"
                  className="px-7 py-3.5 bg-brand/20 text-cream text-[14px] font-semibold rounded-full border border-brand/10 transition-all duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] hover:bg-brand/30 active:scale-[0.97]"
                >
                  {t('Hire talent')}
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
