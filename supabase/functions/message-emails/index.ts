// Jokkoo: email people about messages they have not read yet.
//
// Called every 5 minutes by pg_cron (see
// supabase/migrations/20261128130000_message_email_alerts.sql). The database
// decides who to email and when (unread after 10 minutes, at most one email
// per person per hour, opt-out respected); this function only writes and
// sends the emails through Resend.
//
// Secrets (Supabase Dashboard > Edge Functions > Secrets):
//   RESEND_API_KEY      API key from resend.com
//   EMAIL_FROM          e.g. "Jokkoo <notifications@jokkoo.com>" (a verified domain in Resend)
//   SITE_URL            e.g. "https://jokkoo.com"
//   EMAIL_CRON_SECRET   the same random value stored in Vault as 'jokkoo_email_cron_secret'
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
//
// Deploy with JWT verification off (the cron secret protects it):
//   supabase functions deploy message-emails --no-verify-jwt

import { createClient } from 'jsr:@supabase/supabase-js@2';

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

async function sendWithResend(p: Pending, siteUrl: string) {
  const { subject, text, html, settings } = buildEmail(p, siteUrl);
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env('RESEND_API_KEY')}`,
      'Content-Type': 'application/json',
      // Same message for the same batch of messages: Resend drops duplicates.
      'Idempotency-Key': `jokkoo-msg-${p.user_id}-${p.conversation_id}-${p.unread_count}-${new Date().toISOString().slice(0, 13)}`,
    },
    body: JSON.stringify({
      from: env('EMAIL_FROM'),
      to: [p.email],
      subject,
      text,
      html,
      headers: { 'List-Unsubscribe': `<${settings}>` },
      tags: [{ name: 'type', value: 'message_alert' }],
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
}

Deno.serve(async (req) => {
  const secret = env('EMAIL_CRON_SECRET');
  if (!secret || req.headers.get('Authorization') !== `Bearer ${secret}`) {
    return new Response('Unauthorized', { status: 401 });
  }
  if (!env('RESEND_API_KEY') || !env('EMAIL_FROM')) {
    return new Response('RESEND_API_KEY and EMAIL_FROM must be set', { status: 500 });
  }
  const siteUrl = (env('SITE_URL') || 'https://jokkoo.com').replace(/\/+$/, '');

  const supabase = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false },
  });

  const { data, error } = await supabase.rpc('claim_message_emails');
  if (error) {
    console.error('claim_message_emails failed', error);
    return new Response('Database error', { status: 500 });
  }

  const pending = (data ?? []) as Pending[];
  let sent = 0;
  const failed: string[] = [];
  // Small batches keep us under Resend's rate limit (2 requests/second on the free plan).
  for (let i = 0; i < pending.length; i += 2) {
    const batch = pending.slice(i, i + 2);
    const results = await Promise.allSettled(batch.map(p => sendWithResend(p, siteUrl)));
    results.forEach((r, j) => {
      if (r.status === 'fulfilled') sent++;
      else {
        failed.push(batch[j].user_id);
        console.error('email failed', batch[j].user_id, r.reason);
      }
    });
    if (i + 2 < pending.length) await new Promise(r => setTimeout(r, 1100));
  }

  return Response.json({ claimed: pending.length, sent, failed: failed.length });
});
