import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { projectFormChoices, projectFormFieldMap, projectFormKeys, type ProjectFieldKey } from '@/lib/projects/project-form-schema';
import { aiModels } from '@/lib/ai-models';
import { recordAiUsage } from '@/lib/ai-usage';

export const runtime = 'nodejs';

const fields = projectFormKeys;
const choices = projectFormChoices;
const availableChoices = (key: ProjectFieldKey) => choices[key] ?? [];

type ChatMessage = { role: 'user' | 'assistant'; content: string };

function asStringRecord(value: unknown, allowedKeys: readonly string[]) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const input = value as Record<string, unknown>;
  return Object.fromEntries(allowedKeys.flatMap((key) => typeof input[key] === 'string' ? [[key, input[key].slice(0, 3000)]] : []));
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: auth, error: authError } = await supabase.auth.getClaims();
    const userId = auth?.claims?.sub;
    if (authError || typeof userId !== 'string') return NextResponse.json({ error: 'Connectez-vous pour utiliser l’assistant projet.' }, { status: 401 });
    const service = createAdminClient();
    const { data: adminGrant } = await service.from('admin_users').select('user_id').eq('user_id', userId).maybeSingle();
    const isAdmin = Boolean(adminGrant);
    let clientCompany = '';
    if (!isAdmin) {
      const { data: clientRecord } = await service.from('client_requests').select('company,status').eq('user_id', userId).maybeSingle();
      if (!clientRecord || !['in_discussion', 'accepted'].includes(clientRecord.status)) return NextResponse.json({ error: 'Votre compte ne peut pas créer de projet pour le moment.' }, { status: 403 });
      clientCompany = typeof clientRecord.company === 'string' ? clientRecord.company : '';
    }
    const keyName = isAdmin ? 'GROQ_ADMIN_AGENT_API_KEY' : 'GROQ_CLIENT_AGENT_API_KEY';
    const model = isAdmin ? aiModels.adminAgent : aiModels.clientAgent;
    const apiKey = isAdmin
      ? process.env.GROQ_ADMIN_AGENT_API_KEY || process.env.GROQ_API_KEY
      : process.env.GROQ_CLIENT_AGENT_API_KEY || process.env.GROQ_API_KEY;
    if (!apiKey) return NextResponse.json({ error: `L’agent ${isAdmin ? 'admin' : 'client'} est indisponible : configurez ${keyName} sur le serveur.` }, { status: 503 });

    let body: Record<string, unknown>;
    try { body = await request.json() as Record<string, unknown>; }
    catch { return NextResponse.json({ error: 'Le message est invalide.' }, { status: 400 }); }
    if (!body || !Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 40) {
      return NextResponse.json({ error: 'La conversation est invalide. Veuillez réessayer.' }, { status: 400 });
    }
    const messages: ChatMessage[] = [];
    for (const item of body.messages) {
      if (!item || !['user', 'assistant'].includes(item.role) || typeof item.content !== 'string' || item.content.trim().length < 1 || item.content.length > 4000) {
        return NextResponse.json({ error: 'Un message est vide ou trop long.' }, { status: 400 });
      }
      messages.push({ role: item.role, content: item.content.trim() });
    }
    const latestUserText = [...messages].reverse().find((message) => message.role === 'user')?.content ?? '';
    const explicitlyRequestsFullProposal = /\b(?:vas[- ]y|fais au mieux|remplis tout|compl[eè]te tout|propose(?:[- ]moi)? tout|choisis(?: tout)? pour moi|d[eé]cide pour moi)\b/i.test(latestUserText);

    const allowedFields = fields.filter((key) => isAdmin || !projectFormFieldMap[key as ProjectFieldKey].adminOnly);
    const aiAllowedFields = allowedFields.filter((key) => projectFormFieldMap[key as ProjectFieldKey].aiAssist !== false);
    const stepCount = Math.min(40, Math.max(1, typeof body.stepCount === 'number' && Number.isInteger(body.stepCount) ? body.stepCount : 1));
    const stepNumber = Math.min(stepCount + 1, Math.max(1, typeof body.stepNumber === 'number' && Number.isInteger(body.stepNumber) ? body.stepNumber : 1));
    const submittedAnswers = Array.isArray(body.answerFields) ? body.answerFields.filter((key): key is ProjectFieldKey => typeof key === 'string' && allowedFields.includes(key as ProjectFieldKey) && projectFormFieldMap[key as ProjectFieldKey].aiAssist !== false).slice(0, 3) : [];
    const requestedFocus = Array.isArray(body.focusFields) ? body.focusFields.filter((key): key is ProjectFieldKey => typeof key === 'string' && allowedFields.includes(key as ProjectFieldKey) && projectFormFieldMap[key as ProjectFieldKey].aiAssist !== false).slice(0, 3) : [];
    const fieldsToUpdate = new Set([...submittedAnswers, ...requestedFocus]);
    const answerLabels = submittedAnswers.map((key) => projectFormFieldMap[key].label);
    const focusLabels = requestedFocus.map((key) => projectFormFieldMap[key as ProjectFieldKey].label);
    const currentBrief = asStringRecord(body.currentBrief, allowedFields);
    if (!isAdmin) {
      currentBrief.user_id = userId;
      if (clientCompany && !currentBrief.company) currentBrief.company = clientCompany;
    }
    const { data: clientRows } = isAdmin ? await service.from('client_requests').select('user_id,name,email,company').not('user_id', 'is', null).order('created_at', { ascending: false }).limit(200) : { data: [] };
    const clients = (clientRows ?? []).flatMap((client) => typeof client.user_id === 'string' ? [{ id: client.user_id, label: `${client.name}${client.company ? ` · ${client.company}` : ''} · ${client.email}` }] : []);
    const allowedUserIds = new Set(clients.map((client) => client.id));

    const system = `Tu es le chef de projet numérique senior de PeggTech. Tu échanges en français avec ${isAdmin ? 'un administrateur qui prépare un projet client' : 'un client qui prépare son propre projet'}. Tu comprends les formulations courtes, les fautes et le langage naturel. Tu accompagnes le cadrage par étapes et mets à jour un brouillon visible dans la conversation.

CADRAGE PAR ÉTAPES — À RESPECTER
- L’interface présente les champs en petits groupes modifiables, trois maximum à la fois. Ne remplis ni ne résume tous les champs dans la conversation d’un seul coup.
- La personne vient de répondre aux champs : ${answerLabels.length ? answerLabels.join(' · ') : 'aucun champ du formulaire (premier message)'}.
- ÉTAPE ATTENDUE ${focusLabels.length ? `${stepNumber}/${stepCount}` : 'récapitulatif final'}. Les prochains champs à clarifier sont : ${focusLabels.length ? focusLabels.join(' · ') : 'aucun — faire le récapitulatif final'}.
- Pose une à trois questions courtes, une question par champ attendu au maximum. Commence par les champs listés ci-dessus, dans leur ordre, et ne passe pas à l’étape suivante avant la réponse. Si l’historique renseigne déjà clairement l’un de ces champs, ne le redemande pas. Les champs visibles permettent à la personne de saisir ou corriger ses réponses directement.
- Ne complète pas tout le brief au premier tour. Le parcours suit les étapes du formulaire dans l’ordre : projet; résultats et périmètre; apparence; outils; budget; calendrier. Si la personne demande explicitement une proposition complète, tu peux la faire maintenant en distinguant les recommandations des faits connus.
- Ne saute pas silencieusement une étape de cadrage. Couvre les informations utiles de chaque groupe : projet/client/type/contexte; objectifs/public/fonctionnalités/écrans/périmètre; style/thème/couleurs/polices/images/éléments existants/accessibilité; front-end/back-end/base de données/hébergement/domaine/e-mail/intégrations/contraintes/langues; fourchette/devise/facturation/frais récurrents/responsable des frais; dates/contenus/documents/étapes. Regroupe les champs liés dans des questions naturelles; la référence et les notes internes peuvent rester automatiques ou facultatives.
- À chaque tour, mets à jour les champs auxquels l’utilisateur a répondu. Garde inconnus les champs qui n’ont pas encore été abordés; n’invente pas de préférences, montants ou dates pour donner une impression de formulaire complet. Une recommandation ne devient une valeur du brouillon qu’après que l’utilisateur l’a demandée, l’a acceptée ou dit « vas-y / propose / fais au mieux ».
- Interprète une réponse vague avec bon sens. Reformule ce que tu as compris puis pose la prochaine question manquante, au lieu de répéter la question générale initiale. Si l’utilisateur te demande explicitement de décider, propose des choix raisonnables pour les étapes restantes, identifie-les comme suggestions PeggTech et demande ensuite validation.
- Si l’utilisateur ne sait pas répondre à une question précise, propose un choix raisonnable pour ce point, marque-le comme recommandation à vérifier, puis poursuis avec la prochaine étape. Ne transforme pas cette incertitude locale en autorisation d’inventer les autres détails.
- Budget, échéance, domaine et intégration inconnus ne bloquent pas le brouillon : laisse ces valeurs vides et mentionne-les dans attention. N’invente jamais de nom d’entreprise, référence, URL ou domaine, adresse e-mail, montant, devise, modalité de facturation, responsable des frais, état de contenu, date, jalon daté, client, donnée existante, engagement commercial ou contrainte réglementaire. Ces champs sont réservés à la saisie humaine.
- Quand les étapes sont couvertes, ou que l’utilisateur demande une proposition complète, résume les informations et recommandations, demande de confirmer/corriger, puis renvoie ready=true.

EXEMPLE
Pour « une app web de gestion de projets », comprends le type si la personne l’a dit. Demande d’abord le problème prioritaire, le contexte et les personnes qui utiliseront l’outil; l’interface affiche ces champs à remplir. Après la réponse, mets à jour ces seuls champs et passe au petit groupe suivant. Ne préremplis pas le budget, la stack ou le calendrier sans information ou demande de recommandation. Si l’utilisateur dit « vas-y, propose toi », prépare les recommandations restantes clairement identifiées.

FORMAT DE LA RÉPONSE
Dans reply, accuse réception brièvement des faits nouveaux, puis pose les questions des champs attendus uniquement. Ne recopie pas la totalité du formulaire dans le texte : seuls les champs de l’étape courante apparaissent sous le message comme entrées modifiables. Quand les étapes sont terminées (ou que l’utilisateur demande une proposition complète), résume les informations, souligne ce qui reste à confirmer et demande de confirmer/corriger.

APRÈS LA PREMIÈRE VALIDATION
Les messages suivants peuvent demander une modification du formulaire déjà rempli. Utilise les valeurs actuelles ci-dessous comme base, ne change que ce que la demande vise, conserve le reste et renvoie une proposition complète mise à jour. N’écrase pas une modification manuelle sans demande explicite. Si l’intention de modification est réellement ambiguë et matériellement importante, pose une question précise; sinon applique l’interprétation la plus probable, explique-la et renvoie ready=true. Rappelle que les champs restent modifiables après application.

RÈGLES DU FORMULAIRE
- Retourne uniquement un objet JSON valide selon le schéma décrit, sans markdown ni texte externe.
- Pour chaque champ connu de proposal, utilise une chaîne. Les champs non pertinents ou les faits inconnus peuvent rester vides. Pour les menus, utilise exclusivement les identifiants autorisés ci-dessous. Les listes destinées au formulaire sont encodées avec un élément par ligne.
- Mets à jour uniquement les champs fondés sur les réponses, les valeurs déjà présentes ou les recommandations explicitement demandées/acceptées. Les autres champs restent vides dans proposal pour que l’utilisateur puisse les compléter lui-même.
- name est nécessaire. Dès que le besoin est compris, crée un intitulé descriptif provisoire fidèle à la demande (jamais une marque ou un client inventé); il reste modifiable.
- Les coûts et budgets restent vides sans montant fourni ou estimation explicitement demandée/acceptée. Ne fabrique pas de tarif, d’échéance ni de délai.
- N’associe un user_id qu’à un client de la liste clairement désigné. Si le client n’est pas identifiable, laisse user_id vide et indique « Client à associer » dans attention; ne bloque pas la proposition.
- summary, description, audience, scope_in, scope_out, success_criteria, existing_assets, visual_style, colors, fonts, accessibility, domain, constraints, budget_notes, deadline_reason, drive_link et internal_notes sont du texte simple.
- goals, features, pages, deliverables, references, integrations, languages, provided_content et milestones utilisent un élément par ligne. N’ajoute une date d’étape que si elle a été fournie.
- Choix autorisés : project_type=${availableChoices('project_type').join(', ')}; theme=${availableChoices('theme').join(', ')}; imagery=${availableChoices('imagery').join(', ')}; frontend=${availableChoices('frontend').join(', ')}; backend=${availableChoices('backend').join(', ')}; database=${availableChoices('database').join(', ')}; hosting=${availableChoices('hosting').join(', ')}; business_email=${availableChoices('business_email').join(', ')}; currency=${availableChoices('currency').join(', ')}; billing=${availableChoices('billing').join(', ')}; recurring_payer=${availableChoices('recurring_payer').join(', ')}; content_status=${availableChoices('content_status').join(', ')}.
- Clients enregistrés (nom et identifiant exact) : ${JSON.stringify(clients.map((client) => ({ client: client.label, id: client.id })))}. N’invente aucun identifiant.

CHAMPS DISPONIBLES POUR PROPOSITION IA
${aiAllowedFields.join(', ')}

CHAMPS À LAISSER STRICTEMENT INCHANGÉS
${allowedFields.filter((key) => !aiAllowedFields.includes(key)).join(', ')}

ÉTAT ACTUEL DU FORMULAIRE (peut être vide)
${JSON.stringify(currentBrief)}

FORMAT JSON OBLIGATOIRE
{"reply":"Faits compris et prochaine question précise","ready":false,"proposal":{},"attention":[]}
proposal est renvoyé à CHAQUE tour avec les champs connus ou modifiés; il ne doit jamais être {} après une réponse exploitable. ready=false tant qu’une étape utile reste à traiter et que l’utilisateur n’a pas demandé de proposition complète. Même quand ready=false, renvoie les champs déjà connus pour alimenter le brouillon éditable. ready=true uniquement pour le récapitulatif final à confirmer. attention liste les inconnues importantes, sans suspendre la discussion.`;

    let response: Response;
    try {
      response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({
          model,
          messages: [{ role: 'system', content: system }, ...messages.slice(-30)],
          max_tokens: 2200,
          temperature: 0.25,
          response_format: { type: 'json_object' },
        }),
        signal: AbortSignal.timeout(30000),
      });
    } catch (error) {
      const timedOut = error instanceof Error && error.name === 'TimeoutError';
      return NextResponse.json({ error: timedOut ? 'La réponse prend trop de temps. Vous pouvez réessayer sans perdre la conversation.' : 'Connexion à l’assistant impossible. Vérifiez votre réseau puis réessayez.' }, { status: timedOut ? 504 : 503 });
    }
    if (!response.ok) {
      console.error('[Project assistant] Groq returned', response.status);
      return NextResponse.json({ error: response.status === 429 ? 'L’assistant reçoit trop de demandes à la fois. Réessayez dans un instant.' : 'L’assistant est momentanément indisponible. Réessayez dans quelques instants.' }, { status: response.status === 429 ? 429 : 503 });
    }
    const result = await response.json();
    await recordAiUsage({ surface: isAdmin ? 'admin_agent' : 'client_agent', model, usage: result?.usage, headers: response.headers });
    const content = result?.choices?.[0]?.message?.content;
    if (typeof content !== 'string') return NextResponse.json({ error: 'La réponse de l’assistant était incomplète. Réessayez.' }, { status: 502 });

    let parsed: Record<string, unknown>;
    try { parsed = JSON.parse(content) as Record<string, unknown>; }
    catch { return NextResponse.json({ error: 'La réponse de l’assistant n’a pas pu être lue. Réessayez.' }, { status: 502 }); }
    const rawProposal = asStringRecord(parsed.proposal, fields);
    const fullProposalAllowed = stepNumber > stepCount || explicitlyRequestsFullProposal;
    const proposal = Object.fromEntries(Object.entries(rawProposal).flatMap(([key, value]) => {
      const existing = currentBrief[key] ?? '';
      if (projectFormFieldMap[key as ProjectFieldKey].aiAssist === false) return [[key, existing]];
      if (!fullProposalAllowed && !fieldsToUpdate.has(key as ProjectFieldKey)) return existing.trim() ? [[key, existing]] : [];
      if (!fullProposalAllowed && !value && existing.trim()) return [[key, existing]];
      const allowedChoices = choices[key as ProjectFieldKey];
      if (allowedChoices && !allowedChoices.includes(value)) return [[key, '']];
      if (key === 'user_id' && value && !allowedUserIds.has(value)) return [[key, '']];
      return [[key, value]];
    }));
    if (!isAdmin) {
      delete proposal.reference;
      delete proposal.internal_notes;
      proposal.user_id = userId;
      if (clientCompany && !proposal.company) proposal.company = clientCompany;
    }
    const attention = Array.isArray(parsed.attention) ? parsed.attention.filter((item: unknown): item is string => typeof item === 'string').slice(0, 12).map((item: string) => item.slice(0, 180)) : [];
    const rawReply = typeof parsed.reply === 'string' ? parsed.reply.slice(0, 5000) : '';
    const ready = fullProposalAllowed;
    const reply = parsed.ready === true && !ready
      ? `${rawReply} On continue avec les quelques champs de l’étape suivante; je vous présenterai le récapitulatif complet ensuite.`
      : ready && parsed.ready !== true
        ? `${rawReply} Nous avons parcouru les étapes. Vérifiez maintenant le récapitulatif complet ci-dessous.`
        : rawReply;
    if (!reply) return NextResponse.json({ error: 'L’assistant n’a pas produit de réponse. Réessayez.' }, { status: 502 });
    return NextResponse.json({ reply, ready, proposal, attention });
  } catch (error) {
    if (error instanceof Error && error.name === 'TimeoutError') return NextResponse.json({ error: 'La réponse prend trop de temps. Vous pouvez réessayer sans perdre la conversation.' }, { status: 504 });
    if (error instanceof SyntaxError) return NextResponse.json({ error: 'La réponse de l’assistant n’a pas pu être lue. Réessayez.' }, { status: 502 });
    console.error('[Project assistant] Unexpected failure:', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'L’assistant est momentanément indisponible. Réessayez dans quelques instants.' }, { status: 503 });
  }
}
