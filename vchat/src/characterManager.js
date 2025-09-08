const fs = require('fs').promises;
const path = require('path');

class CharacterManager {
  constructor(charactersDir = './characters') {
    this.charactersDir = path.resolve(charactersDir);
    this.characters = new Map();
  }

  // Load all characters from the characters directory
  async loadCharacters() {
    try {
      const files = await fs.readdir(this.charactersDir);
      const jsonFiles = files.filter(file => file.endsWith('.json'));
      
      for (const file of jsonFiles) {
        const filePath = path.join(this.charactersDir, file);
        const characterData = await this.loadCharacterFromFile(filePath);
        if (characterData && characterData.id) {
          this.characters.set(characterData.id, characterData);
        }
      }
      
      console.log(`Loaded ${this.characters.size} characters`);
      return Array.from(this.characters.values());
    } catch (error) {
      console.error('Error loading characters:', error);
      return [];
    }
  }

  // Load a single character from a file
  async loadCharacterFromFile(filePath) {
    try {
      const data = await fs.readFile(filePath, 'utf8');
      const character = JSON.parse(data);
      
      // Ensure character has all required fields with default values
      this.ensureCharacterStructure(character);
      
      return character;
    } catch (error) {
      console.error(`Error loading character from ${filePath}:`, error);
      return null;
    }
  }

  // Generate a valid ID from character name
  generateCharacterId(name) {
    // Convert to lowercase and replace spaces/special characters with hyphens
    return name.toLowerCase()
        .replace(/[^a-z0-9\u4e00-\u9fa5]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
  }

  // Ensure character has all required fields with default values
  ensureCharacterStructure(character) {
    // Basic character fields
    if (!character.creator) character.creator = "AI生成";
    if (!character.tags) character.tags = [];
    if (!character.character_version) character.character_version = "1.0";
    if (!character.system_prompt) character.system_prompt = "";
    if (!character.post_history_instructions) character.post_history_instructions = "";
    if (!character.creator_notes) character.creator_notes = "";
    if (!character.mes_example) character.mes_example = "";
    if (!character.alternate_greetings) character.alternate_greetings = [];
    
    // Extensions
    if (!character.extensions) {
      character.extensions = {
        talkativeness: 0.5,
        depth_prompt: {
          prompt: "",
          depth: 4,
          role: "system"
        }
      };
    }
    
    // Character book
    if (!character.character_book) {
      character.character_book = {
        name: `${character.name}的世界设定`,
        description: `关于${character.name}所在世界的详细背景信息`,
        scan_depth: 4,
        token_budget: 500,
        recursive_scanning: false,
        entries: []
      };
    } else {
      if (!character.character_book.name) {
        character.character_book.name = `${character.name}的世界设定`;
      }
      if (!character.character_book.description) {
        character.character_book.description = `关于${character.name}所在世界的详细背景信息`;
      }
      if (character.character_book.scan_depth === undefined) {
        character.character_book.scan_depth = 4;
      }
      if (character.character_book.token_budget === undefined) {
        character.character_book.token_budget = 500;
      }
      if (character.character_book.recursive_scanning === undefined) {
        character.character_book.recursive_scanning = false;
      }
      if (!character.character_book.entries) {
        character.character_book.entries = [];
      }
    }
    
    // Ensure character book entries have all required fields
    if (character.character_book.entries) {
      character.character_book.entries.forEach((entry, index) => {
        if (entry.uid === undefined) entry.uid = index + 1;
        if (!entry.key) entry.key = [];
        if (!entry.keysecondary) entry.keysecondary = [];
        if (!entry.comment) entry.comment = "";
        if (!entry.content) entry.content = "";
        if (entry.constant === undefined) entry.constant = false;
        if (entry.selective === undefined) entry.selective = true;
        if (entry.selective_logic === undefined) entry.selective_logic = 0;
        if (entry.order === undefined) entry.order = 100;
        if (entry.position === undefined) entry.position = 0;
        if (entry.probability === undefined) entry.probability = 100;
        if (entry.match_character_description === undefined) entry.match_character_description = true;
        if (entry.match_character_personality === undefined) entry.match_character_personality = false;
        if (entry.match_scenario === undefined) entry.match_scenario = true;
        if (entry.match_creator_notes === undefined) entry.match_creator_notes = false;
      });
    }
    
    // Ensure character has an ID
    if (!character.id && character.name) {
      character.id = this.generateCharacterId(character.name);
    }
  }

  // Get a character by ID
  getCharacter(id) {
    return this.characters.get(id);
  }

  // Get all characters
  getAllCharacters() {
    return Array.from(this.characters.values());
  }

  // Add a new character
  async addCharacter(characterData) {
    try {
      // Validate required fields
      if (!characterData.name) {
        throw new Error('Character must have a name');
      }
      
      // Generate ID if not provided
      if (!characterData.id) {
        characterData.id = this.generateCharacterId(characterData.name);
      }
      
      // Ensure character structure
      this.ensureCharacterStructure(characterData);
      
      // Save to file
      const fileName = `${characterData.id}.json`;
      const filePath = path.join(this.charactersDir, fileName);
      
      await fs.writeFile(filePath, JSON.stringify(characterData, null, 2));
      
      // Add to memory
      this.characters.set(characterData.id, characterData);
      
      console.log(`Added character: ${characterData.name}`);
      return characterData;
    } catch (error) {
      console.error('Error adding character:', error);
      throw error;
    }
  }

  // Update an existing character
  async updateCharacter(id, characterData) {
    try {
      // Check if character exists
      if (!this.characters.has(id)) {
        throw new Error(`Character with id ${id} not found`);
      }
      
      // Ensure ID consistency
      characterData.id = id;
      
      // Generate ID from name if not provided (for updates)
      if (!characterData.id && characterData.name) {
        characterData.id = this.generateCharacterId(characterData.name);
      }
      
      // Ensure character structure
      this.ensureCharacterStructure(characterData);
      
      // Save to file
      const fileName = `${id}.json`;
      const filePath = path.join(this.charactersDir, fileName);
      
      await fs.writeFile(filePath, JSON.stringify(characterData, null, 2));
      
      // Update in memory
      this.characters.set(id, characterData);
      
      console.log(`Updated character: ${characterData.name}`);
      return characterData;
    } catch (error) {
      console.error('Error updating character:', error);
      throw error;
    }
  }

  // Delete a character
  async deleteCharacter(id) {
    try {
      // Check if character exists
      if (!this.characters.has(id)) {
        throw new Error(`Character with id ${id} not found`);
      }
      
      // Delete file
      const fileName = `${id}.json`;
      const filePath = path.join(this.charactersDir, fileName);
      
      await fs.unlink(filePath);
      
      // Remove from memory
      this.characters.delete(id);
      
      console.log(`Deleted character with id: ${id}`);
      return true;
    } catch (error) {
      console.error('Error deleting character:', error);
      throw error;
    }
  }
}

module.exports = CharacterManager;