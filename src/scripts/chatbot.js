/**
 * CropAI Assistant - Chatbot Logic
 * Handles the UI interactions, API communication, and Multilingual support.
 */

document.addEventListener('DOMContentLoaded', () => {
    const chatToggle = document.getElementById('chat-toggle');
    const chatWindow = document.getElementById('chat-window');
    const closeChat = document.getElementById('close-chat');
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('send-btn');
    const chatMessages = document.getElementById('chat-messages');
    const chatTitle = document.querySelector('.chat-title span');

    // Initialize UI based on current language
    updateChatUI();

    // Toggle Chat Window
    chatToggle.addEventListener('click', () => {
        chatWindow.classList.toggle('hidden');
        if (!chatWindow.classList.contains('hidden')) {
            chatInput.focus();
        }
    });

    // Close Chat Window
    closeChat.addEventListener('click', () => {
        chatWindow.classList.add('hidden');
    });

    // Send Message on Button Click
    sendBtn.addEventListener('click', () => sendMessage());

    // Send Message on Enter Key
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });

    // Listen for language changes from i18n.js
    const originalSetLanguage = I18N.setLanguage;
    I18N.setLanguage = async function(lang) {
        await originalSetLanguage.call(this, lang);
        updateChatUI();
    };

    function updateChatUI() {
        const lang = localStorage.getItem('cropai_lang') || 'en';
        const dict = translations[lang] || translations['en'];

        if (chatTitle) chatTitle.textContent = lang === 'en' ? 'CropAI Assistant' : dict['chat_welcome'].split('!')[0] + '!'; 
        if (chatInput) chatInput.placeholder = dict['chat_placeholder'] || 'Type your message...';
        
        // Update initial message if it's the only one
        if (chatMessages.children.length === 1 && chatMessages.children[0].classList.contains('assistant')) {
            chatMessages.children[0].textContent = dict['chat_welcome'];
        }
    }

    async function sendMessage() {
        const text = chatInput.value.trim();
        if (!text) return;

        const lang = localStorage.getItem('cropai_lang') || 'en';
        const dict = translations[lang] || translations['en'];

        // Add user message to UI
        addMessage(text, 'user');
        chatInput.value = '';

        // Add loading indicator
        const loadingId = addMessage(dict['chat_loading'] || '...', 'assistant loading');

        try {
            const response = await fetch('/api/chatbot/message', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ message: text, lang: lang })
            });

            const data = await response.json();
            
            // Remove loading and add response
            removeMessage(loadingId);
            if (data.success) {
                addMessage(data.reply, 'assistant');
            } else {
                addMessage(dict['chat_error'] || "Error", 'assistant');
            }
        } catch (error) {
            console.error('Chat Error:', error);
            removeMessage(loadingId);
            addMessage(dict['chat_error'] || "Error", 'assistant');
        }
    }

    function addMessage(text, type) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${type}`;
        msgDiv.id = 'msg-' + Date.now();
        
        // Handle markdown-like bolding from backend
        const formattedText = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        msgDiv.innerHTML = formattedText;
        
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
        
        return msgDiv.id;
    }

    function removeMessage(id) {
        const el = document.getElementById(id);
        if (el) el.remove();
    }
});
