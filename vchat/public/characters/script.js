// Character Management Page JavaScript

// Get DOM elements
const characterList = document.getElementById('character-list');
const createCharacterBtn = document.getElementById('create-character-btn');
const modal = document.getElementById('character-modal');
const closeModal = document.querySelector('.close');
const characterForm = document.getElementById('character-form');
const entryList = document.getElementById('entry-list');
const addEntryBtn = document.getElementById('add-entry-btn');
const entryModal = document.getElementById('entry-modal');
const entryClose = document.querySelector('.entry-close');
const entryForm = document.getElementById('entry-form');
const saveEntryBtn = document.getElementById('save-entry-btn');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const submitBtn = document.getElementById('submit-btn');
// AI Generate elements
const aiGenerateBtn = document.getElementById('ai-generate-btn');
const aiGenerating = document.getElementById('ai-generating');

// Tab elements
const formTabs = document.querySelectorAll('.form-tab');
const tabContents = document.querySelectorAll('.form-tab-content');
const progressSteps = document.querySelectorAll('.progress-step');

let currentTab = 0;
let entries = [];
let editingEntryIndex = -1;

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

// Function to load and display characters
async function loadCharacters() {
    try {
        const response = await fetch('/api/characters');
        if (response.ok) {
            const characters = await response.json();
            displayCharacters(characters);
        } else {
            showNotification('加载角色列表失败', 'error');
        }
    } catch (error) {
        showNotification(`加载角色时发生错误: ${error.message}`, 'error');
    }
}

// Function to display characters in the list
function displayCharacters(characters) {
    characterList.innerHTML = '';
    
    if (characters.length === 0) {
        characterList.innerHTML = '<p>暂无角色，请创建第一个角色。</p>';
        return;
    }
    
    characters.forEach(character => {
        const characterCard = document.createElement('div');
        characterCard.className = 'character-card';
        characterCard.innerHTML = `
            <div class="character-card-header">
                <div class="character-card-avatar">${character.name.charAt(0)}</div>
                <div class="character-card-info">
                    <h3>${character.name}</h3>
                    <p>ID: ${character.id}</p>
                </div>
            </div>
            <div class="character-card-description">
                ${character.description.substring(0, 100)}${character.description.length > 100 ? '...' : ''}
            </div>
            <div class="character-card-tags">
                ${(character.tags || []).map(tag => `<span class="tag">${tag}</span>`).join('')}
            </div>
            <div class="character-card-actions">
                <button class="card-btn chat-btn" onclick="chatWithCharacter('${character.id}')">聊天</button>
                <button class="card-btn edit-btn" onclick="editCharacter('${character.id}')">编辑</button>
                <button class="card-btn delete-btn" onclick="deleteCharacter('${character.id}')">删除</button>
            </div>
        `;
        characterList.appendChild(characterCard);
    });
}

// Function to chat with a character
function chatWithCharacter(characterId) {
    // Redirect to chat page with character ID
    window.location.href = `/?character=${characterId}`;
}

// Function to edit a character
async function editCharacter(characterId) {
    try {
        // Fetch the character data from the server
        const response = await fetch(`/api/characters/${characterId}`);
        if (response.ok) {
            const character = await response.json();
            
            // Populate the form with the character data
            populateFormWithCharacter(character);
            
            // Set the form to edit mode
            document.querySelector('.form-header h2').textContent = '编辑角色';
            document.getElementById('submit-btn').textContent = '更新角色';
            
            // Store the character ID for update
            document.getElementById('character-form').setAttribute('data-edit-id', characterId);
            
            // Show the modal
            modal.style.display = 'block';
        } else {
            showNotification('加载角色信息失败', 'error');
        }
    } catch (error) {
        showNotification(`加载角色时发生错误: ${error.message}`, 'error');
    }
}

// Function to delete a character
async function deleteCharacter(characterId) {
    if (confirm('确定要删除这个角色吗？此操作不可撤销。')) {
        try {
            const response = await fetch(`/api/characters/${characterId}`, {
                method: 'DELETE'
                });
            
            if (response.ok) {
                showNotification('角色删除成功', 'success');
                loadCharacters(); // Refresh the list
            } else {
                const error = await response.json();
                showNotification(`删除角色失败: ${error.error}`, 'error');
            }
        } catch (error) {
            showNotification(`删除角色时发生错误: ${error.message}`, 'error');
        }
    }
}

