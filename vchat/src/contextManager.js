class ContextManager {
  constructor(scanDepth = 4, tokenBudget = 500) {
    this.scanDepth = scanDepth;
    this.tokenBudget = tokenBudget;
    this.conversationHistory = [];
  }

  // Add a message to the conversation history
  addMessage(message, sender) {
    this.conversationHistory.push({
      text: message,
      sender: sender,
      timestamp: Date.now()
    });

    // Maintain only the specified scan depth
    if (this.conversationHistory.length > this.scanDepth * 2) { // *2 because each exchange has two messages
      this.conversationHistory = this.conversationHistory.slice(-this.scanDepth * 2);
    }
  }

  // Get recent conversation history as a string
  getRecentContext() {
    return this.conversationHistory.map(msg => 
      `${msg.sender === 'user' ? 'User' : 'Character'}: ${msg.text}`
    ).join('\n');
  }

  // Get messages within token budget
  getContextWithinBudget() {
    // Simple token estimation (roughly 1 token per word)
    const context = this.getRecentContext();
    const words = context.split(' ');
    
    if (words.length <= this.tokenBudget) {
      return context;
    }
    
    // Trim context to fit within token budget
    const wordsToInclude = words.slice(-this.tokenBudget);
    return wordsToInclude.join(' ');
  }

  // Check if a keyword appears in recent context
  isKeywordInContext(keyword) {
    const recentContext = this.getRecentContext().toLowerCase();
    return recentContext.includes(keyword.toLowerCase());
  }

  // Get conversation history array
  getHistory() {
    return this.conversationHistory;
  }

  // Clear conversation history
  clearHistory() {
    this.conversationHistory = [];
  }
}

module.exports = ContextManager;