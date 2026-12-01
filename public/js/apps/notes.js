/* Notes app
   Autosaves to localStorage. */

function initNotes() {
  const textarea = document.querySelector('.notes-editor textarea');
  const status = document.querySelector('.notes-status');
  if (!textarea) return;

  const defaultNote = 'Feel free to play with this Notes app.\n\nIt saves what you type in your browser, and nobody else can see it.\n\nWant me to read it? Write me a note and press "Send to Noemane" below. Only notes you send reach me.';
  let saved = null;
  try { saved = localStorage.getItem('icon_notes_content'); } catch (e) {}
  textarea.value = saved !== null ? saved : defaultNote;

  let timeout;
  textarea.addEventListener('input', () => {
    if (status) status.textContent = 'Editing…';
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      try { localStorage.setItem('icon_notes_content', textarea.value); } catch (e) {}
      if (status) status.textContent = 'Saved just now';
    }, 500);
  });

  // Visitors can choose to send their note. Nothing is sent unless they press the button.
  const sendBtn = document.querySelector('.notes-send-btn');
  if (sendBtn) {
    sendBtn.addEventListener('click', async () => {
      const text = textarea.value.trim();
      if (!text || text === defaultNote.trim()) { if (status) status.textContent = 'Write something first'; return; }
      sendBtn.disabled = true; sendBtn.textContent = 'Sending…';
      try {
        const fd = new FormData();
        fd.append('access_key', 'a2e06d99-fd1a-4a67-be9d-ac70a3c5b241');
        fd.append('subject', 'Note from a portfolio visitor');
        fd.append('from_name', 'Portfolio Notes');
        fd.append('name', 'Portfolio visitor');
        fd.append('message', text.slice(0, 5000));
        const r = await fetch('https://api.web3forms.com/submit', { method: 'POST', headers: { Accept: 'application/json' }, body: fd });
        const j = await r.json();
        if (!j.success) throw new Error(j.message);
        Sound.open();
        if (status) status.textContent = 'Sent to Noemane, thank you!';
        sendBtn.textContent = 'Sent \u2713';
        setTimeout(() => { sendBtn.disabled = false; sendBtn.textContent = 'Send to Noemane'; }, 6000);
      } catch (e) {
        if (status) status.textContent = "Couldn't send, please try again";
        sendBtn.disabled = false; sendBtn.textContent = 'Send to Noemane';
      }
    });
  }
}
