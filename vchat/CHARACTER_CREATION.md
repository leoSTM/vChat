# Character Creation Documentation

This document explains how to create new characters in the VChat platform and how the character management system works.

## Overview

The VChat platform now supports creating, managing, and switching between multiple characters with full character book functionality. Characters are stored as JSON files in the `characters` directory and can be managed through both the web interface and API endpoints.

## Character Management Features

1. **Complete Character Creation**: Create new characters with all SillyTavern-style fields
2. **AI-Assisted Character Creation**: Enter just a character name and let AI automatically fill in all other details
3. **Character Selection**: Switch between available characters
4. **Character Persistence**: Characters are saved as JSON files
5. **API Management**: RESTful API for character management
6. **Full Character Book Support**: Create detailed knowledge bases for characters

## Creating Characters

### Through the Web Interface

1. Open the VChat platform in your browser
2. Navigate to the Character Management page (`/characters`)
3. Click the "创建新角色" (Create New Character) button
4. You have two options:

#### Manual Character Creation
Fill in the comprehensive character creation form:

##### Basic Character Information
- **角色名称** (Character Name): The display name of the character
- **角色描述** (Character Description): A detailed description of the character
- **角色性格** (Character Personality): Personality traits separated by commas
- **场景描述** (Scenario Description): The default scenario context for the character
- **初始消息** (First Message): The character's initial greeting message
- **创建者** (Creator): The creator of the character
- **标签** (Tags): Tags associated with the character
- **角色版本** (Character Version): Version of the character

##### Extended Settings
- **健谈程度** (Talkativeness): How talkative the character is (0-1)
- **系统提示** (System Prompt): System prompt for the character
- **历史后指令** (Post History Instructions): Instructions after history
- **创建者备注** (Creator Notes): Notes from the creator

##### Example Content
- **示例对话** (Example Dialog): Example conversations with the character
- **备用问候语** (Alternate Greetings): Alternative first messages

##### Character Book Settings
- **知识库名称** (Book Name): Name of the character book
- **知识库描述** (Book Description): Description of the character book
- **扫描深度** (Scan Depth): How many conversation turns to consider
- **Token预算** (Token Budget): Maximum tokens for context
- **递归扫描** (Recursive Scanning): Whether to recursively scan entries

##### Character Book Entries
For each knowledge entry, specify:
- **主要关键词** (Primary Keywords): Main keywords that trigger this entry
- **次要关键词** (Secondary Keywords): Secondary keywords that can trigger this entry
- **条目描述** (Entry Description): Description of this entry's purpose
- **内容** (Content): Detailed information content for responses
- **UID**: Unique identifier for the entry
- **顺序** (Order): Priority order for matching
- **概率** (Probability): Chance (0-100) that the entry will be considered
- **常量** (Constant): Whether the entry is always active
- **选择性** (Selective): Whether the entry is selectively activated
- **匹配角色描述** (Match Character Description): Whether to match against character description
- **匹配角色性格** (Match Character Personality): Whether to match against character personality
- **匹配场景** (Match Scenario): Whether to match against scenario
- **匹配创建者备注** (Match Creator Notes): Whether to match against creator notes

#### AI-Assisted Character Creation
1. Enter just the **角色名称** (Character Name) in the form
2. Click the "AI 自动生成角色信息" (AI Auto Generate Character Info) button
3. Wait for the AI to automatically fill in all character details
4. Review and modify as needed
5. Click "添加更多条目" (Add More Entries) to add additional knowledge entries if needed
6. Click "创建角色" (Create Character)

### Through the API

You can also create characters using the REST API:

