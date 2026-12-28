require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Product = require('../models/Product');
const User = require('../models/User');

const sampleProducts = [
  // Men (4)
  {
    name: 'Relaxed Oxford Shirt',
    description:
      'Breathable 100% cotton Oxford weave shirt tailored with a relaxed shoulder and softly rolled button-down collar. Garment-washed for everyday softness.',
    price: 1899,
    category: 'Men',
    image: '/images/oxford-shirt.jpg',
    stock: 22,
    featured: true,
  },
  {
    name: 'Heavyweight Cotton Tee',
    description:
      'Cut from 240 GSM combed cotton jersey with a sturdy ribbed crewneck and boxy everyday fit. Pre-shrunk to hold its shape wash after wash.',
    price: 799,
    category: 'Men',
    image: '/images/cotton-tee.jpg',
    stock: 35,
    featured: false,
  },
  {
    name: 'Tapered Linen Trousers',
    description:
      'Lightweight cotton-linen blend trousers featuring a subtle taper, elasticated back waistband, and deep side pockets built for warm weather.',
    price: 2299,
    category: 'Men',
    image: '/images/linen-trousers.jpg',
    stock: 14,
    featured: true,
  },
  {
    name: 'Utility Twill Overshirt',
    description:
      'Midweight brushed cotton twill overshirt in muted olive. Equipped with matte horn buttons and dual chest patch pockets for easy layering.',
    price: 2799,
    category: 'Men',
    image: '/images/overshirt-olive.jpg',
    stock: 8,
    featured: false,
  },

  // Women (4)
  {
    name: 'Belted Linen Midi Dress',
    description:
      'Easy button-front midi dress crafted from breathable natural linen blend. Includes a removable tie waist belt and concealed side-seam pockets.',
    price: 2699,
    category: 'Women',
    image: '/images/linen-shirt-dress.jpg',
    stock: 12,
    featured: true,
  },
  {
    name: 'Soft Knit Cardigan',
    description:
      'Fine-gauge cotton blend cardigan with tortoiseshell buttons and ribbed cuffs. Designed for effortless layering over tees or collared shirts.',
    price: 2199,
    category: 'Women',
    image: '/images/ribbed-cardigan.jpg',
    stock: 16,
    featured: false,
  },
  {
    name: 'High-Waist Wide Trousers',
    description:
      'Fluid wide-leg trousers with clean front pleats and a comfortable high rise. Tailored from structured cotton twill that drapes neatly.',
    price: 1999,
    category: 'Women',
    image: '/images/wide-leg-chinos.jpg',
    stock: 18,
    featured: true,
  },
  {
    name: 'Crisp Poplin Button Shirt',
    description:
      'Classic relaxed-fit poplin shirt woven from smooth organic cotton. Detailed with curved hems and mother-of-pearl style buttons.',
    price: 1699,
    category: 'Women',
    image: '/images/poplin-blouse.jpg',
    stock: 20,
    featured: false,
  },

  // Accessories (3)
  {
    name: 'Heavy Canvas Tote Bag',
    description:
      'Durable 16 oz unbleached cotton canvas tote with reinforced shoulder straps and an interior slip pocket sized for a phone, keys, and notebook.',
    price: 999,
    category: 'Accessories',
    image: '/images/canvas-tote.jpg',
    stock: 28,
    featured: true,
  },
  {
    name: 'Minimalist Leather Wallet',
    description:
      'Slim vegetable-tanned leather bifold wallet in warm saddle brown. Holds up to six cards and folded currency without pocket bulk.',
    price: 1299,
    category: 'Accessories',
    image: '/images/leather-wallet.jpg',
    stock: 19,
    featured: false,
  },
  {
    name: 'Washed Twill Cap',
    description:
      'Unstructured six-panel cap made from garment-washed cotton twill with a curved brim and adjustable brass buckle strap.',
    price: 599,
    category: 'Accessories',
    image: '/images/cotton-cap.jpg',
    stock: 40,
    featured: false,
  },

  // Footwear (3)
  {
    name: 'Low-Top Canvas Sneakers',
    description:
      'Everyday vulcanized sneakers built with sturdy off-white cotton canvas uppers, cushioned insoles, and grippy natural gum rubber outsoles.',
    price: 2499,
    category: 'Footwear',
    image: '/images/canvas-sneakers.jpg',
    stock: 15,
    featured: true,
  },
  {
    name: 'Everyday Suede Loafers',
    description:
      'Soft brushed taupe suede loafers with minimal stitched apron detailing and flexible rubber soles suited for both work and weekends.',
    price: 3499,
    category: 'Footwear',
    image: '/images/suede-loafers.jpg',
    stock: 5,
    featured: false,
  },
];

const seedDatabase = async () => {
  const shouldReset = process.argv.includes('--reset');

  try {
    await connectDB();

    if (shouldReset) {
      await Product.deleteMany({});
      console.log('Cleared existing products (--reset).');
    }

    let createdCount = 0;
    let updatedCount = 0;

    for (const item of sampleProducts) {
      const existing = await Product.findOne({ name: item.name });
      if (existing) {
        if (shouldReset) {
          await Product.create(item);
          createdCount++;
        } else {
          existing.description = item.description;
          existing.price = item.price;
          existing.category = item.category;
          existing.image = item.image;
          existing.featured = item.featured;
          await existing.save();
          updatedCount++;
        }
      } else {
        await Product.create(item);
        createdCount++;
      }
    }

    console.log(
      `Products seeded: ${createdCount} created, ${updatedCount} updated (total ${sampleProducts.length}).`
    );

    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (adminEmail && adminPassword && !adminPassword.startsWith('replace_with_')) {
      const normalizedEmail = adminEmail.trim().toLowerCase();
      const existingAdmin = await User.findOne({ email: normalizedEmail });

      if (existingAdmin) {
        existingAdmin.role = 'admin';
        existingAdmin.password = adminPassword;
        await existingAdmin.save();
        console.log(`Admin account updated: ${normalizedEmail}`);
      } else {
        await User.create({
          name: 'Store Admin',
          email: normalizedEmail,
          password: adminPassword,
          role: 'admin',
        });
        console.log(`Admin account created: ${normalizedEmail}`);
      }
    } else {
      console.log(
        'Skipped admin account seed: set ADMIN_EMAIL and a non-placeholder ADMIN_PASSWORD in backend/.env.'
      );
    }

    console.log('Seeding completed successfully.');
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seedDatabase();