// Function to generate a valid ID from character name
function generateCharacterId(name) {
    // Convert to lowercase and replace spaces/special characters with hyphens
    return name.toLowerCase()
        .replace(/[^a-z0-9\u4e00-\u9fa5]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
}

// Tab navigation functions
function showTab(index) {
    // Hide all tab contents
    tabContents.forEach(content => {
        content.classList.remove('active');
    });
    
    // Remove active class from all tabs
    formTabs.forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show the selected tab content
    tabContents[index].classList.add('active');
    formTabs[index].classList.add('active');
    
    // Update navigation buttons
    currentTab = index;
    updateNavigationButtons();
    
    // Update progress
    updateProgress();
}

// Update navigation buttons based on current tab
function updateNavigationButtons() {
    if (currentTab === 0) {
        prevBtn.style.display = 'none';
    } else {
        prevBtn.style.display = 'block';
    }
    
    if (currentTab === formTabs.length - 1) {
        nextBtn.style.display = 'none';
        submitBtn.style.display = 'block';
    } else {
        nextBtn.style.display = 'block';
        submitBtn.style.display = 'none';
    }
}

// Update progress indicator
function updateProgress() {
    progressSteps.forEach((step, index) => {
        if (index < currentTab) {
            step.classList.add('completed');
            step.classList.remove('active');
        } else if (index === currentTab) {
            step.classList.add('active');
            step.classList.remove('completed');
        } else {
            step.classList.remove('active', 'completed');
        }
    });
}

// Function to display entries in the list
function displayEntries() {
    entryList.innerHTML = '';
    
    if (entries.length === 0) {
        entryList.innerHTML = '<p>暂无条目，请添加第一个知识库条目。</p>';
        return;
    }
    
    entries.forEach((entry, index) => {
        const entryItem = document.createElement('div');
        entryItem.className = 'entry-item';
        entryItem.innerHTML = `
            <div class="entry-header">
                <div class="entry-title">条目 #${index + 1}</div>
                <div class="entry-actions">
                    <button class="entry-btn edit-entry-btn" onclick="editEntry(${index})">编辑</button>
                    <button class="entry-btn delete-entry-btn" onclick="deleteEntry(${index})">删除</button>
                </div>
            </div>
            <div class="entry-preview">
                <p><strong>主要关键词:</strong> ${(entry.key || []).join(', ')}</p>
                <p><strong>次要关键词:</strong> ${(entry.keysecondary || []).join(', ')}</p>
                <p><strong>描述:</strong> ${entry.comment || ''}</p>
                <p><strong>内容预览:</strong> ${entry.content ? entry.content.substring(0, 100) + (entry.content.length > 100 ? '...' : '') : ''}</p>
            </div>
        `;
        entryList.appendChild(entryItem);
    });
}

// Function to add an entry to display (for AI generation)
function addEntryToDisplay(entry) {
    const entryItem = document.createElement('div');
    entryItem.className = 'entry-item';
    const index = entries.length;
    entryItem.innerHTML = `
        <div class="entry-header">
            <div class="entry-title">条目 #${index + 1}</div>
            <div class="entry-actions">
                <button class="entry-btn edit-entry-btn" onclick="editEntry(${index})">编辑</button>
                <button class="entry-btn delete-entry-btn" onclick="deleteEntry(${index})">删除</button>
            </div>
        </div>
        <div class="entry-preview">
            <p><strong>主要关键词:</strong> ${(entry.key || []).join(', ')}</p>
            <p><strong>次要关键词:</strong> ${(entry.keysecondary || []).join(', ')}</p>
            <p><strong>描述:</strong> ${entry.comment || ''}</p>
            <p><strong>内容预览:</strong> ${entry.content ? entry.content.substring(0, 100) + (entry.content.length > 100 ? '...' : '') : ''}</p>
        </div>
    `;
    entryList.appendChild(entryItem);
}

// Function to open entry form modal
function openEntryForm(entry = null, index = -1) {
    editingEntryIndex = index;
    
    if (entry) {
        // Debug: Log the entry data to see what we're working with
        console.log('Opening entry form with data:', entry);
        
        // Populate form with existing entry data
        document.getElementById('entry-key').value = (entry.key || []).join(', ');
        document.getElementById('entry-keysecondary').value = (entry.keysecondary || []).join(', ');
        
        // Debug: Log the values we're setting
        console.log('Setting primary keywords:', (entry.key || []).join(', '));
        console.log('Setting secondary keywords:', (entry.keysecondary || []).join(', '));
        
        document.getElementById('entry-comment').value = entry.comment || '';
        document.getElementById('entry-content').value = entry.content || '';
        document.getElementById('entry-uid').value = entry.uid || (index + 1);
        document.getElementById('entry-order').value = entry.order || 100;
        document.getElementById('entry-probability').value = entry.probability || 100;
        document.getElementById('entry-constant').checked = entry.constant || false;
        document.getElementById('entry-selective').checked = entry.selective !== undefined ? entry.selective : true;
        document.getElementById('entry-match-character-description').checked = entry.match_character_description !== undefined ? entry.match_character_description : true;
        document.getElementById('entry-match-character-personality').checked = entry.match_character_personality || false;
        document.getElementById('entry-match-scenario').checked = entry.match_scenario !== undefined ? entry.match_scenario : true;
        document.getElementById('entry-match-creator-notes').checked = entry.match_creator_notes || false;
        document.getElementById('entry-index').value = index;
        document.getElementById('entry-modal-title').textContent = '编辑知识库条目';
    } else {
        // Reset form for new entry
        entryForm.reset();
        document.getElementById('entry-uid').value = entries.length + 1;
        document.getElementById('entry-order').value = 100;
        document.getElementById('entry-probability').value = 100;
        document.getElementById('entry-selective').checked = true;
        document.getElementById('entry-match-character-description').checked = true;
        document.getElementById('entry-match-scenario').checked = true;
        document.getElementById('entry-modal-title').textContent = '添加知识库条目';
        document.getElementById('entry-index').value = -1;
    }
    
    entryModal.style.display = 'block';
}

// Function to save entry from modal
function saveEntry() {
    const index = parseInt(document.getElementById('entry-index').value);
    
    // Debug: Log the values we're getting from the form
    console.log('Primary keywords from form:', document.getElementById('entry-key').value);
    console.log('Secondary keywords from form:', document.getElementById('entry-keysecondary').value);
    
    // Process the keywords properly
    const primaryKeyValue = document.getElementById('entry-key').value;
    const secondaryKeyValue = document.getElementById('entry-keysecondary').value;
    
    const entry = {
        key: primaryKeyValue ? primaryKeyValue.split(',').map(k => k.trim()).filter(k => k) : [],
        keysecondary: secondaryKeyValue ? secondaryKeyValue.split(',').map(k => k.trim()).filter(k => k) : [],
        comment: document.getElementById('entry-comment').value,
        content: document.getElementById('entry-content').value,
        uid: parseInt(document.getElementById('entry-uid').value),
        order: parseInt(document.getElementById('entry-order').value),
        probability: parseInt(document.getElementById('entry-probability').value),
        constant: document.getElementById('entry-constant').checked,
        selective: document.getElementById('entry-selective').checked,
        selective_logic: 0,
        position: 0,
        match_character_description: document.getElementById('entry-match-character-description').checked,
        match_character_personality: document.getElementById('entry-match-character-personality').checked,
        match_scenario: document.getElementById('entry-match-scenario').checked,
        match_creator_notes: document.getElementById('entry-match-creator-notes').checked
    };
    
    // Debug: Log the entry object we're creating
    console.log('Saving entry:', entry);
    
    if (index === -1) {
        // Add new entry
        entries.push(entry);
    } else {
        // Update existing entry
        entries[index] = entry;
    }
    
    displayEntries();
    entryModal.style.display = 'none';
}

// Function to edit an entry
function editEntry(index) {
    const entry = entries[index];
    openEntryForm(entry, index);
}

// Function to delete an entry
function deleteEntry(index) {
    if (confirm('确定要删除这个条目吗？')) {
        entries.splice(index, 1);
        displayEntries();
    }
}

// AI-assisted character generation
async function generateCharacterWithAI() {
    const characterName = document.getElementById('character-name-input').value.trim();
    
    if (!characterName) {
        showNotification('请输入角色名称', 'error');
        return;
    }
    
    // Show loading indicator
    aiGenerateBtn.disabled = true;
    aiGenerating.style.display = 'block';
    
    try {
        const response = await fetch('/api/characters/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ characterName })
        });
        
        if (response.ok) {
            const generatedCharacter = await response.json();
            
            // Populate form with generated character data
            populateFormWithCharacter(generatedCharacter);
            
            showNotification('角色信息已自动生成！', 'success');
        } else {
            const error = await response.json();
            showNotification(`AI生成失败: ${error.error}`, 'error');
        }
    } catch (error) {
        showNotification(`AI生成时发生错误: ${error.message}`, 'error');
    } finally {
        // Hide loading indicator
        aiGenerateBtn.disabled = false;
        aiGenerating.style.display = 'none';
    }
}

