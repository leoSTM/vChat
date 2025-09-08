const axios = require('axios');
const { parse } = require('node-html-parser');

class WebSearchService {
  constructor() {
    // Wikipedia API endpoint
    this.wikipediaApiUrl = 'https://en.wikipedia.org/api/rest_v1/page/summary/';
    // For other languages, we'll use the language-specific Wikipedia
    this.wikipediaLangUrls = {
      'chinese': 'https://zh.wikipedia.org/api/rest_v1/page/summary/',
      'japanese': 'https://ja.wikipedia.org/api/rest_v1/page/summary/',
      'korean': 'https://ko.wikipedia.org/api/rest_v1/page/summary/'
    };
    
    // Full Wikipedia API endpoint for more detailed content
    this.wikipediaFullApiUrl = 'https://en.wikipedia.org/api/rest_v1/page/html/';
    this.wikipediaFullLangUrls = {
      'chinese': 'https://zh.wikipedia.org/api/rest_v1/page/html/',
      'japanese': 'https://ja.wikipedia.org/api/rest_v1/page/html/',
      'korean': 'https://ko.wikipedia.org/api/rest_v1/page/html/'
    };
  }

  /**
   * Search the web for information about a character name
   * @param {string} query - The character name to search for
   * @returns {Promise<Object>} Search results with relevant information
   */
  async searchCharacterInfo(query) {
    try {
      // First, try Wikipedia search
      const wikipediaResponse = await this.searchWikipedia(query);
      console.log('Wikipedia search results:', wikipediaResponse); // Log search results for debugging
      if (wikipediaResponse && wikipediaResponse.length > 0) {
        return wikipediaResponse;
      }

      // If no results from Wikipedia, return empty array as per user request
      // We no longer fall back to general search
      console.log('No Wikipedia results found for:', query);
      return [];
    } catch (error) {
      console.error('Error searching for character info:', error.message);
      // Return empty array if search fails
      return [];
    }
  }

  /**
   * Search Wikipedia for character information
   * @param {string} query - The character name to search for
   * @returns {Promise<Array>} Formatted Wikipedia search results
   */
  async searchWikipedia(query) {
    try {
      // Try to detect the language of the query to use appropriate Wikipedia
      const detectedLanguage = this.detectLanguage(query);
      console.log('Detected language:', detectedLanguage);
      
      // Get the appropriate Wikipedia URL for the detected language
      let wikipediaUrl = this.wikipediaApiUrl; // Default to English
      let wikipediaFullUrl = this.wikipediaFullApiUrl; // Default to English
      if (this.wikipediaLangUrls[detectedLanguage]) {
        wikipediaUrl = this.wikipediaLangUrls[detectedLanguage];
        wikipediaFullUrl = this.wikipediaFullLangUrls[detectedLanguage];
      }
      
      console.log('Using Wikipedia URL:', wikipediaUrl);
      
      // Try the language-specific Wikipedia first
      let response;
      try {
        response = await axios.get(`${wikipediaUrl}${encodeURIComponent(query)}`, {
          timeout: 5000 // 5 second timeout
        });
      } catch (error) {
        console.log(`Wikipedia search failed for ${detectedLanguage}, trying English Wikipedia...`);
        // If language-specific Wikipedia fails, try English Wikipedia
        if (wikipediaUrl !== this.wikipediaApiUrl) {
          try {
            response = await axios.get(`${this.wikipediaApiUrl}${encodeURIComponent(query)}`, {
              timeout: 5000 // 5 second timeout
            });
          } catch (englishError) {
            console.log('English Wikipedia search also failed');
            throw englishError;
          }
        } else {
          throw error;
        }
      }

      const data = response.data;
      const results = [];

      // Extract relevant information from the Wikipedia response
      if (data.extract) {
        // Try to get more detailed content from the full Wikipedia page
        let fullContent = '';
        try {
          const fullResponse = await axios.get(`${wikipediaFullUrl}${encodeURIComponent(query)}`, {
            timeout: 10000 // 10 second timeout for full content
          });
          
          // Parse the HTML content to extract sections
          const htmlContent = fullResponse.data;
          const root = parse(htmlContent);
          
          // Extract section headings and content
          const sections = [];
          const sectionHeaders = root.querySelectorAll('h2, h3, h4');
          
          sectionHeaders.forEach(header => {
            const sectionTitle = header.text.trim();
            // Skip empty sections and navigation sections
            if (sectionTitle && !sectionTitle.includes('Navigation') && !sectionTitle.includes('Jump to')) {
              // Get the content following this header until the next header
              let content = '';
              let nextElement = header.nextElementSibling;
              while (nextElement && !['H2', 'H3', 'H4'].includes(nextElement.tagName)) {
                if (nextElement.tagName === 'P') {
                  content += nextElement.text.trim() + '\n';
                }
                nextElement = nextElement.nextElementSibling;
              }
              
              if (content.trim()) {
                sections.push({
                  title: sectionTitle,
                  content: content.trim()
                });
              }
            }
          });
          
          fullContent = sections;
        } catch (fullContentError) {
          console.log('Could not fetch full Wikipedia content:', fullContentError.message);
          fullContent = [];
        }
        
        results.push({
          title: data.title || query,
          description: data.extract,
          source: 'Wikipedia',
          url: data.content_urls ? data.content_urls.desktop.page : null,
          sections: fullContent // Include detailed sections if available
        });
      }

      return results;
    } catch (error) {
      console.error('Error with Wikipedia search:', error.message);
      return [];
    }
  }

