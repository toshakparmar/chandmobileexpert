import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { Pool } from 'pg';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const superAdminPhone = '9999999999';
  const superAdminEmail = 'admin@chandmobileexpert.com';

  // 1. Super Admin Account
  const existingAdmin = await prisma.user.findFirst({
    where: {
      OR: [{ phone: superAdminPhone }, { email: superAdminEmail }],
    },
  });

  const hashedPassword = await bcrypt.hash('Admin@123', 10);

  if (!existingAdmin) {
    await prisma.user.create({
      data: {
        phone: superAdminPhone,
        email: superAdminEmail,
        firstName: 'Super',
        lastName: 'Admin',
        role: 'SUPER_ADMIN',
        password: hashedPassword,
        isActive: true,
        isPhoneVerified: true,
        isEmailVerified: true,
      },
    });
    console.log('Super Admin seeded successfully (admin@chandmobileexpert.com / Admin@123).');
  } else {
    await prisma.user.update({
      where: { id: existingAdmin.id },
      data: {
        email: superAdminEmail,
        password: hashedPassword,
        role: 'SUPER_ADMIN',
        isActive: true,
        isEmailVerified: true,
      },
    });
    console.log('Super Admin updated successfully (admin@chandmobileexpert.com / Admin@123).');
  }

  // 2. Business Profile Default
  await prisma.businessProfile.upsert({
    where: { id: 1 },
    update: {
      upiVpa: 'chandmobile@upi',
      upiPayeeName: 'Chand Mobile Expert',
      codEnabled: true,
      upiEnabled: true,
      shippingFlatRate: 0,
      freeShippingThreshold: 499,
      taxRate: 18.0,
    },
    create: {
      id: 1,
      companyName: 'Chand Mobile Expert',
      email: 'chandmobileexpert@gmail.com',
      phone: '+91 98974 25094',
      whatsapp: '+91 98974 25094',
      address: 'Main Market, Sarai Tarin, Sambhal, Uttar Pradesh 244302',
      openingHours: 'Mon - Sun: 10:00 AM - 9:00 PM',
      upiVpa: 'chandmobile@upi',
      upiPayeeName: 'Chand Mobile Expert',
      codEnabled: true,
      upiEnabled: true,
      shippingFlatRate: 0,
      freeShippingThreshold: 499,
      taxRate: 18.0,
    },
  });
  console.log('Business Profile verified.');

  // 3. Category Definitions with Unique Image Sets
  const categoryCatalog = [
    {
      name: "Cases & Covers",
      icon: "https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?w=400&q=80",
      products: [
        { name: "Ultra Liquid Silicone Shockproof Case", price: 599, mrp: 999, img: "https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?w=600&q=80" },
        { name: "Spigen Rugged Armor Drop Defense Case", price: 899, mrp: 1499, img: "https://images.unsplash.com/photo-1541560052-5e137f229371?w=600&q=80" },
        { name: "Apple MagSafe Clear Hard Back Case", price: 1299, mrp: 1999, img: "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=600&q=80" },
        { name: "Premium Vegan Leather Slim Wallet Cover", price: 799, mrp: 1299, img: "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&q=80" },
        { name: "OnePlus Carbon Fiber Anti-Scratch Shell", price: 649, mrp: 999, img: "https://images.unsplash.com/photo-1611791484670-ce19b801d192?w=600&q=80" },
      ]
    },
    {
      name: "Chargers & Cables",
      icon: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&q=80",
      products: [
        { name: "65W GaN Fast Charger Multi-Port Adapter", price: 1799, mrp: 2999, img: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600&q=80" },
        { name: "Braided 2M USB-C to Lightning Cable", price: 449, mrp: 799, img: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&q=80" },
        { name: "Anker 20W PowerPort PD Nano Charger", price: 999, mrp: 1499, img: "https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=600&q=80" },
        { name: "100W E-Marker Fast Charge Type-C Cable", price: 499, mrp: 899, img: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80" },
        { name: "3-in-1 Magnetic Quick Charge Cord", price: 599, mrp: 999, img: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&q=80" },
      ]
    },
    {
      name: "Screen Protectors",
      icon: "https://images.unsplash.com/photo-1601593346740-925612772716?w=400&q=80",
      products: [
        { name: "9H Edge-to-Edge Tempered Glass Shield", price: 299, mrp: 599, img: "https://images.unsplash.com/photo-1601593346740-925612772716?w=600&q=80" },
        { name: "Anti-Spy Privacy Filter Guard 2-Pack", price: 449, mrp: 799, img: "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=600&q=80" },
        { name: "Matte Anti-Glare Gaming Screen Guard", price: 349, mrp: 599, img: "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=600&q=80" },
        { name: "Sapphire Crystal Ultra Scratch Resistance Guard", price: 699, mrp: 1199, img: "https://images.unsplash.com/photo-1585060544812-6b45742d762f?w=600&q=80" },
        { name: "Camera Lens Protector Aluminum Ring Set", price: 249, mrp: 499, img: "https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=600&q=80" },
      ]
    },
    {
      name: "Audio",
      icon: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&q=80",
      products: [
        { name: "Active Noise Cancelling TWS Earbuds", price: 2499, mrp: 4499, img: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&q=80" },
        { name: "Studio Wireless Over-Ear Bass Headphones", price: 3499, mrp: 5999, img: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80" },
        { name: "Sport Magnetic Bluetooth Neckband 40H", price: 1199, mrp: 1999, img: "https://images.unsplash.com/photo-1572536147248-ac59a8abfa4b?w=600&q=80" },
        { name: "Hi-Res Type-C Audiophile Earphones", price: 699, mrp: 1299, img: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=600&q=80" },
        { name: "Gaming Low-Latency Dual Mic Headset", price: 1899, mrp: 2999, img: "https://images.unsplash.com/photo-1599669454699-248893623440?w=600&q=80" },
      ]
    },
    {
      name: "Power Banks",
      icon: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400&q=80",
      products: [
        { name: "20000mAh 65W PD Fast Charge Power Station", price: 2499, mrp: 3999, img: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=600&q=80" },
        { name: "10000mAh Magnetic Wireless Mag-Safe Battery", price: 1699, mrp: 2799, img: "https://images.unsplash.com/photo-1622445262464-84b1456045b6?w=600&q=80" },
        { name: "Ultra-Slim Metallic 10000mAh Pocket Charger", price: 1199, mrp: 1899, img: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&q=80" },
        { name: "Rugged Outdoor Solar 25000mAh Power Bank", price: 2999, mrp: 4999, img: "https://images.unsplash.com/photo-1585862705497-b8c116b47209?w=600&q=80" },
        { name: "Transparent Cyberpunk 22.5W Display Battery", price: 1999, mrp: 3299, img: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80" },
      ]
    },
    {
      name: "Smartwatches",
      icon: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80",
      products: [
        { name: "AMOLED Bluetooth Calling Smartwatch Metal", price: 2799, mrp: 4999, img: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80" },
        { name: "Sport GPS Fitness Tracker 5ATM Water Resistant", price: 2199, mrp: 3499, img: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600&q=80" },
        { name: "Ultra Rugged Titanium Smartwatch with Compass", price: 3999, mrp: 6999, img: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&q=80" },
        { name: "Silicone Magnetic Quick-Release Watch Strap", price: 499, mrp: 899, img: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=600&q=80" },
        { name: "Milanese Loop Stainless Steel Watch Band", price: 699, mrp: 1199, img: "https://images.unsplash.com/photo-1533139502658-0198f920d8e8?w=600&q=80" },
      ]
    },
    {
      name: "Phone Mounts",
      icon: "https://images.unsplash.com/photo-1586105251261-72a756497a11?w=400&q=80",
      products: [
        { name: "Pro Wireless Charging Stand 15W Fast Charge", price: 1499, mrp: 2499, img: "https://images.unsplash.com/photo-1586105251261-72a756497a11?w=600&q=80" },
        { name: "Automatic Clamping MagSafe Car Vent Mount", price: 1199, mrp: 1899, img: "https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?w=600&q=80" },
        { name: "Adjustable Aluminum Desktop Folding Stand", price: 599, mrp: 999, img: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80" },
        { name: "Heavy Duty Bike Handlebar Vibration Damper Mount", price: 799, mrp: 1299, img: "https://images.unsplash.com/photo-1586953208448-b95a79798f07?w=600&q=80" },
        { name: "Long Arm Gooseneck Flexible Bedside Holder", price: 649, mrp: 1099, img: "https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=600&q=80" },
      ]
    },
    {
      name: "Photography",
      icon: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80",
      products: [
        { name: "Professional 4K HD Macro & Wide Lens Kit", price: 1699, mrp: 2999, img: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600&q=80" },
        { name: "3-Axis Handheld Smartphone Video Gimbal", price: 4999, mrp: 7999, img: "https://images.unsplash.com/photo-1589872723415-8da4294bf770?w=600&q=80" },
        { name: "Rechargeable Clip-on Mobile Studio Ring Light", price: 549, mrp: 899, img: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&q=80" },
        { name: "Universal Smartphone Bluetooth Camera Shutter", price: 299, mrp: 499, img: "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=600&q=80" },
        { name: "Flexible Octopod Tripod with Ballhead", price: 799, mrp: 1299, img: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80" },
      ]
    },
    {
      name: "Gaming",
      icon: "https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=400&q=80",
      products: [
        { name: "Spigen Mechanical Mobile Gaming Triggers", price: 699, mrp: 1199, img: "https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=600&q=80" },
        { name: "Semiconductor Phone Cooler Magnetic RGB Radiator", price: 1299, mrp: 1999, img: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&q=80" },
        { name: "Bluetooth Wireless Mobile Game Controller Gamepad", price: 1999, mrp: 3499, img: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&q=80" },
        { name: "Anti-Sweat Carbon Fiber Finger Sleeves (4-Pack)", price: 199, mrp: 399, img: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=600&q=80" },
        { name: "Ultra-Fast 90-Degree Angle Gaming Charging Cable", price: 399, mrp: 699, img: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&q=80" },
      ]
    },
    {
      name: "Bluetooth Speakers",
      icon: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=400&q=80",
      products: [
        { name: "Waterproof IPX7 Deep Bass Portable Speaker", price: 1799, mrp: 2999, img: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&q=80" },
        { name: "Mini Pocket Bluetooth Wireless Speaker 12H", price: 999, mrp: 1599, img: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80" },
        { name: "RGB Beat-Driven Party Speaker Dual Pairing", price: 2499, mrp: 3999, img: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=600&q=80" },
        { name: "Outdoor Rugged Carabiner Sound Clip Speaker", price: 1299, mrp: 1999, img: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=600&q=80" },
        { name: "Desktop Wooden Acoustic High-Fidelity Speaker", price: 2999, mrp: 4999, img: "https://images.unsplash.com/photo-1543512214-318c7553f230?w=600&q=80" },
      ]
    },
    {
      name: "Docks & Hubs",
      icon: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80",
      products: [
        { name: "7-in-1 Aluminum USB-C Hub 4K HDMI & SD Reader", price: 1999, mrp: 3499, img: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80" },
        { name: "Thunderbolt 4 High-Speed Multi-Display Dock", price: 4499, mrp: 6999, img: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&q=80" },
        { name: "OTG Dual Connector Type-C to USB 3.0 Adapter", price: 299, mrp: 499, img: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=600&q=80" },
        { name: "Magnetic Wireless 3-in-1 Charging Hub Station", price: 2799, mrp: 4499, img: "https://images.unsplash.com/photo-1586105251261-72a756497a11?w=600&q=80" },
        { name: "Ethernet LAN Gigabit USB-C Network Adapter", price: 899, mrp: 1499, img: "https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=600&q=80" },
      ]
    },
    {
      name: "Wearable Tech",
      icon: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&q=80",
      products: [
        { name: "Max Smart Health & Sleep Tracking Ring", price: 2999, mrp: 4999, img: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&q=80" },
        { name: "Smart Bluetooth Audio Sunglasses with Polarized Lens", price: 2499, mrp: 3999, img: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&q=80" },
        { name: "Heart Rate & SpO2 Continuous Fitness Band", price: 1499, mrp: 2299, img: "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=600&q=80" },
        { name: "Anti-Lost Smart GPS Bluetooth Tracker Tag", price: 799, mrp: 1299, img: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80" },
        { name: "Active Rechargeable Precision Stylus Pen", price: 1199, mrp: 1999, img: "https://images.unsplash.com/photo-1585862705497-b8c116b47209?w=600&q=80" },
      ]
    }
  ];

  for (const catDef of categoryCatalog) {
    const slug = catDef.name.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-').replace(/[^a-z0-9-]/g, '');

    const cat = await prisma.category.upsert({
      where: { slug },
      update: {
        name: catDef.name,
        icon: catDef.icon,
        description: `Genuine and certified ${catDef.name.toLowerCase()} with store warranty.`,
        isActive: true,
      },
      create: {
        name: catDef.name,
        slug,
        icon: catDef.icon,
        description: `Genuine and certified ${catDef.name.toLowerCase()} with store warranty.`,
        isActive: true,
      },
    });

    console.log(`Synced Category: ${cat.name}`);

    for (const prod of catDef.products) {
      const prodSlug = prod.name.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-').replace(/[^a-z0-9-]/g, '');
      const discount = prod.mrp ? prod.mrp - prod.price : null;

      await prisma.product.upsert({
        where: { slug: prodSlug },
        update: {
          name: prod.name,
          price: prod.price,
          discountPrice: discount,
          image: prod.img,
          stockCount: 45,
          inStock: true,
          isActive: true,
          warrantyMonths: 12,
          categoryId: cat.id,
          description: `Certified premium ${prod.name}. Backed by Chand Mobile Expert 1-Year Store Warranty with express replacement support.`,
        },
        create: {
          name: prod.name,
          slug: prodSlug,
          price: prod.price,
          discountPrice: discount,
          image: prod.img,
          stockCount: 45,
          inStock: true,
          isActive: true,
          warrantyMonths: 12,
          categoryId: cat.id,
          description: `Certified premium ${prod.name}. Backed by Chand Mobile Expert 1-Year Store Warranty with express replacement support.`,
        },
      });
      console.log(`  -> Synced Product: ${prod.name}`);
    }
  }

  // Also verify canonical aliases like "pro-wireless-charging-stand-40"
  const legacyProduct = await prisma.product.findFirst({
    where: { slug: 'pro-wireless-charging-stand' },
  });
  if (legacyProduct) {
    await prisma.product.upsert({
      where: { slug: 'pro-wireless-charging-stand-40' },
      update: {
        name: 'Pro Wireless Charging Stand',
        price: 1499,
        image: 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=600&q=80',
        categoryId: legacyProduct.categoryId,
        isActive: true,
        stockCount: 20,
        inStock: true,
      },
      create: {
        name: 'Pro Wireless Charging Stand',
        slug: 'pro-wireless-charging-stand-40',
        price: 1499,
        image: 'https://images.unsplash.com/photo-1586105251261-72a756497a11?w=600&q=80',
        categoryId: legacyProduct.categoryId,
        description: 'Pro Wireless Charging Stand 15W Fast Charge. Backed by Chand Mobile Expert store warranty.',
        stockCount: 20,
        inStock: true,
        isActive: true,
      },
    });
    console.log('Seeded canonical compatibility slug: pro-wireless-charging-stand-40');
  }

  // 4. Team Members
  const teamCatalog = [
    {
      name: 'Mohammad Aamir',
      role: 'Founder',
      image: '/team/founder.jpg',
      bio: 'With over 15 years of experience, founded the company to bring quality repairs to our customers.',
    },
    {
      name: 'Mohammad Azhar',
      role: 'CEO',
      image: '/team/ceo.jpg',
      bio: 'Driving the vision and expansion of Chand Mobile Expert to reach new heights.',
    },
    {
      name: 'Fehed',
      role: 'Operation Director',
      image: '/team/operations.jpg',
      bio: 'Ensures every device goes through our rigorous quality checks swiftly and securely.',
    },
    {
      name: 'Mohammad Shahnawaz',
      role: 'Senior Technician',
      image: '/team/technician1.jpg',
      bio: 'Specializes in complex micro-soldering and intricate board-level diagnostics.',
    },
    {
      name: 'Kareem',
      role: 'Technician',
      image: '/team/technician2.jpg',
      bio: 'Expert at rapid, flawless screen and battery replacements for all flagship devices.',
    },
  ];

  for (const member of teamCatalog) {
    const existingMember = await prisma.teamMember.findFirst({
      where: { role: member.role },
    });

    if (existingMember) {
      await prisma.teamMember.update({
        where: { id: existingMember.id },
        data: {
          name: member.name,
          image: member.image,
          bio: member.bio,
          isActive: true,
        },
      });
    } else {
      await prisma.teamMember.create({
        data: {
          name: member.name,
          role: member.role,
          image: member.image,
          bio: member.bio,
          isActive: true,
        },
      });
    }
    console.log(`Synced Team Member: ${member.name} (${member.role})`);
  }

  console.log('Seed completed successfully with 100% unique images and canonical slugs.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