// Function to populate form with character data
function populateFormWithCharacter(character) {
    // Basic Information
    document.getElementById('character-name-input').value = character.name || '';
    document.getElementById('character-description-input').value = character.description || '';
    document.getElementById('character-personality').value = character.personality || '';
    document.getElementById('character-scenario').value = character.scenario || '';
    document.getElementById('character-first-message').value = character.first_mes || '';
    document.getElementById('character-creator').value = character.creator || 'AI生成';
    document.getElementById('character-tags').value = (character.tags || []).join(', ');
    document.getElementById('character-version').value = character.character_version || '1.0';
    
    // Extensions
    if (character.extensions) {
        document.getElementById('character-talkativeness').value = character.extensions.talkativeness || 0.5;
        document.getElementById('character-system-prompt').value = character.system_prompt || '';
        document.getElementById('character-post-history-instructions').value = character.post_history_instructions || '';
        document.getElementById('character-creator-notes').value = character.creator_notes || '';
    }
    
    // Examples
    document.getElementById('character-mes-example').value = character.mes_example || '';
    document.getElementById('character-alternate-greetings').value = (character.alternate_greetings || []).join('\n');
    
    // Character Book Settings
    if (character.character_book) {
        document.getElementById('character-book-name').value = character.character_book.name || '';
        document.getElementById('character-book-description').value = character.character_book.description || '';
        document.getElementById('character-book-scan-depth').value = character.character_book.scan_depth || 4;
        document.getElementById('character-book-token-budget').value = character.character_book.token_budget || 500;
        document.getElementById('character-book-recursive').checked = character.character_book.recursive_scanning || false;
        
        // Entries
        entries = character.character_book.entries || [];
        displayEntries();
    }
}

