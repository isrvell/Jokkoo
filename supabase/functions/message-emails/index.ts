// Jokkoo: email people about messages they have not read yet.
//
// Called every 5 minutes by pg_cron (see
// supabase/migrations/20261128130000_message_email_alerts.sql). The database
// decides who to email and when (unread after 10 minutes, at most one email
// per person per hour, opt-out respected); this function only writes and
// sends the emails, through Gmail (SMTP) or Resend.
//
// Gmail is used when an SMTP user and password are set: no domain needed,
// about 500 emails a day, some may land in spam. Otherwise Resend is used,
// which needs a domain verified in Resend to reach every user. To switch back
// to Resend, delete the jokkoo_smtp_user and jokkoo_smtp_pass Vault secrets.
//
// Settings come from Supabase Vault (see
// supabase/migrations/20261128140100_email_settings_in_vault.sql), or from
// Edge Function secrets of the same meaning, which win when set:
//   jokkoo_smtp_user         / SMTP_USER          Gmail address, e.g. jokkoo.app@gmail.com
//   jokkoo_smtp_pass         / SMTP_PASS          Gmail app password (not the normal password)
//   jokkoo_resend_api_key    / RESEND_API_KEY     API key from resend.com
//   jokkoo_email_from        / EMAIL_FROM         e.g. "Jokkoo <notifications@jokkoo.com>" (a verified domain in Resend)
//   jokkoo_site_url          / SITE_URL           e.g. "https://jokkoo.com"
//   jokkoo_email_cron_secret / EMAIL_CRON_SECRET  random value the schedule sends
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
//
// Deploy with JWT verification off (the cron secret protects it):
//   supabase functions deploy message-emails --no-verify-jwt

import { createClient } from 'jsr:@supabase/supabase-js@2';
import nodemailer from 'npm:nodemailer@6.9.16';

type Pending = {
  user_id: string;
  email: string;
  name: string;
  unread_count: number;
  sender_names: string[];
  preview: string;
  conversation_id: number;
};

const env = (key: string) => Deno.env.get(key) ?? '';

type Settings = {
  smtpUser: string;
  smtpPass: string;
  resendKey: string;
  from: string;
  siteUrl: string;
  cronSecret: string;
};

