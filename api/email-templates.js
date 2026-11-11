'use strict';

const SITE_URL = 'https://peggtech.com';
const LOGO_URL = `${SITE_URL}/assets/img/peggtech-symbol.png`;

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function renderBrandedEmail({ preheader, eyebrow, title, intro, content, buttonLabel, buttonUrl, footer }) {
  const button = buttonLabel && buttonUrl
    ? `<tr><td style="padding:8px 32px 28px"><a href="${escapeHtml(buttonUrl)}" style="display:inline-block;padding:13px 21px;border-radius:999px;background:#c85716;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px">${escapeHtml(buttonLabel)} &nbsp;→</a></td></tr>`
    : '';
  const brand = `<table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td style="padding-right:10px"><img src="${LOGO_URL}" width="46" height="46" alt="" style="display:block;width:46px;height:46px;object-fit:contain;filter:hue-rotate(198deg) saturate(.88)"></td><td><table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr><td style="color:#181a17;font-family:Orbitron,Arial,sans-serif;font-size:19px;font-weight:700;letter-spacing:-.6px;line-height:1;text-transform:uppercase;white-space:nowrap">Pegg<span style="color:#c85716">Tech</span></td></tr><tr><td style="padding-top:4px;color:#c85716;font-family:Orbitron,Arial,sans-serif;font-size:8px;font-weight:700;letter-spacing:0;line-height:1;text-transform:uppercase;white-space:nowrap">Votre partenaire digital</td></tr></table></td></tr></table>`;
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head><body style="margin:0;padding:0;background:#f5f5f2;font-family:Arial,Helvetica,sans-serif;color:#181a17"><div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(preheader)}</div><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f5f5f2;padding:28px 12px"><tr><td align="center"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px"><tr><td style="padding:0 0 18px">${brand}</td></tr><tr><td style="padding:29px 30px 24px;background:#fff;border:1px solid #e7e8e2;border-radius:18px"><p style="margin:0 0 11px;color:#c85716;font-size:10px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase">${escapeHtml(eyebrow)}</p><h1 style="margin:0;color:#181a17;font-size:27px;line-height:1.2;letter-spacing:-.45px">${escapeHtml(title)}</h1><p style="margin:15px 0 0;color:#565a52;font-size:15px;line-height:1.7">${escapeHtml(intro)}</p><table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td style="padding:20px 0 4px;color:#34372f;font-size:14px;line-height:1.75">${content}</td></tr></table>${button}</td></tr><tr><td align="center" style="padding:17px 0 0"><table role="presentation" cellspacing="0" cellpadding="0" border="0" style="background:#fff;border:1px solid #e7e8e2;border-radius:999px"><tr><td style="padding:10px 17px;color:#73766e;font-size:11px;line-height:1.5;text-align:center">${escapeHtml(footer)}<br><span style="color:#c85716">PeggTech · Votre partenaire digital</span></td></tr></table></td></tr><tr><td align="center" style="padding:13px 8px 0;color:#9a9d94;font-size:10px">Ce message vous est adressé par PeggTech · <a href="mailto:contact@peggtech.com" style="color:#c85716;text-decoration:none">contact@peggtech.com</a></td></tr></table></td></tr></table></body></html>`;
}

function detailTable(rows) {
  return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="border-collapse:collapse">${rows.map(([label, value]) => `<tr><td style="padding:8px 0;border-bottom:1px solid #eceff2;color:#76808b;width:130px">${escapeHtml(label)}</td><td style="padding:8px 0;border-bottom:1px solid #eceff2;color:#20262d;font-weight:700">${escapeHtml(value || 'Non renseigné')}</td></tr>`).join('')}</table>`;
}

function buildEmail(subject, text, html, replyTo) {
  return { subject, text, html, ...(replyTo ? { replyTo } : {}) };
}

function renderContactNotification({ name, email, phone, subject, message }) {
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br>');
  const html = renderBrandedEmail({
    preheader: 'Un nouveau message vous attend sur PeggTech.',
    eyebrow: `Nouveau message · ${subject}`,
    title: `${name} vous a écrit.`,
    intro: 'Vous avez reçu un nouveau message depuis le formulaire de contact PeggTech.',
    content: `<p style="margin:0 0 8px;color:#76808b">Adresse de réponse</p><p style="margin:0 0 8px;font-weight:700">${escapeHtml(email)}</p>${phone ? `<p style="margin:0 0 22px;color:#565a52">Téléphone : ${escapeHtml(phone)}</p>` : ''}<div style="padding:18px;border-radius:12px;background:#f4f6f7;line-height:1.8">${safeMessage}</div>`,
    footer: `Répondez directement à ce courriel pour contacter ${name}.`
  });
  return buildEmail(`Nouveau message PeggTech — ${subject}`, `Nouveau message depuis PeggTech\n\nNom : ${name}\nE-mail : ${email}\nTéléphone : ${phone || 'Non renseigné'}\nSujet : ${subject}\n\n${message}`, html, email);
}

