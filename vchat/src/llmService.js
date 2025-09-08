require('dotenv').config();
const axios = require('axios');

class LLMService {
  constructor() {
    this.providers = {
      deepseek: {
        apiKey: process.env.DEEPSEEK_API_KEY,
        baseUrl: process.env.DEEPSEEK_API_BASE,
        model: process.env.DEEPSEEK_MODEL || 'deepseek-chat'
      },
      openai: {
        apiKey: process.env.OPENAI_API_KEY,
        baseUrl: process.env.OPENAI_API_BASE,
        model: process.env.OPENAI_MODEL || 'gpt-3.5-turbo'
      }
    };
    
    this.defaultProvider = 'deepseek';
  }

  // Set the default provider
  setDefaultProvider(provider) {
    if (this.providers[provider]) {
      this.defaultProvider = provider;
    } else {
      throw new Error(`Provider ${provider} not configured`);
    }
  }

  // Get the current default provider
  getDefaultProvider() {
    return this.defaultProvider;
  }

  // Get available providers
  getAvailableProviders() {
    return Object.keys(this.providers);
  }

  // Format messages for the API
  formatMessages(character, contextManager) {
    const history = contextManager.getHistory();
    
    // Start with the character's system prompt
    const messages = [
      {
        role: 'system',
        content: `You are ${character.name}. ${character.description} Your personality traits include: ${character.personality}. Always respond in the style of this character.`
      }
    ];
    
    // Add conversation history
    history.forEach(entry => {
      messages.push({
        role: entry.sender === 'user' ? 'user' : 'assistant',
        content: entry.text
      });
    });
    
    return messages;
  }

  // Generate a response using the specified provider
  async generateResponse(character, contextManager, provider = null) {
    const useProvider = provider || this.defaultProvider;
    
    if (!this.providers[useProvider]) {
      throw new Error(`Provider ${useProvider} not configured`);
    }
    
    const providerConfig = this.providers[useProvider];
    
    if (!providerConfig.apiKey) {
      throw new Error(`API key not set for provider ${useProvider}`);
    }
    
    const messages = this.formatMessages(character, contextManager);
    
    try {
      const response = await axios.post(
        `${providerConfig.baseUrl}/chat/completions`,
        {
          model: providerConfig.model,
          messages: messages,
          temperature: 0.7,
          max_tokens: 500
        },
        {
          headers: {
            'Authorization': `Bearer ${providerConfig.apiKey}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      return response.data.choices[0].message.content.trim();
    } catch (error) {
      console.error(`Error calling ${useProvider} API:`, error.response?.data || error.message);
      
      // Fallback to default response generation if API fails
      return this.fallbackResponse(character, contextManager);
    }
  }

  // Fallback response generation when API is not available
  fallbackResponse(character, contextManager) {
    // This is our original response generation logic as a fallback
    const history = contextManager.getHistory();
    const lastUserMessage = history.filter(entry => entry.sender === 'user').pop();
    
    if (!lastUserMessage) {
      return character.first_mes;
    }
    
    // Simple keyword matching as before
    const userMessage = lastUserMessage.text;
    const relevantEntries = this.findRelevantEntries(userMessage, character);
    
    if (relevantEntries.length > 0) {
      const { entry, matchType } = relevantEntries[0];
      const keyUsed = matchType === 'primary' ? entry.key[0] : entry.keysecondary[0];
      
      if (matchType === 'primary') {
        return `（推了推眼镜，神情变得严肃）关于${keyUsed}，我知道一些重要情况：${entry.content} 真相永远只有一个！`;
      } else {
        return `（思考片刻）提到${keyUsed}，让我想起一些相关的事情：${entry.content} 这可能是破案的关键线索。`;
      }
    } else {
      const responses = [
        "真相永远只有一个！",
        "这个案件很有趣呢...",
        "你注意到的细节很重要，但还不够。",
        "让我推理一下...",
        "有些事情不能只看表面。",
        "（眯起眼睛）我感觉这个案子背后还有更大的阴谋...",
        "（自信地微笑）根据我的推理，凶手应该是...",
        "（拿出放大镜）让我仔细检查一下现场。"
      ];
      
      const recentContext = history.map(msg => 
        `${msg.sender === 'user' ? 'User' : 'Character'}: ${msg.text}`
      ).join('\n');
      
      if (recentContext.includes("案件") || recentContext.includes("推理")) {
        return "（整理线索）根据目前的情况，我需要更多的证据来推理。" + 
               responses[Math.floor(Math.random() * responses.length)];
      }
      
      return responses[Math.floor(Math.random() * responses.length)];
    }
  }

  // Simple keyword matching function (from our original implementation)
  findRelevantEntries(userMessage, character) {
    const entries = character.character_book.entries;
    const relevantEntries = [];
    
    // Sort entries by order (higher order first)
    const sortedEntries = [...entries].sort((a, b) => b.order - a.order);
    
    for (const entry of sortedEntries) {
      // Skip if probability check fails
      if (entry.probability < 100 && Math.random() * 100 > entry.probability) {
        continue;
      }
      
      // Check primary keywords
      let primaryMatch = false;
      for (const key of entry.key) {
        if (userMessage.includes(key)) {
          primaryMatch = true;
          relevantEntries.push({ entry, matchType: 'primary' });
          break;
        }
      }
      
      // Check secondary keywords if no primary match
      if (!primaryMatch) {
        for (const key of entry.keysecondary) {
          if (userMessage.includes(key)) {
            relevantEntries.push({ entry, matchType: 'secondary' });
            break;
          }
        }
      }
    }
    
    return relevantEntries;
  }
}

module.exports = LLMService;