// deno-lint-ignore no-explicit-any
async function loadSettings(supabase: any): Promise<Settings> {
  const { data, error } = await supabase.rpc('email_settings');
  if (error) console.error('email_settings failed', error);
  const vault = (data ?? {}) as Record<string, string>;
  const pick = (secret: string, vaultName: string) => env(secret) || vault[vaultName] || '';
  return {
    smtpUser: pick('SMTP_USER', 'jokkoo_smtp_user'),
    // Google shows app passwords in groups of four; the spaces are not part of it.
    smtpPass: pick('SMTP_PASS', 'jokkoo_smtp_pass').replace(/\s+/g, ''),
    resendKey: pick('RESEND_API_KEY', 'jokkoo_resend_api_key'),
    from: pick('EMAIL_FROM', 'jokkoo_email_from'),
    siteUrl: (pick('SITE_URL', 'jokkoo_site_url') || 'https://jokkoo.com').replace(/\/+$/, ''),
    cronSecret: pick('EMAIL_CRON_SECRET', 'jokkoo_email_cron_secret'),
  };
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function listNames(names: string[]): string {
  const n = names.filter(Boolean);
  if (n.length === 0) return 'quelqu’un';
  if (n.length === 1) return n[0];
  if (n.length === 2) return `${n[0]} et ${n[1]}`;
  return `${n[0]}, ${n[1]} et ${n.length - 2} autre${n.length - 2 > 1 ? 's' : ''}`;
}

function buildEmail(p: Pending, siteUrl: string) {
  const from = listNames(p.sender_names);
  const count = p.unread_count;
  const subject = count === 1
    ? `Nouveau message de ${from} sur Jokkoo`
    : `${count} nouveaux messages de ${from} sur Jokkoo`;
  const firstName = (p.name || '').split(' ')[0];
  const hello = firstName ? `Bonjour ${firstName},` : 'Bonjour,';
  const intro = count === 1
    ? `${from} vous a envoyé un message sur Jokkoo.`
    : `Vous avez ${count} messages non lus de ${from} sur Jokkoo.`;
  const link = `${siteUrl}/messages?c=${p.conversation_id}`;
  const settings = `${siteUrl}/dashboard/settings#notifications`;
  const preview = (p.preview || '').trim();

  const text = [
    hello,
    '',
    intro,
    ...(preview ? ['', `« ${preview} »`] : []),
    '',
    `Répondre : ${link}`,
    '',
    '—',
    'Vous recevez cet email car vous avez des messages non lus sur Jokkoo.',
    `Ne plus recevoir ces emails : ${settings}`,
  ].join('\n');

  const html = `<!doctype html>
<html lang="fr"><body style="margin:0;padding:0;background:#f5f0e8;font-family:Arial,Helvetica,sans-serif;color:#1a1a1a">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f0e8;padding:24px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:16px;padding:28px">
        <tr><td style="font-size:22px;font-weight:800;color:#060606">Jokkoo<span style="color:#c2703e">.</span></td></tr>
        <tr><td style="padding-top:20px;font-size:15px;line-height:1.5">${escapeHtml(hello)}</td></tr>
        <tr><td style="padding-top:8px;font-size:15px;line-height:1.5">${escapeHtml(intro)}</td></tr>
        ${preview ? `<tr><td style="padding-top:16px"><div style="border-left:3px solid #c2703e;background:#faf7f2;padding:12px 14px;font-size:14px;line-height:1.5;color:#333;white-space:pre-line">${escapeHtml(preview)}</div></td></tr>` : ''}
        <tr><td style="padding-top:22px">
          <a href="${escapeHtml(link)}" style="display:inline-block;background:#c2703e;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 22px;border-radius:999px">Répondre sur Jokkoo</a>
        </td></tr>
        <tr><td style="padding-top:28px;font-size:12px;line-height:1.5;color:#777">
          Vous recevez cet email car vous avez des messages non lus sur Jokkoo.
          <a href="${escapeHtml(settings)}" style="color:#777">Ne plus recevoir ces emails</a>.
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  return { subject, text, html, settings };
}

type Email = ReturnType<typeof buildEmail> & { to: string; idempotencyKey: string };

async function sendWithResend(email: Email, cfg: Settings) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.resendKey}`,
      'Content-Type': 'application/json',
      // Same message for the same batch of messages: Resend drops duplicates.
      'Idempotency-Key': email.idempotencyKey,
    },
    body: JSON.stringify({
      from: cfg.from,
      to: [email.to],
      subject: email.subject,
      text: email.text,
      html: email.html,
      headers: { 'List-Unsubscribe': `<${email.settings}>` },
      tags: [{ name: 'type', value: 'message_alert' }],
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

// deno-lint-ignore no-explicit-any
function gmailTransport(cfg: Settings): any {
  // Port 465 (SSL): Supabase Edge Functions block outgoing port 587.
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true,
    auth: { user: cfg.smtpUser, pass: cfg.smtpPass },
  });
}

// deno-lint-ignore no-explicit-any
async function sendWithGmail(email: Email, cfg: Settings, transport: any) {
  await transport.sendMail({
    from: { name: 'Jokkoo', address: cfg.smtpUser },
    to: email.to,
    subject: email.subject,
    text: email.text,
    html: email.html,
    headers: { 'List-Unsubscribe': `<${email.settings}>` },
  });
}

Deno.serve(async (req) => {
  const supabase = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false },
  });
  const cfg = await loadSettings(supabase);

  if (!cfg.cronSecret || req.headers.get('Authorization') !== `Bearer ${cfg.cronSecret}`) {
    return new Response('Unauthorized', { status: 401 });
  }
  const useGmail = Boolean(cfg.smtpUser && cfg.smtpPass);
  if (!useGmail && !(cfg.resendKey && cfg.from)) {
    // Not set up yet. Claim nothing, so no message is skipped.
    return new Response('No email provider is set up yet', { status: 503 });
  }
  const transport = useGmail ? gmailTransport(cfg) : null;
  if (transport) {
    // Check the Gmail login before claiming anything, so a wrong password
    // doesn't use up messages that should be emailed once it is fixed.
    try {
      await transport.verify();
    } catch (err) {
      console.error('Gmail login failed', err);
      return new Response('Gmail login failed: check the address and app password', { status: 502 });
    }
  }

  // Test mode: {"test": true} sends one sample alert to the sending account
  // itself (Gmail address, or the Resend sender) and touches no messages.
  const body = await req.json().catch(() => ({}));
  if (body?.test === true) {
    const to = transport ? cfg.smtpUser : (cfg.from.match(/<([^>]+)>/)?.[1] ?? cfg.from);
    const sample: Pending = {
      user_id: 'test', email: to, name: 'Équipe Jokkoo', unread_count: 1,
      sender_names: ['Jokkoo'], conversation_id: 0,
      preview: 'Ceci est un email de test : les alertes de messages fonctionnent.',
    };
    const email: Email = { ...buildEmail(sample, cfg.siteUrl), to, idempotencyKey: `jokkoo-test-${Date.now()}` };
    try {
      if (transport) await sendWithGmail(email, cfg, transport);
      else await sendWithResend(email, cfg);
    } catch (err) {
      console.error('test email failed', err);
      return new Response('Test email failed', { status: 502 });
    } finally {
      transport?.close();
    }
    return Response.json({ provider: transport ? 'gmail' : 'resend', test: true, sent: 1 });
  }

  const { data, error } = await supabase.rpc('claim_message_emails');
  if (error) {
    console.error('claim_message_emails failed', error);
    return new Response('Database error', { status: 500 });
  }

  const pending = (data ?? []) as Pending[];
  let sent = 0;
  const failed: string[] = [];
  const send = async (p: Pending) => {
    const email: Email = {
      ...buildEmail(p, cfg.siteUrl),
      to: p.email,
      idempotencyKey: `jokkoo-msg-${p.user_id}-${p.conversation_id}-${p.unread_count}-${new Date().toISOString().slice(0, 13)}`,
    };
    if (transport) await sendWithGmail(email, cfg, transport);
    else await sendWithResend(email, cfg);
  };

  // One at a time with Gmail (one connection); two at a time with Resend,
  // whose free plan allows 2 requests a second.
  const step = transport ? 1 : 2;
  for (let i = 0; i < pending.length; i += step) {
    const batch = pending.slice(i, i + step);
    const results = await Promise.allSettled(batch.map(send));
    results.forEach((r, j) => {
      if (r.status === 'fulfilled') sent++;
      else {
        failed.push(batch[j].user_id);
        console.error('email failed', batch[j].user_id, r.reason);
      }
    });
    if (!transport && i + step < pending.length) await new Promise(r => setTimeout(r, 1100));
  }
  transport?.close();

  return Response.json({ provider: transport ? 'gmail' : 'resend', claimed: pending.length, sent, failed: failed.length });
});