// Character form submission
characterForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Get basic character data
    const name = document.getElementById('character-name-input').value;
    
    // Generate ID from character name
    const id = generateCharacterId(name);
    
    const description = document.getElementById('character-description-input').value;
    const personality = document.getElementById('character-personality').value;
    const scenario = document.getElementById('character-scenario').value;
    const firstMessage = document.getElementById('character-first-message').value;
    const creator = document.getElementById('character-creator').value;
    const tags = document.getElementById('character-tags').value.split(',').map(tag => tag.trim()).filter(tag => tag);
    const version = document.getElementById('character-version').value;
    
    // Get extension data
    const talkativeness = parseFloat(document.getElementById('character-talkativeness').value);
    const systemPrompt = document.getElementById('character-system-prompt').value;
    const postHistoryInstructions = document.getElementById('character-post-history-instructions').value;
    const creatorNotes = document.getElementById('character-creator-notes').value;
    
    // Get example data
    const mesExample = document.getElementById('character-mes-example').value;
    const alternateGreetings = document.getElementById('character-alternate-greetings').value
        .split('\n')
        .map(greeting => greeting.trim())
        .filter(greeting => greeting);
    
    // Get character book data
    const characterBookName = document.getElementById('character-book-name').value;
    const characterBookDescription = document.getElementById('character-book-description').value;
    const scanDepth = parseInt(document.getElementById('character-book-scan-depth').value);
    const tokenBudget = parseInt(document.getElementById('character-book-token-budget').value);
    const recursiveScanning = document.getElementById('character-book-recursive').checked;
    
    // Create character object
    const characterData = {
        id: id,
        name: name,
        description: description,
        personality: personality,
        scenario: scenario,
        first_mes: firstMessage,
        creator: creator,
        tags: tags,
        character_version: version,
        system_prompt: systemPrompt,
        post_history_instructions: postHistoryInstructions,
        creator_notes: creatorNotes,
        mes_example: mesExample,
        alternate_greetings: alternateGreetings,
        character_book: {
            name: characterBookName,
            description: characterBookDescription,
            scan_depth: scanDepth,
            token_budget: tokenBudget,
            recursive_scanning: recursiveScanning,
            entries: entries
        },
        extensions: {
            talkativeness: talkativeness,
            depth_prompt: {
                prompt: "",
                depth: 4,
                role: "system"
            }
        }
    };
    
    // Check if we're editing or creating a new character
    const editId = characterForm.getAttribute('data-edit-id');
    
    try {
        let response;
        if (editId) {
            // Update existing character
            response = await fetch(`/api/characters/${editId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(characterData)
            });
        } else {
            // Create new character
            response = await fetch('/api/characters', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(characterData)
            });
        }
        
        if (response.ok) {
            const character = await response.json();
            if (editId) {
                showNotification(`角色 "${character.name}" 更新成功!`, 'success');
            } else {
                showNotification(`角色 "${character.name}" 创建成功!`, 'success');
            }
            
            // Close modal
            modal.style.display = 'none';
            
            // Refresh character list
            loadCharacters();
            
            // Reset form and entries
            characterForm.reset();
            entries = [];
            displayEntries();
            
            // Reset form header and submit button
            document.querySelector('.form-header h2').textContent = '创建新角色';
            document.getElementById('submit-btn').textContent = '创建角色';
            characterForm.removeAttribute('data-edit-id');
        } else {
            const error = await response.json();
            showNotification(`操作失败: ${error.error}`, 'error');
        }
    } catch (error) {
        showNotification(`操作时发生错误: ${error.message}`, 'error');
    }
});

// Event listeners
createCharacterBtn.addEventListener('click', () => {
    // Reset form
    characterForm.reset();
    entries = [];
    displayEntries();
    
    // Reset tabs to first tab
    showTab(0);
    
    // Show modal
    modal.style.display = 'block';
});

// AI Generate button
aiGenerateBtn.addEventListener('click', generateCharacterWithAI);

// Add entry button
addEntryBtn.addEventListener('click', () => {
    openEntryForm();
});

// Save entry button
saveEntryBtn.addEventListener('click', saveEntry);

// Modal close buttons
closeModal.addEventListener('click', () => {
    modal.style.display = 'none';
});

entryClose.addEventListener('click', () => {
    entryModal.style.display = 'none';
});

// Close modals when clicking outside
window.addEventListener('click', (event) => {
    if (event.target === modal) {
        modal.style.display = 'none';
    }
    if (event.target === entryModal) {
        entryModal.style.display = 'none';
    }
});

// Event listeners for tabs
formTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => {
        showTab(index);
    });
});

// Navigation button events
prevBtn.addEventListener('click', () => {
    if (currentTab > 0) {
        showTab(currentTab - 1);
    }
});

nextBtn.addEventListener('click', () => {
    if (currentTab < formTabs.length - 1) {
        showTab(currentTab + 1);
    }
});

// Load characters when page loads
document.addEventListener('DOMContentLoaded', () => {
    loadCharacters();
    
    // Initialize entry list
    displayEntries();
    
    // Update navigation active state
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        if (link.getAttribute('href') === window.location.pathname) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
    
    // Initialize form
    showTab(currentTab);
});