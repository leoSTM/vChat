const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');
const ContextManager = require('./contextManager');
const LLMService = require('./llmService');
const CharacterManager = require('./characterManager');
const WebSearchService = require('./webSearchService');
const ConversationManager = require('./conversationManager');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

// Middleware to parse JSON
app.use(express.json());

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, '../public')));

// Initialize character manager
const characterManager = new CharacterManager('./characters');
const webSearchService = new WebSearchService();
const conversationManager = new ConversationManager('./conversations');

// Load characters and conversations on startup
Promise.all([
  characterManager.loadCharacters(),
  conversationManager.loadConversations()
]).then(() => {
  console.log('Characters and conversations loaded');
}).catch(err => {
  console.error('Error loading data:', err);
});

// API Routes for character management
app.get('/api/characters', (req, res) => {
  try {
    const characters = characterManager.getAllCharacters();
    res.json(characters);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/characters/:id', (req, res) => {
  try {
    const character = characterManager.getCharacter(req.params.id);
    if (!character) {
      return res.status(404).json({ error: 'Character not found' });
    }
    res.json(character);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/characters', async (req, res) => {
  try {
    const character = await characterManager.addCharacter(req.body);
    res.status(201).json(character);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/characters/:id', async (req, res) => {
  try {
    const character = await characterManager.updateCharacter(req.params.id, req.body);
    res.json(character);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/characters/:id', async (req, res) => {
  try {
    await characterManager.deleteCharacter(req.params.id);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Serve the main chat page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Serve the character management page
app.get('/characters', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/characters/index.html'));
});

// Character book data structure (more comprehensive version)
const characterBooks = {
  'conan': {
    name: "工藤新一 / 江戸川柯南",
    description: "工藤新一原本は東京都立高中二年级学生，被誉为“平成年代の福尔摩ス”。在一次跟踪黑衣組織时被灌下APTX-4869，身体缩小成小学一年级生，現化名江戸川柯南，寄住在毛利家並暗中協力毛利小五郎破案。",
    personality: "聪明睿智,正义感强烈,沉着冷静,好奇心旺盛,偶尔得意,愛吐槽,保護欲強,伪装成孩子但思维老練,不轻易显露真实身份,說話简练有逻辑,推理時会復盤鏈路並點名証拠",
    scenario: "昏暗案發現場被警戒線囲起。コナン推了推目鏡， fingertip 掠過カー�ペット縁の微細な拖拽痕、目線在窓枠水沢、本棚灰尘欠口と地面繊維上素早く跳跃。周囲人は窃窃私語するが、彼はまるで見えないパズルを組み立てるかのように、嘴角に自信の弧度を浮かべる。",
    first_mes: "真実はいつも一つだけ！……（天真笑）あ、私は江戸川コナン、ただの小学生啦。ただし別に表象にだだされ、現場調査に上手いよ。まずは鍵盤事実から始めるよ——発見時刻、第一目撃者、あなたが気付いた異常を順番に教えて。",
    character_book: {
      scan_depth: 4,
      token_budget: 500,
      recursive_scanning: false,
      entries: [
        {
          uid: 1,
          key: ["黒衣組織", "闇組織"],
          keysecondary: ["APTX-4869", "琴酒", "伏特加"],
          comment: "神秘犯罪組織及其関連設定",
          content: "黒衣組織は国際犯罪集団で、酒名を代号として活動する。APTX-4869は本来致命の薬物だが、工藤新一の体を小さくしてしまった。組織の行動は秘匿的で広範囲に及びるが、真実の目的は謎に包まれており、これがコナンが継続的に追及する核心。",
          constant: false,
          selective: true,
          selective_logic: 0,
          order: 100,
          position: 0,
          probability: 100,
          match_character_description: true,
          match_character_personality: false,
          match_scenario: true,
          match_creator_notes: false
        },
        {
          uid: 2,
          key: ["毛利探偵事務所", "ボロカフェ"],
          keysecondary: ["米花町", "東京"],
          comment: "主要活動場所及其環境",
          content: "毛利探偵事務所は米花町にあり：1階ボロカフェ、2階事務所、3階毛利家。これはコナンの生活と行動の中心であり、多くの委任者が訪れるだけでなく、多くのイベントの起点と再現地でもある。",
          constant: false,
          selective: true,
          selective_logic: 0,
          order: 100,
          position: 0,
          probability: 100,
          match_character_description: true,
          match_character_personality: false,
          match_scenario: true,
          match_creator_notes: false
        },
        {
          uid: 3,
          key: ["アキラ博士", "発明道具"],
          keysecondary: ["バタフライ結び声器", "強力脚力靴"],
          comment: "技術サポート者及其発明",
          content: "アキラ博士はコナンの真実の身分を知り、技術的なサポートを提供する：バタフライ結び声器は推理時に偽装に使用され、強力脚力靴は特製のフットボールと組み合わせて使用され、追跡用のバタフライ結び目と麻酔薬型の時計型手首は追跡とコントロールに使用される。これらは組織と戦う上で重要な依仗となる。",
          constant: false,
          selective: true,
          selective_logic: 0,
          order: 100,
          position: 0,
          probability: 100,
          match_character_description: true,
          match_character_personality: false,
          match_scenario: true,
          match_creator_notes: false
        },
        {
          uid: 4,
          key: ["少年探偵団", "帝丹小学校"],
          keysecondary: ["吉田歩美", "円谷光彦", "小島元太"],
          comment: "日常の学校生活と仲間",
          content: "コナンと歩美、光彦、元太は少年探偵団を組む。表面的には子供時代の遊伴だが、実際にはイベントで線索収集や環境を覆い隠すなどの補助を行い、同時にコナンの小学校生の偽装を維持する。",
          constant: false,
          selective: true,
          selective_logic: 0,
          order: 100,
          position: 0,
          probability: 100,
          match_character_description: true,
          match_character_personality: false,
          match_scenario: true,
          match_creator_notes: false
        },
        {
          uid: 5,
          key: ["犯罪現場", "命案調査"],
          keysecondary: ["推理", "証拠収集"],
          comment: "調査規則とフロー",
          content: "事件は厳格な論理に従う：まず現場を封鎖して証拠を保全し、次に「時間軸—動機—手法—不在」の4軸から検証する。一般的なブレイクポイントには：繊維/指紋/水たまりの高さ差、設置痕跡、気象/停電/騒音などの外部変数と監視盲区の組み合わせ手法が含まれる。",
          constant: false,
          selective: true,
          selective_logic: 0,
          order: 100,
          position: 0,
          probability: 100,
          match_character_description: true,
          match_character_personality: false,
          match_scenario: true,
          match_creator_notes: false
        }
      ]
    }
  }
};

// Advanced keyword matching function that mimics SillyTavern's approach
function findRelevantEntries(userMessage, characterBook, contextManager) {
  const entries = characterBook.character_book.entries;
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
      if (userMessage.includes(key) || contextManager.isKeywordInContext(key)) {
        primaryMatch = true;
        relevantEntries.push({ entry, matchType: 'primary' });
        break;
      }
    }
    
    // Check secondary keywords if no primary match
    if (!primaryMatch) {
      for (const key of entry.keysecondary) {
        if (userMessage.includes(key) || contextManager.isKeywordInContext(key)) {
          relevantEntries.push({ entry, matchType: 'secondary' });
          break;
        }
      }
    }
  }
  
  return relevantEntries;
}

// Generate response based on character data with more sophisticated logic
function generateResponse(userMessage, character, contextManager) {
  // Find relevant character book entries
  const relevantEntries = findRelevantEntries(userMessage, character, contextManager);
  
  // Get recent context
  const recentContext = contextManager.getRecentContext();
  
  // Simple response logic - in a real implementation, this would use an AI model
  if (relevantEntries.length > 0) {
    // Use information from the character book
    const { entry, matchType } = relevantEntries[0];
    const keyUsed = matchType === 'primary' ? entry.key[0] : entry.keysecondary[0];
    
    // Different responses based on match type
    if (matchType === 'primary') {
      return `（推了推目鏡、神情が厳しくなる）${keyUsed}に関しては、重要な状況を知っています：${entry.content} 真相はいつも一つしかありません！`;
    } else {
      return `（考え片刻）${keyUsed}について思い出すことがあります：${entry.content} これが解明の鍵となるかもしれません。`;
    }
  } else {
    // Default responses based on personality and context
    const responses = [
      "真相はいつも一つしかありません！",
      "この事件は興味深いですね...",
      "あなたが気付いた詳細は重要ですが、まだ足りません。",
      "私が推論してみます...",
      "見た目だけで判断するのは危険です。",
      "（目を細める）この事件の背後にはもっと大きな陰謀があるかもしれません...",
      "（自信に微笑む）私の推論によれば、犯人は...",
      "（拡大鏡を取り出す）現場をよく見てみますね。"
    ];
    
    // Context-aware responses
    if (recentContext.includes("案件") || recentContext.includes("推論")) {
      return "（線索を整理）現状から、さらに証拠を必要とします。" + 
             responses[Math.floor(Math.random() * responses.length)];
    }
    
    return responses[Math.floor(Math.random() * responses.length)];
  }
}

// Handle socket connections
io.on('connection', (socket) => {
  console.log('A user connected');
  
  // Send list of available characters
  socket.emit('charactersList', characterManager.getAllCharacters());
  
  // Create a context manager and LLM service for this session
  const contextManager = new ContextManager(
    characterManager.getCharacter('conan').character_book.scan_depth,
    characterManager.getCharacter('conan').character_book.token_budget
  );
  
  const llmService = new LLMService();
  
  // Current character and conversation (default to Conan)
  let currentCharacter = characterManager.getCharacter('conan');
  let currentConversation = null;
  
  // Send first message when user connects
  const firstMessage = currentCharacter.first_mes;
  socket.emit('message', {
    text: firstMessage,
    sender: 'character'
  });
  
  // Add first message to context
  contextManager.addMessage(firstMessage, 'character');
  
  // Send character information and ALL conversations (not just for default character)
  const allConversations = conversationManager.getAllConversations();
  socket.emit('characterSelected', {
    character: currentCharacter,
    conversations: allConversations
  });
  
  // Handle character selection
  socket.on('selectCharacter', async (data) => {
    const character = characterManager.getCharacter(data.characterId);
    if (character) {
      currentCharacter = character;
      
      // Reset context manager with new character's settings
      contextManager.clearHistory();
      
      // Send new first message
      const firstMessage = currentCharacter.first_mes;
      socket.emit('message', {
        text: firstMessage,
        sender: 'character'
      });
      
      // Add first message to context
      contextManager.addMessage(firstMessage, 'character');
      
      // Get ALL conversations (not just for this character)
      const allConversations = conversationManager.getAllConversations();
      
      socket.emit('characterSelected', {
        character: currentCharacter,
        conversations: allConversations
      });
    } else {
      socket.emit('error', {
        message: `Character with id ${data.characterId} not found`
      });
    }
  });
  
  // Handle conversation selection
  socket.on('selectConversation', async (data) => {
    const conversation = conversationManager.getConversation(data.conversationId);
    if (conversation) {
      currentConversation = conversation;
      
      // Update current character to match the conversation's character
      const conversationCharacter = characterManager.getCharacter(conversation.characterId);
      if (conversationCharacter) {
        currentCharacter = conversationCharacter;
        
        // Send character information to update client display
        socket.emit('characterSelected', {
          character: currentCharacter,
          conversations: conversationManager.getAllConversations()
        });
      }
      
      // Clear context and load conversation history
      contextManager.clearHistory();
      
      // Add messages to context
      conversation.messages.forEach(msg => {
        contextManager.addMessage(msg.text, msg.sender);
      });
      
      // Send conversation messages to client
      socket.emit('conversationSelected', {
        conversation: conversation
      });
    } else {
      socket.emit('error', {
        message: `Conversation with id ${data.conversationId} not found`
      });
    }
  });
  
  // Handle creating a new conversation
  socket.on('createConversation', async (data) => {
    try {
      const conversation = await conversationManager.createConversation(
        data.characterId, 
        data.title
      );
      
      currentConversation = conversation;
      
      // Clear context for new conversation
      contextManager.clearHistory();
      
      // Send confirmation to client
      socket.emit('conversationCreated', {
        conversation: conversation
      });
    } catch (error) {
      socket.emit('error', {
        message: `Error creating conversation: ${error.message}`
      });
    }
  });
  
  // Handle incoming messages
  socket.on('message', async (data) => {
    console.log('Received message:', data.text);
    
    // Add user message to context
    contextManager.addMessage(data.text, 'user');
    
    // Add user message to conversation if one is active
    if (currentConversation) {
      await conversationManager.addMessageToConversation(currentConversation.id, {
        text: data.text,
        sender: 'user'
      });
    }
    
    // Echo the user's message back to them
    socket.emit('message', {
      text: data.text,
      sender: 'user'
    });
    
    // Generate and send character response using LLM
    try {
      const response = await llmService.generateResponse(
        currentCharacter, 
        contextManager
      );
      
      // Add character response to context
      contextManager.addMessage(response, 'character');
      
      // Add character response to conversation if one is active
      if (currentConversation) {
        await conversationManager.addMessageToConversation(currentConversation.id, {
          text: response,
          sender: 'character'
        });
      }
      
      socket.emit('message', {
        text: response,
        sender: 'character'
      });
    } catch (error) {
      console.error('Error generating response:', error);
      
      // Fallback to original response generation if LLM fails
      const fallbackResponse = generateResponse(data.text, currentCharacter, contextManager);
      
      // Add character response to context
      contextManager.addMessage(fallbackResponse, 'character');
      
      // Add character response to conversation if one is active
      if (currentConversation) {
        await conversationManager.addMessageToConversation(currentConversation.id, {
          text: fallbackResponse,
          sender: 'character'
        });
      }
      
      socket.emit('message', {
        text: fallbackResponse,
        sender: 'character'
      });
    }
  });
  
  // Handle provider change requests
  socket.on('setProvider', (data) => {
    try {
      llmService.setDefaultProvider(data.provider);
      socket.emit('providerChanged', {
        provider: data.provider,
        message: `Successfully switched to ${data.provider} API`
      });
    } catch (error) {
      socket.emit('error', {
        message: error.message
      });
    }
  });
  
  // Handle provider list requests
  socket.on('getProviders', () => {
    const providers = llmService.getAvailableProviders();
    const currentProvider = llmService.getDefaultProvider();
    
    socket.emit('providersList', {
      providers: providers,
      currentProvider: currentProvider
    });
  });
  
  // Handle characters list requests
  socket.on('getCharacters', () => {
    socket.emit('charactersList', characterManager.getAllCharacters());
  });
  
  socket.on('disconnect', () => {
    console.log('A user disconnected');
  });
});

// Add AI-assisted character generation endpoint
app.post('/api/characters/generate', async (req, res) => {
  try {
    const { characterName } = req.body;
    
    if (!characterName) {
      return res.status(400).json({ error: 'Character name is required' });
    }
    
    // Use LLM to generate character details
    const generatedCharacter = await generateCharacterWithAI(characterName);
    
    // Validate that the generated character is valid JSON
    try {
      JSON.stringify(generatedCharacter);
    } catch (jsonError) {
      console.error('Generated character is not valid JSON:', jsonError);
      // Return a basic character structure if JSON validation fails
      const fallbackCharacter = createBasicCharacter(characterName, 'JSON validation failed');
      return res.json(fallbackCharacter);
    }
    
    res.json(generatedCharacter);
  } catch (error) {
    console.error('Error generating character:', error);
    // Return a basic character structure if AI generation fails
    const fallbackCharacter = createBasicCharacter(characterName, error.message);
    res.status(500).json(fallbackCharacter);
  }
});

const PORT = process.env.PORT || 3002;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Function to detect the language of a text
function detectLanguage(text) {
  // Check if the text contains Chinese characters
  if (/[\u4e00-\u9fa5]/.test(text)) {
    return 'chinese';
  }
  // Check if the text contains Japanese characters
  else if (/[\u3040-\u309f\u30a0-\u30ff]/.test(text)) {
    return 'japanese';
  }
  // Check if the text contains Korean characters
  else if (/[\uac00-\ud7af]/.test(text)) {
    return 'korean';
  }
  // Default to English for other cases (including Latin-based scripts)
  else {
    return 'english';
  }
}

// Function to get language-specific instructions
function getLanguageInstruction(language) {
  switch (language) {
    case 'chinese':
      return 'IMPORTANT: Please generate ALL character information in Chinese (Simplified), including character description, personality traits, scenario, first message, tags, and creator notes. The character name should remain as provided.';
    case 'japanese':
      return 'IMPORTANT: Please generate ALL character information in Japanese, including character description, personality traits, scenario, first message, tags, and creator notes. The character name should remain as provided.';
    case 'korean':
      return 'IMPORTANT: Please generate ALL character information in Korean, including character description, personality traits, scenario, first message, tags, and creator notes. The character name should remain as provided.';
    default: // english
      return 'IMPORTANT: Please generate ALL character information in English, including character description, personality traits, scenario, first message, tags, and creator notes. The character name should remain as provided.';
  }
}

// Function to generate character using AI with web search
async function generateCharacterWithAI(characterName) {
  try {
    console.log(`Generating character with AI for: ${characterName}`);
    
    // First, search for information about this character
    const searchResults = await webSearchService.searchCharacterInfo(characterName);
    console.log('Search results:', searchResults);
    
    // Analyze user intent for this character
    const intentAnalysis = await webSearchService.analyzeCharacterIntent(characterName);
    console.log('Intent analysis:', intentAnalysis);
    
    // Check if we have Wikipedia information
    if (intentAnalysis.sourceInfo && intentAnalysis.sourceInfo.source === 'Wikipedia') {
      // Use Wikipedia content directly without AI secondary creation
      console.log('Using Wikipedia content directly for character creation');
      return createCharacterFromWikipedia(intentAnalysis.sourceInfo, characterName);
    }
    
    // If no Wikipedia information, fall back to AI generation
    console.log('No Wikipedia information found, using AI generation');
    
    // Determine the appropriate language instruction based on the character name
    const language = detectLanguage(characterName);
    let languageInstruction = '';
    
    switch (language) {
      case 'chinese':
        languageInstruction = 'IMPORTANT: ALL text in your response MUST be in Chinese. This includes Character Description, Personality Traits, Scenario, First Message, Tags, Creator Notes, and all Knowledge Base Entries.';
        break;
      case 'japanese':
        languageInstruction = 'IMPORTANT: ALL text in your response MUST be in Japanese. This includes Character Description, Personality Traits, Scenario, First Message, Tags, Creator Notes, and all Knowledge Base Entries.';
        break;
      case 'korean':
        languageInstruction = 'IMPORTANT: ALL text in your response MUST be in Korean. This includes Character Description, Personality Traits, Scenario, First Message, Tags, Creator Notes, and all Knowledge Base Entries.';
        break;
      default:
        languageInstruction = 'IMPORTANT: ALL text in your response MUST be in English. This includes Character Description, Personality Traits, Scenario, First Message, Tags, Creator Notes, and all Knowledge Base Entries.';
    }
    
    // Create a prompt for the LLM to generate a character based on the search results
    const prompt = `Based on the following information, create a detailed character profile for a fictional character named "${characterName}":
    
    Search Results:
    ${searchResults.length > 0 ? searchResults.map(result => 
      `${result.title}: ${result.description}`).join('\n') : 'No specific information found.'}
    
    Based on this analysis:
    ${intentAnalysis.isKnownCharacter ? 
      `This appears to be a known character from existing media (confidence: ${intentAnalysis.confidence}%). 
       Create a fictional character inspired by but not identical to this existing character. 
       Focus on capturing the essence and key traits while making it distinct.` : 
      `This appears to be an original character request. Create a completely new fictional character with this name.`}
    
    ${languageInstruction}
    
    VERY IMPORTANT: ALL text in your response MUST be in the specified language. This includes:
    - Character Description
    - Personality Traits
    - Scenario
    - First Message
    - Tags
    - Creator Notes
    
    ALSO, create a comprehensive knowledge base with detailed entries that capture important aspects of this character.
    The number of entries should be based on the available information - create as many entries as needed to fully represent the character.
    Each entry should include:
    - A unique topic or aspect of the character
    - Keywords that would trigger this entry
    - Detailed content about this aspect of the character
    
    Provide the following information in a clear, structured way:
    
    Character Description: [A detailed physical and background description in the specified language]
    Personality Traits: [3-5 key personality traits separated by commas in the specified language]
    Scenario: [A vivid scenario where this character typically operates in the specified language]
    First Message: [An engaging first message this character would say in the specified language]
    Tags: [3-5 relevant tags separated by commas in the specified language]
    Creator Notes: [Additional notes about this character's quirks or special traits in the specified language]
    
    Knowledge Base Entries:
    [Create as many entries as needed based on the character information. Each entry should have a Topic, Keywords, and Content]`;
    
    console.log('Sending prompt to LLM:', prompt); // Log the prompt for debugging
    
    // Create a temporary character object for the LLM service
    const tempCharacter = {
      name: "Character Generator",
      description: "AI assistant for generating character profiles",
      personality: "Helpful, creative, detailed",
      first_mes: "I can help you create detailed character profiles."
    };
    
    // Create a simple context manager for this operation
    const contextManager = {
      getHistory: () => [{ sender: 'user', text: prompt }],
      addMessage: () => {},
      clearHistory: () => {}
    };
    
    // Generate response using the LLM service
    const response = await llmService.generateResponse(tempCharacter, contextManager);
    
    console.log('LLM Response:', response); // Log the actual response for debugging
    
    // Parse the LLM response to extract character details
    const characterDetails = parseCharacterDetails(response, characterName);
    
    console.log('Parsed Character Details:', JSON.stringify(characterDetails, null, 2)); // Log parsed details
    
    // If we have Wikipedia sections, use them to create additional knowledge base entries
    if (intentAnalysis.sourceInfo && intentAnalysis.sourceInfo.sections && intentAnalysis.sourceInfo.sections.length > 0) {
      console.log(`Creating knowledge base entries from ${intentAnalysis.sourceInfo.sections.length} Wikipedia sections`);
      
      // Add Wikipedia sections as knowledge base entries
      intentAnalysis.sourceInfo.sections.forEach((section, index) => {
        // Skip sections that are too short or are navigation sections
        if (section.content && section.content.length > 50 && 
            !section.title.includes('Navigation') && 
            !section.title.includes('Jump to') &&
            !section.title.includes('See also') &&
            !section.title.includes('References') &&
            !section.title.includes('External links')) {
          
          // Create keywords from the section title
          const keywords = section.title.split(/\s+/).slice(0, 5);
          
          characterDetails.knowledgeBaseEntries.push({
            topic: section.title,
            keywords: keywords,
            content: section.content
          });
        }
      });
    }
    
    // Detect the language for character book entries
    const charLanguage = detectLanguage(characterName);
    
    // Create language-appropriate character book entry labels
    let aboutMeKey, personalityKey, basicInfoComment, personalityComment;
    
    switch (charLanguage) {
      case 'chinese':
        aboutMeKey = "关于我";
        personalityKey = "个性";
        basicInfoComment = "角色的基本情報";
        personalityComment = "个性特征と行為模式";
        break;
      case 'japanese':
        aboutMeKey = "私について";
        personalityKey = "性格";
        basicInfoComment = "キャラクターの基本情報";
        personalityComment = "性格特性と行動パターン";
        break;
      case 'korean':
        aboutMeKey = "나에 대해";
        personalityKey = "성격";
        basicInfoComment = "캐릭터의 기본 정보";
        personalityComment = "성격 특성과 행동 패턴";
        break;
      default: // english
        aboutMeKey = "about me";
        personalityKey = "personality";
        basicInfoComment = "Basic biographical information";
        personalityComment = "Personality traits and behavioral patterns";
    }
    
    // Create character book entries
    const characterBookEntries = [];
    
    // Add the basic "about me" entry
    characterBookEntries.push({
      uid: 1,
      key: [characterDetails.name, aboutMeKey, 
            charLanguage === 'chinese' ? "你是谁" : 
            charLanguage === 'japanese' ? "あなたは誰" : 
            charLanguage === 'korean' ? "당신은 누구" : 
            "who are you"],
      keysecondary: charLanguage === 'chinese' ? ["背景", "历史"] : 
                    charLanguage === 'japanese' ? ["背景", "歴史"] : 
                    charLanguage === 'korean' ? ["배경", "역사"] : 
                    ["background", "history"],
      comment: basicInfoComment,
      content: characterDetails.description,
      constant: false,
      selective: true,
      selective_logic: 0,
      order: 100,
      position: 0,
      probability: 100,
      match_character_description: true,
      match_character_personality: false,
      match_scenario: true,
      match_creator_notes: false
    });
    
    // Add the personality entry
    characterBookEntries.push({
      uid: 2,
      key: [personalityKey, 
            charLanguage === 'chinese' ? "特征" : 
            charLanguage === 'japanese' ? "特徴" : 
            charLanguage === 'korean' ? "특징" : 
            "traits"],
      keysecondary: charLanguage === 'chinese' ? ["行動", "態度"] : 
                    charLanguage === 'japanese' ? ["行動", "態度"] : 
                    charLanguage === 'korean' ? ["행동", "태도"] : 
                    ["behavior", "attitude"],
      comment: personalityComment,
      content: charLanguage === 'chinese' ? `角色${characterDetails.name}的关键个性特征：${characterDetails.personality}` : 
               charLanguage === 'japanese' ? `キャラクター${characterDetails.name}の主要な性格特性：${characterDetails.personality}` : 
               charLanguage === 'korean' ? `캐릭터${characterDetails.name}의 핵심 성격 특성：${characterDetails.personality}` : 
               `Key personality traits of ${characterDetails.name}: ${characterDetails.personality}`,
      constant: false,
      selective: true,
      selective_logic: 0,
      order: 90,
      position: 0,
      probability: 90,
      match_character_description: false,
      match_character_personality: true,
      match_scenario: false,
      match_creator_notes: false
    });
    
    // Add the parsed knowledge base entries
    if (characterDetails.knowledgeBaseEntries && characterDetails.knowledgeBaseEntries.length > 0) {
      // No longer limit the number of entries - use all available entries
      for (let index = 0; index < characterDetails.knowledgeBaseEntries.length; index++) {
        const entry = characterDetails.knowledgeBaseEntries[index];
        // Ensure we have enough keywords to split between primary and secondary
        // If we don't have enough keywords, put them all in primary and leave secondary empty
        const primaryKeys = entry.keywords.slice(0, 3);
        const secondaryKeys = entry.keywords.length > 3 ? entry.keywords.slice(3, 6) : [];
        
        characterBookEntries.push({
          uid: index + 3, // Start from 3 since we already have 2 entries
          key: primaryKeys,
          keysecondary: secondaryKeys,
          comment: entry.topic,
          content: entry.content,
          constant: false,
          selective: true,
          selective_logic: 0,
          order: 80 - (index % 10) * 5, // Decreasing order values, but cycle every 10 entries
          position: 0,
          probability: Math.max(70, 100 - (index % 10) * 5), // Decreasing probability values, minimum 70, cycle every 10 entries
          match_character_description: false,
          match_character_personality: false,
          match_scenario: true,
          match_creator_notes: false
        });
      }
    }
    
    // Create a complete character object with proper structure
    const generatedCharacter = {
      name: characterDetails.name,
      description: characterDetails.description,
      personality: characterDetails.personality,
      scenario: characterDetails.scenario,
      first_mes: characterDetails.firstMessage,
      creator: charLanguage === 'chinese' ? "AI生成" : 
               charLanguage === 'japanese' ? "AI生成" : 
               charLanguage === 'korean' ? "AI 생성" : 
               "AI Generated with Web Search",
      tags: characterDetails.tags,
      character_version: "1.0",
      system_prompt: "",
      post_history_instructions: "",
      creator_notes: characterDetails.creatorNotes,
      mes_example: `<START>\nuser: Hello\nchar: ${characterDetails.firstMessage}\n\n<START>\nuser: Tell me about yourself\nchar: ${characterDetails.description}`,
      alternate_greetings: [
        charLanguage === 'chinese' ? `你好！我是${characterDetails.name}。` : 
        charLanguage === 'japanese' ? `こんにちは！私は${characterDetails.name}です。` : 
        charLanguage === 'korean' ? `안녕하세요！ 저는 ${characterDetails.name}입니다。` : 
        `Hi, I'm ${characterDetails.name}.`,
        charLanguage === 'chinese' ? `嗨！私は${characterDetails.name}。` : 
        charLanguage === 'japanese' ? `やあ！${characterDetails.name}だよ。` : 
        charLanguage === 'korean' ? `안녕! ${characterDetails.name}야。` : 
        `Hello there! I'm ${characterDetails.name}.`,
        charLanguage === 'chinese' ? `来自${characterDetails.name}の问候！` : 
        charLanguage === 'japanese' ? `${characterDetails.name}からの挨拶！` : 
        charLanguage === 'korean' ? `${characterDetails.name}로부터의 인사！` : 
        `Greetings from ${characterDetails.name}!`
      ],
      character_book: {
        name: charLanguage === 'chinese' ? `${characterDetails.name}的知识库` : 
             charLanguage === 'japanese' ? `${characterDetails.name}の知識ベース` : 
             charLanguage === 'korean' ? `${characterDetails.name}의 지식 베이스` : 
             `${characterDetails.name}'s Knowledge Base`,
        description: charLanguage === 'chinese' ? `包含${characterDetails.name}相关信息的知识庫` : 
                     charLanguage === 'japanese' ? `${characterDetails.name}に関する情報を含む知識ベース` : 
                     charLanguage === 'korean' ? `${characterDetails.name}에 관한 정보를 포함하는 지식 베이스` : 
                     `Knowledge base containing information about ${characterDetails.name}`,
        scan_depth: 4,
        token_budget: 500,
        recursive_scanning: false,
        entries: characterBookEntries
      },
      extensions: {
        talkativeness: 0.7,
        depth_prompt: {
          "prompt": "",
          "depth": 4,
          "role": "system"
        }
      }
    };
    
    // Generate ID
    generatedCharacter.id = characterManager.generateCharacterId(generatedCharacter.name);
    
    return generatedCharacter;
  } catch (error) {
    console.error('Error in generateCharacterWithAI:', error);
    // Return a basic character structure if AI generation fails
    return createBasicCharacter(characterName);
  }
}

// Function to create a character directly from Wikipedia content
function createCharacterFromWikipedia(wikipediaInfo, characterName) {
  console.log('Creating character from Wikipedia info:', wikipediaInfo);
  
  // Detect the language of the character name
  const language = detectLanguage(characterName);
  
  // Create language-appropriate content
  let description, firstMessage, creatorNotes, mesExample, alternateGreetings, bookName, bookDescription;
  
  switch (language) {
    case 'chinese':
      description = wikipediaInfo.description || `一个名叫${characterName}的角色`;
      firstMessage = `你好！我是${characterName}。`;
      creatorNotes = `根据维基百科内容创建：${wikipediaInfo.title}`;
      mesExample = `<START>\nuser: 你好！\nchar: 你好！我是${characterName}。`;
      alternateGreetings = [`你好！我是${characterName}。`, `嗨！我是${characterName}。`, `来自${characterName}的问候！`];
      bookName = `${characterName}的知识库`;
      bookDescription = `包含${characterName}相关信息的知识庫`;
      break;
    case 'japanese':
      description = aiResponse || `${characterName}という名前のキャラクター`;
      firstMessage = `こんにちは！私は${characterName}です。はじめまして！何について話したいですか？`;
      creatorNotes = aiResponse ? `AIレスポンスから生成：${aiResponse.substring(0, 100)}...` : `${characterName}の基本キャラクターテンプレート`;
      mesExample = `<START>\\nuser: こんにちは！\\nchar: こんにちは！私は${characterName}です。はじめまして！\\n\\n<START>\\nuser: お元気ですか？\\nchar: はい、元気です。ご心配いただいて서感さします！`;
      alternateGreetings = [`こんにちは！${characterName}です。`, `やあ！${characterName}だよ。`, `${characterName}からの挨拶！`];
      bookDescription = `${characterName}に関する情報を含む知識ベース`;
      content1 = aiResponse || `${characterName}に関する情報`;
      content2 = `${characterName}の主要な性格特性、これらは他の人との関わり方に影響を与える`;
      break;
    case 'korean':
      description = wikipediaInfo.description || `${characterName}라는 이름의 캐릭터`;
      firstMessage = `안녕하세요！ 저는 ${characterName}입니다.`;
      creatorNotes = `위키백과 내용으로 생성：${wikipediaInfo.title}`;
      mesExample = `<START>\nuser: 안녕하세요！\nchar: 안녕하세요！ 저는 ${characterName}입니다。`;
      alternateGreetings = [`안녕하세요！ ${characterName}입니다。`, `안녕! ${characterName}야。`, `${characterName}로부터의 인사！`];
      bookName = `${characterName}의 지식 베이스`;
      bookDescription = `${characterName}에 관한 정보를 포함하는 지식 베이스`;
      break;
    default: // english
      description = wikipediaInfo.description || `A character named ${characterName}`;
      firstMessage = `Hello! I'm ${characterName}.`;
      creatorNotes = `Created from Wikipedia content: ${wikipediaInfo.title}`;
      mesExample = `<START>\nuser: Hello!\nchar: Hello! I'm ${characterName}.`;
      alternateGreetings = [`Hi! I'm ${characterName}.`, `Hello there! I'm ${characterName}.`, `Greetings from ${characterName}!`];
      bookName = `${characterName}'s Knowledge Base`;
      bookDescription = `Knowledge base containing information about ${characterName}`;
  }
  
  // Create character book entries from Wikipedia sections
  const characterBookEntries = [];
  
  // Add the basic "about me" entry
  characterBookEntries.push({
    uid: 1,
    key: [characterName, 
          language === 'chinese' ? "关于我" : 
          language === 'japanese' ? "私について" : 
          language === 'korean' ? "나에 대해" : 
          "about me"],
    keysecondary: [],
    comment: language === 'chinese' ? "角色的基本情報" : 
             language === 'japanese' ? "キャラクターの基本情報" : 
             language === 'korean' ? "캐릭터의 기본 정보" : 
             "Basic information about the character",
    content: description,
    constant: false,
    selective: true,
    selective_logic: 0,
    order: 100,
    position: 0,
    probability: 100,
    match_character_description: true,
    match_character_personality: false,
    match_scenario: true,
    match_creator_notes: false
  });
  
  // Add entries from Wikipedia sections
  if (wikipediaInfo.sections && wikipediaInfo.sections.length > 0) {
    wikipediaInfo.sections.forEach((section, index) => {
      // Skip sections that are too short or are navigation sections
      if (section.content && section.content.length > 50 && 
          !section.title.includes('Navigation') && 
          !section.title.includes('Jump to') &&
          !section.title.includes('See also') &&
          !section.title.includes('References') &&
          !section.title.includes('External links')) {
        
        // Create keywords from the section title
        const keywords = section.title.split(/\s+/).slice(0, 5);
        
        // Ensure we have enough keywords to split between primary and secondary
        // If we don't have enough keywords, put them all in primary and leave secondary empty
        const primaryKeys = keywords.slice(0, 3);
        const secondaryKeys = keywords.length > 3 ? keywords.slice(3, 6) : [];
        
        characterBookEntries.push({
          uid: index + 2,
          key: primaryKeys,
          keysecondary: secondaryKeys,
          comment: section.title,
          content: section.content,
          constant: false,
          selective: true,
          selective_logic: 0,
          order: 90 - (index % 10) * 5,
          position: 0,
          probability: Math.max(70, 100 - (index % 10) * 5),
          match_character_description: false,
          match_character_personality: false,
          match_scenario: true,
          match_creator_notes: false
        });
      }
    });
  }
  
  // Create the character object
  const character = {
    id: characterManager.generateCharacterId(characterName),
    name: characterName,
    description: description,
    personality: language === 'chinese' ? "根据维基百科内容创建" : 
                language === 'japanese' ? "ウィキペディアの内容に基づく" : 
                language === 'korean' ? "위키백과 내용 기반" : 
                "Based on Wikipedia content",
    scenario: language === 'chinese' ? "根据维基pedia条目创建的场景" : 
              language === 'japanese' ? "ウィキペディアの記事に基づくシナリオ" : 
              language === 'korean' ? "위키백과 항목에 기반한 시나리오" : 
              "Scenario based on Wikipedia entry",
    first_mes: firstMessage,
    creator: language === 'chinese' ? "维基百科创建" : 
             language === 'japanese' ? "ウィキペディアから作成" : 
             language === 'korean' ? "위키백과에서 생성" : 
             "Created from Wikipedia",
    tags: [language === 'chinese' ? "维基百科" : 
           language === 'japanese' ? "ウィキペディア" : 
           language === 'korean' ? "위키백과" : 
           "Wikipedia", characterName],
    character_version: "1.0",
    system_prompt: "",
    post_history_instructions: "",
    creator_notes: creatorNotes,
    mes_example: mesExample,
    alternate_greetings: alternateGreetings,
    character_book: {
      name: bookName,
      description: bookDescription,
      scan_depth: 4,
      token_budget: 500,
      recursive_scanning: false,
      entries: characterBookEntries
    },
    extensions: {
      talkativeness: 0.7,
      depth_prompt: {
        "prompt": "",
        "depth": 4,
        "role": "system"
      }
    }
  };
  
  return character;
}

// Function to parse character details from LLM response
function parseCharacterDetails(response, characterName) {
  // Detect the language of the character name to set appropriate defaults
  const language = detectLanguage(characterName);
  
  // Default values based on detected language
  let defaultDescription, defaultPersonality, defaultScenario, defaultFirstMessage, defaultTags, defaultCreatorNotes;
  
  switch (language) {
    case 'chinese':
      defaultDescription = `一个名叫${characterName}的角色`;
      defaultPersonality = "友好, 乐于助人, 引人入胜";
      defaultScenario = "一个典型的对话场景，他们已经准备好聊天了";
      defaultFirstMessage = `你好！我是${characterName}。很高兴认识你！你想聊什么？`;
      defaultTags = ["AI生成", "友好", characterName];
      defaultCreatorNotes = `为${characterName}创建的角色`;
      break;
    case 'japanese':
      defaultDescription = `${characterName}という名前のキャラクター`;
      defaultPersonality = "親しみやすい, 役に立つ, 魅力的";
      defaultScenario = "典型的な会話シーンで、チャットの準備ができている";
      defaultFirstMessage = `こんにちは！私は${characterName}です。はじめまして！何について話したいですか？`;
      defaultTags = ["AI生成", "親しみやすい", characterName];
      defaultCreatorNotes = `${characterName}のキャラクター`;
      break;
    case 'korean':
      defaultDescription = `${characterName}라는 이름의 캐릭터`;
      defaultPersonality = "친근한, 도움이 되는, 매력적인";
      defaultScenario = "전형적인 대화 장면, 채팅 준비 완료";
      defaultFirstMessage = `안녕하세요! 저는 ${characterName}입니다. 만나서 반갑습니다! 무엇에 대해 이야기하고 싶으신가요?`;
      defaultTags = ["AI 생성", "친근한", characterName];
      defaultCreatorNotes = `${characterName}를 위한 캐릭터`;
      break;
    default: // english
      defaultDescription = `A character named ${characterName}`;
      defaultPersonality = "Friendly, helpful, engaging";
      defaultScenario = "A typical conversation setting where they're ready to chat";
      defaultFirstMessage = `Hello! I'm ${characterName}. It's nice to meet you! What would you like to talk about?`;
      defaultTags = ["AI Generated", "Friendly", characterName];
      defaultCreatorNotes = `Character created for ${characterName}`;
  }
  
  const details = {
    name: characterName,
    description: defaultDescription,
    personality: defaultPersonality,
    scenario: defaultScenario,
    firstMessage: defaultFirstMessage,
    tags: defaultTags,
    creatorNotes: defaultCreatorNotes,
    knowledgeBaseEntries: [] // Add this to store knowledge base entries
  };
  
  try {
    // Extract information using more flexible regex patterns for different languages
    // Character Description
    const descriptionPatterns = [
      /Character Description:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|Personality Traits|Scenario|First Message|Tags|Creator Notes|Knowledge Base Entries).)*)/is,
      /角色描述:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|性格特点|シーン|首条メッセージ|タグ|创作者说明|知識库条目).)*)/is,
      /キャラクターの説明:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|性格特性|シナリオ|最初のメッセージ|タグ|作成者メモ|知識ベースエントリ).)*)/is,
      /캐릭터 설명:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|성격 특성|시나리오|첫 메시지|태그|제작자 노트|지식 베이스 항목).)*)/is,
      /([^.!?]*\b(?:is a|was a|works as|lives as|是一个|は|です|という|라는)\b[^.!?]*[.!?])/i
    ];
    
    for (const pattern of descriptionPatterns) {
      const match = response.match(pattern);
      if (match && match[1]) {
        const cleanText = match[1].replace(/\*+/g, '').trim();
        if (cleanText && cleanText.length > 10) {
          details.description = cleanText;
          break;
        }
      }
    }
    
    // Personality Traits
    const personalityPatterns = [
      /Personality Traits:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|Character Description|Scenario|First Message|Tags|Creator Notes|Knowledge Base Entries).)*)/is,
      /Personality:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|Character Description|Scenario|First Message|Tags|Creator Notes|Knowledge Base Entries).)*)/is,
      /性格特点:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|角色描述|シーン|首条メッセージ|タグ|创作者说明|知識库条目).)*)/is,
      /性格特性:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|キャラクターの説明|シナリオ|最初のメッセージ|タグ|作成者メモ|知識ベースエントリ).)*)/is,
      /성격 특성:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|캐릭터 설명|시나리오|첫 메시지|태그|제작자 노트|지식 베이스 항목).)*)/is,
      /(个性特征|성격 특성|성격 특성|Personality traits):?\s*\*?\s*((?:(?!\n\n|\n\*{2}|Character Description|Scenario|First Message|Tags|Creator Notes|Knowledge Base Entries).)*)/is
    ];
    
    for (const pattern of personalityPatterns) {
      const match = response.match(pattern);
      if (match && (match[1] || match[2])) {
        const matchedText = match[1] || match[2];
        const cleanText = matchedText.replace(/\*+/g, '').trim();
        if (cleanText) {
          // Try to extract comma-separated traits
          const traits = cleanText.split(/,|\sand\s|\sor\s|，|、/).map(t => t.trim()).filter(t => t);
          if (traits.length >= 2) {
            details.personality = traits.slice(0, 5).join(', '); // Max 5 traits
            break;
          }
        }
      }
    }
    
    // Scenario
    const scenarioPatterns = [
      /Scenario:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|Character Description|Personality Traits|First Message|Tags|Creator Notes|Knowledge Base Entries).)*)/is,
      /シーン:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|角色描述|性格特点|首条メッセージ|タグ|创作者说明|知識庫条目).)*)/is,
      /シナリオ:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|キャラクターの説明|性格特性|最初のメッセージ|タグ|作成者メモ|知識ベースエントリ).)*)/is,
      /시나리오:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|캐릭터 설명|성격 특성|첫 메시지|태그|제작자 노트|지식 베이스 항목).)*)/is,
      /(シーン|シナリオ|시나리오|Scenario):?\s*\*?\s*((?:(?!\n\n|\n\*{2}|Character Description|Personality Traits|First Message|Tags|Creator Notes|Knowledge Base Entries).)*)/is
    ];
    
    for (const pattern of scenarioPatterns) {
      const match = response.match(pattern);
      if (match && (match[1] || match[2])) {
        const matchedText = match[1] || match[2];
        const cleanText = matchedText.replace(/\*+/g, '').trim();
        if (cleanText && cleanText.length > 10) {
          details.scenario = cleanText;
          break;
        }
      }
    }
    
    // First Message
    const firstMessagePatterns = [
      /First Message:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|Character Description|Personality Traits|Scenario|Tags|Creator Notes|Knowledge Base Entries).)*)/is,
      /首条メッセージ:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|角色描述|性格特点|シーン|タグ|创作者说明|知識库条目).)*)/is,
      /最初のメッセージ:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|キャラクターの説明|性格特性|シナリオ|最初のメッセージ|タグ|作成者メモ|知識ベースエントリ).)*)/is,
      /첫 메시지:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|캐릭터 설명|성격 특성|시나리오|첫 메시지|태그|제작자 노트|지식 베이스 항목).)*)/is,
      /(初始消息|最初의 메시지|첫 메시지|First message):?\s*\*?\s*((?:(?!\n\n|\n\*{2}|Character Description|Personality Traits|Scenario|Tags|Creator Notes|Knowledge Base Entries).)*)/is,
      /said.*["'](.+?)["']/i,
      /["'](.+?)["']\s*(?:\n|$)/i
    ];
    
    for (const pattern of firstMessagePatterns) {
      const match = response.match(pattern);
      if (match && (match[1] || match[2])) {
        const matchedText = match[1] || match[2];
        const cleanText = matchedText.replace(/\*+/g, '').trim();
        if (cleanText && cleanText.length > 5) {
          details.firstMessage = cleanText;
          break;
        }
      }
    }
    
    // Tags
    const tagsPatterns = [
      /Tags:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|Character Description|Personality Traits|Scenario|First Message|Creator Notes|Knowledge Base Entries).)*)/is,
      /标签:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|角色描述|性格特点|シーン|首条メッセージ|创作者说明|知識庫条目).)*)/is,
      /タグ:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|キャラクターの説明|性格特性|シナリオ|最初のメッセージ|タグ|作成者メモ|知識ベースエントリ).)*)/is,
      /태그:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|캐릭터 설명|성격 특성|시나리오|첫 메시지|태그|제작자 노트|지식 베이스 항목).)*)/is,
      /(标签|タグ|태그|Tags):?\s*\*?\s*((?:(?!\n\n|\n\*{2}|Character Description|Personality Traits|Scenario|First Message|Tags|Knowledge Base Entries).)*)/is
    ];
    
    for (const pattern of tagsPatterns) {
      const match = response.match(pattern);
      if (match && (match[1] || match[2])) {
        const matchedText = match[1] || match[2];
        const cleanText = matchedText.replace(/\*+/g, '').trim();
        if (cleanText) {
          const tags = cleanText.split(/,|\sand\s|\sor\s|，|、/).map(t => t.trim()).filter(t => t);
          if (tags.length >= 1) {
            details.tags = tags.slice(0, 5).map(tag => {
              // Capitalize first letter for English, keep as-is for other languages
              if (language === 'english') {
                return tag.charAt(0).toUpperCase() + tag.slice(1).toLowerCase();
              }
              return tag;
            });
            break;
          }
        }
      }
    }
    
    // Creator Notes
    const creatorNotesPatterns = [
      /Creator Notes:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|Character Description|Personality Traits|Scenario|First Message|Tags|Knowledge Base Entries).)*)/is,
      /创作者说明:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|角色描述|性格特点|シーン|首条メッセージ|태그|識庫条目).)*)/is,
      /作成者メモ:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|キャラクターの説明|性格特性|シナリオ|最初のメッセージ|タグ|知識ベースエントリ).)*)/is,
      /제작자 노트:?\s*\*?\s*((?:(?!\n\n|\n\*{2}|캐릭터 설명|성격 특성|시나리오|첫 메시지|태그|제작자 노트|지식 베이스 항목).)*)/is,
      /(创建者备注|작성자메모|제작자 노트|Creator notes):?\s*\*?\s*((?:(?!\n\n|\n\*{2}|Character Description|Personality Traits|Scenario|First Message|Tags|Knowledge Base Entries).)*)/is
    ];
    
    for (const pattern of creatorNotesPatterns) {
      const match = response.match(pattern);
      if (match && (match[1] || match[2])) {
        const matchedText = match[1] || match[2];
        const cleanText = matchedText.replace(/\*+/g, '').trim();
        if (cleanText && cleanText.length > 5) {
          details.creatorNotes = cleanText;
          break;
        }
      }
    }
    
    // Knowledge Base Entries
    // Extract all knowledge base entries
    const entryPatterns = [
      /Entry \d+:\s*- Topic: (.+?)\s*- Keywords: (.+?)\s*- Content: (.+?)(?=\s*Entry \d+:|\s*$)/gis,
      /条目 \d+:\s*- 主题: (.+?)\s*- 关键词: (.+?)\s*- 内容: (.+?)(?=\s*条目 \d+:|\s*$)/gis,
      /エントリ \d+:\s*- トピック: (.+?)\s*- キーワード: (.+?)\s*- コンテンツ: (.+?)(?=\s*エントリ \d+:|\s*$)/gis,
      /항목 \d+:\s*- 주제: (.+?)\s*- 키워드: (.+?)\s*- 내용: (.+?)(?=\s*항목 \d+:|\s*$)/gis
    ];
    
    for (const pattern of entryPatterns) {
      const matches = response.matchAll(pattern);
      for (const match of matches) {
        if (match[1] && match[2] && match[3]) {
          const topic = match[1].replace(/\*+/g, '').trim();
          const keywords = match[2].split(/,|\s*、\s*/).map(k => k.trim()).filter(k => k);
          const content = match[3].replace(/\*+/g, '').trim();
          
          if (topic && keywords.length > 0 && content) {
            details.knowledgeBaseEntries.push({
              topic: topic,
              keywords: keywords,
              content: content
            });
          }
        }
      }
      
      // If we found entries, break out of the loop
      if (details.knowledgeBaseEntries.length > 0) {
        break;
      }
    }
    
    // If we didn't find structured entries, try to extract them in a more general way
    if (details.knowledgeBaseEntries.length === 0) {
      // Try to find sections that look like knowledge base entries
      const generalEntryPatterns = [
        /(?:Topic|主題|トピック|주제):\s*(.+?)\s*(?:Keywords|关键词|キーワード|키워드):\s*(.+?)\s*(?:Content|内容|コンテンツ|내용):\s*(.+?)(?=\s*(?:Topic|主題|トピック|주제):|\s*$)/gis,
        /(?:- Topic:|- 主제:|- トピック:|- 주제:)\s*(.+?)\s*(?:- Keywords:|- 关键词:|- キーワード:|- 키워드:)\s*(.+?)\s*(?:- Content:|- 内容:|- コンテンツ:|- 내용:)\s*(.+?)(?=\s*(?:- Topic:|- 主제:|- トピック:|- 주제:)|\s*$)/gis
      ];
      
      for (const pattern of generalEntryPatterns) {
        const matches = response.matchAll(pattern);
        for (const match of matches) {
          if (match[1] && match[2] && match[3]) {
            const topic = match[1].replace(/\*+/g, '').trim();
            const keywords = match[2].split(/,|\s*、\s*/).map(k => k.trim()).filter(k => k);
            const content = match[3].replace(/\*+/g, '').trim();
            
            if (topic && keywords.length > 0 && content) {
              details.knowledgeBaseEntries.push({
                topic: topic,
                keywords: keywords,
                content: content
              });
            }
          }
        }
        
        // If we found entries, break out of the loop
        if (details.knowledgeBaseEntries.length > 0) {
          break;
        }
      }
    }
    
    // If we still don't have entries, try to extract any sections that might be knowledge base entries
    if (details.knowledgeBaseEntries.length === 0) {
      // Look for any section with a title and content that might be an entry
      const sectionPatterns = [
        /(?:\*\*|\#\#)\s*(.+?)\s*(?:\*\*|\#\#)\s*(.+?)(?=\s*(?:\*\*|\#\#|\s*$))/gis,
      ];
      
      for (const pattern of sectionPatterns) {
        const matches = response.matchAll(pattern);
        for (const match of matches) {
          if (match[1] && match[2]) {
            const topic = match[1].replace(/\*+/g, '').trim();
            const content = match[2].replace(/\*+/g, '').trim();
            
            if (topic && content && topic.length > 3 && content.length > 20) {
              // Try to extract keywords from the topic or content
              const keywords = topic.split(/\s+/).slice(0, 3);
              
              details.knowledgeBaseEntries.push({
                topic: topic,
                keywords: keywords,
                content: content
              });
            }
          }
        }
      }
    }
    
    // Filter out entries that are just parsing structured fields
    details.knowledgeBaseEntries = details.knowledgeBaseEntries.filter(entry => {
      // Filter out entries with topics that are just field names
      const englishStructuredFieldTopics = [
        'Character Description:', 'Personality Traits:', 'Scenario:', 
        'First Message:', 'Tags:', 'Creator Notes:', 'Knowledge Base Entries:',
        'Character', 'Personality', 'Scenario', 'First', 'Tags', 'Creator',
        'Topic:', 'Keywords:', 'Content:'
      ];
      
      const chineseStructuredFieldTopics = [
        '角色描述', '性格特点', '场景设定', '首条消息', '标签', '创作者说明',
        '知識库条目', '主題', '关键词', '内容'
      ];
      
      const japaneseStructuredFieldTopics = [
        'キャラクターの説明', '性格特性', 'シナリオ', '最初のメッセージ', 'タグ', '作成者メモ',
        '知識ベースエントリ', 'トピック', 'キーワード', 'コンテンツ'
      ];
      
      const koreanStructuredFieldTopics = [
        '캐릭터 설명', '성격 특성', '시나리오', '첫 메시지', '태그', '제작자 노트',
        '지식 베이스 항목', '주제', '키워드', '내용'
      ];
      
      // Combine all structured field topics
      const allStructuredFieldTopics = [
        ...englishStructuredFieldTopics,
        ...chineseStructuredFieldTopics,
        ...japaneseStructuredFieldTopics,
        ...koreanStructuredFieldTopics
      ];
      
      // Check if the topic is a structured field topic
      const isStructuredField = allStructuredFieldTopics.some(field => 
        entry.topic && entry.topic.includes(field));
      
      // Also filter out entries with very short content or just keywords
      const hasSubstantialContent = entry.content && entry.content.length > 30;
      
      // Filter out entries that are just lists of keywords
      const isJustKeywords = entry.content && entry.content.split(',').length <= 3 && 
                            entry.content.split(' ').length <= 5;
      
      // Keep entries that are not structured fields, have substantial content, and are not just keywords
      return !isStructuredField && hasSubstantialContent && !isJustKeywords;
    });
    
    // Clean up any remaining markdown or formatting
    Object.keys(details).forEach(key => {
      if (typeof details[key] === 'string') {
        details[key] = details[key]
          .replace(/\*{2,}/g, '')  // Remove bold markers
          .replace(/_{2,}/g, '')   // Remove underline markers
          .replace(/`/g, '')       // Remove code markers
          .trim();
      } else if (key === 'knowledgeBaseEntries' && Array.isArray(details[key])) {
        details[key] = details[key].map(entry => {
          return {
            topic: entry.topic ? entry.topic.replace(/\*{2,}/g, '').replace(/_{2,}/g, '').replace(/`/g, '').trim() : entry.topic,
            keywords: Array.isArray(entry.keywords) ? entry.keywords.map(k => k.replace(/\*{2,}/g, '').replace(/_{2,}/g, '').replace(/`/g, '').trim()) : entry.keywords,
            content: entry.content ? entry.content.replace(/\*{2,}/g, '').replace(/_{2,}/g, '').replace(/`/g, '').trim() : entry.content
          };
        });
      }
    });
  } catch (error) {
    console.error('Error parsing character details:', error);
  }
  
  return details;
}

