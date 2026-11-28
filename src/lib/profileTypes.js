// The three kinds of people on Jokkoo. Producers and influencers offer
// services (and can be hired); clients come to find them.

export const PROFILE_TYPES = ['producer', 'influencer', 'client'];
export const TALENT_TYPES = ['producer', 'influencer'];

export const PROFILE_TYPE_LABEL = {
  producer: 'Producer',
  influencer: 'Influencer',
  client: 'Client',
};

export const PROFILE_TYPE_PLURAL = {
  producer: 'Producers',
  influencer: 'Influencers',
  client: 'Clients',
};

/** Older rows and app versions used 'freelancer' and 'both'. */
export function normalizeType(type) {
  return PROFILE_TYPES.includes(type) ? type : 'producer';
}

export function isTalent(type) {
  return TALENT_TYPES.includes(normalizeType(type));
}
