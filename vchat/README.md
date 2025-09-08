# VChat - Character Chat Platform

VChat is a character-driven chat platform inspired by SillyTavern, designed to simulate conversations with fictional characters using a sophisticated character book system and real LLM integration.

## Features

- Real-time chat interface with WebSocket connectivity
- Complete character book system with keyword-based context matching
- Personality-based response generation
- Integration with multiple LLM providers (DeepSeek, OpenAI)
- Provider selection interface
- Multi-character support with creation and management
- Comprehensive character creation with all SillyTavern-style fields
- AI-assisted character creation with web search integration (enter just a character name and let AI fill in the rest, using real web information when available)
- Responsive UI with character-themed design
- Multi-page interface with separate chat and character management pages

## How It Works

### Character Book System

The platform uses a character book system similar to SillyTavern, with the following components:

1. **Character Definition**: Each character has detailed attributes including name, description, personality traits, and scenario context.

2. **Character Book Entries**: Knowledge base entries with:
   - Primary and secondary keywords for matching
   - Content that provides character-specific information
   - Metadata like order, probability, and matching rules

3. **Context Matching**: The system matches user input against character book keywords to provide contextually relevant responses.

4. **Response Generation**: Based on matched entries and character personality, the system generates appropriate responses.

### LLM Integration

VChat now supports integration with multiple LLM providers:

1. **DeepSeek**: Using the DeepSeek API
2. **OpenAI**: Using the OpenAI API

The system formats character information and conversation history as prompts for the LLM, ensuring responses are in character.

### Character Management

VChat supports multiple characters with full creation and management capabilities:

1. **Complete Character Creation**: Create new characters with all SillyTavern-style fields
2. **AI-Assisted Character Creation with Web Search**: Enter just a character name and let AI automatically fill in all other details, using real web information when available to create more informed characters
3. **Character Selection**: Switch between available characters
4. **Character Persistence**: Characters saved as JSON files
5. **API Management**: RESTful API for character management
6. **Dedicated Management Page**: Separate page for character management with card-based UI

### Workflow Process

```mermaid
graph TB
    A[User Input] --> B[Context Analysis]
    B --> C[Keyword Matching]
    C --> D{Match Found?}
    D -->|Yes| E[Retrieve Character Book Entry]
    D -->|No| F[Use Default Response Logic]
    E --> G[Apply Personality Traits]
    F --> G
    G --> H[Generate Response]
    H --> I[Apply Speaking Style]
    I --> J[Output Response]
    J --> K{Continue Conversation?}
    K -->|Yes| A
    K -->|No| L[End Session]
    
    subgraph Character_Book_Process
        M[Scan Entries]
        N[Check Key Matches]
        O[Check Secondary Keys]
        M --> N
        N --> O
    end
    
    subgraph LLM_Process
        P[Format Prompt]
        Q[Call LLM API]
        R[Process Response]
        P --> Q
        Q --> R
    end
    
    subgraph Web_Search_Process
        S[Web Search]
        T[Information Retrieval]
        U[Data Summarization]
        S --> T
        T --> U
    end
    
    C --> Character_Book_Process
    O --> D
    G --> P
    R --> J
    U --> P
```

## Installation

1. Clone the repository
2. Navigate to the project directory
3. Install dependencies:
   ```
   npm install
   ```
4. Configure API keys:
   - Copy `.env.example` to `.env`
   - Add your API keys for DeepSeek and OpenAI

## Usage

1. Start the server:
   ```
   npm start
   ```
2. Open your browser and navigate to `http://localhost:3000`
3. You can access two main pages:
   - **Chat Page** (`/`): Main chat interface for conversing with characters
   - **Character Management Page** (`/characters`): Manage your character library
4. Start chatting with the character!
5. Use the provider selector to switch between LLM providers
6. Use the character selector to switch between characters

## Character Creation

To create a new character:

1. Navigate to the Character Management page (`/characters`)
2. Click the "创建新角色" button
3. You have two options:
   - **Manual Creation**: Fill in the comprehensive character creation form with:
     - Basic character information (ID, name, description, etc.)
     - Extended settings (talkativeness, system prompts, etc.)
     - Example dialogues and alternate greetings
     - Character book settings (scan depth, token budget, etc.)
     - Character book entries with:
       - Primary keywords (main triggers)
       - Secondary keywords (additional triggers)
       - Entry description (purpose of the entry)
       - Content (detailed information for responses)
       - Advanced settings (UID, order, probability, etc.)
   - **AI-Assisted Creation with Web Search**: 
     - Enter just the character name
     - Click the "AI 自动生成角色信息" button
     - The system will search the web for information about the character name
     - The AI will use this information to create a more informed character profile
     - Review and modify as needed
4. Click "添加更多条目" to add additional knowledge entries
5. Click "创建角色" to save the new character

Characters are stored as JSON files in the `characters` directory.

## API Endpoints

The platform provides RESTful API endpoints for character management:

- `GET /api/characters` - Get all characters
- `GET /api/characters/{id}` - Get character by ID
- `POST /api/characters` - Create a new character
- `POST /api/characters/generate` - AI-assisted character generation with web search
- `PUT /api/characters/{id}` - Update a character
- `DELETE /api/characters/{id}` - Delete a character

## Technical Architecture

- **Backend**: Node.js with Express and Socket.IO for real-time communication
- **Frontend**: HTML, CSS, and vanilla JavaScript with WebSocket client
- **LLM Integration**: Axios for API calls to LLM providers
- **Web Search**: DuckDuckGo Instant Answer API for character research
- **Character System**: File-based character storage with in-memory caching
- **Character Management**: RESTful API for character operations
- **Navigation**: Multi-page interface with dedicated pages for chat and character management

## Future Enhancements

- Support for additional LLM providers
- Character book import/export functionality
- Advanced context management with token budgeting
- Database persistence for conversation history
- Character image/avatar support
- Individual character book entry management
- Visual character book editor
- Character editing functionality in the management page
- Integration with additional web search APIs for more comprehensive results

## License

MIT