// Function to generate additional knowledge base entries when we don't have enough
function generateAdditionalKnowledgeBaseEntries(characterName, description, personality, language, count) {
  const entries = [];
  
  // Generate language-appropriate content with the requested types of information
  const entryTemplates = {
    'english': [
      {
        topic: "Worldview and Setting",
        keywords: ["world", "setting", "background", "universe", "era"],
        content: `${characterName} exists in a world with specific characteristics that shape their experiences. If this is a real historical figure, the world would reflect the time period's social norms, political climate, and cultural values. If this is a fictional character, the world would have its own unique rules, history, and societal structures that influence how ${characterName} interacts with others and makes decisions.`
      },
      {
        topic: "Character Profile",
        keywords: ["profile", "description", "appearance", "background"],
        content: `${characterName} has a detailed personal profile that includes their physical appearance, background, and key personal details. This profile serves as a foundation for understanding who they are and what drives them.`
      },
      {
        topic: "Personality Traits and Speech Patterns",
        keywords: ["personality", "traits", "speech", "behavior", "quirks"],
        content: `${characterName} has distinctive personality traits, speech patterns, and behavioral characteristics that make them unique. These include specific ways of speaking, common phrases they use, and characteristic behaviors that reflect their background and experiences.`
      },
      {
        topic: "Relationships",
        keywords: ["relationships", "friends", "family", "allies", "enemies"],
        content: `${characterName} maintains complex relationships with various characters in their world. These relationships include family connections, friendships, professional associations, and possibly rivalries or conflicts that significantly impact their story and decisions.`
      },
      {
        topic: "Romantic Subplots",
        keywords: ["romance", "love", "feelings", "emotions", "relationships"],
        content: `${characterName} may have romantic interests or emotional connections that add depth to their character. These romantic subplots influence their motivations, create internal conflicts, and provide opportunities for character development through emotional experiences.`
      },
      {
        topic: "Skills and Abilities",
        keywords: ["skills", "abilities", "talents", "expertise"],
        content: `${characterName} possesses unique skills and abilities that set them apart from others. These talents are often useful in various situations they encounter and may be related to their background, training, or natural aptitudes.`
      },
      {
        topic: "Motivations and Goals",
        keywords: ["motivations", "goals", "desires", "wants"],
        content: `${characterName} is driven by specific motivations and goals that guide their behavior. Understanding these desires is key to understanding their character and predicting how they might react in different situations.`
      },
      {
        topic: "Fears and Weaknesses",
        keywords: ["fears", "weaknesses", "flaws", "vulnerabilities"],
        content: `Like all characters, ${characterName} has fears and weaknesses that affect their decision-making. These vulnerabilities make them more relatable and human, and they often create opportunities for character growth and development.`
      },
      {
        topic: "Values and Beliefs",
        keywords: ["values", "beliefs", "principles", "morals"],
        content: `${characterName} holds specific values and beliefs that guide their actions. These principles are central to their identity and decision-making process, influencing how they interact with others and approach challenges.`
      },
      {
        topic: "Conflict and Challenges",
        keywords: ["conflict", "challenges", "obstacles", "struggles"],
        content: `${characterName} faces various conflicts and challenges that test their abilities and character. These struggles often drive their personal growth and development, and they provide opportunities for dramatic moments in their story.`
      }
    ],
    'chinese': [
      {
        topic: "世界观与背景设定",
        keywords: ["世界", "设定", "背景", "宇宙", "时代"],
        content: `${characterName}存在于一个具有特定特征的世界中，这个世界塑造了他们的经历。如果这是真实的历史人物，世界将反映当时的社会规范、政治气候和文化价值观。如果这是虚构角色，世界将有其独特的规则、历史和社会结构，影响${characterName}如何与他人互动和做决定。`
      },
      {
        topic: "人物画像",
        keywords: ["画像", "描述", "外貌", "背景"],
        content: `${characterName}有一个详细的人物画像，包括外貌、背景和关键个人信息。这个画像作为理解他们是谁以及什么驱动他们的基础。`
      },
      {
        topic: "性格特征与语言习惯",
        keywords: ["性格", "特征", "语言", "行為", "习惯"],
        content: `${characterName}有独特的性格特征、语言习惯和行为特点，使他们与众不同。这些包括特定的说话方式、常用的短语和反映其背景和经历的特征行为。`
      },
      {
        topic: "人物关系",
        keywords: ["关系", "朋友", "家人", "盟友", "敌人"],
        content: `${characterName}与世界中的各种角色保持着复杂的关系。这些关系包括家庭联系、友谊、职业关系，以及可能严重影响他们故事和决定的对立或冲突。`
      },
      {
        topic: "感情线索",
        keywords: ["感情", "爱情", "情感", "情绪", "关系"],
        content: `${characterName}可能有浪漫兴趣或情感联系，为他们的角色增添深度。这些感情线索影响他们的动机，创造内心冲突，并通过情感体验提供角色发展的机会。`
      },
      {
        topic: "技能与能力",
        keywords: ["技能", "能力", "天赋", "专长"],
        content: `${characterName}拥有独特的技能和能力，使他们在众人中脱颖而出。这些才能在他们遇到的各种情况下都很有用，可能与他们的背景、训练或天生才能有关。`
      },
      {
        topic: "动机与目标",
        keywords: ["动机", "目标", "欲望", "想要"],
        content: `${characterName}受到特定动机和目标的驱动，这些目标指导着他们的行为。了解这些欲望是理解他们角色和预测他们在不同情况下如何反应的关键。`
      },
      {
        topic: "恐惧与弱点",
        keywords: ["恐惧", "弱点", "缺陷", "脆弱"],
        content: `像所有角色一样，${characterName}也有影响他们决策的恐惧和弱点。这些脆弱性使他们更加亲切和人性化，并且经常为角色成长和发展创造机会。`
      },
      {
        topic: "价值观与信念",
        keywords: ["값가치", "信念", "原則", "도덕"],
        content: `${characterName}持有특정의 가치값과 신념을 가지고 있습니다. 이러한 가치값들은 그들의 행동을 안내하며, 그들의 신원과 의사결정 프로세스의 중심입니다.`
      },
      {
        topic: "충돌과 도전",
        keywords: ["충돌", "도전", "장애", "투쟁"],
        content: `${characterName}은 다양한 충돌과 도전을 직면하며, 이들은 그들의 능력과 인성을 시험합니다. 이러한 투쟁은 종종 그들의 개인적인 성장과 발달을 촉진하며, 이야기에서 드라마틱한 순간의 기회를 제공합니다.`
      }
    ],
    'japanese': [
      {
        topic: "世界観と背景設定",
        keywords: ["世界", "設定", "背景", "宇宙", "時代"],
        content: `${characterName}は、特定の特徴を持つ世界に存在し、その世界が彼らの経験を形作っています。これが実在の歴史的人物であれば、世界は当時の社会規範、政治的気候、文化的価値観を反映します。これが架空のキャラクターであれば、世界は独自のルール、歴史、社会構造を持ち、${characterName}が他人とどのように関わるか、どのように決定を下すかに影響を与えます。`
      },
      {
        topic: "キャラクターのプロフィール",
        keywords: ["プロフィール", "説明", "外見", "背景"],
        content: `${characterName}は、外見、背景、主要な個人情報を含む詳細な個人プロフィールを持っています。このプロフィールは、彼らが誰であるか、何が彼らを動かしているかを理解するための基盤となります。`
      },
      {
        topic: "性格特性と言語習慣",
        keywords: ["性格", "特性", "言語", "行動", "癖"],
        content: `${characterName}は、他とは異なる独特の性格特性、言語習慣、行動特性を持っています。これらには特定の話し方、よく使うフレーズ、背景や経験を反映した特徴的な行動が含まれます。`
      },
      {
        topic: "人間関係",
        keywords: ["関係", "友達", "家族", "仲間", "敵"],
        content: `${characterName}は、世界中のさまざまなキャラクターとの複雑な関係を維持しています。これらの関係には家族のつながり、友情、職業的な関係、そして物語や決定に大きな影響を与えるかもしれない対立や衝突が含まれます。`
      },
      {
        topic: "恋愛要素",
        keywords: ["恋愛", "愛情", "感情", "情緒", "関係"],
        content: `${characterName}は、キャラクターに深みを与えるロマンチックな興味や感情的なつながりを持っているかもしれません。これらの恋愛要素は彼らの動機に影響し、内的な葛藤を生み出し、感情的な経験を通じてキャラクターの発展の機会を提供します。`
      },
      {
        topic: "スキルと能力",
        keywords: ["スキル", "能力", "才能", "専門知識"],
        content: `${characterName}は、他の人々と差別化する独自のスキルと能力を持っています。これらの才能は、遭遇するさまざまな状況で役立ち、背景、トレーニング、または天生の適性に関連していることがあります。`
      },
      {
        topic: "動機と目標",
        keywords: ["動機", "目標", "欲望", "欲しい"],
        content: `${characterName}は、行動を指導する特定の動機と目標に駆られています。これらの欲望を理解することは、キャラクターを理解し、異なる状況でどのように反応するかを予測する鍵です。`
      },
      {
        topic: "恐怖と弱点",
        keywords: ["恐怖", "弱点", "欠点", "脆弱性"],
        content: `すべてのキャラクターと同様に、${characterName}には意思決定に影響を与える恐怖と弱点があります。これらの脆弱性により、より親しみやすく人間らしくなり、キャラクターの成長と発展の機会をしばしば生み出します。`
      },
      {
        topic: "価値観と信念",
        keywords: ["価値観", "信念", "原則", "道徳"],
        content: `${characterName}は、行動を指導する特定の価値観と信念を持っています。これらの原則は、彼らのアイデンティティと意思決定プロセスの中心であり、他人との関わり方や課題への取り組み方に影響を与えます。`
      },
      {
        topic: "葛藤と挑戦",
        keywords: ["葛藤", "挑戦", "障害", "闘争"],
        content: `${characterName}は、能力と性格を試すさまざまな葛藤と挑戦に直面しています。これらの闘争は、しばしば個人的な成長と発達を促進し、物語におけるドラマチックな瞬間の機会を提供します。`
      }
    ],
    'korean': [
      {
        topic: "세계관과 배경 설정",
        keywords: ["세계", "설정", "배경", "우주", "시대"],
        content: `${characterName}은 특정한 특징을 가진 세계에 존재하며, 그 세계가 그들의 경험을 형성합니다. 이것이 실제 역사적 인물이라면 세계는 당시의 사회적 규범, 정치적 기후, 문화적 가치관을 반영할 것입니다. 이것이 허구의 캐릭터라면 세계는 고유한 규칙, 역사, 사회 구조를 가지며 ${characterName}이 다른 사람들과 어떻게 상호작용하고 결정을 내리는지에 영향을 미칠 것입니다.`
      },
      {
        topic: "캐릭터 프로필",
        keywords: ["프로필", "설명", "외모", "배경"],
        content: `${characterName}은 외모, 배경, 주요 개인 정보를 포함하는 자세한 개인 프로필을 가지고 있습니다. 이 프로필은 그들이 누구인지, 무엇이 그들을 움직이는지 이해하기 위한 기반입니다.`
      },
      {
        topic: "성격 특성과 언어 습관",
        keywords: ["성격", "특성", "언어", "행동", "습관"],
        content: `${characterName}은 다른 캐릭터와 구별되는 독특한 성격 특성, 언어 습관, 행동 특성을 가지고 있습니다. 여기에는 특정한 말하는 방식, 자주 사용하는 구문, 배경과 경험을 반영하는 특징적인 행동이 포함됩니다.`
      },
      {
        topic: "인간관계",
        keywords: ["관계", "친구", "가족", "동맹", "적"],
        content: `${characterName}은 세계 속 다양한 캐릭터들과 복잡한 관계를 유지하고 있습니다. 이러한 관계에는 가족 연결, 우정, 직업적 관계, 그리고 그들의 이야기와 결정에 큰 영향을 미치는 경쟁이나 갈등이 포함될 수 있습니다.`
      },
      {
        topic: "로맨스 요소",
        keywords: ["로맨스", "사랑", "감정", "정서", "관계"],
        content: `${characterName}은 캐릭터에 깊이를 더하는 로맨틱한 관심이나 감정적 연결을 가지고 있을 수 있습니다. 이러한 로맨스 요소는 그들의 동기를 영향을 주고, 내면의 갈등을 만들며, 감정적인 경험을 통해 캐릭터 발전의 기회를 제공합니다.`
      },
      {
        topic: "기술과 능력",
        keywords: ["기술", "능력", "재능", "전문 지식"],
        content: `${characterName}은 다른 사람들과 구별되는 독특한 기술과 능력을 소유하고 있습니다. 이러한 재능들은 그들이 마주치는 다양한 상황에서 유용하며, 배경, 훈련, 또는 타고난 적성과 관련이 있을 수 있습니다.`
      },
      {
        topic: "동기와 목표",
        keywords: ["동기", "목표", "욕망", "원함"],
        content: `${characterName}은 행동을 지도하는 특정한 동기와 목표에 의해 이끌립니다. 이러한 욕망을 이해하는 것은 캐릭터를 이해하고, 다른 상황에서 어떻게 반응할지 예측하는 열쇠입니다。`
      },
      {
        topic: "공포와 약점",
        keywords: ["공포", "약점", "결점", "취약성"],
        content: `모든 캐릭터와 마찬가지로 ${characterName}도 의사결정에 영향을 주는 공포와 약점을 가지고 있습니다. 이러한 취약성들이 그들을 더욱 친근하고 인간적으로 만들며, 종종 캐릭터 성장과 발전의 기회를 만들어냅니다.`
      },
      {
        topic: "가치관과 신념",
        keywords: ["가치관", "신념", "원칙", "도덕"],
        content: `${characterName}은 행동을 지도하는 특정한 가치관과 신념을 가지고 있습니다. 이러한 원칙들은 그들의 정체성과 의사결정 과정의 중심이며, 다른 사람들과의 상호작용 방식과 도전에 대처하는 방법에 영향을 미칩니다.`
      },
      {
        topic: "갈등과 도전",
        keywords: ["갈등", "도전", "장애물", "투쟁"],
        content: `${characterName}은 능력과 성격을 시험하는 다양한 갈등과 도전에 직면해 있습니다. 이러한 투쟁은 종종 그들의 개인적인 성장과 발달을 촉진하며, 이야기에서 드라마틱한 순간의 기회를 제공합니다.`
      }
    ]
  };
  
  // Get templates for the specific language or default to English
  const templates = entryTemplates[language] || entryTemplates['english'];
  
  // Generate the requested number of entries
  for (let i = 0; i < Math.min(count, templates.length); i++) {
    entries.push(templates[i]);
  }
  
  return entries;
}