#### Manual Character Creation
```bash
curl -X POST http://localhost:3000/api/characters \
  -H "Content-Type: application/json" \
  -d '{
    "id": "lupin",
    "name": "鲁邦三世",
    "description": "鲁邦三世是 Arsène Lupin 的孙子，是一位传奇的大盗",
    "personality": "机智,幽默,风度翩翩,喜欢挑战",
    "scenario": "在豪华的城堡或移动的列车上",
    "first_mes": "哦？又一位对鲁邦三世感兴趣的人吗？",
    "creator": "AI生成",
    "tags": ["大盗", "幽默", "机智"],
    "character_version": "1.0",
    "system_prompt": "",
    "post_history_instructions": "",
    "creator_notes": "",
    "mes_example": "<START>\nuser: 你能偷到什么？\nchar: 哦，我只偷那些值得偷的东西。",
    "alternate_greetings": [],
    "character_book": {
      "name": "鲁邦三世的世界设定",
      "description": "关于鲁邦三世所在世界的详细背景信息",
      "scan_depth": 4,
      "token_budget": 500,
      "recursive_scanning": false,
      "entries": [
        {
          "uid": 1,
          "key": ["盗窃", "计划"],
          "keysecondary": ["技巧", "逃脱"],
          "comment": "关于盗窃技巧的信息",
          "content": "作为一个专业的大盗，计划是成功的关键。",
          "constant": false,
          "selective": true,
          "selective_logic": 0,
          "order": 100,
          "position": 0,
          "probability": 100,
          "match_character_description": true,
          "match_character_personality": false,
          "match_scenario": true,
          "match_creator_notes": false
        }
      ]
    },
    "extensions": {
      "talkativeness": 0.5,
      "depth_prompt": {
        "prompt": "",
        "depth": 4,
        "role": "system"
      }
    }
  }'
```

#### AI-Assisted Character Creation
```bash
curl -X POST http://localhost:3000/api/characters/generate \
  -H "Content-Type: application/json" \
  -d '{"characterName": "Sherlock Holmes"}'
```

## Character File Format

Characters are stored as JSON files in the `characters` directory. Here's the complete structure:

```json
{
  "id": "unique_identifier",
  "name": "Character Name",
  "description": "Detailed character description",
  "personality": "trait1,trait2,trait3",
  "scenario": "Default scenario context",
  "first_mes": "Initial greeting message",
  "creator": "Creator name",
  "tags": ["tag1", "tag2"],
  "character_version": "1.0",
  "system_prompt": "System prompt",
  "post_history_instructions": "Post history instructions",
  "creator_notes": "Creator notes",
  "mes_example": "Example dialogues",
  "alternate_greetings": ["Greeting 1", "Greeting 2"],
  "character_book": {
    "name": "Character Book Name",
    "description": "Character Book Description",
    "scan_depth": 4,
    "token_budget": 500,
    "recursive_scanning": false,
    "entries": [
      {
        "uid": 1,
        "key": ["primary", "keywords"],
        "keysecondary": ["secondary", "keywords"],
        "comment": "Description of this entry",
        "content": "Detailed information content",
        "constant": false,
        "selective": true,
        "selective_logic": 0,
        "order": 100,
        "position": 0,
        "probability": 100,
        "match_character_description": true,
        "match_character_personality": false,
        "match_scenario": true,
        "match_creator_notes": false
      }
    ]
  },
  "extensions": {
    "talkativeness": 0.5,
    "depth_prompt": {
      "prompt": "",
      "depth": 4,
      "role": "system"
    }
  }
}
```

## Character Book Entry Properties

Each character book entry has the following properties:

- **uid**: Unique identifier for the entry
- **key**: Array of primary keywords that trigger this entry
- **keysecondary**: Array of secondary keywords that can trigger this entry
- **comment**: Description of the entry's purpose
- **content**: The information content to be used in responses
- **constant**: Whether the entry is always active
- **selective**: Whether the entry is selectively activated
- **selective_logic**: Logic for selective activation
- **order**: Priority order for matching (higher values have priority)
- **position**: Position in the character book
- **probability**: Chance (0-100) that the entry will be considered
- **match_character_description**: Whether to match against character description
- **match_character_personality**: Whether to match against character personality
- **match_scenario**: Whether to match against scenario
- **match_creator_notes**: Whether to match against creator notes

## API Endpoints

The character management system provides the following RESTful API endpoints:

### Get All Characters
```
GET /api/characters
```

### Get Character by ID
```
GET /api/characters/{id}
```

### Create Character
```
POST /api/characters
```

### AI-Assisted Character Generation
```
POST /api/characters/generate
```

### Update Character
```
PUT /api/characters/{id}
```

### Delete Character
```
DELETE /api/characters/{id}
```