function renderContactAcknowledgement({ name, subject }) {
  const safeName = escapeHtml(name);
  const html = renderBrandedEmail({
    preheader: `Merci ${name}, PeggTech a bien reçu votre message.`,
    eyebrow: 'Accusé de réception',
    title: `Merci ${name}.`,
    intro: 'Votre message est bien arrivé chez PeggTech. Notre équipe va en prendre connaissance et reviendra vers vous après l’avoir étudié.',
    content: `<div style="padding:13px 16px;border:1px solid #e6e9ec;border-radius:12px"><p style="margin:0 0 5px;color:#76808b;font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase">Objet de votre demande</p><p style="margin:0;color:#20262d;font-size:14px;font-weight:700">${escapeHtml(subject)}</p></div><p style="margin:17px 0 0">Une précision à ajouter ? Répondez directement à ce courriel ou écrivez-nous à <a href="mailto:contact@peggtech.com" style="color:#c85716">contact@peggtech.com</a>.</p>`,
    buttonLabel: 'Découvrir PeggTech',
    buttonUrl: SITE_URL,
    footer: 'Ceci est un accusé de réception automatique. Nous vous répondrons dès que possible.'
  });
  return buildEmail('Nous avons bien reçu votre message — PeggTech', `Bonjour ${name},\n\nMerci d’avoir contacté PeggTech. Votre message est bien arrivé. Notre équipe va en prendre connaissance et reviendra vers vous après l’avoir étudié.\n\nObjet : ${subject}\n\nUne précision à ajouter ? Répondez à ce courriel ou écrivez à contact@peggtech.com.\n\nPeggTech · Votre partenaire digital`, html, 'contact@peggtech.com');
}

function renderProjectRequestNotification({ name, company, email, phone, projectType, timeline, message, reference }) {
  const rows = detailTable([
    ['Nom', name], ['Organisation', company], ['Courriel', email], ['Téléphone', phone], ['Besoin', projectType], ['Délai', timeline || 'À définir']
  ]);
  const html = renderBrandedEmail({
    preheader: 'Une nouvelle demande de projet a été envoyée sur PeggTech.',
    eyebrow: `Nouvelle demande · ${projectType}`,
    title: `${name} souhaite échanger.`,
    intro: 'Une nouvelle demande de projet vient d’arriver dans votre espace de contact.',
    content: `${rows}<div style="margin-top:18px;padding:18px;border-radius:12px;background:#f4f6f7;white-space:pre-wrap">${escapeHtml(message).replace(/\n/g, '<br>')}</div><p style="margin:16px 0 0;color:#76808b;font-size:12px">Référence : ${escapeHtml(reference || '—')}</p>`,
    footer: `Vous pouvez répondre directement à cette adresse : ${email}.`
  });
  return buildEmail(`Nouvelle demande de projet — ${name}`, `Nouvelle demande PeggTech\n${[['Nom', name], ['Organisation', company], ['Courriel', email], ['Téléphone', phone || 'Non renseigné'], ['Besoin', projectType], ['Délai', timeline || 'À définir']].map(([label, value]) => `${label} : ${value}`).join('\n')}\n\n${message}`, html, email);
}

function renderProjectRequestVerification({ name, company, projectType, timeline, code, confirmationUrl }) {
  const html = renderBrandedEmail({
    preheader: `Votre code de confirmation PeggTech est ${code} et expire dans 15 minutes.`,
    eyebrow: 'Vérification de votre adresse',
    title: 'Votre projet commence ici.',
    intro: `Bonjour ${name}, nous avons bien reçu votre demande pour ${company}. Confirmez votre adresse avec ce code à usage unique :`,
    content: `<div style="margin:8px 0 22px;padding:22px;border:1px solid #e6e9ec;border-radius:14px;background:#f7f8f9;text-align:center"><span style="display:block;color:#77818b;font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase">Votre code de vérification</span><strong style="display:block;margin-top:8px;color:#c85716;font-family:Arial,Helvetica,sans-serif;font-size:38px;line-height:1.2;letter-spacing:10px">${escapeHtml(code)}</strong><span style="display:block;margin-top:8px;color:#77818b;font-size:12px">Valable 15 minutes · Utilisable une seule fois</span></div>${detailTable([['Votre besoin', projectType], ['Délai', timeline || 'À définir']])}`,
    buttonLabel: 'Saisir mon code',
    buttonUrl: confirmationUrl,
    footer: 'Si vous n’avez pas envoyé cette demande, ignorez ce message. Ne communiquez ce code à personne.'
  });
  return buildEmail(`${code} — votre code PeggTech`, `Bonjour ${name},\n\nVotre code de confirmation PeggTech est : ${code}\nIl expire dans 15 minutes.\n\nSaisissez-le ici : ${confirmationUrl}\n\nNe communiquez ce code à personne.`, html);
}

