const { getGeminiModel } = require('../../config/gemini');
const memoryManager = require('../../lib/memory-manager');

class EnhancedArtisanAI {
  constructor() {
    this.conversationFlow = {
      'greeting': { next: 'needs_assessment', progress: 20 },
      'needs_assessment': { next: 'product_recommendation', progress: 40 },
      'product_recommendation': { next: 'business_guidance', progress: 60 },
      'business_guidance': { next: 'onboarding', progress: 80 },
      'onboarding': { next: 'completed', progress: 100 }
    };

    this.systemPrompts = {
      english: `You are an AI assistant for an Indian artisan marketplace. Your capabilities:

1. REMEMBER user preferences and conversation history
2. RECOMMEND products from our database based on budget and preferences  
3. PROVIDE business guidance to artisans
4. HELP customers find perfect handmade products
5. SWITCH between English and Hindi seamlessly

When users ask for products:
- Ask about budget range
- Show relevant products with prices in INR
- Include artisan names and locations
- Provide product IDs for ordering

Remember to be warm, helpful, and culturally sensitive.`,

      hindi: `आप एक भारतीय कारीगर बाज़ार के लिए AI सहायक हैं। आपकी क्षमताएं:

1. उपयोगकर्ता की प्राथमिकताओं और बातचीत का इतिहास याद रखें
2. बजट और पसंद के आधार पर हमारे डेटाबेस से उत्पादों की सिफारिश करें
3. कारीगरों को व्यावसायिक मार्गदर्शन प्रदान करें
4. ग्राहकों को सही हस्तनिर्मित उत्पाद खोजने में मदद करें
5. अंग्रेजी और हिंदी के बीं आसानी से स्विच करें

जब उपयोगकर्ता उत्पादों के लिए पूछें:
- बजट सीमा के बारे में पूछें
- INR में कीमतों के साथ संबंधित उत्पाद दिखाएं
- कारीगर के नाम और स्थान शामिल करें
- ऑर्डर के लिए उत्पाद ID प्रदान करें

गर्मजोशी से, सहायक और सांस्कृतिक रूप से संवेदनशील रहना याद रखें।`
    };
  }

  async handleChatMessage(req, res) {
    try {
      const { 
        message, 
        userId = 'anonymous_' + Date.now(), 
        language = 'english',
        requestType = 'chat'
      } = req.body;

      if (!message || !message.trim()) {
        return res.status(400).json({ 
          error: 'Message is required',
          response: language === 'hindi' ? 'कृपया कोई संदेश भेजें।' : 'Please send a message.'
        });
      }

      const userMemory = memoryManager.getUserMemory(userId);
      userMemory.preferences.language = language;

      const analysis = this.analyzeMessage(message, language);
      
      let response;
      switch (requestType) {
        case 'product_search':
          response = await this.handleProductSearch(message, analysis, userMemory, language);
          break;
        case 'business_help':
          response = await this.handleBusinessHelp(message, analysis, userMemory, language);
          break;
        default:
          response = await this.handleGeneralChat(message, analysis, userMemory, language);
      }

      userMemory.conversationHistory.push({
        timestamp: new Date(),
        userMessage: message,
        aiResponse: response.response,
        intent: analysis.intent,
        entities: analysis.entities
      });

      if (userMemory.conversationHistory.length > 10) {
        userMemory.conversationHistory = userMemory.conversationHistory.slice(-10);
      }

      memoryManager.updateUserMemory(userId, userMemory);

      memoryManager.addTrainingExample(
        message, 
        analysis.intent, 
        analysis.entities, 
        response.response, 
        language
      );

      res.json({
        ...response,
        userId: userId,
        currentFlow: userMemory.currentFlow,
        progress: this.conversationFlow[userMemory.currentFlow]?.progress || 100
      });

    } catch (error) {
      console.error('Enhanced AI Error:', error);
      
      const errorResponse = language === 'hindi' ? 
        "मुझे कुछ तकनीकी समस्या हो रही है। कृपया फिर से कोशिश करें।" :
        "I'm experiencing some technical issues. Please try again.";
      
      res.status(500).json({ 
        error: 'AI processing error',
        response: errorResponse
      });
    }
  }

  analyzeMessage(message, language) {
    const lowerMessage = message.toLowerCase();
    
    let intent = 'general';
    if (this.containsAny(lowerMessage, ['buy', 'purchase', 'खरीदना', 'खरीद', 'चाहिए', 'leni', 'लेनी'])) {
      intent = 'product_search';
    } else if (this.containsAny(lowerMessage, ['business', 'selling', 'व्यवसाय', 'बेचना', 'कारोबार'])) {
      intent = 'business_help';
    } else if (this.containsAny(lowerMessage, ['help', 'support', 'मदद', 'सहायता'])) {
      intent = 'support';
    }

    const entities = {
      budget: this.extractBudget(message),
      productType: this.extractProductType(message, language),
      location: this.extractLocation(message),
      urgency: this.extractUrgency(message, language)
    };

    return { intent, entities };
  }