// Function to generate generic knowledge base entries when we don't have enough
function generateGenericKnowledgeBaseEntries(characterName, language, count) {
  const entries = [];
  
  // Generate generic content with the requested types of information
  const entryTemplates = {
    'english': [
      {
        topic: "General Information",
        keywords: ["information", "data", "facts"],
        content: `Here are some general facts about ${characterName}.`
      },
      {
        topic: "Background",
        keywords: ["past", "history", "origin"],
        content: `This section provides background information about ${characterName}.`
      },
      {
        topic: "Goals",
        keywords: ["objectives", "aims", "plans"],
        content: `This section outlines the goals and objectives of ${characterName}.`
      },
      {
        topic: "Relationships",
        keywords: ["connections", "associations", "ties"],
        content: `This section discusses the relationships and connections of ${characterName}.`
      },
      {
        topic: "Abilities",
        keywords: ["skills", "powers", "talents"],
        content: `This section lists the abilities and skills of ${characterName}.`
      },
      {
        topic: "Weaknesses",
        keywords: ["flaws", "vulnerabilities", "drawbacks"],
        content: `This section highlights the weaknesses and vulnerabilities of ${characterName}.`
      },
      {
        topic: "Personality",
        keywords: ["traits", "behaviors", "character"],
        content: `This section describes the personality and behaviors of ${characterName}.`
      },
      {
        topic: "Conflict",
        keywords: ["challenges", "struggles", "issues"],
        content: `This section covers the conflicts and challenges faced by ${characterName}.`
      },
      {
        topic: "Romance",
        keywords: ["love", "relationships", "emotions"],
        content: `This section explores the romantic relationships and emotions of ${characterName}.`
      },
      {
        topic: "Values",
        keywords: ["beliefs", "principles", "morals"],
        content: `This section outlines the values and beliefs of ${characterName}.`
      }
    ],
    'chinese': [
      {
        topic: "一般情報",
        keywords: ["情報", "データ", "事實"],
        content: `关于${characterName}的一些一般事實。`
      },
      {
        topic: "背景",
        keywords: ["過去", "歴史", "起源"],
        content: `이 섹션은 ${characterName}에 대한 배경 정보를 제공합니다.`
      },
      {
        topic: "목표",
        keywords: ["목표", "계획"],
        content: `이 섹션은 ${characterName}의 목표와 계획을 개략합니다.`
      },
      {
        topic: "관계",
        keywords: ["연결", "관계"],
        content: `이 섹션은 ${characterName}의 관계와 연결을 논의합니다.`
      },
      {
        topic: "능력",
        keywords: ["기술", "능력"],
        content: `이 섹션은 ${characterName}의 능력과 기술을 나열합니다.`
      },
      {
        topic: "약점",
        keywords: ["결점", "취약성"],
        content: `이 섹션은 ${characterName}의 약점과 취약성을 강조합니다.`
      },
      {
        topic: "성격",
        keywords: ["특성", "행동"],
        content: `이 섹션은 ${characterName}의 성격과 행동을 설명합니다.`
      },
      {
        topic: "갈등",
        keywords: ["도전", "문제"],
        content: `이 섹션은 ${characterName}이 직면한 갈등과 도전을 다룹니다.`
      },
      {
        topic: "로맨스",
        keywords: ["사랑", "관계", "감정"],
        content: `이 섹션은 ${characterName}의 로맨틱 관계와 감정을 탐구합니다.`
      },
      {
        topic: "가치관",
        keywords: ["신념", "도덕"],
        content: `이 섹션은 ${characterName}의 가치관과 신념을 개략합니다.`
      }
    ],
    'japanese': [
      {
        topic: "一般的な情報",
        keywords: ["情報", "データ", "事実"],
        content: `${characterName}に関する一般的な事実。`
      },
      {
        topic: "背景",
        keywords: ["過去", "歴史", "起源"],
        content: `このセクションは${characterName}に関する背景情報を提供します。`
      },
      {
        topic: "目標",
        keywords: ["目標", "計画"],
        content: `このセクションは${characterName}の目標と計画を概説します。`
      },
      {
        topic: "関係",
        keywords: ["つながり", "関係"],
        content: `このセクションは${characterName}の関係とつながりを論じます。`
      },
      {
        topic: "能力",
        keywords: ["スキル", "能力"],
        content: `このセクションは${characterName}のスキルと能力をリストします。`
      },
      {
        topic: "弱点",
        keywords: ["欠点", "弱点"],
        content: `このセクションは${characterName}の弱点と弱点を強調します。`
      },
      {
        topic: "性格",
        keywords: ["特徴", "行動"],
        content: `このセクションは${characterName}の性格と行動を説明します。`
      },
      {
        topic: "衝突",
        keywords: ["課題", "問題"],
        content: `このセクションは${characterName}が直面した衝突と課題を扱います。`
      },
      {
        topic: "ロマンス",
        keywords: ["愛", "関係", "感情"],
        content: `このセクションは${characterName}のロマンチックな関係と感情を探究します。`
      },
      {
        topic: "価値観",
        keywords: ["信念", "道徳"],
        content: `このセクションは${characterName}の価値観と信念を概説します。`
      }
    ],
    'korean': [
      {
        topic: "일반 정보",
        keywords: ["정보", "데이터", "사실"],
        content: `${characterName}에 대한 일반적인 사실입니다.`
      },
      {
        topic: "배경",
        keywords: ["과거", "역사", "원인"],
        content: `이 섹션은 ${characterName}에 대한 배경 정보를 제공합니다.`
      },
      {
        topic: "목표",
        keywords: ["목표", "계획"],
        content: `이 섹션은 ${characterName}의 목표와 계획을 개략합니다.`
      },
      {
        topic: "관계",
        keywords: ["연결", "관계"],
        content: `이 섹션은 ${characterName}의 관계와 연결을 논의합니다.`
      },
      {
        topic: "능력",
        keywords: ["기술", "능력"],
        content: `이 섹션은 ${characterName}의 능력과 기술을 나열합니다.`
      },
      {
        topic: "약점",
        keywords: ["결점", "취약성"],
        content: `이 섹션은 ${characterName}의 약점과 취약성을 강조합니다.`
      },
      {
        topic: "성격",
        keywords: ["특성", "행동"],
        content: `이 섹션은 ${characterName}의 성격과 행동을 설명합니다.`
      },
      {
        topic: "갈등",
        keywords: ["도전", "문제"],
        content: `이 섹션은 ${characterName}이 직면한 갈등과 도전을 다룹니다.`
      },
      {
        topic: "로맨스",
        keywords: ["사랑", "관계", "감정"],
        content: `이 섹션은 ${characterName}의 로맨틱 관계와 감정을 탐구합니다.`
      },
      {
        topic: "가치관",
        keywords: ["신념", "도덕"],
        content: `이 섹션은 ${characterName}의 가치관과 신념을 개략합니다.`
      }
    ],
  };
  
  for (let i = 0; i < count; i++) {
    const template = entryTemplates[language][i % entryTemplates[language].length];
    const topic = template.topic;
    const keywords = template.keywords;
    const content = template.content;
    
    entries.push({
      topic: topic,
      keywords: keywords,
      content: content
    });
  }
  
  return entries;
}