const REQUEST_STATUSES = {
  email_verified: { label: 'Demande reçue', detail: 'Votre adresse est confirmée. L’équipe PeggTech va étudier votre demande et vous tiendra informé de la suite.' },
  account_created: { label: 'Compte créé · demande en étude', detail: 'Votre compte est actif et votre demande est en cours d’étude par l’équipe PeggTech.' },
  in_discussion: { label: 'Échange en cours', detail: 'L’équipe PeggTech souhaite poursuivre la discussion avec vous. Retrouvez les échanges dans votre espace client.' },
  accepted: { label: 'Projet accepté', detail: 'Votre projet est accepté. Son dossier et son suivi sont maintenant disponibles dans votre espace client.' },
  declined: { label: 'Demande clôturée', detail: 'La demande a été clôturée. Si vous souhaitez en parler, répondez à ce courriel ou contactez notre équipe.' }
};

function renderRequestStatusUpdate({ name, company, projectType, status }) {
  const copy = REQUEST_STATUSES[status];
  if (!copy) throw new Error('Statut de demande inconnu.');
  const safeName = escapeHtml(name);
  const html = renderBrandedEmail({
    preheader: `Mise à jour : ${copy.label}.`,
    eyebrow: 'Suivi de votre demande',
    title: copy.label,
    intro: `Bonjour ${name}, le statut de votre demande PeggTech a été mis à jour.`,
    content: `<div style="padding:15px 17px;border:1px solid #e7e8e2;border-radius:12px;background:#fff"><p style="margin:0;color:#181a17;font-size:14px;font-weight:700">${escapeHtml(company)} · ${escapeHtml(projectType)}</p><p style="margin:9px 0 0;color:#565a52;font-size:13px;line-height:1.7">${copy.detail}</p></div>`,
    buttonLabel: 'Voir le suivi de ma demande',
    buttonUrl: `${SITE_URL}/espace-client/tableau-de-bord`,
    footer: 'Vous recevez ce message car le statut de votre demande PeggTech a changé.'
  });
  return buildEmail(`Mise à jour de votre demande — ${copy.label} | PeggTech`, `Bonjour ${name},\n\nLe statut de votre demande PeggTech a été mis à jour.\nStatut : ${copy.label}\nProjet : ${company} · ${projectType}\n\n${copy.detail}\n\nConsulter le suivi : ${SITE_URL}/espace-client/tableau-de-bord\n\nPeggTech · contact@peggtech.com`, html, 'contact@peggtech.com');
}

function renderNewsletterWelcome() {
  const html = renderBrandedEmail({
    preheader: 'Bienvenue dans la lettre PeggTech. Des idées utiles, directement dans votre boîte mail.',
    eyebrow: 'La lettre PeggTech',
    title: 'Bienvenue dans la communauté.',
    intro: 'Merci de vous être inscrit. Nous vous écrirons de temps en temps pour partager des idées, des conseils numériques et les nouveautés de PeggTech.',
    content: '<p style="margin:0 0 8px">Au fil de nos messages, vous recevrez :</p><p style="margin:8px 0">· Des conseils concrets pour vos projets numériques</p><p style="margin:8px 0">· Nos réalisations, outils et nouveautés</p><p style="margin:8px 0">· Une lecture occasionnelle, pensée pour être utile</p>',
    buttonLabel: 'Découvrir PeggTech',
    buttonUrl: SITE_URL,
    footer: 'Vous recevez ce message car vous avez demandé à recevoir les nouvelles de PeggTech.'
  });
  return buildEmail('Bienvenue dans la lettre PeggTech', `Bienvenue dans la communauté PeggTech.\n\nMerci de vous être inscrit. Nous vous écrirons de temps en temps pour partager des idées, des conseils numériques et les nouveautés de PeggTech.\n\nDécouvrir PeggTech : ${SITE_URL}`, html);
}

