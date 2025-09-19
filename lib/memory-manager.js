const fs = require('fs').promises;
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const TRAINING_FILE = path.join(DATA_DIR, 'training.json');

class MemoryManager {
  constructor() {
    this.userMemory = new Map();
    this.productDatabase = {};
    this.trainingData = [];
    this.initializeDataDirectory();
    this.loadAllData();
  }

  async initializeDataDirectory() {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      console.log('📁 Data directory initialized');
    } catch (error) {
      console.error('Error creating data directory:', error);
    }
  }

  async loadAllData() {
    try {
      await this.loadUserMemory();
      await this.loadProductDatabase();
      await this.loadTrainingData();
      console.log('🔄 All data loaded successfully');
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }

  async loadUserMemory() {
    try {
      const data = await fs.readFile(USERS_FILE, 'utf8');
      const users = JSON.parse(data);
      this.userMemory = new Map(Object.entries(users));
      console.log(`👥 Loaded ${this.userMemory.size} users from memory`);
    } catch (error) {
      console.log('📝 No existing user memory found, starting fresh');
      this.userMemory = new Map();
    }
  }

  async saveUserMemory() {
    try {
      const users = Object.fromEntries(this.userMemory);
      await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
      console.log('💾 User memory saved successfully');
    } catch (error) {
      console.error('Error saving user memory:', error);
    }
  }

  async loadProductDatabase() {
    try {
      const data = await fs.readFile(PRODUCTS_FILE, 'utf8');
      this.productDatabase = JSON.parse(data);
      console.log(`🛍️ Loaded ${Object.keys(this.productDatabase).length} product categories`);
    } catch (error) {
      console.log('📦 No existing product database found, using default');
      const { ARTISAN_KNOWLEDGE } = require('./artisan-knowledge');
      this.productDatabase = ARTISAN_KNOWLEDGE.sampleProducts;
      await this.saveProductDatabase();
    }
  }

  async saveProductDatabase() {
    try {
      await fs.writeFile(PRODUCTS_FILE, JSON.stringify(this.productDatabase, null, 2));
      console.log('💾 Product database saved successfully');
    } catch (error) {
      console.error('Error saving product database:', error);
    }
  }

  async loadTrainingData() {
    try {
      const data = await fs.readFile(TRAINING_FILE, 'utf8');
      this.trainingData = JSON.parse(data);
      console.log(`🤖 Loaded ${this.trainingData.length} training examples`);
    } catch (error) {
      console.log('📚 No existing training data found, starting fresh');
      this.trainingData = [];
    }
  }

  async saveTrainingData() {
    try {
      await fs.writeFile(TRAINING_FILE, JSON.stringify(this.trainingData, null, 2));
      console.log('💾 Training data saved successfully');
    } catch (error) {
      console.error('Error saving training data:', error);
    }
  }

  addTrainingExample(userMessage, intent, entities, response, language) {
    const trainingExample = {
      id: Date.now(),
      timestamp: new Date(),
      input: userMessage,
      intent: intent,
      entities: entities,
      expectedResponse: response,
      language: language,
      userId: 'anonymous'
    };

    this.trainingData.push(trainingExample);
    this.saveTrainingData();
    console.log('📖 New training example added:', intent);
  }

  getUserMemory(userId) {
    if (!this.userMemory.has(userId)) {
      this.userMemory.set(userId, {
        preferences: {
          language: 'english',
          budget: null,
          interests: [],
          previousPurchases: [],
          favoriteArtisans: []
        },
        conversationHistory: [],
        currentFlow: 'greeting',
        lastActive: new Date(),
        totalInteractions: 0
      });
    }
    return this.userMemory.get(userId);
  }

  updateUserMemory(userId, updates) {
    const memory = this.getUserMemory(userId);
    Object.assign(memory, updates);
    memory.lastActive = new Date();
    memory.totalInteractions++;
    this.userMemory.set(userId, memory);
    
    if (memory.totalInteractions % 5 === 0) {
      this.saveUserMemory();
    }
  }

  async addProduct(category, product) {
    if (!this.productDatabase[category]) {
      this.productDatabase[category] = [];
    }
    
    product.id = Date.now();
    product.addedAt = new Date();
    this.productDatabase[category].push(product);
    
    await this.saveProductDatabase();
    return product.id;
  }

  searchProducts(filters) {
    let allProducts = [];
    
    Object.values(this.productDatabase).forEach(categoryProducts => {
      allProducts = allProducts.concat(categoryProducts);
    });

    if (filters.budget) {
      allProducts = allProducts.filter(p => 
        p.price >= (filters.budget.min || 0) && 
        p.price <= (filters.budget.max || Infinity)
      );
    }

    if (filters.category) {
      const categoryProducts = this.productDatabase[filters.category] || [];
      allProducts = allProducts.filter(p => categoryProducts.includes(p));
    }

    if (filters.location) {
      allProducts = allProducts.filter(p => 
        p.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    return allProducts.slice(0, 10);
  }

  getAnalytics() {
    const totalUsers = this.userMemory.size;
    const totalProducts = Object.values(this.productDatabase).flat().length;
    const totalTrainingExamples = this.trainingData.length;

    let languageStats = { english: 0, hindi: 0 };
    let interestStats = {};
    
    for (const [userId, memory] of this.userMemory) {
      languageStats[memory.preferences.language]++;
      
      memory.preferences.interests.forEach(interest => {
        interestStats[interest] = (interestStats[interest] || 0) + 1;
      });
    }

    return {
      users: {
        total: totalUsers,
        languagePreference: languageStats,
        popularInterests: interestStats
      },
      products: {
        total: totalProducts,
        categories: Object.keys(this.productDatabase)
      },
      training: {
        total: totalTrainingExamples,
        recentExamples: this.trainingData.slice(-10)
      }
    };
  }
}

const memoryManager = new MemoryManager();

setInterval(async () => {
  await memoryManager.saveUserMemory();
  await memoryManager.saveProductDatabase();
}, 10 * 60 * 1000);

module.exports = memoryManager;