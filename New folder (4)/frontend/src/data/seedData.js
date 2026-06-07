export const seedRestaurants = [
  {
    _id: '1',
    name: 'Haribhavanam',
    cuisines: ['Biryani', 'South Indian'],
    rating: 4.5,
    deliveryTime: 35,
    image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=300&h=300&fit=crop'
  },
  {
    _id: '2',
    name: 'Pizza Hut',
    cuisines: ['Pizza', 'Fast Food'],
    rating: 4.2,
    deliveryTime: 30,
    image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=300&h=300&fit=crop'
  },
  {
    _id: '3',
    name: 'Burger King',
    cuisines: ['Burger', 'Fast Food'],
    rating: 4.0,
    deliveryTime: 25,
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&h=300&fit=crop'
  },
  {
    _id: '4',
    name: 'A2B - Adyar Ananda Bhavan',
    cuisines: ['South Indian', 'Sweets'],
    rating: 4.6,
    deliveryTime: 40,
    image: 'https://images.unsplash.com/photo-1585937421612-70a008356c38?w=300&h=300&fit=crop'
  },
  {
    _id: '5',
    name: 'CakeBee',
    cuisines: ['Cake', 'Desserts'],
    rating: 4.7,
    deliveryTime: 45,
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&h=300&fit=crop'
  }
];

export const seedFoods = [
  { id: 1, name: 'Chicken Biryani', restaurantId: '1', price: 249, rating: 4.5, isVeg: false, category: 'Biryani', image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=300&h=300&fit=crop' },
  { id: 2, name: 'Paneer Biryani', restaurantId: '1', price: 199, rating: 4.3, isVeg: true, category: 'Biryani', image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=300&h=300&fit=crop' },
  { id: 3, name: 'Margherita Pizza', restaurantId: '2', price: 299, rating: 4.2, isVeg: true, category: 'Pizza', image: 'https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=300&h=300&fit=crop' },
  { id: 4, name: 'Veg Burger', restaurantId: '3', price: 149, rating: 4.0, isVeg: true, category: 'Burger', image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&h=300&fit=crop' },
  { id: 5, name: 'Chocolate Cake', restaurantId: '5', price: 399, rating: 4.8, isVeg: true, category: 'Cake', image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&h=300&fit=crop' }
];
