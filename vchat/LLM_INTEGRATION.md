# LLM Integration Documentation

This document explains how the LLM integration works in the VChat platform and how to configure it for different providers.

## Overview

The VChat platform now supports integration with multiple Large Language Model (LLM) providers, allowing for more sophisticated and natural character responses. The system uses the character's personality, description, and conversation history to generate contextually appropriate responses through LLM APIs.

The platform also includes AI-assisted character creation, where users can enter just a character name and the AI will automatically generate all other character details.

## Supported Providers

Currently, the platform supports:

1. **DeepSeek**: Using the DeepSeek API
2. **OpenAI**: Using the OpenAI API

## Configuration

### Environment Variables

The platform uses environment variables for configuration. Copy the [.env.example](file:///Users/laien/Workspace/vchat/vchat/.env.example) file to [.env](file:///Users/laien/Workspace/vchat/vchat/.env) and fill in your API keys:

```env
# DeepSeek API Configuration
DEEPSEEK_API_KEY=your_deepseek_api_key_here
DEEPSEEK_API_BASE=https://api.deepseek.com/v1

# OpenAI API Configuration
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_API_BASE=https://api.openai.com/v1

# Default model to use
DEFAULT_MODEL=deepseek-chat

# Available models
DEEPSEEK_MODEL=deepseek-chat
OPENAI_MODEL=gpt-3.5-turbo
```

### Provider Selection

Users can switch between providers through the web interface:

1. The platform loads with a default provider (DeepSeek)
2. Users can select a different provider from the dropdown menu
3. The selection is applied immediately for subsequent messages

## Technical Implementation

### LLM Service Module

The [llmService.js](file:///Users/laien/Workspace/vchat/vchat/src/llmService.js) module handles all LLM-related functionality:

1. **Provider Configuration**: Loads API keys and endpoints from environment variables
2. **Message Formatting**: Converts character data and conversation history into API-compatible formats
3. **API Communication**: Sends requests to LLM providers and processes responses
4. **Fallback Handling**: Uses the original response generation system if API calls fail

### Message Formatting

The system formats messages for the LLM API as follows:

1. **System Message**: Contains character information including name, description, and personality traits
2. **Conversation History**: Previous messages in the conversation, properly formatted with roles
3. **New User Message**: The latest message from the user

Example format:
```json
{
  "model": "deepseek-chat",
  "messages": [
    {
      "role": "system",
      "content": "You are 工藤新一 / 江户川柯南. 工藤新一原本是东京都立高中二年级学生... Your personality traits include: 聪明睿智,正义感强烈,沉着冷静..."
    },
    {
      "role": "user",
      "content": "你好，柯南"
    },
    {
      "role": "assistant",
      "content": "真相永远只有一个！……（露出天真笑）啊，我是江户川柯南，只是个小学生啦。"
    },
    {
      "role": "user",
      "content": "你能告诉我关于黑衣组织的事情吗？"
    }
  ]
}
```

### AI Character Generation

The platform also uses LLMs for AI-assisted character creation:

1. **Prompt Engineering**: Constructs detailed prompts to generate complete character profiles
2. **JSON Response**: Requests structured JSON responses for easy parsing
3. **Fallback Handling**: Creates basic character structures if AI generation fails
4. **Automatic ID Generation**: Generates character IDs from character names

Example generation prompt:
```
Create a detailed character profile for a character named "Sherlock Holmes".
Please provide the following information in JSON format:

{
  "name": "Sherlock Holmes",
  "description": "A detailed description of the character's background, appearance, and role",
  "personality": "Key personality traits separated by commas",
  "scenario": "A brief scenario or setting where this character typically operates",
  "first_mes": "An appropriate first message this character would say when meeting someone",
  // ... other fields
}
```

## Error Handling

The system includes robust error handling:

1. **API Failures**: If an LLM API call fails, the system falls back to the original keyword-based response generation
2. **Missing Keys**: If API keys are not configured, the system provides clear error messages
3. **Network Issues**: Network timeouts and connectivity issues are handled gracefully
4. **Generation Failures**: If AI character generation fails, the system creates a basic character structure

## Adding New Providers

To add support for additional LLM providers:

1. Add configuration to the [.env](file:///Users/laien/Workspace/vchat/vchat/.env) file
2. Update the [llmService.js](file:///Users/laien/Workspace/vchat/vchat/src/llmService.js) constructor to include the new provider
3. Ensure the message formatting is compatible with the new provider's API
4. Update the frontend to display the new provider in the selector

Example for adding a new provider:
```javascript
class LLMService {
  constructor() {
    this.providers = {
      // Existing providers...
      'newprovider': {
        apiKey: process.env.NEWPROVIDER_API_KEY,
        baseUrl: process.env.NEWPROVIDER_API_BASE,
        model: process.env.NEWPROVIDER_MODEL || 'default-model'
      }
    };
  }
}
```

## Performance Considerations

1. **API Latency**: LLM responses may take longer than the original system
2. **Rate Limiting**: Be aware of provider rate limits for your API keys
3. **Token Usage**: Monitor token usage to manage costs
4. **Caching**: Consider implementing caching for frequently asked questions
5. **Generation Time**: AI character generation may take additional time

## Security

1. **API Keys**: Never commit API keys to version control
2. **Environment Isolation**: Use different keys for development and production
3. **Error Information**: Avoid exposing sensitive information in error messages
4. **Input Sanitization**: Sanitize user inputs before sending to LLMs

## Testing

To test the LLM integration:

1. Configure API keys in the [.env](file:///Users/laien/Workspace/vchat/vchat/.env) file
2. Start the server and open the web interface
3. Send messages to the character and observe the responses
4. Switch providers using the dropdown and compare responses
5. Test AI character generation by entering a character name and clicking "AI 自动生成角色信息"
6. Test error handling by temporarily removing API keys

## Troubleshooting

Common issues and solutions:

1. **"Provider not configured"**: Check that the provider is properly configured in [llmService.js](file:///Users/laien/Workspace/vchat/vchat/src/llmService.js)
2. **"API key not set"**: Verify API keys are set in the [.env](file:///Users/laien/Workspace/vchat/vchat/.env) file
3. **"Network error"**: Check internet connectivity and provider API status
4. **"Slow responses"**: This is normal for LLM APIs; consider using a loading indicator
5. **"AI generation failed"**: Check API keys and network connectivity for character generation

## Future Enhancements

Planned improvements to the LLM integration:

1. **Streaming Responses**: Implement streaming for faster response display
2. **Model Selection**: Allow users to select specific models within providers
3. **Usage Tracking**: Track token usage and costs
4. **Response Filtering**: Filter inappropriate responses before displaying
5. **Multi-character Support**: Extend LLM integration to support multiple characters
6. **Enhanced Character Generation**: Improve AI character generation with web search capabilities
7. **Character Refinement**: Allow AI to refine existing characters based on user feedback