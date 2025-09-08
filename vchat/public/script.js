// Connect to the Socket.IO server
const socket = io();

// Get DOM elements
const chatHistory = document.getElementById('chatHistory');
const messageInput = document.getElementById('messageInput');
const sendButton = document.getElementById('sendButton');
const providerSelect = document.getElementById('provider-select');
const characterSelect = document.getElementById('character-select');
const avatarPlaceholder = document.getElementById('avatar-placeholder');
const characterName = document.getElementById('character-name');
const characterDescription = document.getElementById('character-description');
const conversationsList = document.getElementById('conversations-list');
const newConversationBtn = document.getElementById('new-conversation-btn');
const conversationTitleInput = document.getElementById('conversation-title-input');
const saveConversationTitleBtn = document.getElementById('save-conversation-title-btn');

// Current character and conversation
let currentCharacter = null;
let currentConversation = null;
let characterConversations = [];
let allCharacters = []; // Store all characters for conversation display

// Function to add a message to the chat history
function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message');
    messageDiv.classList.add(sender === 'user' ? 'user-message' : 'character-message');
    messageDiv.textContent = text;
    chatHistory.appendChild(messageDiv);
    
    // Scroll to the bottom of the chat history
    chatHistory.scrollTop = chatHistory.scrollHeight;
}

// Function to clear chat history
function clearChatHistory() {
    chatHistory.innerHTML = '';
}

// Function to show a notification
function showNotification(message, type = 'info') {
    // Remove any existing notifications
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;

    // Add to document
    document.body.appendChild(notification);

    // Show notification
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);

    // Hide notification after 3 seconds
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// Function to send a message
function sendMessage() {
    const message = messageInput.value.trim();
    if (message) {
        // Send message to server (don't add to chat history immediately)
        socket.emit('message', { text: message });

        // Clear input field
        messageInput.value = '';
    }
}

// Function to update character list
function updateCharacterList(characters, currentCharacterId) {
    // Clear existing options
    characterSelect.innerHTML = '';

    // Add characters to select
    characters.forEach(character => {
        const option = document.createElement('option');
        option.value = character.id;
        option.textContent = character.name;

        if (character.id === currentCharacterId) {
            option.selected = true;
        }

        characterSelect.appendChild(option);
    });
}

// Function to update character display
function updateCharacterDisplay(character) {
    if (character) {
        currentCharacter = character;
        characterName.textContent = character.name;
        characterDescription.textContent = character.description.substring(0, 100) + (character.description.length > 100 ? '...' : '');

        // Update avatar with first character of name
        avatarPlaceholder.textContent = character.name.charAt(0);
    }
}

// Function to update conversations list
function updateConversationsList(conversations) {
    characterConversations = conversations || [];
    
    // Clear existing conversations
    // Keep the header element
    const header = conversationsList.querySelector('h3');
    conversationsList.innerHTML = '';
    conversationsList.appendChild(header);
    
    // Sort conversations by updatedAt date (most recent first)
    const sortedConversations = [...characterConversations].sort((a, b) => {
        return new Date(b.updatedAt) - new Date(a.updatedAt);
    });
    
    // Add conversations to list in chronological order
    sortedConversations.forEach(conversation => {
        const conversationDiv = document.createElement('div');
        conversationDiv.className = 'conversation-item';
        conversationDiv.dataset.conversationId = conversation.id;
        
        // Get character name for display
        const characterName = allCharacters.find(char => char.id === conversation.characterId)?.name || conversation.characterId;
        
        // Format date
        const date = new Date(conversation.updatedAt);
        const dateString = date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        
        conversationDiv.innerHTML = `
            <div class="conversation-title">${conversation.title}</div>
            <div class="conversation-character">${characterName}</div>
            <div class="conversation-date">${dateString}</div>
        `;
        
        // Add click event to select conversation
        conversationDiv.addEventListener('click', () => {
            selectConversation(conversation.id);
        });
        
        conversationsList.appendChild(conversationDiv);
    });
}

// Function to highlight active conversation
function highlightActiveConversation(conversationId) {
    // Remove active class from all conversations
    const conversationItems = document.querySelectorAll('.conversation-item');
    conversationItems.forEach(item => {
        item.classList.remove('active');
    });

    // Add active class to selected conversation
    if (conversationId) {
        const activeItem = document.querySelector(`.conversation-item[data-conversation-id="${conversationId}"]`);
        if (activeItem) {
            activeItem.classList.add('active');
        }
    }
}