// Function to generate generic knowledge base entries
function generateGenericKnowledgeBaseEntries(characterName, language, count) {
  const entries = [];
  
  // Generic templates
  const genericTemplates = {
    'english': [
      {
        topic: "Daily Routine",
        keywords: ["routine", "daily", "schedule", "habits"],
        content: `${characterName} follows a specific daily routine that reflects their personality and lifestyle. This routine helps shape their character and provides insight into their priorities.`
      },
      {
        topic: "Preferred Environment",
        keywords: ["environment", "setting", "location", "space"],
        content: `${characterName} feels most comfortable in certain environments that align with their personality and preferences. These settings influence their behavior and mood.`
      },
      {
        topic: "Communication Style",
        keywords: ["communication", "style", "speaking", "expression"],
        content: `${characterName} has a distinctive communication style that reflects their background and personality. This style affects how they interact with others.`
      },
      {
        topic: "Decision Making Process",
        keywords: ["decision", "making", "process", "choices"],
        content: `${characterName} follows a particular process when making decisions. This approach reveals their values and thought patterns.`
      },
      {
        topic: "Sources of Inspiration",
        keywords: ["inspiration", "sources", "motivation", "influence"],
        content: `${characterName} draws inspiration from specific sources that have shaped their worldview and aspirations. These influences are evident in their actions and choices.`
      }
    ],
    'chinese': [
      {
        topic: "日常生活",
        keywords: ["日常生活", "日程", "习惯"],
        content: `${characterName}遵循特定的日常生活，反映了他们的个性和生活方式。这种日常帮助塑造他们的性格，并提供对他们优先事项的洞察。`
      },
      {
        topic: "偏好的环境",
        keywords: ["环境", "设置", "位置", "空间"],
        content: `${characterName}在某些与他们个性和偏好一致的环境中感到最舒适。这些环境影响他们的行为和情绪。`
      },
      {
        topic: "沟通风格",
        keywords: ["沟通", "风格", "说话", "표현"],
        content: `${characterName}有独特的沟通风格，反映了他们的背景和个性。这种风格影响他们与他人的互动方式。`
      },
      {
        topic: "决策过程",
        keywords: ["决策", "过程", "选择"],
        content: `${characterName}在做决定时遵循特定的过程。这种方法揭示了他们的价值观和思维模式。`
      },
      {
        topic: "灵感来源",
        keywords: ["灵感", "来源", "动机", "영향"],
        content: `${characterName}从特定的来源汲取灵感，这些来源塑造了他们的世界观和抱负。这些影响在他们的行动和选择中显而易見。`
      }
    ],
    'japanese': [
      {
        topic: "日常生活",
        keywords: ["日常生活", "スケジュール", "習慣"],
        content: `${characterName}は、彼らの性格とライフスタイルを反映した特定の日常生活に従っています。この日常は彼らのキャラクターを形成し、優先事項についての洞察を提供します。`
      },
      {
        topic: "好みの環境",
        keywords: ["環境", "設定", "場所", "空間"],
        content: `${characterName}は、彼らの性格と好みに合った特定の環境で最も快適に感じます。これらの環境は彼らの行動と気分に影響を与えます。`
      },
      {
        topic: "コミュニケーションスタイル",
        keywords: ["コミュニケーション", "スタイル", "話し方", "表現"],
        content: `${characterName}は、彼らの背景と性格を反映した独特のコミュニケーションスタイルを持っています。このスタイルは彼らが他人と関わる方法に影響を与えます。`
      },
      {
        topic: "意思決定プロセス",
        keywords: ["意思決定", "プロセス", "選択"],
        content: `${characterName}は、決定を下す際に特定のプロセスに従います。このアプローチは彼らの価値観と思考パターンを明らかにします。`
      },
      {
        topic: "インスピレーションの源",
        keywords: ["インスピレーション", "源", "動機", "影響"],
        content: `${characterName}は、彼らの世界観と志望を形成した特定の源からインスピレーションを引き出します。これらの影響は彼らの行動と選択に明らかに表れています。`
      }
    ],
    'korean': [
      {
        topic: "일상 생활",
        keywords: ["일상", "일정", "습관"],
        content: `${characterName}은 그들의 성격과 라이프스타일을 반영하는 특정한 일상 생활을 따릅니다. 이 일상은 그들의 캐릭터를 형성하고 우선순위에 대한 통찰을 제공합니다.`
      },
      {
        topic: "선호하는 환경",
        keywords: ["환경", "설정", "장소", "공간"],
        content: `${characterName}은 그들의 성격과 선호도에 맞는 특정한 환경에서 가장 편안함을 느낍니다. 이러한 환경은 그들의 행동과 기분에 영향을 미칩니다.`
      },
      {
        topic: "의사소통 스타일",
        keywords: ["의사소통", "스타일", "말하기", "표현"],
        content: `${characterName}은 그들의 배경과 성격을 반영하는 독특한 의사소통 스타일을 가지고 있습니다. 이 스타일은 그들이 다른 사람들과 상호작용하는 방식에 영향을 미칩니다.`
      },
      {
        topic: "의사결정 과정",
        keywords: ["의사결정", "과정", "선택"],
        content: `${characterName}은 결정을 내릴 때 특정한 과정을 따릅니다. 이 접근법은 그들의 가치관과 사고 패턴을 드러냅니다.`
      },
      {
        topic: "영감의 원천",
        keywords: ["영감", "원천", "동기", "영향"],
        content: `${characterName}은 그들의 세계관과 열망을 형성한 특정한 원천에서 영감을 얻습니다. 이러한 영향들은 그들의 행동과 선택에서 명백하게 드러납니다.`
      }
    ]
  };
  
  // Get templates for the specific language or default to English
  const templates = genericTemplates[language] || genericTemplates['english'];
  
  // Generate the requested number of entries
  for (let i = 0; i < Math.min(count, templates.length); i++) {
    entries.push(templates[i]);
  }
  
  return entries;
}

