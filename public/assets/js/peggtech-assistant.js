(function () {
  'use strict';

  const launcher = document.getElementById('assistant-launcher');
  const contactActions = document.getElementById('contact-actions');
  const contactActionsClose = document.getElementById('contact-actions-close');
  const contactActionsToggle = document.getElementById('contact-actions-toggle');
  const panel = document.getElementById('assistant-panel');
  const closeButton = document.getElementById('assistant-close');
  const messagesElement = document.getElementById('assistant-messages');
  const form = document.getElementById('assistant-form');
  const input = document.getElementById('assistant-input');
  const sendButton = document.getElementById('assistant-send');
  const microphone = document.getElementById('assistant-microphone');
  const stateElement = document.getElementById('assistant-state');
  const draftElement = document.getElementById('assistant-draft');
  const conversation = [];
  let busy = false;
  let appointmentFlow = null;
  let recorder = null;
  let audioChunks = [];
  let recordingTimer = null;
  let speakReplies = false;

  function setStatus(text) {
    stateElement.textContent = text || '';
  }

  function scrollMessages() {
    messagesElement.scrollTop = messagesElement.scrollHeight;
  }

  function renderInlineFormatting(container, text) {
    const syntax = /(\*\*\*|___)(.+?)\1|(\*\*|__)(.+?)\3|(\*|_)([^*_]+?)\5/g;
    let position = 0;
    for (const match of text.matchAll(syntax)) {
      container.appendChild(document.createTextNode(text.slice(position, match.index)));
      const content = match[2] || match[4] || match[6];
      let formatted = document.createTextNode(content);
      if (match[1]) {
        const emphasis = document.createElement('em');
        emphasis.textContent = content;
        const strong = document.createElement('strong');
        strong.appendChild(emphasis);
        formatted = strong;
      } else if (match[3]) {
        const strong = document.createElement('strong');
        strong.textContent = content;
        formatted = strong;
      } else if (match[5]) {
        const emphasis = document.createElement('em');
        emphasis.textContent = content;
        formatted = emphasis;
      }
      container.appendChild(formatted);
      position = match.index + match[0].length;
    }
    container.appendChild(document.createTextNode(text.slice(position)));
  }

  function renderAssistantText(container, text) {
    const lines = text.replace(/^\s{0,3}#{1,6}\s+/gm, '').split('\n');
    lines.forEach(line => {
      if (!line) {
        const spacer = document.createElement('span');
        spacer.className = 'assistant-rich-line assistant-rich-spacer';
        spacer.setAttribute('aria-hidden', 'true');
        container.appendChild(spacer);
        return;
      }

      const row = document.createElement('span');
      row.className = 'assistant-rich-line';
      const numbered = line.match(/^\s*(\d+)[.)]\s+(.+)$/);
      const bulleted = line.match(/^\s*[-*•]\s+(.+)$/);
      if (numbered) {
        const marker = document.createElement('span');
        marker.className = 'assistant-rich-number';
        marker.textContent = numbered[1] + '.';
        row.appendChild(marker);
        renderInlineFormatting(row, numbered[2]);
      } else if (bulleted) {
        const marker = document.createElement('span');
        marker.className = 'assistant-rich-number';
        marker.textContent = '•';
        row.appendChild(marker);
        renderInlineFormatting(row, bulleted[1]);
      } else {
        renderInlineFormatting(row, line);
      }
      container.appendChild(row);
    });
  }

  function plainText(text) {
    return text.replace(/^\s{0,3}#{1,6}\s+/gm, '')
      .replace(/\*\*\*(.+?)\*\*\*/gs, '$1')
      .replace(/\*\*(.+?)\*\*/gs, '$1')
      .replace(/\*(.+?)\*/gs, '$1')
      .replace(/__(.+?)__/gs, '$1')
      .replace(/_(.+?)_/gs, '$1')
      .replace(/^\s*(?:\d+[.)]|[-*•])\s+/gm, '');
  }

  function addMessage(text, role, isError) {
    const message = document.createElement('div');
    message.className = 'assistant-message ' + (role === 'user' ? 'assistant-message-user' : 'assistant-message-bot');
    if (isError) message.classList.add('assistant-message-error');
    if (role === 'user' || isError) message.textContent = text;
    else renderAssistantText(message, text);
    messagesElement.appendChild(message);
    scrollMessages();
    return message;
  }

  function setPanelOpen(open) {
    panel.hidden = !open;
    launcher.setAttribute('aria-expanded', String(open));
    contactActions.classList.toggle('chat-open', open);
    if (open) input.focus();
    else if (window.speechSynthesis) window.speechSynthesis.cancel();
  }

  function setContactActionsOpen(open) {
    contactActions.hidden = !open;
    contactActionsToggle.hidden = open;
    contactActionsToggle.setAttribute('aria-expanded', String(open));
  }

  function speak(text) {
    if (!speakReplies || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'fr-FR';
    const frenchVoice = window.speechSynthesis.getVoices().find(voice => voice.lang.toLowerCase().startsWith('fr'));
    if (frenchVoice) utterance.voice = frenchVoice;
    window.speechSynthesis.speak(utterance);
  }

  function formatDate(value, timezone) {
    return new Intl.DateTimeFormat('fr-FR', {
      dateStyle: 'full', timeStyle: 'short', timeZone: timezone
    }).format(new Date(value));
  }

  function renderDraft(draft, confirmation) {
    draftElement.replaceChildren();
    draftElement.hidden = false;

    const title = document.createElement('h3');
    title.textContent = 'Votre demande de rendez-vous';
    draftElement.appendChild(title);

    const fields = [
      ['Nom', draft.full_name],
      ['E-mail', draft.email],
      ['Téléphone', draft.phone || 'Non renseigné'],
      ['Créneau souhaité', formatDate(draft.preferred_at, draft.timezone)],
      ['Fuseau horaire', draft.timezone],
      ['Motif', draft.purpose]
    ];
    fields.forEach(([label, value]) => {
      const row = document.createElement('p');
      row.textContent = label + ' : ' + value;
      draftElement.appendChild(row);
    });

    const consentLabel = document.createElement('label');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    const consentText = document.createElement('span');
    consentText.textContent = 'J’accepte l’enregistrement de mes coordonnées et des détails de ma demande dans Supabase, ainsi que leur transmission par Resend, notre prestataire d’e-mails, à PeggTech pour traiter mon rendez-vous.';
    consentLabel.append(checkbox, consentText);
    draftElement.appendChild(consentLabel);

    const submit = document.createElement('button');
    submit.type = 'button';
    submit.textContent = 'Confirmer l’envoi de ma demande';
    submit.disabled = true;
    checkbox.addEventListener('change', () => { submit.disabled = !checkbox.checked || busy; });
    submit.addEventListener('click', async () => {
      if (!checkbox.checked || busy) return;
      busy = true;
      submit.disabled = true;
      setStatus('Envoi de votre demande…');
      try {
        const response = await fetch('/api/appointments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...draft, consent: true, confirmation })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'La demande n’a pas pu être envoyée.');
        draftElement.replaceChildren();
        draftElement.hidden = true;
        appointmentFlow = null;
        conversation.length = 0;
        const confirmationMessage = data.notificationSent
          ? 'Votre demande est enregistrée et PeggTech en a reçu la notification par e-mail. L’équipe vous contactera pour confirmer le rendez-vous ; le créneau n’est pas encore réservé.'
          : 'Votre demande est enregistrée, mais la notification e-mail de PeggTech n’a pas pu être envoyée. Pour assurer le suivi, écrivez-nous à contact@peggtech.com. Le créneau reste à confirmer.';
        const done = addMessage(confirmationMessage, 'assistant');
        conversation.length = 0;
        conversation.push({ role: 'assistant', content: done.textContent });
        setStatus('Demande envoyée à PeggTech.');
        speak(done.textContent);
      } catch (error) {
        setStatus(error.message || 'La demande n’a pas pu être envoyée.');
        submit.disabled = !checkbox.checked;
      } finally {
        busy = false;
      }
    });
    draftElement.appendChild(submit);
    scrollMessages();
  }

  async function sendMessage(text) {
    const trimmed = String(text || '').trim();
    if (!trimmed || busy) return;
    draftElement.hidden = true;
    draftElement.replaceChildren();
    addMessage(trimmed, 'user');
    conversation.push({ role: 'user', content: trimmed });
    input.value = '';
    busy = true;
    sendButton.disabled = true;
    microphone.disabled = true;
    setStatus('PeggAI vous répond…');
    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: conversation, appointmentFlow })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'L’assistant est momentanément indisponible.');
      const reply = data.reply || 'Je n’ai pas réussi à répondre. Peux-tu reformuler ?';
      if (data.clearSensitiveHistory) conversation.length = 0;
      if (Object.prototype.hasOwnProperty.call(data, 'appointmentFlow')) appointmentFlow = data.appointmentFlow;
      addMessage(reply, 'assistant');
      conversation.push({ role: 'assistant', content: reply });
      if (data.appointmentDraft) renderDraft(data.appointmentDraft, data.appointmentConfirmation);
      setStatus('');
      speak(plainText(reply));
    } catch (error) {
      addMessage(error.message || 'Une erreur est survenue.', 'assistant', true);
      setStatus('');
    } finally {
      busy = false;
      sendButton.disabled = false;
      microphone.disabled = false;
      input.focus();
    }
  }

  async function stopRecording() {
    if (recorder && recorder.state !== 'inactive') recorder.stop();
    clearTimeout(recordingTimer);
  }

  function dataUrlToBase64(dataUrl) {
    return dataUrl.slice(dataUrl.indexOf(',') + 1);
  }

  async function transcribeAudio(blob) {
    if (!blob.size || blob.size > 1_800_000) {
      setStatus('Enregistrement trop volumineux. Réessaie avec un message plus court.');
      return;
    }
    setStatus('Transcription de votre message…');
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Lecture de l’enregistrement impossible.'));
        reader.readAsDataURL(blob);
      });
      const response = await fetch('/api/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ audio: dataUrlToBase64(dataUrl), mimeType: blob.type || 'audio/webm' })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'La transcription audio a échoué.');
      speakReplies = true;
      input.value = data.transcript;
      await sendMessage(data.transcript);
    } catch (error) {
      setStatus(error.message || 'La transcription audio a échoué.');
    }
  }

  async function startRecording() {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setStatus('La saisie vocale n’est pas prise en charge sur cet appareil.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const preferred = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm']
        .find(type => MediaRecorder.isTypeSupported(type));
      recorder = preferred ? new MediaRecorder(stream, { mimeType: preferred }) : new MediaRecorder(stream);
      audioChunks = [];
      recorder.addEventListener('dataavailable', event => {
        if (event.data.size) audioChunks.push(event.data);
      });
      recorder.addEventListener('stop', () => {
        const blob = new Blob(audioChunks, { type: recorder.mimeType || 'audio/webm' });
        stream.getTracks().forEach(track => track.stop());
        microphone.classList.remove('is-recording');
        microphone.innerHTML = '<i class="bi bi-mic-fill" aria-hidden="true"></i>';
        microphone.setAttribute('aria-label', 'Commencer un message vocal');
        if (audioChunks.length) transcribeAudio(blob);
      }, { once: true });
      recorder.start();
      speakReplies = true;
      microphone.classList.add('is-recording');
      microphone.innerHTML = '<i class="bi bi-stop-fill" aria-hidden="true"></i>';
      microphone.setAttribute('aria-label', 'Arrêter l’enregistrement');
      setStatus('Je vous écoute… Appuyez sur arrêt quand vous avez terminé.');
      recordingTimer = setTimeout(stopRecording, 25000);
    } catch (error) {
      setStatus(error.name === 'NotAllowedError'
        ? 'Autorisez le microphone dans votre navigateur pour dicter un message.'
        : 'Impossible de démarrer le microphone.');
    }
  }

  launcher.addEventListener('click', () => setPanelOpen(panel.hidden));
  closeButton.addEventListener('click', () => setPanelOpen(false));
  contactActionsClose.addEventListener('click', () => {
    setPanelOpen(false);
    setContactActionsOpen(false);
  });
  contactActionsToggle.addEventListener('click', () => setContactActionsOpen(true));
  form.addEventListener('submit', event => {
    event.preventDefault();
    sendMessage(input.value);
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      form.requestSubmit();
    }
  });
  microphone.addEventListener('click', () => {
    if (recorder && recorder.state === 'recording') stopRecording();
    else startRecording();
  });
  messagesElement.addEventListener('click', event => {
    const button = event.target.closest('[data-assistant-prompt]');
    if (button) sendMessage(button.dataset.assistantPrompt);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !panel.hidden) setPanelOpen(false);
  });
})();
