# Artisan Marketplace - Bilingual AI Chatbot

A Node.js application with a bilingual (English/Hindi) AI chatbot that helps local artisans scale their businesses and assists customers in finding handmade products.

## Features

- 🤖 **AI-Powered Chat** - Uses Google's Gemini AI
- 🌍 **Bilingual Support** - English & Hindi 
- 💾 **Memory System** - Remembers user preferences and conversations
- 🛍️ **Product Recommendations** - Smart product suggestions with images
- 📊 **Business Guidance** - Helps artisans grow their business
- 📱 **Responsive Design** - Works on all devices
- 🔄 **Continuous Learning** - AI gets smarter with each interaction

## Installation

1. Clone the repository
2. Install dependencies: `npm install`
3. Get your Gemini API key from [Google AI Studio](https://makersuite.google.com/app/apikey)
4. Create `.env` file: `GEMINI_API_KEY=your_key_here`
5. Start the server: `npm run dev`
6. Open [http://localhost:3000](http://localhost:3000)

## Usage

### For Customers:
- "मुझे pottery चाहिए ₹1000 में" - Get product recommendations
- "I want jewelry from Rajasthan" - Location-specific search
- Switch between English/Hindi anytime

### For Artisans:
- "How do I price my products?" - Business guidance
- "मुझे marketing में help चाहिए" - Marketing strategies
- Get personalized advice for your craft type

## API Endpoints

- `POST /api/chat/` - Main chat endpoint
- `GET /api/chat/analytics` - Memory analytics
- `GET /api/chat/health` - Health check
- `POST /api/chat/admin/add-product` - Add products

## Memory System

- User preferences stored in `data/users.json`
- Product database in `data/products.json`
- AI training data in `data/training.json`
- Automatic cleanup every 24 hours

## Tech Stack

- **Backend**: Node.js, Express.js
- **AI**: Google Gemini Pro
- **Frontend**: Vanilla JavaScript, CSS3
- **Storage**: JSON files (easily replaceable with databases)