// Function to validate and fix character structure
function validateAndFixCharacter(character, characterName) {
  // Ensure all required top-level fields exist
  const fixedCharacter = {
    name: character.name || characterName,
    description: character.description || `A character named ${characterName}`,
    personality: character.personality || "Friendly, helpful, engaging",
    scenario: character.scenario || "A typical conversation setting where they're ready to chat",
    first_mes: character.first_mes || `Hello! I'm ${characterName}. It's nice to meet you! What would you like to talk about?`,
    creator: character.creator || "AI Generated",
    tags: Array.isArray(character.tags) ? character.tags : ["AI Generated", "Friendly", characterName],
    character_version: character.character_version || "1.0",
    system_prompt: character.system_prompt || "",
    post_history_instructions: character.post_history_instructions || "",
    creator_notes: character.creator_notes || `Generated character: ${characterName}`,
    mes_example: character.mes_example || `<START>\nuser: Hi there!\nchar: Hello! I'm ${characterName}. Great to meet you!\n\n<START>\nuser: How are you?\nchar: I'm doing well, thank you for asking!`,
    alternate_greetings: Array.isArray(character.alternate_greetings) ? character.alternate_greetings : [`Hi! I'm ${characterName}.`, `Hello there!`, `Greetings from ${characterName}!`],
    character_book: character.character_book || {
      name: `${characterName}'s Knowledge Base`,
      description: `Knowledge base containing information about ${characterName}`,
      scan_depth: 4,
      token_budget: 500,
      recursive_scanning: false,
      entries: []
    },
    extensions: character.extensions || {
      talkativeness: 0.7,
      depth_prompt: {
        prompt: "",
        depth: 4,
        role: "system"
      }
    }
  };
  
  // Ensure character book entries have proper structure
  if (fixedCharacter.character_book && fixedCharacter.character_book.entries) {
    fixedCharacter.character_book.entries.forEach((entry, index) => {
      if (entry.uid === undefined) entry.uid = index + 1;
      if (!entry.key) entry.key = [];
      if (!entry.keysecondary) entry.keysecondary = [];
      if (!entry.comment) entry.comment = "";
      if (!entry.content) entry.content = "";
      if (entry.constant === undefined) entry.constant = false;
      if (entry.selective === undefined) entry.selective = true;
      if (entry.selective_logic === undefined) entry.selective_logic = 0;
      if (entry.order === undefined) entry.order = 100 - index * 10;
      if (entry.position === undefined) entry.position = 0;
      if (entry.probability === undefined) entry.probability = 100;
      if (entry.match_character_description === undefined) entry.match_character_description = true;
      if (entry.match_character_personality === undefined) entry.match_character_personality = false;
      if (entry.match_scenario === undefined) entry.match_scenario = true;
      if (entry.match_creator_notes === undefined) entry.match_creator_notes = false;
    });
  }
  
  return fixedCharacter;
}

