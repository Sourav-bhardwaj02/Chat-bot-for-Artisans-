const express = require('express');
const memoryManager = require('../../lib/memory-manager');
const { 
  handleEnhancedChat,
  handleProductSearch, 
  handleBusinessHelp,
  getUserProfile,
  addProduct,
  getAllProducts,
  searchProductsAPI,
  getMemoryStats 
} = require('../controllers/enhancedArtisanController');

const router = express.Router();

// Main chat with memory
router.post('/', handleEnhancedChat);

// Product search 
router.post('/search-products', handleProductSearch);

// Business help
router.post('/business-help', handleBusinessHelp);

// User management
router.get('/user/:userId/profile', getUserProfile);

// Product management  
router.post('/admin/add-product', addProduct);
router.get('/products', getAllProducts);
router.get('/search', searchProductsAPI);

// Analytics
router.get('/analytics', getMemoryStats);

// Training endpoints
router.post('/train', (req, res) => {
  const { userMessage, intent, entities, response, language } = req.body;
  memoryManager.addTrainingExample(userMessage, intent, entities, response, language);
  res.json({ success: true, message: 'Training example added' });
});

// Export user data (GDPR compliance)
router.get('/user/:userId/export', (req, res) => {
  const userData = memoryManager.getUserMemory(req.params.userId);
  res.json({ success: true, userData });
});

// Health check
router.get('/health', (req, res) => {
  res.json({ 
    status: 'ok',
    message: 'Enhanced AI Chat API is running',
    features: ['Memory', 'Product Search', 'Business Help'],
    timestamp: new Date().toISOString()
  });
});

module.exports = router;