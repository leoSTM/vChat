# Character Book System Documentation

This document explains the character book system implemented in VChat, which is inspired by SillyTavern's approach to character knowledge management.

## Overview

The character book system is a knowledge base for characters that allows them to respond contextually to user input based on predefined information entries. Each entry contains keywords that trigger the system to include that information in the character's response.

## Structure

### Character Book Properties

- `scan_depth`: Number of conversation turns to consider when matching keywords
- `token_budget`: Maximum tokens to use for context (simplified in this implementation)
- `recursive_scanning`: Whether to recursively scan entries (not implemented in this version)
- `entries`: Array of character book entries

### Entry Properties

Each entry in the character book contains:

- `uid`: Unique identifier for the entry
- `key`: Primary keywords that trigger the entry
- `keysecondary`: Secondary keywords that can trigger the entry
- `comment`: Description of the entry's purpose
- `content`: Information content that can be used in responses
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

## Matching Algorithm

The system uses the following process to match user input against character book entries:

1. **Sorting**: Entries are sorted by order (highest first)
2. **Probability Check**: Entries with probability < 100 are randomly selected based on their probability value
3. **Primary Keyword Matching**: The system checks if any primary keywords are present in the user input
4. **Secondary Keyword Matching**: If no primary keywords match, the system checks secondary keywords
5. **Result Compilation**: All matching entries are collected with their match type (primary or secondary)

## Response Generation

Based on the matching entries, the system generates responses using:

1. **Contextual Responses**: When entries match, the content is incorporated into the character's response with appropriate contextual phrases
2. **Default Responses**: When no entries match, the system uses personality-based default responses
3. **Match Type Differentiation**: Primary matches result in more confident responses, while secondary matches are more tentative

## Implementation Details

In our VChat implementation, we've simplified some aspects while maintaining the core functionality:

- Token budgeting is not implemented but the property is maintained for compatibility
- Recursive scanning is not implemented
- Probability checking is implemented as a random chance mechanism
- Order-based prioritization is implemented
- Both primary and secondary keyword matching are implemented

## Example Entry

```json
{
  "uid": 1,
  "key": ["黑衣组织", "黑暗组织"],
  "keysecondary": ["APTX-4869", "琴酒", "伏特加"],
  "comment": "神秘犯罪组织及其相关设定",
  "content": "黑衣组织是跨国犯罪集团，以酒名为代号，涉足情报交易、暗杀与药物研发。APTX-4869本应致命，却使工藤新一意外缩小。组织行事隐秘、渗透广泛，真实目标成谜，是柯南持续追查的核心。",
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
```

This entry would be triggered when a user mentions "黑衣组织" (Black Organization) or "黑暗组织" (Dark Organization) in their input, providing the character with specific knowledge about this topic to include in their response.