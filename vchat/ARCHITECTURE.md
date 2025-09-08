# VChat Platform Architecture

## Complete System Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        A[Web Browser] --> B[HTML/CSS/JavaScript UI]
    end

    subgraph "Backend Layer"
        B <--> C[Socket.IO WebSocket]
        C <--> D[Node.js Server]
        
        subgraph "Server Components"
            D --> E[Express.js]
            D --> F[Character Manager]
            D --> G[Context Manager]
            D --> H[Response Engine]
            
            F --> I[Character Data]
            F --> J[Character Book System]
            J --> K[Entry Matching Engine]
            
            G --> L[Conversation History]
            G --> M[Token Budget Manager]
            
            H --> N[Personality Engine]
            H --> O[Response Generator]
        end
    end

    subgraph "Data Layer"
        I --> P[(Character Profiles)]
        J --> Q[(Character Books)]
        L --> R[(Conversation Data)]
    end

    style A fill:#e1f5fe
    style B fill:#b3e5fc
    style C fill:#81d4fa
    style D fill:#4fc3f7
    style E fill:#29b6f6
    style F fill:#039be5
    style G fill:#0288d1
    style H fill:#0277bd
    style I fill:#01579b
    style J fill:#01579b
    style K fill:#014f86
    style L fill:#014f86
    style M fill:#014f86
    style N fill:#014f86
    style O fill:#014f86
    style P fill:#013a63
    style Q fill:#013a63
    style R fill:#013a63
```

## Component Descriptions

### Frontend Layer
- **Web Browser**: The user's web browser that accesses the platform
- **HTML/CSS/JavaScript UI**: The user interface that displays the chat interface

### Backend Layer
- **Socket.IO WebSocket**: Real-time communication channel between frontend and backend
- **Node.js Server**: Main server application that handles all logic
- **Express.js**: Web framework for serving static files
- **Character Manager**: Loads and manages character data
- **Context Manager**: Handles conversation context and history
- **Response Engine**: Generates character responses based on input and context

### Data Layer
- **Character Profiles**: Storage for character information (name, description, personality)
- **Character Books**: Storage for character knowledge entries
- **Conversation Data**: Storage for conversation history

## Data Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant S as Server
    participant C as Character Book
    participant M as Context Manager

    U->>F: Send Message
    F->>S: WebSocket Message
    S->>M: Add to Context
    S->>C: Find Matching Entries
    C-->>S: Return Entries
    S->>M: Get Context
    M-->>S: Return Context
    S->>S: Generate Response
    S-->>F: Send Response
    F-->>U: Display Response
```

## Character Book Processing Flow

```mermaid
graph TB
    A[User Input] --> B[Preprocessing]
    B --> C[Context Analysis]
    C --> D[Keyword Extraction]
    D --> E[Character Book Search]
    E --> F{Matches Found?}
    F -->|Yes| G[Entry Prioritization]
    F -->|No| H[Default Response]
    G --> I[Probability Filtering]
    I --> J[Content Integration]
    J --> K[Response Formation]
    H --> K
    K --> L[Personality Application]
    L --> M[Final Response]
    M --> N[Send to User]
```

This architecture demonstrates how our VChat platform replicates the core functionality of SillyTavern while maintaining a clean, modular structure that could be extended with additional features.