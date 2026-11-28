import { supabase } from './supabase';
import { sanitizeSearch } from './format';

// Hiring: job posts, proposals, contracts and reviews.
// Status changes go through database functions (see
// supabase/migrations/20261128110000_hiring.sql) so the rules hold no matter
// what the browser sends.

const PERSON = 'id, name, role, type, avatar_url, rating, hires, verified';

async function rpc(name, args) {
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}

// ---------------------------------------------------------------- Jobs

export async function getJobs({ status = 'open', q, limit = 50 } = {}) {
  let query = supabase
    .from('jobs')
    .select(`*, client:profiles!jobs_client_id_fkey(${PERSON})`)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (status) query = query.eq('status', status);
  const term = sanitizeSearch(q);
  if (term) {
    query = query.or(`title.ilike.%${term}%,description.ilike.%${term}%,category.ilike.%${term}%,skills.cs.{"${term}"}`);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function getMyJobs(userId) {
  const { data, error } = await supabase
    .from('jobs')
    .select('*, proposals!proposals_job_id_fkey(count)')
    .eq('client_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function getJob(id) {
  const { data, error } = await supabase
    .from('jobs')
    .select(`*, client:profiles!jobs_client_id_fkey(${PERSON})`)
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
}

export async function createJob(job) {
  const { data, error } = await supabase
    .from('jobs')
    .insert({ ...job, status: 'open' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

/** Close a job to new proposals, or reopen it. */
export async function setJobStatus(id, status) {
  const { error } = await supabase.from('jobs').update({ status }).eq('id', id);
  if (error) throw error;
}

// ---------------------------------------------------------------- Proposals

/** For the job's client: every proposal. For a freelancer: only their own (RLS). */
export async function getProposalsForJob(jobId) {
  const { data, error } = await supabase
    .from('proposals')
    .select(`*, freelancer:profiles!proposals_freelancer_id_fkey(${PERSON})`)
    .eq('job_id', jobId)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function getMyProposals(userId) {
  const { data, error } = await supabase
    .from('proposals')
    .select('*, job:jobs!proposals_job_id_fkey(id, title, status, budget)')
    .eq('freelancer_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export const submitProposal = ({ jobId, coverLetter, rate, timeline }) =>
  rpc('submit_proposal', { p_job_id: jobId, p_cover_letter: coverLetter, p_rate: rate || '', p_timeline: timeline || '' });

export const withdrawProposal = id => rpc('withdraw_proposal', { p_proposal_id: id });
export const declineProposal = id => rpc('decline_proposal', { p_proposal_id: id });
/** Hires the freelancer. Returns the new contract id. */
export const acceptProposal = id => rpc('accept_proposal', { p_proposal_id: id });

// ---------------------------------------------------------------- Contracts

export async function getMyContracts() {
  // RLS returns only contracts the signed-in user is on.
  const { data, error } = await supabase
    .from('contracts')
    .select(`
      *,
      client:profiles!contracts_client_id_fkey(${PERSON}),
      freelancer:profiles!contracts_freelancer_id_fkey(${PERSON}),
      reviews(id, reviewer_id, rating, comment)
    `)
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

/** Hire someone directly. Creates an offer they accept or decline. */
export const sendOffer = ({ freelancerId, title, description, amount, timeline }) =>
  rpc('send_offer', {
    p_freelancer_id: freelancerId,
    p_title: title,
    p_description: description || '',
    p_amount: amount || '',
    p_timeline: timeline || '',
  });

export const respondToOffer = (id, accept) => rpc('respond_to_offer', { p_contract_id: id, p_accept: accept });
export const completeContract = id => rpc('complete_contract', { p_contract_id: id });
export const cancelContract = id => rpc('cancel_contract', { p_contract_id: id });

// ---------------------------------------------------------------- Reviews

export const leaveReview = ({ contractId, rating, comment }) =>
  rpc('leave_review', { p_contract_id: contractId, p_rating: rating, p_comment: comment || '' });