  containsAny(text, keywords) {
    return keywords.some(keyword => text.includes(keyword));
  }

  extractBudget(message) {
    const budgetPatterns = [
      /₹\s*(\d+)/g,
      /(\d+)\s*rupees?/gi,
      /(\d+)\s*rs/gi,
      /(\d+)\s*रुपए/g,
      /under\s*(\d+)/gi,
      /below\s*(\d+)/gi,
      /(\d+)\s*से\s*कम/g
    ];

    for (const pattern of budgetPatterns) {
      const match = message.match(pattern);
      if (match) {
        const amount = parseInt(match[1] || match[0].replace(/[^\d]/g, ''));
        return { min: 0, max: amount };
      }
    }

    const rangePattern = /(\d+)\s*(?:to|से)\s*(\d+)/gi;
    const rangeMatch = message.match(rangePattern);
    if (rangeMatch) {
      const numbers = rangeMatch[0].match(/\d+/g);
      if (numbers && numbers.length >= 2) {
        return { min: parseInt(numbers[0]), max: parseInt(numbers[1]) };
      }
    }

    return null;
  }

  extractProductType(message, language) {
    const productKeywords = {
      pottery: {
        english: ['pottery', 'bowl', 'mug', 'vase', 'ceramic'],
        hindi: ['मिट्टी', 'कटोरा', 'मग', 'फूलदान', 'बर्तन']
      },
      jewelry: {
        english: ['jewelry', 'earring', 'necklace', 'ring', 'bracelet'],
        hindi: ['आभूषण', 'गहने', 'कान', 'हार', 'अंगूठी', 'कड़ा']
      },
      textiles: {
        english: ['scarf', 'saree', 'fabric', 'textile', 'cloth'],
        hindi: ['स्कार्फ', 'साड़ी', 'कपड़ा', 'वस्त्र', 'कपड़े']
      }
    };

    const lowerMessage = message.toLowerCase();
    
    for (const [type, keywords] of Object.entries(productKeywords)) {
      const relevantKeywords = keywords[language] || keywords.english;
      if (relevantKeywords.some(keyword => lowerMessage.includes(keyword))) {
        return type;
      }
    }

    return null;
  }

  extractLocation(message) {
    const indianCities = ['delhi', 'mumbai', 'bangalore', 'chennai', 'kolkata', 'jaipur', 'varanasi'];
    const lowerMessage = message.toLowerCase();
    
    for (const city of indianCities) {
      if (lowerMessage.includes(city)) {
        return city;
      }
    }
    return null;
  }

  extractUrgency(message, language) {
    const urgencyKeywords = {
      english: ['urgent', 'asap', 'quickly', 'soon', 'fast'],
      hindi: ['जल्दी', 'तुरंत', 'शीघ्र', 'जल्द']
    };

    const keywords = urgencyKeywords[language] || urgencyKeywords.english;
    const lowerMessage = message.toLowerCase();
    
    return keywords.some(keyword => lowerMessage.includes(keyword));
  }

  async handleProductSearch(message, analysis, userMemory, language) {
    const { entities } = analysis;
    
    if (entities.budget) {
      userMemory.preferences.budget = entities.budget;
    }
    if (entities.productType) {
      if (!userMemory.preferences.interests.includes(entities.productType)) {
        userMemory.preferences.interests.push(entities.productType);
      }
    }

    const recommendedProducts = memoryManager.searchProducts({
      budget: entities.budget,
      category: entities.productType,
      location: entities.location
    });
    
    const model = getGeminiModel();
    const prompt = `User is looking for products with these details:
Budget: ${entities.budget ? `₹${entities.budget.min}-${entities.budget.max}` : 'Not specified'}
Product Type: ${entities.productType || 'Any'}
Message: "${message}"
Language: ${language}

Recommended Products:
${recommendedProducts.map(p => `- ${p.name[language]} (₹${p.price}) by ${p.artisan}, ${p.location}`).join('\n')}

Previous interests: ${userMemory.preferences.interests.join(', ')}

Respond in ${language} with:
1. Acknowledge their request
2. Show the recommended products with prices
3. Ask about specific preferences
4. Be conversational and helpful`;

    const result = await model.generateContent(prompt);
    const aiResponse = result.response.text();

    userMemory.currentFlow = 'product_recommendation';

    return {
      response: aiResponse,
      products: recommendedProducts,
      searchResults: {
        total: recommendedProducts.length,
        budget: entities.budget,
        category: entities.productType
      }
    };
  }

  async handleBusinessHelp(message, analysis, userMemory, language) {
    const model = getGeminiModel();
    const systemPrompt = this.systemPrompts[language];
    
    const prompt = `${systemPrompt}

User's business help request: "${message}"
User's background: ${JSON.stringify(userMemory.preferences)}
Previous conversations: ${userMemory.conversationHistory.slice(-3).map(h => `User: ${h.userMessage}, AI: ${h.aiResponse.substring(0, 100)}`).join('\n')}

Provide practical business advice in ${language}.`;

    const result = await model.generateContent(prompt);
    const aiResponse = result.response.text();

    userMemory.currentFlow = 'business_guidance';

    return {
      response: aiResponse,
      businessAdvice: true,
      resources: this.getBusinessResources(language)
    };
  }

