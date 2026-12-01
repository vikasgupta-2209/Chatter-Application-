/*CHATTER APP — Frontend Client */

(function () {
  'use strict';

  // ─── State ──────────────────────────────────────────────────
  let socket = null;
  let currentUser = null;
  let selectedAvatar = '😎';
  let typingTimer = null;
  let isTyping = false;
  const typingUsers = new Map(); // socketId → username

  // ─── DOM Refs ────────────────────────────────────────────────
  const onboarding       = document.getElementById('onboarding');
  const app              = document.getElementById('app');
  const avatarGrid       = document.getElementById('avatarGrid');
  const usernameInput    = document.getElementById('usernameInput');
  const joinBtn          = document.getElementById('joinBtn');
  const nameHint         = document.getElementById('nameHint');

  const messagesContainer = document.getElementById('messagesContainer');
  const messageInput      = document.getElementById('messageInput');
  const sendBtn           = document.getElementById('sendBtn');
  const charCount         = document.getElementById('charCount');
  const typingZone        = document.getElementById('typingZone');
  const usersList         = document.getElementById('usersList');
  const notificationPanel = document.getElementById('notificationPanel');
  const userCount         = document.getElementById('userCount');
  const headerCount       = document.getElementById('headerCount');
  const myAvatar          = document.getElementById('myAvatar');
  const myName            = document.getElementById('myName');
  const sidebarToggle     = document.getElementById('sidebarToggle');
  const sidebar           = document.querySelector('.sidebar');

  // ─── Helpers ─────────────────────────────────────────────────
  function formatTime(date) {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit', hour12: true,
    });
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }

  function scrollToBottom(smooth = true) {
    messagesContainer.scrollTo({
      top: messagesContainer.scrollHeight,
      behavior: smooth ? 'smooth' : 'instant',
    });
  }

  function isNearBottom() {
    const { scrollTop, scrollHeight, clientHeight } = messagesContainer;
    return scrollHeight - scrollTop - clientHeight < 120;
  }

  function makeAvatarEl(emoji, color, size = 36) {
    const el = document.createElement('div');
    el.style.cssText = `
      width:${size}px; height:${size}px;
      border-radius:50%;
      background:${color}22;
      border:2px solid ${color}44;
      display:flex; align-items:center; justify-content:center;
      font-size:${size * 0.5}px; line-height:1;
      flex-shrink:0;
    `;
    el.textContent = emoji || '😎';
    return el;
  }

  // ─── Avatar Picker ───────────────────────────────────────────
  avatarGrid.querySelectorAll('.avatar-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      avatarGrid.querySelectorAll('.avatar-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedAvatar = btn.dataset.emoji;
    });
  });

  // ─── Onboarding Join ─────────────────────────────────────────
  function attemptJoin() {
    const name = usernameInput.value.trim();
    if (!name) {
      nameHint.textContent = 'Please enter your name to join.';
      usernameInput.focus();
      return;
    }
    if (name.length < 2) {
      nameHint.textContent = 'Name must be at least 2 characters.';
      return;
    }
    nameHint.textContent = '';
    initChat(name, selectedAvatar);
  }

  joinBtn.addEventListener('click', attemptJoin);
  usernameInput.addEventListener('keydown', e => { if (e.key === 'Enter') attemptJoin(); });
  usernameInput.addEventListener('input', () => { nameHint.textContent = ''; });

  // ─── Init Chat ───────────────────────────────────────────────
  function initChat(username, avatar) {
    currentUser = { username, avatar };

    // Show app
    onboarding.classList.add('hidden');
    app.classList.remove('hidden');

    // Set profile footer
    myName.textContent = username;
    myAvatar.textContent = avatar;

    // Connect Socket
    socket = io();
    bindSocketEvents();

    // Emit join
    socket.emit('user:join', { username, avatar });

    messageInput.focus();
  }

  // ─── Socket Events ──────────────────────────────────────────
  function bindSocketEvents() {

    socket.on('chat:history', (messages) => {
      clearWelcome();
      if (messages.length === 0) {
        showWelcome();
        return;
      }
      messages.forEach(msg => renderMessage(msg, false));
      scrollToBottom(false);
    });

    socket.on('message:received', (msg) => {
      const wasNear = isNearBottom();
      clearWelcome();
      renderMessage(msg, true);
      if (wasNear) scrollToBottom(true);
    });

    socket.on('users:count', (count) => {
      userCount.textContent = count;
      headerCount.textContent = count;
    });

    socket.on('users:list', (users) => {
      renderUsersList(users);
    });

    socket.on('user:joined', ({ user }) => {
      addNotification(`${user.username} joined the chat`, 'join');
      addSystemMessage(`${user.username} has joined`);
    });

    socket.on('user:left', ({ user }) => {
      addNotification(`${user.username} left the chat`, 'leave');
      addSystemMessage(`${user.username} has left`);
    });

    socket.on('typing:update', ({ userId, username, isTyping: typing }) => {
      if (typing) {
        typingUsers.set(userId, username);
      } else {
        typingUsers.delete(userId);
      }
      renderTypingIndicator();
    });

    socket.on('connect_error', () => {
      console.warn('Connection error — retrying...');
    });
  }

  // ─── Render Messages ─────────────────────────────────────────
  function clearWelcome() {
    const welcome = messagesContainer.querySelector('.chat-welcome');
    if (welcome) welcome.remove();
  }

  function showWelcome() {
    if (!messagesContainer.querySelector('.chat-welcome')) {
      messagesContainer.innerHTML = `
        <div class="chat-welcome">
          <span class="welcome-icon">👋</span>
          <p>Be the first to say hello!</p>
        </div>`;
    }
  }

  function renderMessage(msg, animate = true) {
    const isOwn = msg.userId === (socket && socket.id);
    const group = document.createElement('div');
    group.className = `message-group${isOwn ? ' own' : ''}`;
    if (!animate) group.style.animation = 'none';

    const avatarEl = makeAvatarEl(msg.avatar, msg.avatarColor || '#7c6dfa');

    const content = document.createElement('div');
    content.className = 'msg-content';
    content.style.display = 'flex';
    content.style.flexDirection = 'column';
    if (isOwn) content.style.alignItems = 'flex-end';

    content.innerHTML = `
      <div class="msg-header">
        <span class="msg-username">${escapeHtml(isOwn ? 'You' : msg.username)}</span>
        <span class="msg-time">${formatTime(msg.timestamp)}</span>
      </div>
      <div class="msg-bubble">${escapeHtml(msg.text)}</div>
    `;

    if (isOwn) {
      group.appendChild(content);
      group.appendChild(avatarEl);
    } else {
      group.appendChild(avatarEl);
      group.appendChild(content);
    }

    messagesContainer.appendChild(group);
  }

  function addSystemMessage(text) {
    const el = document.createElement('div');
    el.className = 'system-message';
    el.innerHTML = `<span>${escapeHtml(text)}</span>`;
    messagesContainer.appendChild(el);
    if (isNearBottom()) scrollToBottom(true);
  }

  // ─── Users List ──────────────────────────────────────────────
  function renderUsersList(users) {
    usersList.innerHTML = '';
    if (users.length === 0) {
      usersList.innerHTML = '<p class="empty-state-text">No one here yet</p>';
      return;
    }
    users.forEach(user => {
      const item = document.createElement('div');
      item.className = 'user-item';

      const avatarEl = makeAvatarEl(user.avatar, user.avatarColor || '#7c6dfa', 32);
      avatarEl.className = 'user-item-avatar';

      const nameEl = document.createElement('span');
      nameEl.className = 'user-item-name';
      nameEl.textContent = user.username;

      item.appendChild(avatarEl);
      item.appendChild(nameEl);

      if (socket && user.id === socket.id) {
        const youTag = document.createElement('span');
        youTag.className = 'user-item-you';
        youTag.textContent = 'you';
        item.appendChild(youTag);
      }

      usersList.appendChild(item);
    });
  }

  // ─── Notifications ───────────────────────────────────────────
  function addNotification(text, type) {
    const emptyState = notificationPanel.querySelector('.empty-state-text');
    if (emptyState) emptyState.remove();

    const item = document.createElement('div');
    item.className = `notification-item ${type}`;
    item.innerHTML = `
      <div>${type === 'join' ? '➕' : '➖'} ${escapeHtml(text)}</div>
      <div class="notif-time">${formatTime(new Date())}</div>
    `;

    notificationPanel.prepend(item);

    // Keep max 10 notifications
    const all = notificationPanel.querySelectorAll('.notification-item');
    if (all.length > 10) all[all.length - 1].remove();
  }

  // ─── Typing Indicator ────────────────────────────────────────
  function renderTypingIndicator() {
    if (typingUsers.size === 0) {
      typingZone.innerHTML = '';
      return;
    }

    const names = Array.from(typingUsers.values());
    let text;
    if (names.length === 1) text = `${names[0]} is typing`;
    else if (names.length === 2) text = `${names[0]} and ${names[1]} are typing`;
    else text = `${names.length} people are typing`;

    typingZone.innerHTML = `
      ${escapeHtml(text)}
      <span class="typing-dots">
        <span></span><span></span><span></span>
      </span>`;
  }

  // ─── Message Input ──────────────────────────────────────────
  messageInput.addEventListener('input', () => {
    const val = messageInput.value;
    const len = val.length;

    // Auto-resize textarea
    messageInput.style.height = 'auto';
    messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + 'px';

    // Char count
    charCount.textContent = `${len} / 1000`;
    charCount.className = 'char-count' + (len > 900 ? ' danger' : len > 750 ? ' warn' : '');

    // Send button state
    sendBtn.disabled = !val.trim();

    // Typing broadcast
    if (!socket) return;
    if (!isTyping && val.trim()) {
      isTyping = true;
      socket.emit('typing:start');
    }
    clearTimeout(typingTimer);
    typingTimer = setTimeout(() => {
      if (isTyping) {
        isTyping = false;
        socket.emit('typing:stop');
      }
    }, 1500);

    if (!val.trim() && isTyping) {
      isTyping = false;
      clearTimeout(typingTimer);
      socket.emit('typing:stop');
    }
  });

  messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  });

  sendBtn.addEventListener('click', sendMessage);

  function sendMessage() {
    if (!socket) return;
    const text = messageInput.value.trim();
    if (!text) return;

    socket.emit('message:send', { text });
    messageInput.value = '';
    messageInput.style.height = 'auto';
    sendBtn.disabled = true;
    charCount.textContent = '0 / 1000';
    charCount.className = 'char-count';

    // Stop typing
    if (isTyping) {
      isTyping = false;
      clearTimeout(typingTimer);
      socket.emit('typing:stop');
    }
  }

  // ─── Sidebar Toggle (mobile) ─────────────────────────────────
  sidebarToggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
  });

  // Close sidebar when clicking outside on mobile
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 680 &&
        sidebar.classList.contains('open') &&
        !sidebar.contains(e.target) &&
        !sidebarToggle.contains(e.target)) {
      sidebar.classList.remove('open');
    }
  });

})();