## Technical Implementation

### Character Manager Module

The `CharacterManager` class in [src/characterManager.js](file:///Users/laien/Workspace/vchat/vchat/src/characterManager.js) handles all character management operations:

1. **Loading Characters**: Reads all JSON files from the characters directory on startup
2. **Adding Characters**: Creates new character files and adds them to memory
3. **Updating Characters**: Modifies existing character files
4. **Deleting Characters**: Removes character files
5. **Retrieving Characters**: Provides access to character data
6. **Structure Validation**: Ensures all characters have proper structure with default values

### Server Integration

The server integrates character management through:

1. **API Routes**: RESTful endpoints for character management
2. **Socket Events**: Real-time character selection and management
3. **Character Manager**: Centralized character data access
4. **AI Character Generation**: LLM-powered character creation endpoint

### Frontend Integration

The frontend provides:

1. **Character Selection Dropdown**: Lists available characters
2. **Character Creation Modal**: Comprehensive form for creating new characters with all fields
3. **AI Generation Button**: One-click character generation using AI
4. **Dynamic Display**: Updates character information in real-time
5. **API Integration**: Communicates with backend for character management

## Character Switching

To switch between characters:

1. Select a different character from the dropdown menu
2. The conversation history will be cleared
3. The new character's initial message will be displayed
4. Subsequent messages will be handled by the new character

## Best Practices

1. **Unique IDs**: Ensure each character has a unique ID
2. **Descriptive Names**: Use clear, descriptive character names
3. **Detailed Descriptions**: Provide comprehensive character descriptions for better LLM responses
4. **Personality Traits**: Include relevant personality traits to guide character responses
5. **Initial Messages**: Craft engaging initial messages to start conversations
6. **Character Book Entries**: Create meaningful knowledge entries with relevant keywords
7. **Content Quality**: Write detailed, character-appropriate content for each entry
8. **Example Dialogues**: Provide example conversations to guide character behavior
9. **Proper Tagging**: Use relevant tags for character organization
10. **Version Control**: Use version numbers to track character updates
11. **AI Review**: When using AI-generated characters, review and refine the generated content

## Security Considerations

1. **File Permissions**: Ensure the characters directory has appropriate permissions
2. **Input Validation**: Validate all character data before saving
3. **ID Sanitization**: Sanitize character IDs to prevent directory traversal attacks
4. **API Access**: Consider adding authentication for API endpoints in production
5. **LLM Safety**: Ensure prompts to LLMs are properly sanitized

## Extending Character Features

You can extend character functionality by:

1. **Adding Character Book Entries**: Include knowledge entries for more sophisticated responses
2. **Customizing Settings**: Adjust scan depth and token budget per character
3. **Adding Metadata**: Include additional character information
4. **Implementing Character Images**: Extend the system to support character avatars
5. **Advanced Extensions**: Add custom extensions for specialized functionality
6. **Enhanced AI Generation**: Improve the AI character generation prompts and logic

## Troubleshooting

Common issues and solutions:

1. **Character Not Appearing**: Ensure the JSON file is valid and in the correct directory
2. **Creation Failures**: Check that all required fields are filled in the form
3. **Duplicate IDs**: Ensure each character has a unique ID
4. **File Permissions**: Verify the server has read/write access to the characters directory
5. **Empty Character Book Entries**: Entries without keywords will be ignored
6. **Structure Issues**: The system will automatically fill in missing fields with defaults
7. **AI Generation Failures**: Check API keys and network connectivity for LLM services

## Future Enhancements

Planned improvements to the character management system:

1. **Character Import/Export**: Support for importing and exporting character files
2. **Character Images**: Support for character avatars
3. **Advanced Editing**: In-place character editing through the web interface
4. **Character Categories**: Organize characters into categories
5. **Search Functionality**: Search characters by name or traits
6. **Entry Management**: Individual management of character book entries
7. **Template System**: Predefined templates for common character types
8. **Visual Character Book Editor**: Graphical interface for managing character books
9. **Character Validation**: Automated validation of character consistency
10. **Bulk Operations**: Batch import/export and management of characters
11. **Enhanced AI Generation**: More sophisticated AI character generation with web search capabilities