  /**
   * Detect the language of a text
   * @param {string} text - Text to analyze
   * @returns {string} Detected language ('chinese', 'japanese', 'korean', or 'english')
   */
  detectLanguage(text) {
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

  /**
   * Analyze user intent for character creation
   * @param {string} query - The character name to analyze
   * @returns {Promise<Object>} Analysis results including whether character exists in media
   */
  async analyzeCharacterIntent(query) {
    try {
      console.log(`Analyzing intent for character: ${query}`);
      
      // Search for the character to see if they exist in media
      const searchResults = await this.searchCharacterInfo(query);
      
      // Check if this is likely a known character from media
      const isKnownCharacter = this.isKnownMediaCharacter(searchResults, query);
      
      // Get the most relevant information
      const relevantInfo = this.extractRelevantCharacterInfo(searchResults, query);
      
      return {
        characterName: query,
        isKnownCharacter: isKnownCharacter,
        sourceInfo: relevantInfo,
        confidence: this.calculateConfidence(searchResults, query),
        worldContext: this.extractWorldContext(searchResults, query, isKnownCharacter)
      };
    } catch (error) {
      console.error('Error analyzing character intent:', error.message);
      // Return default analysis if search fails
      return {
        characterName: query,
        isKnownCharacter: false,
        sourceInfo: null,
        confidence: 0,
        worldContext: this.getDefaultWorldContext(query)
      };
    }
  }

  /**
   * Extract world context information for the character
   * @param {Array} searchResults - Search results to analyze
   * @param {string} query - The character name
   * @param {boolean} isKnownCharacter - Whether this is a known character
   * @returns {Object} World context information
   */
  extractWorldContext(searchResults, query, isKnownCharacter) {
    if (!searchResults || searchResults.length === 0) {
      return this.getDefaultWorldContext(query);
    }

    // For known characters, try to extract world/setting information
    if (isKnownCharacter) {
      // Look for information about the world/setting in the search results
      for (const result of searchResults) {
        if (result.description) {
          // Extract potential world context information
          const worldInfo = this.extractWorldInfo(result.description);
          if (worldInfo) {
            return worldInfo;
          }
        }
      }
    }

    return this.getDefaultWorldContext(query);
  }

  /**
   * Extract world information from text
   * @param {string} text - Text to analyze
   * @returns {Object|null} World information or null
   */
  extractWorldInfo(text) {
    // Look for patterns that indicate world/setting information
    const settingPatterns = [
      /set in (?:the )?(\w+(?:\s+\w+)*) (?:era|period|world)/i,
      /takes place in (?:the )?(\w+(?:\s+\w+)*)/i,
      /background (?:of|in) (?:the )?(\w+(?:\s+\w+)*)/i,
      /universe of (?:the )?(\w+(?:\s+\w+)*)/i
    ];

    for (const pattern of settingPatterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        return {
          setting: match[1],
          type: 'fictional',
          description: `A world/universe where the story takes place`
        };
      }
    }

    return null;
  }

  /**
   * Get default world context for a character
   * @param {string} query - The character name
   * @returns {Object} Default world context
   */
  getDefaultWorldContext(query) {
    return {
      setting: 'contemporary Earth',
      type: 'realistic',
      description: 'A modern Earth setting with current social, political, and cultural norms'
    };
  }

