export const categories = [
  { id: 'all', label: 'All' },
  { id: 'pizza', label: 'Pizza' },
  { id: 'biryani', label: 'Biryani' },
  { id: 'burger', label: 'Burger' },
  { id: 'sushi', label: 'Sushi' },
  { id: 'dessert', label: 'Dessert' }
];

export const offers = [
  {
    id: 'OFF50',
    title: '50% OFF',
    subtitle: 'On your first order',
    code: 'FIRST50',
    bg: 'from-brand-600 via-brand-500 to-brand-300'
  },
  {
    id: 'OFF30',
    title: '30% OFF',
    subtitle: 'Up to ₹200',
    code: 'FOOD30',
    bg: 'from-amber-500 via-orange-500 to-brand-400'
  },
  {
    id: 'OFF100',
    title: '₹100 OFF',
    subtitle: 'On orders above ₹699',
    code: 'FLAT100',
    bg: 'from-rose-500 via-orange-500 to-brand-400'
  }
];

export const restaurants = [
  {
    id: 'r1',
    name: 'Pizza Palace',
    rating: 4.5,
    etaMin: 28,
    deliveryFee: 25,
    cuisines: ['Italian', 'Fast Food'],
    isOpen: true,
    description: 'Authentic wood-fired pizzas, fresh toppings, fast delivery.',
    heroImage:
      'https://images.unsplash.com/photo-1548365328-8b849e6f220a?auto=format&fit=crop&w=1600&q=80',
    menu: [
      {
        id: 'f1',
        name: 'Margherita Pizza',
        description: 'Classic cheese pizza with basil & tomato sauce.',
        price: 249,
        rating: 4.6,
        category: 'pizza',
        veg: true,
        image:
          'https://images.unsplash.com/photo-1601924638867-3ec1f5943f9b?auto=format&fit=crop&w=1200&q=80'
      },
      {
        id: 'f2',
        name: 'Farmhouse Pizza',
        description: 'Loaded with veggies, olives, and extra cheese.',
        price: 299,
        rating: 4.4,
        category: 'pizza',
        veg: true,
        image:
          'https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fit=crop&w=1200&q=80'
      },
      {
        id: 'f3',
        name: 'Pepperoni Pizza',
        description: 'Spicy pepperoni, mozzarella, and smoky tomato base.',
        price: 349,
        rating: 4.5,
        category: 'pizza',
        veg: false,
        image:
          'https://images.unsplash.com/photo-1601924582975-7e67065a3abf?auto=format&fit=crop&w=1200&q=80'
      }
    ]
  },
  {
    id: 'r2',
    name: 'Biryani House',
    rating: 4.7,
    etaMin: 35,
    deliveryFee: 0,
    cuisines: ['Indian', 'Biryani'],
    isOpen: true,
    description: 'Hyderabadi dum biryani with rich spices and raita.',
    heroImage:
      'https://images.unsplash.com/photo-1599043513900-ed6fe01d3833?auto=format&fit=crop&w=1600&q=80',
    menu: [
      {
        id: 'f4',
        name: 'Chicken Biryani',
        description: 'Aromatic basmati rice with tender chicken pieces.',
        price: 279,
        rating: 4.7,
        category: 'biryani',
        veg: false,
        image:
          'https://images.unsplash.com/photo-1631515242808-497c3fbd3972?auto=format&fit=crop&w=1200&q=80'
      },
      {
        id: 'f5',
        name: 'Veg Biryani',
        description: 'Veggies, spices, and fragrant rice cooked dum style.',
        price: 229,
        rating: 4.4,
        category: 'biryani',
        veg: true,
        image:
          'https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=1200&q=80'
      }
    ]
  },
  {
    id: 'r3',
    name: 'Burger King',
    rating: 4.2,
    etaMin: 22,
    deliveryFee: 20,
    cuisines: ['Burgers', 'Fast Food'],
    isOpen: true,
    description: 'Juicy burgers, crispy fries, and signature sauces.',
    heroImage:
      'https://images.unsplash.com/photo-1550317138-10000687a72b?auto=format&fit=crop&w=1600&q=80',
    menu: [
      {
        id: 'f6',
        name: 'Classic Cheeseburger',
        description: 'Beef patty, cheese, lettuce, and house sauce.',
        price: 199,
        rating: 4.3,
        category: 'burger',
        veg: false,
        image:
          'https://images.unsplash.com/photo-1551782450-17144efb9c50?auto=format&fit=crop&w=1200&q=80'
      },
      {
        id: 'f7',
        name: 'Veggie Burger',
        description: 'Crispy veg patty, cheese, pickles, and mayo.',
        price: 169,
        rating: 4.2,
        category: 'burger',
        veg: true,
        image:
          'https://images.unsplash.com/photo-1521305916504-4a1121188589?auto=format&fit=crop&w=1200&q=80'
      }
    ]
  }
];

export function getRestaurantById(id) {
  return restaurants.find((r) => r.id === id);
}

