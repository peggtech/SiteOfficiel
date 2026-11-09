import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { escapeEmailHtml, getClientPortalSiteUrl, renderBrandedClientEmail, sendClientPortalEmail } from '@/lib/client-portal-email';

export const runtime = 'nodejs';

function identifyClient(request: Request) {
  const headers = request.headers;
  const userAgent = headers.get('user-agent') ?? '';
  const clientPlatform = headers.get('sec-ch-ua-platform')?.replace(/^"|"$/g, '');
  const browser = /Edg\//.test(userAgent) ? 'Microsoft Edge'
    : /Firefox\//.test(userAgent) ? 'Mozilla Firefox'
    : /OPR\//.test(userAgent) ? 'Opera'
    : /CriOS\//.test(userAgent) ? 'Google Chrome (iOS)'
    : /Chrome\//.test(userAgent) ? 'Google Chrome'
    : /FxiOS\//.test(userAgent) ? 'Firefox (iOS)'
    : /Safari\//.test(userAgent) ? 'Safari'
    : 'Navigateur web';
  const platform = /iPhone|iPad|iPod/.test(userAgent) ? 'iOS'
    : /Android/.test(userAgent) ? 'Android'
    : clientPlatform || (/Windows/.test(userAgent) ? 'Windows'
      : /Macintosh|Mac OS/.test(userAgent) ? 'macOS'
      : /Linux/.test(userAgent) ? 'Linux'
      : 'Système non identifié');
  const deviceType = /iPad|Tablet|PlayBook|Silk/.test(userAgent) ? 'Tablette'
    : /Mobi|iPhone|iPod|Android/.test(userAgent) ? 'Mobile'
    : userAgent ? 'Ordinateur'
    : 'Type inconnu';

  const forwardedFor = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const ip = headers.get('cf-connecting-ip')?.trim()
    || headers.get('x-real-ip')?.trim()
    || headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim()
    || forwardedFor;
  const safeIp = ip && /^(?:[\da-f:.]+|[\da-f:.]+%[\da-z]+)$/i.test(ip) ? ip : 'Non communiquée par le réseau';

  return { browser, platform, deviceType, ip: safeIp };
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user?.id || !user.email) {
      return NextResponse.json({ error: 'Connexion requise.' }, { status: 401 });
    }

    const admin = createAdminClient();
    const { data: adminMembership, error: membershipError } = await admin
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();
    if (membershipError) {
      console.error('Login notice could not verify account type:', membershipError.message);
      return NextResponse.json({ error: 'Notification indisponible.' }, { status: 503 });
    }
    if (adminMembership) return NextResponse.json({ ok: true, skipped: true });

    const sender = 'PeggTech <no-reply@peggtech.com>';
    if (!process.env.RESEND_API_KEY) {
      console.error('Client login notifications require RESEND_API_KEY.');
      return NextResponse.json({ error: 'Courriel indisponible.' }, { status: 503 });
    }

    const signedInAt = new Intl.DateTimeFormat('fr-FR', {
      dateStyle: 'long',
      timeStyle: 'short',
      timeZone: 'Africa/Lagos',
    }).format(new Date());
    const client = identifyClient(request);
    const displayName = typeof user.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name.trim()
      : typeof user.user_metadata?.name === 'string' ? user.user_metadata.name.trim() : '';
    const safeName = escapeEmailHtml(displayName || user.email.split('@')[0]);
    const safeBrowser = escapeEmailHtml(client.browser);
    const safePlatform = escapeEmailHtml(client.platform);
    const safeDeviceType = escapeEmailHtml(client.deviceType);
    const safeIp = escapeEmailHtml(client.ip);
    const safeTime = escapeEmailHtml(`${signedInAt} WAT`);
    const html = renderBrandedClientEmail({
      preheader: 'Une connexion à votre espace client PeggTech vient d’être détectée.',
      eyebrow: 'Sécurité du compte',
      title: 'Nouvelle connexion détectée.',
      intro: `Bonjour ${safeName}, une connexion vient d’être établie à votre espace client PeggTech.`,
      content: `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse"><tr><td style="padding:12px 0;border-bottom:1px solid #eceff2;color:#76808b;font-size:12px">Date et heure</td><td align="right" style="padding:12px 0;border-bottom:1px solid #eceff2;color:#20262d;font-size:13px;font-weight:700">${safeTime}</td></tr><tr><td style="padding:12px 0;border-bottom:1px solid #eceff2;color:#76808b;font-size:12px">Navigateur et système</td><td align="right" style="padding:12px 0;border-bottom:1px solid #eceff2;color:#20262d;font-size:13px;font-weight:700">${safeBrowser} · ${safePlatform}</td></tr><tr><td style="padding:12px 0;border-bottom:1px solid #eceff2;color:#76808b;font-size:12px">Type d’appareil</td><td align="right" style="padding:12px 0;border-bottom:1px solid #eceff2;color:#20262d;font-size:13px;font-weight:700">${safeDeviceType}</td></tr><tr><td style="padding:12px 0;color:#76808b;font-size:12px">Adresse IP détectée</td><td align="right" style="padding:12px 0;color:#20262d;font-size:13px;font-weight:700">${safeIp}</td></tr></table><p style="margin:22px 0 0;color:#515b66;font-size:14px;line-height:1.7">Si vous êtes à l’origine de cette connexion, aucune action n’est nécessaire. Si vous ne la reconnaissez pas, changez immédiatement votre mot de passe depuis votre espace client.</p>`,
      buttonLabel: 'Sécuriser mon compte',
      buttonUrl: `${getClientPortalSiteUrl()}/espace-client/tableau-de-bord`,
      footer: `Alerte envoyée à ${escapeEmailHtml(user.email)} pour vous aider à protéger votre compte.`,
    });

    await sendClientPortalEmail({
      to: user.email,
      from: sender,
      subject: 'Nouvelle connexion à votre espace PeggTech',
      html,
      text: `Bonjour ${displayName || user.email.split('@')[0]},\n\nUne connexion à votre espace client PeggTech vient d’être détectée.\nDate et heure : ${signedInAt} WAT\nNavigateur : ${client.browser}\nSystème : ${client.platform}\nType d’appareil : ${client.deviceType}\nAdresse IP : ${client.ip}\n\nSi vous ne reconnaissez pas cette connexion, ouvrez ${getClientPortalSiteUrl()}/espace-client/tableau-de-bord et changez immédiatement votre mot de passe.\n\nPeggTech`,
    });

    return NextResponse.json({ ok: true });
  } catch (cause) {
    console.error('Client login notification could not be sent:', cause instanceof Error ? cause.message : 'Unknown error');
    return NextResponse.json({ error: 'Notification indisponible.' }, { status: 503 });
  }
}
