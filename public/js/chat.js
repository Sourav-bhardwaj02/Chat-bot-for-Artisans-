class ArtisanChat {
  constructor() {
    this.messages = [];
    this.currentStep = 'introduction';
    this.language = 'english';
    this.isTyping = false;
    this.userId = this.generateUserId();
    this.artisanData = {
      name: '',
      craftType: '',
      experience: '',
      challenges: [],
      goals: ''
    };

    this.translations = {
      english: {
        welcome: "Hello! Welcome to our artisan marketplace! I'm here to help you start and scale your business with us. May I know your name and what kind of products you create?",
        header: "Artisan Business Assistant",
        subtitle: "Helping you scale your craft business",
        placeholder: "Tell me about your craft and business goals...",
        getting_started: "Getting Started",
        business_setup: "Business Setup",
        recommendations: "Recommendations",
        marketing_help: "📢 Marketing Help",
        pricing_guide: "💰 Pricing Guide",
        start_selling: "🛒 Start Selling",
        typing: "AI is typing...",
        switch_language: "हिंदी में बदलें",
        buy_now: "Buy Now",
        by_artisan: "By"
      },
       hindi: {
        welcome: "नमस्ते! हमारे कारीगर बाज़ार में आपका स्वागत है! मैं यहाँ आपके व्यवसाय को शुरू करने और बढ़ाने में आपकी मदद करने के लिए हूँ। क्या आप मुझे अपना नाम और आप किस तरह के उत्पाद बनाते हैं, बता सकते हैं?",
        header: "कारीगर व्यवसाय सहायक",
        subtitle: "आपके शिल्प व्यवसाय को बढ़ाने में मदद",
        placeholder: "अपने शिल्प और व्यावसायिक लक्ष्यों के बारे में बताएं...",
        getting_started: "शुरुआत",
        business_setup: "व्यवसाय सेटअप",
        recommendations: "सुझाव",
        marketing_help: "📢 मार्केटिंग सहायता",
        pricing_guide: "💰 मूल्य निर्धारण गाइड",
        start_selling: "🛒 बेचना शुरू करें",
        typing: "AI टाइप कर रहा है...",
        switch_language: "Switch to English",
        buy_now: "खरीदें",
        by_artisan: "द्वारा"
      }
    };

    this.conversationSteps = ['introduction', 'craft_type', 'experience', 'current_challenges', 'business_goals', 'recommendations'];

    this.init();
  }

  generateUserId() {
    let userId = localStorage.getItem('artisan_user_id');
    if (!userId) {
      userId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      localStorage.setItem('artisan_user_id', userId);
    }
    return userId;
  }

  init() {
    this.bindEvents();
    this.updateUI();
    this.addWelcomeMessage();
    this.autoResizeTextarea();
    this.checkAPIHealth();
  }

  async checkAPIHealth() {
    try {
      const response = await fetch('/api/chat/health');
      const data = await response.json();
      console.log('🟢 API Status:', data);
    } catch (error) {
      console.error('🔴 API Health Check Failed:', error);
      this.showError('Connection issues detected. Some features may not work properly.');
    }
  }

  bindEvents() {
    document.getElementById('send-button').addEventListener('click', () => {
      this.handleSendMessage();
    });

    document.getElementById('message-input').addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        this.handleSendMessage();
      }
    });

    document.getElementById('language-toggle').addEventListener('click', () => {
      this.switchLanguage();
    });

    document.querySelectorAll('.quick-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const message = e.currentTarget.dataset.message;
        this.setMessage(message);
      });
    });

    document.getElementById('message-input').addEventListener('input', () => {
      this.autoResizeTextarea();
    });
  }

  updateUI() {
    const t = this.translations[this.language];
    
    document.getElementById('header-title').textContent = t.header;
    document.getElementById('header-subtitle').textContent = t.subtitle;
    document.getElementById('language-text').textContent = t.switch_language;
    
    document.getElementById('progress-start').textContent = t.getting_started;
    document.getElementById('progress-middle').textContent = t.business_setup;
    document.getElementById('progress-end').textContent = t.recommendations;
    
    document.getElementById('message-input').placeholder = t.placeholder;
    document.getElementById('typing-text').textContent = t.typing;
    
    const quickBtns = document.querySelectorAll('.quick-btn .quick-text');
    if (quickBtns.length >= 3) {
      quickBtns[0].textContent = t.marketing_help.replace('📢 ', '');
      quickBtns[1].textContent = t.pricing_guide.replace('💰 ', '');
      quickBtns[2].textContent = t.start_selling.replace('🛒 ', '');
    }

    const marketingMessage = this.language === 'hindi' ? 
      "मुझे अपने उत्पादों का मार्केटिंग करने में मदद चाहिए" : 
      "I need help with marketing my products";
    const pricingMessage = this.language === 'hindi' ? 
      "मैं अपनी हस्तनिर्मित वस्तुओं की कीमत कैसे तय करूं?" : 
      "How do I price my handmade items?";
    const sellingMessage = this.language === 'hindi' ? 
      "मैं ऑनलाइन बेचना शुरू करना चाहता हूं" : 
      "I want to start selling online";

    const quickButtons = document.querySelectorAll('.quick-btn');
    if (quickButtons.length >= 3) {
      quickButtons[0].dataset.message = marketingMessage;
      quickButtons[1].dataset.message = pricingMessage;
      quickButtons[2].dataset.message = sellingMessage;
    }
  }

  addWelcomeMessage() {
    const welcomeMessage = {
      id: 1,
      type: 'bot',
      content: this.translations[this.language].welcome,
      timestamp: new Date()
    };
    
    this.messages = [welcomeMessage];
    this.renderMessages();
  }

  switchLanguage() {
    this.language = this.language === 'english' ? 'hindi' : 'english';
    this.currentStep = 'introduction';
    this.updateUI();
    this.addWelcomeMessage();
    this.updateProgress();
  }

  setMessage(message) {
    document.getElementById('message-input').value = message;
    document.getElementById('message-input').focus();
  }

  async handleSendMessage() {
    const input = document.getElementById('message-input');
    const message = input.value.trim();
    
    if (!message || this.isTyping) return;

    const userMessage = {
      id: this.messages.length + 1,
      type: 'user',
      content: message,
      timestamp: new Date()
    };

    this.messages.push(userMessage);
    input.value = '';
    this.autoResizeTextarea();
    this.renderMessages();
    this.scrollToBottom();
    this.showTypingIndicator();

    try {
      const response = await fetch('/api/chat/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message,
          userId: this.userId,
          language: this.language,
          timestamp: new Date().toISOString()
        })
      });

      const data = await response.json();
      this.hideTypingIndicator();

      if (response.ok) {
        const botMessage = {
          id: this.messages.length + 1,
          type: 'bot',
          content: data.response,
          timestamp: new Date(),
          products: data.products || [],
          suggestions: data.suggestions || []
        };

        this.messages.push(botMessage);

        if (data.progress) {
          document.getElementById('progress-fill').style.width = `${data.progress}%`;
        }

        this.trainAI(message, data.response, data.intent, data.entities);
      } else {
        const errorMessage = {
          id: this.messages.length + 1,
          type: 'bot',
          content: data.response || (this.language === 'hindi' ? 
            'खुशी से मदद करूंगा! कृपया फिर से कोशिश करें।' : 
            'Happy to help! Please try again.'),
          timestamp: new Date()
        };
        this.messages.push(errorMessage);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      this.hideTypingIndicator();
      
      const fallbackMessage = {
        id: this.messages.length + 1,
        type: 'bot',
        content: this.language === 'hindi' ? 
          'मुझे कनेक्शन में समस्या हो रही है। क्या आप फिर से कोशिश कर सकते हैं?' :
          'I\'m having connection issues. Could you please try again?',
        timestamp: new Date()
      };
      this.messages.push(fallbackMessage);
    }

    this.renderMessages();
    this.scrollToBottom();
  }

  async trainAI(userMessage, aiResponse, intent, entities) {
    try {
      await fetch('/api/chat/train', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userMessage,
          intent,
          entities,
          response: aiResponse,
          language: this.language,
          userId: this.userId
        })
      });
    } catch (error) {
      console.error('Training failed:', error);
    }
  }

  showTypingIndicator() {
    this.isTyping = true;
    document.getElementById('typing-indicator').classList.remove('hidden');
    document.getElementById('send-button').disabled = true;
    document.getElementById('send-button').classList.add('loading');
    this.scrollToBottom();
  }

  hideTypingIndicator() {
    this.isTyping = false;
    document.getElementById('typing-indicator').classList.add('hidden');
    document.getElementById('send-button').disabled = false;
    document.getElementById('send-button').classList.remove('loading');
  }

  updateProgress() {
    const currentIndex = this.conversationSteps.indexOf(this.currentStep);
    const progress = ((currentIndex + 1) / this.conversationSteps.length) * 100;
    document.getElementById('progress-fill').style.width = `${Math.min(progress, 100)}%`;
  }

  renderMessages() {
    const container = document.getElementById('chat-messages');
    container.innerHTML = '';

    this.messages.forEach(message => {
      const messageEl = this.createMessageElement(message);
      container.appendChild(messageEl);
    });
  }

  createMessageElement(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${message.type}`;

    const avatar = document.createElement('div');
    avatar.className = `avatar ${message.type}-avatar`;
    const icon = document.createElement('i');
    icon.setAttribute('data-lucide', message.type === 'user' ? 'user' : 'bot');
    avatar.appendChild(icon);

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';

    const content = document.createElement('div');
    content.className = 'message-content';
    content.textContent = message.content;

    bubble.appendChild(content);

    if (message.products && message.products.length > 0) {
      const productsContainer = document.createElement('div');
      productsContainer.className = 'products-container';
      
      message.products.forEach(product => {
        const productCard = this.createProductCard(product);
        productsContainer.appendChild(productCard);
      });
      
      bubble.appendChild(productsContainer);
    }

    const time = document.createElement('div');
    time.className = 'message-time';
    time.textContent = this.formatTime(message.timestamp);
    bubble.appendChild(time);

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(bubble);

    setTimeout(() => {
      if (typeof lucide !== 'undefined') {
        lucide.createIcons();
      }
    }, 0);

    return messageDiv;
  }

  createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    
    const currentLang = this.language;
    const productName = product.name[currentLang] || product.name.english;
    const t = this.translations[currentLang];
    
    card.innerHTML = `
      <div class="product-image">
        <img src="/images/products/${product.images?.[0] || 'placeholder.jpg'}" 
             alt="${productName}" 
             onerror="this.src='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjEyMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjZjNmNGY2Ii8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxNCIgZmlsbD0iIzljYTNhZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPvCfk6Y8L3RleHQ+PC9zdmc+'" />
      </div>
      <div class="product-info">
        <h4>${productName}</h4>
        <p class="product-price">₹${product.price}</p>
        <p class="product-artisan">${t.by_artisan} ${product.artisan}, ${product.location}</p>
        <button class="buy-btn" onclick="window.artisanChat.buyProduct(${product.id})">
          ${t.buy_now}
        </button>
      </div>
    `;
    
    return card;
  }

  async buyProduct(productId) {
    console.log('Buying product:', productId);
    
    try {
      const response = await fetch('/api/chat/purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: this.userId,
          productId: productId,
          timestamp: new Date().toISOString()
        })
      });

      if (response.ok) {
        alert(this.language === 'hindi' ? 
          'धन्यवाद! आपका ऑर्डर प्राप्त हुआ।' : 
          'Thank you! Your order has been received.');
      }
    } catch (error) {
      console.error('Purchase error:', error);
      alert(this.language === 'hindi' ? 
        'ऑर्डर में समस्या हुई। कृपया फिर से कोशिश करें।' :
        'Order failed. Please try again.');
    }
  }

  formatTime(timestamp) {
    return timestamp.toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
  }

  scrollToBottom() {
    const container = document.getElementById('chat-messages');
    setTimeout(() => {
      container.scrollTop = container.scrollHeight;
    }, 100);
  }

  autoResizeTextarea() {
    const textarea = document.getElementById('message-input');
    textarea.style.height = 'auto';
    
    const maxHeight = parseInt(getComputedStyle(textarea).maxHeight);
    const newHeight = Math.min(textarea.scrollHeight, maxHeight);
    
    textarea.style.height = newHeight + 'px';
  }

  showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #fee2e2;
      color: #dc2626;
      padding: 12px 16px;
      border-radius: 8px;
      border: 1px solid #fecaca;
      z-index: 1000;
      max-width: 300px;
      font-size: 14px;
    `;
    errorDiv.textContent = message;
    
    document.body.appendChild(errorDiv);
    
    setTimeout(() => {
      errorDiv.remove();
    }, 5000);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const chat = new ArtisanChat();
  window.artisanChat = chat;
  
  console.log('🚀 Artisan Chat initialized successfully!');
  console.log('🔧 Access chat instance via window.artisanChat for debugging');
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registered: ', registration);
      })
      .catch(registrationError => {
        console.log('SW registration failed: ', registrationError);
      });
  });
}

window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
  
  const errorMessage = document.createElement('div');
  errorMessage.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #fee2e2;
    color: #dc2626;
    padding: 12px 16px;
    border-radius: 8px;
    border: 1px solid #fecaca;
    z-index: 1000;
    max-width: 300px;
  `;
  errorMessage.textContent = 'Something went wrong. Please refresh the page.';
  
  document.body.appendChild(errorMessage);
  
  setTimeout(() => {
    errorMessage.remove();
  }, 5000);
});

if (typeof module !== 'undefined' && module.exports) {
  module.exports = ArtisanChat;
}