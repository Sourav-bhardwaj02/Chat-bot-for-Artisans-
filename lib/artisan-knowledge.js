const ARTISAN_KNOWLEDGE = {
  craftTypes: {
    jewelry: {
      name: { english: 'Jewelry & Accessories', hindi: 'आभूषण और एक्सेसरीज' },
      icon: '💍',
      averagePrice: { min: 500, max: 50000 }
    },
    pottery: {
      name: { english: 'Pottery & Ceramics', hindi: 'मिट्टी के बर्तन और सिरेमिक' },
      icon: '🏺',
      averagePrice: { min: 200, max: 10000 }
    },
    textiles: {
      name: { english: 'Textiles & Fabrics', hindi: 'वस्त्र और कपड़े' },
      icon: '🧵',
      averagePrice: { min: 300, max: 25000 }
    },
    food: {
      name: { english: 'Food & Beverages', hindi: 'खाद्य और पेय पदार्थ' },
      icon: '🍯',
      averagePrice: { min: 100, max: 2000 }
    }
  },

  sampleProducts: {
    pottery: [
      {
        id: 1,
        name: { english: 'Handmade Clay Bowl Set', hindi: 'हस्तनिर्मित मिट्टी के कटोरे का सेट' },
        price: 800,
        artisan: 'रामेश्वर मिश्रा',
        location: 'वाराणसी',
        images: ['bowl1.jpg', 'bowl2.jpg'],
        description: {
          english: 'Beautiful set of 4 handcrafted clay bowls, perfect for serving',
          hindi: '4 हस्तनिर्मित मिट्टी के कटोरों का सुंदर सेट, परोसने के लिए बिल्कुल सही'
        },
        tags: ['eco-friendly', 'traditional', 'dining'],
        inStock: true,
        rating: 4.5,
        reviews: 25
      },
      {
        id: 2,
        name: { english: 'Decorative Terracotta Vase', hindi: 'सजावटी टेराकोटा फूलदान' },
        price: 1200,
        artisan: 'सुनीता देवी',
        location: 'बिहार',
        images: ['vase1.jpg', 'vase2.jpg'],
        description: {
          english: 'Elegant terracotta vase with traditional motifs',
          hindi: 'पारंपरिक आकृतियों के साथ सुरुचिपूर्ण टेराकोटा फूलदान'
        },
        tags: ['decorative', 'home-decor', 'traditional'],
        inStock: true,
        rating: 4.8,
        reviews: 15
      }
    ],
    jewelry: [
      {
        id: 3,
        name: { english: 'Silver Oxidized Earrings', hindi: 'चांदी के ऑक्सीडाइज़्ड कान के बुंदे' },
        price: 1500,
        artisan: 'मीरा शर्मा',
        location: 'जयपुर',
        images: ['earring1.jpg', 'earring2.jpg'],
        description: {
          english: 'Traditional Rajasthani style oxidized silver earrings',
          hindi: 'पारंपरिक राजस्थानी शैली के ऑक्सीडाइज़्ड चांदी के कान के बुंदे'
        },
        tags: ['traditional', 'silver', 'rajasthani'],
        inStock: true,
        rating: 4.6,
        reviews: 32
      }
    ],
    textiles: [
      {
        id: 4,
        name: { english: 'Hand Block Printed Scarf', hindi: 'हाथ से ब्लॉक प्रिंट किया हुआ स्कार्फ' },
        price: 900,
        artisan: 'अशोक कुमार',
        location: 'सांगानेर',
        images: ['scarf1.jpg', 'scarf2.jpg'],
        description: {
          english: 'Beautiful hand block printed cotton scarf with natural dyes',
          hindi: 'प्राकृतिक रंगों के साथ सुंदर हाथ से ब्लॉक प्रिंट किया हुआ कॉटन स्कार्फ'
        },
        tags: ['cotton', 'block-print', 'natural-dyes'],
        inStock: true,
        rating: 4.7,
        reviews: 18
      }
    ]
  }
};

module.exports = { ARTISAN_KNOWLEDGE };