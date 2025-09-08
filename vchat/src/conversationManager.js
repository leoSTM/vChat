const fs = require('fs').promises;
const path = require('path');

class ConversationManager {
  constructor(conversationsDir = './conversations') {
    this.conversationsDir = path.resolve(conversationsDir);
    this.conversations = new Map(); // In-memory cache of conversations
  }

  // Load all conversations from the conversations directory
  async loadConversations() {
    try {
      await fs.mkdir(this.conversationsDir, { recursive: true });
      const files = await fs.readdir(this.conversationsDir);
      const jsonFiles = files.filter(file => file.endsWith('.json'));
      
      for (const file of jsonFiles) {
        const filePath = path.join(this.conversationsDir, file);
        const conversationData = await this.loadConversationFromFile(filePath);
        if (conversationData && conversationData.id) {
          this.conversations.set(conversationData.id, conversationData);
        }
      }
      
      console.log(`Loaded ${this.conversations.size} conversations`);
      return Array.from(this.conversations.values());
    } catch (error) {
      console.error('Error loading conversations:', error);
      return [];
    }
  }

  // Load a single conversation from a file
  async loadConversationFromFile(filePath) {
    try {
      const data = await fs.readFile(filePath, 'utf8');
      const conversation = JSON.parse(data);
      return conversation;
    } catch (error) {
      console.error(`Error loading conversation from ${filePath}:`, error);
      return null;
    }
  }

  // Get a conversation by ID
  getConversation(id) {
    return this.conversations.get(id);
  }

  // Get all conversations
  getAllConversations() {
    return Array.from(this.conversations.values());
  }

  // Get conversations for a specific character
  getCharacterConversations(characterId) {
    const allConversations = this.getAllConversations();
    return allConversations.filter(conv => conv.characterId === characterId);
  }

  // Create a new conversation
  async createConversation(characterId, title = null) {
    try {
      const conversationId = this.generateConversationId(characterId);
      const conversation = {
        id: conversationId,
        characterId: characterId,
        title: title || `Conversation with ${characterId}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        messages: []
      };

      // Save to file
      const fileName = `${conversationId}.json`;
      const filePath = path.join(this.conversationsDir, fileName);
      
      await fs.writeFile(filePath, JSON.stringify(conversation, null, 2));
      
      // Add to memory
      this.conversations.set(conversationId, conversation);
      
      console.log(`Created conversation: ${conversationId}`);
      return conversation;
    } catch (error) {
      console.error('Error creating conversation:', error);
      throw error;
    }
  }

  // Add a message to a conversation
  async addMessageToConversation(conversationId, message) {
    try {
      const conversation = this.getConversation(conversationId);
      if (!conversation) {
        throw new Error(`Conversation with id ${conversationId} not found`);
      }

      // Add timestamp to message if not present
      const messageWithTimestamp = {
        ...message,
        timestamp: message.timestamp || new Date().toISOString()
      };

      conversation.messages.push(messageWithTimestamp);
      conversation.updatedAt = new Date().toISOString();

      // Save to file
      const fileName = `${conversationId}.json`;
      const filePath = path.join(this.conversationsDir, fileName);
      
      await fs.writeFile(filePath, JSON.stringify(conversation, null, 2));
      
      // Update in memory
      this.conversations.set(conversationId, conversation);
      
      console.log(`Added message to conversation: ${conversationId}`);
      return conversation;
    } catch (error) {
      console.error('Error adding message to conversation:', error);
      throw error;
    }
  }

  // Update conversation title
  async updateConversationTitle(conversationId, title) {
    try {
      const conversation = this.getConversation(conversationId);
      if (!conversation) {
        throw new Error(`Conversation with id ${conversationId} not found`);
      }

      conversation.title = title;
      conversation.updatedAt = new Date().toISOString();

      // Save to file
      const fileName = `${conversationId}.json`;
      const filePath = path.join(this.conversationsDir, fileName);
      
      await fs.writeFile(filePath, JSON.stringify(conversation, null, 2));
      
      // Update in memory
      this.conversations.set(conversationId, conversation);
      
      console.log(`Updated conversation title: ${conversationId}`);
      return conversation;
    } catch (error) {
      console.error('Error updating conversation title:', error);
      throw error;
    }
  }

  // Delete a conversation
  async deleteConversation(conversationId) {
    try {
      // Check if conversation exists
      if (!this.conversations.has(conversationId)) {
        throw new Error(`Conversation with id ${conversationId} not found`);
      }
      
      // Delete file
      const fileName = `${conversationId}.json`;
      const filePath = path.join(this.conversationsDir, fileName);
      
      await fs.unlink(filePath);
      
      // Remove from memory
      this.conversations.delete(conversationId);
      
      console.log(`Deleted conversation with id: ${conversationId}`);
      return true;
    } catch (error) {
      console.error('Error deleting conversation:', error);
      throw error;
    }
  }

  // Generate a unique conversation ID
  generateConversationId(characterId) {
    return `${characterId}_${Date.now()}`;
  }
}

module.exports = ConversationManager;