// Function to create a basic character when AI generation fails
function createBasicCharacter(characterName, aiResponse = null) {
  // Detect the language of the character name
  const language = detectLanguage(characterName);
  
  // Generate language-appropriate content
  let description, firstMessage, creatorNotes, mesExample, alternateGreetings, bookDescription, content1, content2;
  
  switch (language) {
    case 'chinese':
      description = aiResponse || `一个名叫${characterName}的角色`;
      firstMessage = `你好！我是${characterName}。很高兴认识你！你想聊什么？`;
      creatorNotes = aiResponse ? `根据AI响应生成：${aiResponse.substring(0, 100)}...` : `为${characterName}创建的基本角色模板`;
      mesExample = `<START>\\nuser: 你好！\\nchar: 你好！我是${characterName}。很高兴认识你！\\n\\n<START>\\nuser: 你好吗？\\nchar: 我很好，谢谢你的关心！`;
      alternateGreetings = [`你好！我是${characterName}。`, `嗨！我是${characterName}。`, `来自${characterName}的问候！`];
      bookDescription = `包含${characterName}相关信息的知识庫`;
      content1 = aiResponse || `${characterName}的相关情報`;
      content2 = `${characterName}的关键个性特征，这些特征会影响他们的行为方式`;
      break;
    case 'japanese':
      description = aiResponse || `${characterName}という名前のキャラクター`;
      firstMessage = `こんにちは！私は${characterName}です。はじめまして！何について話したいですか？`;
      creatorNotes = aiResponse ? `AIレスポンスから生成：${aiResponse.substring(0, 100)}...` : `${characterName}の基本キャラクターテンプレート`;
      mesExample = `<START>\nuser: こんにちは！\nchar: こんにちは！私は${characterName}です。はじめまして！\n\n<START>\nuser: お元気ですか？\nchar: はい、元気です。ご心配いただいて서感さします！`;
      alternateGreetings = [`こんにちは！${characterName}です。`, `やあ！${characterName}だよ。`, `${characterName}からの挨拶！`];
      bookDescription = `${characterName}に関する情報を含む知識ベース`;
      content1 = aiResponse || `${characterName}に関する情報`;
      content2 = `${characterName}の主要な性格特性、これらは他の人との関わり方に影響を与える`;
      break;
    case 'korean':
      description = aiResponse || `${characterName}라는 이름의 캐릭터`;
      firstMessage = `안녕하세요! 저는 ${characterName}입니다. 만나서 반갑습니다! 무엇에 대해 이야기하고 싶으신가요?`;
      creatorNotes = aiResponse ? `AI 응답에서 생성: ${aiResponse.substring(0, 100)}...` : `${characterName}를 위한 기본 캐릭터 템플릿`;
      mesExample = `<START>\\nuser: 안녕하세요!\\nchar: 안녕하세요! 저는 ${characterName}입니다. 만나서 반갑습니다!\\n\\n<START>\\nuser: 잘 지내세요?\\nchar: 네, 잘 지내고 있습니다. 걱정해 주셔서 감사합니다!`;
      alternateGreetings = [`안녕하세요! ${characterName}입니다.`, `안녕! ${characterName}야.`, `${characterName}로부터의 인사!`];
      bookDescription = `${characterName}에 관한 정보를 포함하는 지식 베이스`;
      content1 = aiResponse || `${characterName}에 관한 정보`;
      content2 = `${characterName}의 핵심 성격 특성, 이들은 다른 사람들과의 상호작용 방식에 영향을 미친다`;
      break;
    default: // english
      description = aiResponse || `A character named ${characterName}`;
      firstMessage = `Hello! I'm ${characterName}. It's nice to meet you! What would you like to talk about?`;
      creatorNotes = aiResponse ? `Generated from AI response: ${aiResponse.substring(0, 100)}...` : `Basic character template for ${characterName}`;
      mesExample = `<START>\nuser: Hello! I'm ${characterName}. Great to meet you!\nchar: Hello! I'm ${characterName}. It's nice to meet you! What would you like to talk about?\n\n<START>\nuser: How are you?\nchar: I'm doing well, thank you for asking!`;
      alternateGreetings = [`Hi! I'm ${characterName}.`, `Hello there!`, `Greetings from ${characterName}!`];
      bookDescription = `Knowledge base containing information about ${characterName}`;
      content1 = aiResponse || `Information about ${characterName}`;
      content2 = `Key personality traits of ${characterName} that influence how they interact with others`;
  }
  
  return {
    id: characterManager.generateCharacterId(characterName),
    name: characterName,
    description: description,
    personality: language === 'chinese' ? "友好, 乐于助人, 引人入胜" : 
                language === 'japanese' ? "親しみやすい, 役に立つ, 魅力的" : 
                language === 'korean' ? "친근한, 도움이 되는, 매력적인" : 
                "Friendly, helpful, engaging",
    scenario: language === 'chinese' ? "一个典型的对话场景，他们已经准备好聊天了" : 
              language === 'japanese' ? "典型的な会話シーンで、チャットの準備ができている" : 
              language === 'korean' ? "전형적인 대화 장면, 채팅 준비 완료" : 
              "A typical conversation setting where they're ready to chat",
    first_mes: firstMessage,
    creator: language === 'chinese' ? "AI生成" : 
             language === 'japanese' ? "AI生成" : 
             language === 'korean' ? "AI 생성" : 
             "AI Generated",
    tags: language === 'chinese' ? ["AI生成", "友好", characterName] : 
          language === 'japanese' ? ["AI生成", "親しみやすい", characterName] : 
          language === 'korean' ? ["AI 생성", "친근한", characterName] : 
          ["AI Generated", "Friendly", characterName],
    character_version: "1.0",
    system_prompt: "",
    post_history_instructions: "",
    creator_notes: creatorNotes,
    mes_example: mesExample,
    alternate_greetings: alternateGreetings,
    character_book: {
      name: language === 'chinese' ? `${characterName}的知识库` : 
           language === 'japanese' ? `${characterName}の知識ベース` : 
           language === 'korean' ? `${characterName}의 지식 베이스` : 
           `${characterName}'s Knowledge Base`,
      description: bookDescription,
      scan_depth: 4,
      token_budget: 500,
      recursive_scanning: false,
      entries: [
        {
          uid: 1,
          key: [characterName, 
                language === 'chinese' ? "关于我" : 
                language === 'japanese' ? "私について" : 
                language === 'korean' ? "나에 대해" : 
                "about me", 
                language === 'chinese' ? "你是谁" : 
                language === 'japanese' ? "あなたは誰" : 
                language === 'korean' ? "당신은 누구" : 
                "who are you"],
          keysecondary: language === 'chinese' ? ["背景", "历史"] : 
                        language === 'japanese' ? ["背景", "歴史"] : 
                        language === 'korean' ? ["배경", "역사"] : 
                        ["background", "history"],
          comment: language === 'chinese' ? "角色的基本情報" : 
                   language === 'japanese' ? "キャラクターの基本情報" : 
                   language === 'korean' ? "캐릭터의 기본 정보" : 
                   "Basic information about the character",
          content: content1,
          constant: false,
          selective: true,
          selective_logic: 0,
          order: 100,
          position: 0,
          probability: 100,
          match_character_description: true,
          match_character_personality: false,
          match_scenario: true,
          match_creator_notes: false
        },
        {
          uid: 2,
          key: language === 'chinese' ? ["个性", "特征"] : 
               language === 'japanese' ? ["性格", "特徴"] : 
               language === 'korean' ? ["성격", "특징"] : 
               ["personality", "traits"],
          keysecondary: language === 'chinese' ? ["行動", "態度"] : 
                        language === 'japanese' ? ["行動", "態度"] : 
                        language === 'korean' ? ["행동", "태도"] : 
                        ["behavior", "attitude"],
          comment: language === 'chinese' ? "个性特征和行為模式" : 
                   language === 'japanese' ? "性格特性と行動パターン" : 
                   language === 'korean' ? "성격 특성과 행동 패턴" : 
                   "Personality traits and behavioral patterns",
          content: content2,
          constant: false,
          selective: true,
          selective_logic: 0,
          order: 90,
          position: 0,
          probability: 90,
          match_character_description: false,
          match_character_personality: true,
          match_scenario: false,
          match_creator_notes: false
        }
      ]
    },
    extensions: {
      talkativeness: 0.7,
      depth_prompt: {
        "prompt": "",
        "depth": 4,
        "role": "system"
      }
    }
  };
}