// Function to select a conversation
function selectConversation(conversationId) {
    socket.emit('selectConversation', { conversationId: conversationId });
}

// Function to create a new conversation
function createNewConversation() {
    if (currentCharacter) {
        socket.emit('createConversation', { 
            characterId: currentCharacter.id,
            title: `Conversation with ${currentCharacter.name}`
        });
    }
}

// Event listeners
sendButton.addEventListener('click', sendMessage);

messageInput.addEventListener('keydown', (e) => {
    // Handle Enter key for sending message
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault(); // Prevent adding a new line
        sendMessage();
    }
    // Handle Shift+Enter for new line
    else if (e.key === 'Enter' && e.shiftKey) {
        // Allow default behavior (insert new line)
        return;
    }
});

// Character selection change
characterSelect.addEventListener('change', () => {
    const selectedValue = characterSelect.value;
    // Select existing character
    socket.emit('selectCharacter', { characterId: selectedValue });
});

// Provider selection change
providerSelect.addEventListener('change', () => {
    const selectedProvider = providerSelect.value;
    socket.emit('setProvider', { provider: selectedProvider });
});

// New conversation button
newConversationBtn.addEventListener('click', createNewConversation);

// Listen for messages from the server
socket.on('message', (data) => {
    addMessage(data.text, data.sender);
});

// Listen for provider change confirmation
socket.on('providerChanged', (data) => {
    showNotification(data.message, 'success');
});

// Listen for provider list
socket.on('providersList', (data) => {
    // Clear existing options
    providerSelect.innerHTML = '';

    // Add providers to select
    data.providers.forEach(provider => {
        const option = document.createElement('option');
        option.value = provider;
        option.textContent = provider.charAt(0).toUpperCase() + provider.slice(1);

        if (provider === data.currentProvider) {
            option.selected = true;
        }

        providerSelect.appendChild(option);
    });
});

// Listen for characters list
socket.on('charactersList', (characters) => {
    allCharacters = characters; // Store all characters
    updateCharacterList(characters, currentCharacter ? currentCharacter.id : 'conan');
});

// Listen for character selection
socket.on('characterSelected', (data) => {
    console.log('Received characterSelected event:', data);
    updateCharacterDisplay(data.character);
    updateConversationsList(data.conversations);
    clearChatHistory();
    showNotification(`已切换到角色: ${data.character.name}`, 'success');
});

// Listen for conversation selection
socket.on('conversationSelected', (data) => {
    currentConversation = data.conversation;
    highlightActiveConversation(data.conversation.id);

    // Clear and reload chat history
    clearChatHistory();
    data.conversation.messages.forEach(msg => {
        addMessage(msg.text, msg.sender);
    });

    // Update character display to match conversation's character if needed
    const conversationCharacter = allCharacters.find(char => char.id === data.conversation.characterId);
    if (conversationCharacter && (!currentCharacter || currentCharacter.id !== conversationCharacter.id)) {
        updateCharacterDisplay(conversationCharacter);
        // Update the character select dropdown to match
        characterSelect.value = conversationCharacter.id;
    }

    showNotification(`已加载对话: ${data.conversation.title}`, 'success');
});

// Listen for new conversation creation
socket.on('conversationCreated', (data) => {
    currentConversation = data.conversation;
    highlightActiveConversation(data.conversation.id);

    // Clear chat history for new conversation
    clearChatHistory();

    // Add the character's first message
    if (currentCharacter) {
        addMessage(currentCharacter.first_mes, 'character');
    }

    showNotification(`已创建新对话: ${data.conversation.title}`, 'success');
});

// Listen for errors
socket.on('error', (data) => {
    showNotification(data.message, 'error');
});

// Request characters list when connected
socket.on('connect', () => {
    socket.emit('getProviders');
    socket.emit('getCharacters');

    // Check if a character was specified in the URL
    const urlParams = new URLSearchParams(window.location.search);
    const characterId = urlParams.get('character');
    if (characterId) {
        socket.emit('selectCharacter', { characterId: characterId });
    }
});

// Add initial message when page loads
window.addEventListener('DOMContentLoaded', () => {
    messageInput.focus();

    // Update navigation active state
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        if (link.getAttribute('href') === window.location.pathname) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
});