  /**
   * Check if the search results indicate this is a known character from media
   * @param {Array} searchResults - Search results to analyze
   * @param {string} query - The character name
   * @returns {boolean} Whether this is likely a known media character
   */
  isKnownMediaCharacter(searchResults, query) {
    if (!searchResults || searchResults.length === 0) {
      return false;
    }

    // If we have Wikipedia results, this is likely a known character
    const hasWikipediaResults = searchResults.some(result => result.source === 'Wikipedia');
    if (hasWikipediaResults) {
      return true;
    }

    // Keywords that suggest this is a fictional character from media
    const mediaKeywords = [
      'anime', 'manga', 'movie', 'film', 'tv series', 'television', 'novel', 'book',
      'comic', 'video game', 'game', 'series', 'show', 'episode', 'character',
      'fictional', 'novel', 'story', 'literature',
      '动漫', '漫画', '电影', '电视剧', '小说', '游戏', '角色',
      'アニメ', 'マンガ', '映画', 'テレビ番組', '小説', 'ゲーム', 'キャラクター',
      '애니메이션', '만화', '영화', '드라마', '소설', '게임', '캐릭터'
    ];

    // Check if any search result contains media keywords
    for (const result of searchResults) {
      const text = `${result.title} ${result.description}`.toLowerCase();
      if (mediaKeywords.some(keyword => text.includes(keyword))) {
        return true;
      }
    }

    // Check if the query itself suggests a known character
    const knownCharacterPatterns = [
      /rei ayanami/i, /ayanami rei/i, // 绫波丽
      /doraemon/i, // 哆啦A梦
      /sherlock holmes/i, // 福尔摩斯
      /harry potter/i, // 哈利波特
      /darth vader/i, // 达斯·维德
      /spock/i, // 斯波克
      /batman/i, // 蝙蝠侠
      /superman/i, // 超人
      /wonder woman/i, // 神奇女侠
      /绫波丽/i, /零番丽/i,
      /哆啦A梦/i, /ドラえもん/i,
      /ハリー・ポッター/i, /ハリーポッター/i,
      /ダース・ベイダー/i,
      /福尔摩斯/i, /ホームズ/i,
      /スーパーマン/i, /バットマン/i
    ];

    return knownCharacterPatterns.some(pattern => pattern.test(query));
  }

  /**
   * Extract the most relevant character information from search results
   * @param {Array} searchResults - Search results to analyze
   * @param {string} query - The character name
   * @returns {Object|null} Relevant character information or null
   */
  extractRelevantCharacterInfo(searchResults, query) {
    if (!searchResults || searchResults.length === 0) {
      return null;
    }

    // Find the most relevant result (prefer Wikipedia)
    const wikipediaResult = searchResults.find(result => result.source === 'Wikipedia');
    if (wikipediaResult) {
      return {
        title: wikipediaResult.title,
        description: wikipediaResult.description,
        source: wikipediaResult.source,
        url: wikipediaResult.url,
        sections: wikipediaResult.sections || []
      };
    }

    // Otherwise, use the first result
    const firstResult = searchResults[0];
    return {
      title: firstResult.title,
      description: firstResult.description,
      source: firstResult.source,
      url: firstResult.url,
      sections: firstResult.sections || []
    };
  }

  /**
   * Calculate confidence level for the character analysis
   * @param {Array} searchResults - Search results to analyze
   * @param {string} query - The character name
   * @returns {number} Confidence level (0-100)
   */
  calculateConfidence(searchResults, query) {
    if (!searchResults || searchResults.length === 0) {
      return 0;
    }

    let confidence = 0;

    // Check for exact name matches
    const exactMatches = searchResults.filter(result => 
      result.title && result.title.toLowerCase().includes(query.toLowerCase())
    );
    
    if (exactMatches.length > 0) {
      confidence += 30;
    }

    // Check for Wikipedia results (more reliable)
    const hasWikipedia = searchResults.some(result => result.source === 'Wikipedia');
    if (hasWikipedia) {
      confidence += 60;
    }

    // Cap at 100
    return Math.min(confidence, 100);
  }

  /**
   * Perform a general web search using search engines
   * @param {string} query - The search query
   * @returns {Promise<Array>} Formatted search results
   */
  async generalSearch(query) {
    try {
      // For now, we'll return a basic search result structure
      // In a production environment, you would integrate with a proper search API
      return [
        {
          title: query,
          description: `Information about ${query} from web search results.`,
          source: 'General Search'
        }
      ];
    } catch (error) {
      console.error('Error with general search:', error.message);
      return [];
    }
  }

  /**
   * Summarize search results into a coherent description
   * @param {Array} searchResults - Array of search results
   * @returns {string} Summarized description
   */
  summarizeSearchResults(searchResults) {
    if (!searchResults || searchResults.length === 0) {
      return 'No information found about this character.';
    }

    // Combine the most relevant information
    const summaries = searchResults.slice(0, 3).map(result => 
      `${result.title}: ${result.description}`
    );

    return summaries.join('\n\n');
  }
}

module.exports = WebSearchService;