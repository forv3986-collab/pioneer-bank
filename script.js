function initializeResponsiveNavigation() {
  const primaryNav = document.querySelector('.primary-nav');
  const primaryList = primaryNav && primaryNav.querySelector(':scope > ul');
  const secondaryNav = document.querySelector('.secondary-nav');
  const secondaryList = secondaryNav && secondaryNav.querySelector(':scope > ul');
  if (!primaryNav || !primaryList) return;

  primaryNav.classList.add('mobile-nav-enabled');
  primaryList.id = primaryList.id || 'primary-navigation-links';
  if (secondaryList) secondaryList.id = secondaryList.id || 'secondary-navigation-links';

  const button = document.createElement('button');
  button.className = 'mobile-nav-toggle';
  button.type = 'button';
  button.setAttribute('aria-controls', [primaryList.id, secondaryList && secondaryList.id].filter(Boolean).join(' '));
  button.setAttribute('aria-expanded', 'false');
  button.setAttribute('aria-label', 'Open navigation menu');

  const icon = document.createElement('span');
  icon.className = 'mobile-nav-icon';
  icon.setAttribute('aria-hidden', 'true');
  for (let index = 0; index < 3; index += 1) {
    icon.append(document.createElement('span'));
  }

  const label = document.createElement('span');
  label.textContent = 'Menu';
  button.append(icon, label);
  primaryNav.insertBefore(button, primaryList);

  function setOpen(isOpen) {
    primaryNav.classList.toggle('mobile-nav-open', isOpen);
    button.setAttribute('aria-expanded', String(isOpen));
    button.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    label.textContent = isOpen ? 'Close' : 'Menu';
  }

  button.addEventListener('click', () => {
    setOpen(button.getAttribute('aria-expanded') !== 'true');
  });

  [primaryNav, secondaryNav].filter(Boolean).forEach(nav => {
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) setOpen(false);
    });
  });

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      button.focus();
    }
  });
}

initializeResponsiveNavigation();

document.querySelectorAll('.careers-button').forEach(button => {
  button.addEventListener('click', () => {
    window.location.href = 'careers.html';
  });
});

const floatingBtn = document.querySelector('.floating-plus');
const quickPanel = document.querySelector('.quick-panel');
const plusIcon = floatingBtn && floatingBtn.querySelector('.plus-icon');

if (!floatingBtn || !quickPanel || !plusIcon) {
  throw new Error('Quick action panel markup is incomplete.');
}

function setQuickPanelOpen(isOpen) {
  document.body.classList.toggle('quick-panel-open', isOpen);
  floatingBtn.classList.toggle('is-open', isOpen);
  floatingBtn.setAttribute('aria-expanded', String(isOpen));
  floatingBtn.setAttribute('aria-label', isOpen ? 'Close quick actions' : 'Open quick actions');
  quickPanel.setAttribute('aria-hidden', String(!isOpen));
  plusIcon.textContent = isOpen ? '−' : '+';
}

floatingBtn.addEventListener('click', () => {
  setQuickPanelOpen(floatingBtn.getAttribute('aria-expanded') !== 'true');
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && floatingBtn.getAttribute('aria-expanded') === 'true') {
    setQuickPanelOpen(false);
    floatingBtn.focus();
  }
});

const chatWidget = document.querySelector('.chat-widget');
const chatToggle = document.querySelector('.chat-toggle');
const chatPanel = document.querySelector('.chat-panel');
const chatClose = document.querySelector('.chat-close');
const chatThread = document.querySelector('.chat-thread');
const chatTopics = document.querySelector('.chat-topics');
const chatForm = document.querySelector('.chat-composer');
const chatInput = document.querySelector('#chat-input');
const chatSend = document.querySelector('.chat-send');

if (!chatWidget || !chatToggle || !chatPanel || !chatClose || !chatThread || !chatTopics || !chatForm || !chatInput || !chatSend) {
  throw new Error('Chat support markup is incomplete.');
}

let chatPending = false;

function setChatOpen(isOpen) {
  chatWidget.classList.toggle('is-open', isOpen);
  chatToggle.setAttribute('aria-expanded', String(isOpen));
  chatToggle.setAttribute('aria-label', isOpen ? 'Close chat with Penny' : 'Open chat with Penny');
  chatPanel.setAttribute('aria-hidden', String(!isOpen));
  if (isOpen) {
    chatInput.focus();
  } else {
    chatToggle.focus();
  }
}

function scrollChatToLatest() {
  chatThread.scrollTop = chatThread.scrollHeight;
}

function appendChatMessage(text, sender, actions) {
  const message = document.createElement('div');
  message.className = `chat-message chat-message-${sender}`;

  const paragraph = document.createElement('p');
  paragraph.textContent = text;
  message.append(paragraph);

  if (actions && actions.length) {
    const actionList = document.createElement('div');
    actionList.className = 'chat-message-actions';
    actions.forEach(action => {
      const link = document.createElement('a');
      link.href = action.href;
      link.textContent = action.label;
      actionList.append(link);
    });
    message.append(actionList);
  }

  chatThread.append(message);
  scrollChatToLatest();
}

