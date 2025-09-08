# Extending the VChat Platform

This document explains how to extend the VChat platform with new characters and features.

## Adding New Characters

To add a new character to the platform, follow these steps:

### 1. Define the Character Structure

Add a new character entry to the `characterBooks` object in `src/server.js`:

```javascript
const characterBooks = {
  'conan': {
    // Existing Conan character data
  },
  'new_character': {
    name: "Character Name",
    description: "Detailed character description",
    personality: "Personality traits separated by commas",
    scenario: "Scenario context for the character",
    first_mes: "First message when user connects",
    character_book: {
      scan_depth: 4,
      token_budget: 500,
      recursive_scanning: false,
      entries: [
        // Character book entries (see below)
      ]
    }
  }
};
```

### 2. Create Character Book Entries

Each character needs knowledge entries in their character book:

```javascript
{
  uid: 1,
  key: ["primary", "keywords"],
  keysecondary: ["secondary", "keywords"],
  comment: "Description of this entry",
  content: "Detailed information content",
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
```

### 3. Update the Frontend (Optional)

To customize the frontend for a specific character:
1. Modify `public/index.html` to change character information display
2. Update `public/style.css` to change character-specific styling
3. Modify `public/script.js` for character-specific frontend behavior

## Character Book Entry Properties

### Required Properties
- `uid`: Unique identifier for the entry
- `key`: Array of primary keywords that trigger this entry
- `keysecondary`: Array of secondary keywords that can trigger this entry
- `content`: The information content to be used in responses

### Optional Properties
- `comment`: Description of the entry's purpose
- `constant`: Whether the entry is always active
- `selective`: Whether the entry is selectively activated
- `selective_logic`: Logic for selective activation
- `order`: Priority order for matching (higher values have priority)
- `position`: Position in the character book
- `probability`: Chance (0-100) that the entry will be considered
- `match_character_description`: Whether to match against character description
- `match_character_personality`: Whether to match against character personality
- `match_scenario`: Whether to match against scenario
- `match_creator_notes`: Whether to match against creator notes

## Example: Adding a New Character

Here's a complete example of adding a new character:

```javascript
const characterBooks = {
  'conan': {
    // Existing data
  },
  'lupin': {
    name: "鲁邦三世",
    description: "鲁邦三世是 Arsène Lupin 的孙子，是一位传奇的大盗，以其聪明才智和精湛技艺闻名于世。",
    personality: "机智,幽默,风度翩翩,喜欢挑战,对女性绅士,热爱自由,技艺高超",
    scenario: "在豪华的城堡或移动的列车上，鲁邦正在策划一场完美的盗窃行动。",
    first_mes: "哦？又一位对鲁邦三世感兴趣的人吗？我可是世界上最伟大的大盗，想知道我是如何完成那些'不可能的任务'的吗？",
    character_book: {
      scan_depth: 4,
      token_budget: 500,
      recursive_scanning: false,
      entries: [
        {
          uid: 1,
          key: ["盗窃", "计划"],
          keysecondary: ["技巧", "逃脱"],
          comment: "关于盗窃技巧的信息",
          content: "作为一个专业的大盗，计划是成功的关键。我总是会详细研究目标，制定多套方案，并准备应对各种突发情况。",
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
```

## Modifying Response Generation

To customize how responses are generated, modify the `generateResponse` function in `src/server.js`:

```javascript
function generateResponse(userMessage, character, contextManager) {
  // Find relevant character book entries
  const relevantEntries = findRelevantEntries(userMessage, character, contextManager);
  
  // Get recent context
  const recentContext = contextManager.getRecentContext();
  
  if (relevantEntries.length > 0) {
    // Customize how you use character book entries
    const { entry, matchType } = relevantEntries[0];
    // ...
  } else {
    // Customize default responses
    const responses = [
      // Character-specific default responses
    ];
    // ...
  }
}
```

## Advanced Features

### 1. Multiple Character Support
To support multiple characters, you could:
1. Add character selection to the frontend
2. Modify the server to load different characters based on user selection
3. Implement character-specific routing

### 2. Database Integration
To persist character data:
1. Add a database (MongoDB, PostgreSQL, etc.)
2. Modify the server to load character data from the database
3. Implement CRUD operations for character management

### 3. AI Integration
To integrate with AI language models:
1. Add an AI service integration (OpenAI, etc.)
2. Modify the response generation to use AI for more sophisticated responses
3. Implement token management for AI API usage

## Best Practices

### 1. Character Design
- Create detailed character profiles with consistent personalities
- Develop comprehensive character books with varied knowledge entries
- Ensure character responses match their defined personality traits

### 2. Performance Optimization
- Limit the number of character book entries for better matching performance
- Optimize keyword matching algorithms
- Implement caching for frequently accessed data

### 3. User Experience
- Provide clear character information in the frontend
- Implement smooth, real-time communication
- Design responsive interfaces that work on all devices

## Conclusion

The VChat platform is designed to be extensible and customizable. By following these guidelines, you can add new characters, modify existing functionality, and extend the platform with new features. The modular architecture makes it easy to enhance the platform while maintaining the core character-driven chat functionality.