function renderLoginAlert({ name, email, signedInAt, browser, platform, deviceType, ip }) {
  const displayName = name || email.split('@')[0];
  const html = renderBrandedEmail({
    preheader: 'Une connexion à votre espace client PeggTech vient d’être détectée.',
    eyebrow: 'Sécurité du compte',
    title: 'Nouvelle connexion détectée.',
    intro: `Bonjour ${displayName}, une connexion vient d’être établie à votre espace client PeggTech.`,
    content: detailTable([['Date et heure', `${signedInAt} WAT`], ['Navigateur et système', `${browser} · ${platform}`], ['Type d’appareil', deviceType], ['Adresse IP détectée', ip]]),
    buttonLabel: 'Sécuriser mon compte',
    buttonUrl: `${SITE_URL}/espace-client/tableau-de-bord`,
    footer: `Alerte envoyée à ${email} pour vous aider à protéger votre compte.`
  });
  return buildEmail('Nouvelle connexion à votre espace PeggTech', `Bonjour ${displayName},\n\nUne connexion à votre espace client PeggTech vient d’être détectée.\nDate et heure : ${signedInAt} WAT\nNavigateur : ${browser}\nSystème : ${platform}\nType d’appareil : ${deviceType}\nAdresse IP : ${ip}\n\nSi vous ne reconnaissez pas cette connexion, ouvrez ${SITE_URL}/espace-client/tableau-de-bord et changez immédiatement votre mot de passe.\n\nPeggTech`, html);
}

function renderPasswordReset({ resetUrl }) {
  const html = renderBrandedEmail({
    preheader: 'Choisissez un nouveau mot de passe pour votre espace client PeggTech.',
    eyebrow: 'Sécurité de votre compte',
    title: 'Réinitialisez votre mot de passe.',
    intro: 'Nous avons reçu une demande pour modifier le mot de passe de votre espace client. Utilisez le bouton ci-dessous pour en choisir un nouveau.',
    content: '<p style="margin:0">Pour votre sécurité, ce lien est personnel et à usage unique. Si vous n’êtes pas à l’origine de cette demande, ignorez simplement ce message.</p>',
    buttonLabel: 'Choisir un nouveau mot de passe',
    buttonUrl: resetUrl,
    footer: 'Ne transférez pas ce lien et ne le partagez avec personne.'
  });
  return buildEmail('Réinitialisez votre mot de passe PeggTech', `Nous avons reçu une demande de réinitialisation du mot de passe de votre espace client PeggTech. Ouvrez ce lien sécurisé pour en choisir un nouveau : ${resetUrl}\n\nSi vous n’avez pas demandé ce changement, ignorez ce message.`, html);
}

function renderAppointmentNotification(appointment) {
  const date = new Intl.DateTimeFormat('fr-FR', {
    dateStyle: 'full',
    timeStyle: 'short',
    timeZone: appointment.timezone
  }).format(new Date(appointment.preferred_at));
  const safePurpose = escapeHtml(appointment.purpose).replace(/\n/g, '<br>');
  const html = renderBrandedEmail({
    preheader: `Nouvelle demande de rendez-vous de ${appointment.full_name}.`,
    eyebrow: 'Nouveau rendez-vous',
    title: 'Une demande à confirmer.',
    intro: 'Une demande a été enregistrée sur le site PeggTech. Voici les informations transmises par le visiteur :',
    content: `${detailTable([['Nom complet', appointment.full_name], ['Adresse e-mail', appointment.email], ['Téléphone', appointment.phone || 'Non renseigné'], ['Créneau souhaité', date], ['Fuseau horaire', appointment.timezone]])}<div style="margin-top:18px;padding:18px;border-radius:12px;background:#f4f6f7"><p style="margin:0 0 8px;color:#76808b;font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase">Motif du rendez-vous</p><div style="white-space:pre-wrap;line-height:1.8">${safePurpose}</div></div>`,
    buttonLabel: 'Répondre à la demande',
    buttonUrl: `mailto:${encodeURIComponent(appointment.email).replace(/%40/gi, '@')}`,
    footer: 'Le créneau reste en attente jusqu’à sa confirmation par PeggTech.'
  });
  const text = `Nouvelle demande de rendez-vous PeggTech\n\nNom : ${appointment.full_name}\nE-mail : ${appointment.email}\nTéléphone : ${appointment.phone || 'Non renseigné'}\nCréneau souhaité : ${date}\nFuseau horaire : ${appointment.timezone}\n\nMotif :\n${appointment.purpose}\n\nStatut : en attente de confirmation par PeggTech.`;
  return buildEmail('Nouvelle demande de rendez-vous — PeggTech', text, html, appointment.email);
}

module.exports = {
  escapeHtml,
  renderBrandedEmail,
  renderContactNotification,
  renderContactAcknowledgement,
  renderProjectRequestNotification,
  renderProjectRequestVerification,
  renderRequestStatusUpdate,
  renderNewsletterWelcome,
  renderLoginAlert,
  renderPasswordReset,
  renderAppointmentNotification
};
