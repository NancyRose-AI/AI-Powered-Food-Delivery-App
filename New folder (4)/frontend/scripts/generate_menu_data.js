const fs = require('fs');

const restaurants = [
  { "_id": { "$oid": "60d5ec49f1a2b3001f8d4a11" }, "name": "Haribhavanam", "cuisines": ["Biryani", "South Indian"], "rating": 4.5, "deliveryTime": 35, "image": "https://images.unsplash.com/photo-1589302168068-964664d93dc0" },
  { "_id": { "$oid": "60d5ec49f1a2b3001f8d4a12" }, "name": "Pizza Hut", "cuisines": ["Pizza", "Fast Food"], "rating": 4.2, "deliveryTime": 30, "image": "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3" },
  { "_id": { "$oid": "60d5ec49f1a2b3001f8d4a13" }, "name": "Burger King", "cuisines": ["Burger", "Fast Food"], "rating": 4.0, "deliveryTime": 25, "image": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd" },
  { "_id": { "$oid": "60d5ec49f1a2b3001f8d4a14" }, "name": "A2B", "cuisines": ["South Indian"], "rating": 4.6, "deliveryTime": 40, "image": "https://images.unsplash.com/photo-1585937421612-70a008356c38" },
  { "_id": { "$oid": "60d5ec49f1a2b3001f8d4a15" }, "name": "Sree Annapoorna", "cuisines": ["South Indian"], "rating": 4.4, "deliveryTime": 30, "image": "https://images.unsplash.com/photo-1626074353765-517a681e4c78" },
  { "_id": { "$oid": "60d5ec49f1a2b3001f8d4a16" }, "name": "KR Bakes", "cuisines": ["Desserts"], "rating": 4.3, "deliveryTime": 20, "image": "https://images.unsplash.com/photo-1586985289688-ca3cf47d3e6e" },
  { "_id": { "$oid": "60d5ec49f1a2b3001f8d4a17" }, "name": "CakeBee", "cuisines": ["Cake"], "rating": 4.7, "deliveryTime": 45, "image": "https://images.unsplash.com/photo-1578985545062-69928b1d9587" },
  { "_id": { "$oid": "60d5ec49f1a2b3001f8d4a18" }, "name": "Junior Kuppanna", "cuisines": ["Biryani", "Non-Veg"], "rating": 4.5, "deliveryTime": 35, "image": "https://images.unsplash.com/photo-1633964913976-591740323363" }
];

const categories = ["Pizza", "Burger", "Cake", "Biryani", "Juice", "Coffee", "Noodles", "Ice Cream", "Dosa", "Meals"];
const foods = [];

// Generate 10 foods per restaurant
restaurants.forEach((r) => {
    categories.forEach((cat, index) => {
        foods.push({
            "name": `${cat} Special ${index + 1}`,
            "restaurantId": r._id,
            "restaurantName": r.name,
            "price": Math.floor(Math.random() * 400) + 100,
            "rating": (Math.random() * (5 - 3) + 3).toFixed(1),
            "reviewCount": Math.floor(Math.random() * 2000),
            "isVeg": index % 2 === 0,
            "category": cat,
            "description": "Delicious, fresh, and prepared with the finest ingredients.",
            "image": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300&h=300&fit=crop"
        });
    });
});

fs.writeFileSync('restaurants.json', JSON.stringify(restaurants, null, 2));
fs.writeFileSync('foods.json', JSON.stringify(foods, null, 2));

console.log(`Generated ${restaurants.length} restaurants and ${foods.length} food items.`);
