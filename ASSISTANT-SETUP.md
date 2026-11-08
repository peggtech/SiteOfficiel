# Assistant PeggTech — configuration

L’assistant du site principal utilise des fonctions Vercel et la table `public.peggtech_appointments` de Supabase. Le dossier `ai/` n’est pas utilisé ni modifié.

## Variables privées à configurer sur Vercel

Dans les paramètres du projet Vercel, ajoute ces variables aux environnements Preview et Production :

- `GROQ_API_KEY` : clé API Groq.
- `SUPABASE_URL` ou `NEXT_PUBLIC_SUPABASE_URL` : URL du projet Supabase, au format `https://<référence>.supabase.co` (la fonction accepte les deux noms).
- `SUPABASE_SERVICE_ROLE_KEY` : clé secrète `service_role` du projet Supabase.
- `RESEND_API_KEY` : clé API privée Resend, nécessaire aux notifications de rendez-vous.
- `RESEND_FROM_EMAIL` : adresse expéditrice vérifiée dans Resend (facultative, par défaut `PeggTech <contact@peggtech.com>`). Utilise `contact@peggtech.com` ou `PeggTech <contact@peggtech.com>` ; une adresse seule entre chevrons (`<contact@peggtech.com>`) est automatiquement corrigée par la fonction.
- `APPOINTMENT_NOTIFICATION_EMAIL` : adresse PeggTech qui reçoit les demandes (facultative, par défaut `contact@peggtech.com`).

Ne préfixe aucune clé secrète par `NEXT_PUBLIC_` et ne les ajoute pas au code du navigateur. Après leur ajout ou modification, redéploie le projet. Les clés ne doivent pas être placées dans Git, dans le code de la page ou dans une conversation.

La migration `supabase/migrations/202611080001_create_assistant_appointments.sql` crée la table de demandes. Elle a déjà été exécutée dans le projet Supabase connecté.

## Fonctionnement

- `api/assistant.js` répond avec Groq (`openai/gpt-oss-120b`).
- `api/transcribe.js` transcrit les messages audio en français avec `whisper-large-v3-turbo`.
- Les réponses vocales utilisent la synthèse française intégrée au navigateur lorsque celle-ci est disponible.
- `api/appointments.js` écrit une demande dans Supabase uniquement après consentement explicite. Le statut initial est `pending` : l’équipe doit encore confirmer le créneau.
- Après l’enregistrement, `api/appointments.js` envoie à `APPOINTMENT_NOTIFICATION_EMAIL` une notification Resend mise en forme avec les coordonnées et les détails du rendez-vous, et permet à PeggTech de répondre directement au demandeur. Le récapitulatif de consentement précise cette transmission.
- `api/email-templates.js` reprend les modèles de l’ancien site : notification et accusé de réception de contact, demande de projet, vérification par code, changements de statut, bienvenue à la newsletter, nouvelle connexion, réinitialisation de mot de passe et rendez-vous. Le modèle de rendez-vous est relié à l’assistant actuel ; les autres sont disponibles pour leurs parcours respectifs.

Les messages envoyés et les transcriptions audio sont transmis à Groq. Les enregistrements audio sont traités en mémoire par la fonction et ne sont pas conservés dans Supabase.
