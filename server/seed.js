// Initial catalog, inserted into Postgres on first run only (see db.js).
const img = (seed) => `https://picsum.photos/seed/${seed}/600/450`;

export const products = [
  { id: 1, name: 'Wireless Headphones', category: 'Electronics', price: 79.99, rating: 4.5, stock: 25, image: img('headphones'), description: 'Over-ear Bluetooth headphones with active noise cancellation and 30-hour battery life.' },
  { id: 2, name: 'Smart Watch', category: 'Electronics', price: 129.0, rating: 4.2, stock: 14, image: img('smartwatch'), description: 'Track workouts, sleep and notifications with a bright AMOLED display.' },
  { id: 3, name: 'Portable Speaker', category: 'Electronics', price: 49.5, rating: 4.4, stock: 40, image: img('speaker'), description: 'Waterproof pocket speaker with deep bass and 12 hours of playtime.' },
  { id: 4, name: 'Mechanical Keyboard', category: 'Electronics', price: 94.0, rating: 4.7, stock: 18, image: img('keyboard'), description: 'Hot-swappable switches, RGB backlight and a compact 75% layout.' },
  { id: 5, name: 'Classic Denim Jacket', category: 'Clothing', price: 64.0, rating: 4.3, stock: 30, image: img('jacket'), description: 'Timeless medium-wash denim jacket with a comfortable relaxed fit.' },
  { id: 6, name: 'Cotton T-Shirt', category: 'Clothing', price: 18.0, rating: 4.1, stock: 120, image: img('tshirt'), description: 'Soft 100% organic cotton crew-neck tee, available in many colours.' },
  { id: 7, name: 'Running Shoes', category: 'Clothing', price: 89.9, rating: 4.6, stock: 22, image: img('shoes'), description: 'Lightweight, breathable trainers with responsive cushioning.' },
  { id: 8, name: 'Wool Beanie', category: 'Clothing', price: 15.5, rating: 4.0, stock: 60, image: img('beanie'), description: 'Warm knitted beanie that keeps you cosy through winter.' },
  { id: 9, name: 'Ceramic Coffee Mug Set', category: 'Home', price: 28.0, rating: 4.5, stock: 50, image: img('mugs'), description: 'Set of four hand-glazed 350ml mugs, dishwasher and microwave safe.' },
  { id: 10, name: 'Scented Soy Candle', category: 'Home', price: 16.0, rating: 4.4, stock: 75, image: img('candle'), description: 'Hand-poured soy candle with notes of vanilla and sandalwood. 40-hour burn.' },
  { id: 11, name: 'Indoor Plant Pot', category: 'Home', price: 22.0, rating: 4.2, stock: 35, image: img('plantpot'), description: 'Minimal matte planter with drainage tray, perfect for succulents.' },
  { id: 12, name: 'LED Desk Lamp', category: 'Home', price: 34.99, rating: 4.6, stock: 28, image: img('lamp'), description: 'Dimmable desk lamp with adjustable colour temperature and USB charging port.' },
  { id: 13, name: 'JavaScript: The Good Parts', category: 'Books', price: 21.0, rating: 4.3, stock: 45, image: img('jsbook'), description: 'A classic guide to the elegant, reliable parts of JavaScript.' },
  { id: 14, name: 'Atomic Habits', category: 'Books', price: 17.5, rating: 4.8, stock: 80, image: img('habits'), description: 'A practical framework for building good habits and breaking bad ones.' },
  { id: 15, name: 'The Pragmatic Programmer', category: 'Books', price: 39.0, rating: 4.7, stock: 20, image: img('pragmatic'), description: 'Timeless advice on becoming a better, more effective developer.' },
  { id: 16, name: 'Yoga Mat', category: 'Sports', price: 25.0, rating: 4.4, stock: 55, image: img('yogamat'), description: 'Non-slip 6mm mat with carrying strap.' },
  { id: 17, name: 'Insulated Water Bottle', category: 'Sports', price: 24.0, rating: 4.7, stock: 90, image: img('bottle'), description: 'Stainless steel bottle keeping drinks cold 24h or hot 12h.' },
  { id: 18, name: 'Adjustable Dumbbells', category: 'Sports', price: 149.0, rating: 4.5, stock: 0, image: img('dumbbells'), description: 'Space-saving adjustable dumbbell pair, 2–24 kg per hand.' },
];