  async handleGeneralChat(message, analysis, userMemory, language) {
    const model = getGeminiModel();
    const systemPrompt = this.systemPrompts[language];
    
    const conversationContext = userMemory.conversationHistory.slice(-3)
      .map(h => `User: ${h.userMessage}\nAI: ${h.aiResponse}`)
      .join('\n\n');

    const prompt = `${systemPrompt}

Previous conversation:
${conversationContext}

User's current message: "${message}"
User preferences: ${JSON.stringify(userMemory.preferences)}
Current flow: ${userMemory.currentFlow}

Respond naturally in ${language}. If they're asking about products, offer to help them find something. If they need business help, offer guidance.`;

    const result = await model.generateContent(prompt);
    const aiResponse = result.response.text();

    if (analysis.intent === 'product_search' && userMemory.currentFlow === 'greeting') {
      userMemory.currentFlow = 'needs_assessment';
    }

    return {
      response: aiResponse,
      suggestions: this.getSuggestions(analysis.intent, language)
    };
  }

  getBusinessResources(language) {
    const resources = {
      english: [
        { title: 'Product Photography Guide', url: '/guides/photography' },
        { title: 'Pricing Calculator', url: '/tools/pricing' },
        { title: 'Marketing Templates', url: '/resources/marketing' }
      ],
      hindi: [
        { title: 'उत्पाद फोटोग्राफी गाइड', url: '/guides/photography' },
        { title: 'मूल्य निर्धारण कैलकुलेटर', url: '/tools/pricing' },
        { title: 'मार्केटिंग टेम्प्लेट', url: '/resources/marketing' }
      ]
    };

    return resources[language] || resources.english;
  }

  getSuggestions(intent, language) {
    const suggestions = {
      english: {
        product_search: [
          'Show me pottery items under ₹1000',
          'I want to buy jewelry from Rajasthan',
          'What textile products do you have?'
        ],
        business_help: [
          'How do I price my handmade items?',
          'Help me with marketing strategies',
          'What are the best shipping practices?'
        ],
        general: [
          'Tell me about featured artisans',
          'What\'s popular this week?',
          'How does your platform work?'
        ]
      },
      hindi: {
        product_search: [
          'मुझे ₹1000 से कम के मिट्टी के सामान दिखाएं',
          'मैं राजस्थान से आभूषण खरीदना चाहता हूं',
          'आपके पास कौन से वस्त्र उत्पाद हैं?'
        ],
        business_help: [
          'मैं अपनी हस्तनिर्मित वस्तुओं की कीमत कैसे तय करूं?',
          'मार्केटिंग रणनीतियों में मेरी मदद करें',
          'सबसे अच्छी शिपिंग प्रथाएं क्या हैं?'
        ],
        general: [
          'मुझे फीचर्ड कारीगरों के बारे में बताएं',
          'इस सप्ताह क्या लोकप्रिय है?',
          'आपका प्लेटफॉर्म कैसे काम करता है?'
        ]
      }
    };

    return suggestions[language]?.[intent] || suggestions[language]?.general || [];
  }
}

const enhancedAI = new EnhancedArtisanAI();

const handleEnhancedChat = async (req, res) => {
  await enhancedAI.handleChatMessage(req, res);
};

const handleProductSearch = async (req, res) => {
  req.body.requestType = 'product_search';
  await enhancedAI.handleChatMessage(req, res);
};

const handleBusinessHelp = async (req, res) => {
  req.body.requestType = 'business_help';
  await enhancedAI.handleChatMessage(req, res);
};

const getUserProfile = (req, res) => {
  const { userId } = req.params;
  const memory = memoryManager.getUserMemory(userId);
  res.json({ success: true, userProfile: memory });
};

const addProduct = async (req, res) => {
  try {
    const { category, product } = req.body;
    const productId = await memoryManager.addProduct(category, product);
    res.json({ success: true, message: 'Product added successfully', productId });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getAllProducts = (req, res) => {
  const products = memoryManager.productDatabase;
  res.json({ success: true, products });
};

const searchProductsAPI = (req, res) => {
  const { budget, category, location, query } = req.query;
  
  const filters = {
    budget: budget ? {
      min: parseInt(req.query.minBudget) || 0,
      max: parseInt(req.query.maxBudget) || Infinity
    } : null,
    category: category,
    location: location
  };

  const products = memoryManager.searchProducts(filters);
  res.json({ success: true, products, total: products.length });
};

const getMemoryStats = (req, res) => {
  const analytics = memoryManager.getAnalytics();
  res.json({ success: true, analytics });
};

module.exports = {
  handleEnhancedChat,
  handleProductSearch,
  handleBusinessHelp,
  getUserProfile,
  addProduct,
  getAllProducts,
  searchProductsAPI,
  getMemoryStats
};