function getChatResponse(message) {
  const query = message.toLowerCase();
  if (/lost|stolen|fraud/.test(query)) {
    return {
      text: 'If your Pioneer Bank debit card is lost or stolen, call the card hotline right away. For another type of card, contact its issuer. Please do not share card or account details here.',
      actions: [
        { label: 'Debit card hotline: 855-943-4292', href: 'tel:8559434292' },
        { label: 'Call bank support', href: 'tel:18006245200' }
      ]
    };
  }
  if (/branch|hours|open|location/.test(query)) {
    return {
      text: 'Our posted office hours are Monday through Friday, 8:00 AM–5:00 PM. For a specific branch or holiday hours, call our team.',
      actions: [{ label: 'Call 1.800.624.5200', href: 'tel:18006245200' }]
    };
  }
  if (/email/.test(query)) {
    return {
      text: 'You can email Pioneer Bank support. Please leave account numbers, passwords, and card details out of your message.',
      actions: [{ label: 'Email support', href: 'mailto:support@pioneer.bank' }]
    };
  }
  if (/online|log ?in|password|account/.test(query)) {
    return {
      text: 'For account-specific online banking help, please call our team. This chat cannot verify accounts or reset access. Never share a password or one-time code here.',
      actions: [{ label: 'Call 1.800.624.5200', href: 'tel:18006245200' }]
    };
  }
  if (/person|human|live chat|support|agent|talk/.test(query)) {
    return {
      text: 'This chat is a local help guide, not a live representative. You can call or email Pioneer Bank support.',
      actions: [
        { label: 'Call 1.800.624.5200', href: 'tel:18006245200' },
        { label: 'Email support', href: 'mailto:support@pioneer.bank' }
      ]
    };
  }
  return {
    text: 'I can point you to online banking help, card support, branch hours, or a person. Choose a topic below, or contact our team for account-specific questions.',
    actions: [{ label: 'Call 1.800.624.5200', href: 'tel:18006245200' }]
  };
}

function updateChatControls() {
  chatInput.disabled = chatPending;
  chatSend.disabled = chatPending || !chatInput.value.trim();
  chatTopics.querySelectorAll('button').forEach(button => {
    button.disabled = chatPending;
  });
}

function sendChatMessage(value) {
  const message = value.trim();
  if (!message || chatPending) {
    return;
  }

  appendChatMessage(message, 'user');
  chatInput.value = '';
  chatPending = true;

  const typing = document.createElement('div');
  typing.className = 'chat-message chat-message-assistant chat-typing';
  typing.setAttribute('role', 'status');
  typing.textContent = 'Penny is typing...';
  chatThread.append(typing);
  updateChatControls();
  scrollChatToLatest();

  window.setTimeout(() => {
    typing.remove();
    const response = getChatResponse(message);
    appendChatMessage(response.text, 'assistant', response.actions);
    chatPending = false;
    updateChatControls();
    if (chatWidget.classList.contains('is-open')) {
      chatInput.focus();
    }
  }, 350);
}

chatToggle.addEventListener('click', () => {
  setChatOpen(chatToggle.getAttribute('aria-expanded') !== 'true');
});
chatClose.addEventListener('click', () => setChatOpen(false));
chatInput.addEventListener('input', updateChatControls);
chatForm.addEventListener('submit', event => {
  event.preventDefault();
  sendChatMessage(chatInput.value);
});
chatTopics.addEventListener('click', event => {
  const button = event.target.closest('button[data-chat-intent]');
  if (button) {
    sendChatMessage(button.textContent);
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && chatWidget.classList.contains('is-open')) {
    setChatOpen(false);
  }
});
updateChatControls();

const externalLinkDialog = document.querySelector('.external-link-dialog');
const externalLinkConfirm = document.querySelector('.external-link-confirm');
const externalLinkDecline = document.querySelector('.external-link-decline');
const externalLinkClose = document.querySelector('.external-link-close');

if (!externalLinkDialog || !externalLinkConfirm || !externalLinkDecline || !externalLinkClose) {
  throw new Error('External link confirmation markup is incomplete.');
}

let pendingExternalUrl = '';

document.querySelectorAll('.footer-socials a[href^="https://"]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.button !== 0) {
      return;
    }

    event.preventDefault();
    pendingExternalUrl = link.href;
    externalLinkDialog.showModal();
    externalLinkClose.focus();
  });
});

function dismissExternalLinkDialog() {
  pendingExternalUrl = '';
  externalLinkDialog.close();
}

externalLinkConfirm.addEventListener('click', () => {
  if (pendingExternalUrl) {
    window.open(pendingExternalUrl, '_blank', 'noopener,noreferrer');
    dismissExternalLinkDialog();
  }
});
externalLinkDecline.addEventListener('click', () => {
  window.open(new URL('./index.html', window.location.href).href, '_blank', 'noopener,noreferrer');
  dismissExternalLinkDialog();
});
externalLinkClose.addEventListener('click', dismissExternalLinkDialog);
externalLinkDialog.addEventListener('click', event => {
  if (event.target === externalLinkDialog) {
    dismissExternalLinkDialog();
  }
});
externalLinkDialog.addEventListener('cancel', event => {
  event.preventDefault();
  dismissExternalLinkDialog();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && externalLinkDialog.open) {
    event.preventDefault();
    dismissExternalLinkDialog();
  }
});

