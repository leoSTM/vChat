# VChat Platform Demonstration

This document provides instructions for demonstrating the VChat platform and showcases its capabilities.

## Starting the Platform

1. Navigate to the project directory:
   ```
   cd vchat
   ```

2. Install dependencies (if not already installed):
   ```
   npm install
   ```

3. Start the server:
   ```
   npm start
   ```

4. Open your browser and navigate to `http://localhost:3000`

## Platform Features Demonstration

### 1. Character Interaction
The platform loads with the 江户川柯南 (Conan) character by default. You can start chatting with the character immediately.

Example conversations to try:
- "告诉我关于黑衣组织的事情" (Ask about the Black Organization)
- "阿笠博士发明了什么？" (Ask about Dr. Agasa's inventions)
- "少年侦探团有哪些成员？" (Ask about the Detective Boys members)
- "如何调查犯罪现场？" (Ask about crime scene investigation)

### 2. Contextual Responses
The platform demonstrates contextual responses through:

1. **Keyword Matching**: When you mention specific terms, the character responds with relevant information from their character book
2. **Conversation History**: The system maintains context from previous messages
3. **Personality-based Responses**: The character responds in a way that matches their defined personality traits

### 3. Character Book System
The platform implements a comprehensive character book system with:

- **Primary Keywords**: Main topics that trigger detailed responses
- **Secondary Keywords**: Related terms that also trigger responses
- **Entry Metadata**: Properties that control how entries are used
- **Priority System**: Higher-order entries take precedence

## Technical Features

### 1. Real-time Communication
The platform uses WebSocket technology for real-time message exchange between the client and server.

### 2. Context Management
The system implements:
- Conversation history tracking
- Configurable scan depth (how many previous messages to consider)
- Token budget simulation
- Context-aware keyword matching

### 3. Modular Architecture
The platform follows a modular architecture with:
- Separation of concerns between server and client
- Dedicated context management
- Character book processing system
- Response generation engine

## Example Interactions

### Interaction 1: Black Organization Query
```
User: 告诉我关于黑衣组织的事情
Conan: （推了推眼镜，神情变得严肃）关于黑衣组织，我知道一些重要情况：黑衣组织是跨国犯罪集团，以酒名为代号，涉足情报交易、暗杀与药物研发。APTX-4869本应致命，却使工藤新一意外缩小。组织行事隐秘、渗透广泛，真实目标成谜，是柯南持续追查的核心。 真相永远只有一个！
```

### Interaction 2: Dr. Agasa's Inventions
```
User: 阿笠博士发明了什么？
Conan: （推了推眼镜，神情变得严肃）关于阿笠博士，我知道一些重要情况：阿笠博士知晓柯南真实身份并提供技术支持：蝴蝶结变声器用于伪装推理、增强脚力鞋配合特制足球、追踪眼镜与手表型麻醉枪用于追踪与控场，是对抗组织的重要依仗。 真相永远只有一个！
```

### Interaction 3: Detective Boys
```
User: 少年侦探团有哪些成员？
Conan: （推了推眼镜，神情变得严肃）关于少年侦探团，我知道一些重要情况：柯南与步美、光彦、元太组成少年侦探团。表面是童年玩伴，实则在案件中提供线索采集、环境打掩护等辅助，同时维持柯南的小学生伪装。 真相永远只有一个！
```

## Platform Architecture

The platform demonstrates how character-driven chat systems work through:

1. **Character Definition**: Detailed character profiles with personality traits
2. **Knowledge Base**: Structured information with context-matching keywords
3. **Context Management**: Conversation history and relevance tracking
4. **Response Generation**: Dynamic responses based on character attributes and context

## Extending the Platform

The platform can be extended in several ways:

1. **Additional Characters**: Create new character profiles with their own character books
2. **AI Integration**: Integrate with language models for more sophisticated response generation
3. **Database Storage**: Persist character data and conversation history
4. **Advanced Features**: Implement features like character book import/export

## Conclusion

This demonstration shows how the VChat platform successfully replicates key aspects of character-driven chat platforms like SillyTavern. The implementation provides insight into how such systems work through structured character knowledge management and context-aware response generation.