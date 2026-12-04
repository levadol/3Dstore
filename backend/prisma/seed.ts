import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {

  // Clear existing data
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.category.deleteMany();

  // Create Categories
  const figures = await prisma.category.create({
    data: {
      name: 'דמויות ומיניאטורות',
      slug: 'figures',
    },
  });

  const decor = await prisma.category.create({
    data: {
      name: 'עיצוב לבית',
      slug: 'decor',
    },
  });

  const tools = await prisma.category.create({
    data: {
      name: 'כלים ואביזרים',
      slug: 'tools',
    },
  });

  const art = await prisma.category.create({
    data: {
      name: 'אמנות ופסלים',
      slug: 'art',
    },
  });

  // Create Products - Figures
  await prisma.product.create({
    data: {
      title: 'Cyber Samurai',
      slug: 'cyber-samurai',
      description: 'Futuristic samurai warrior with detailed armor and katana. Perfect for collectors and tabletop gaming. Pre-supported files included.',
      priceILS: 45.00,
      categoryId: figures.id,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1578632292335-df3abbb0d586?w=600&h=600&fit=crop' }
        ]
      }
    }
  });

  await prisma.product.create({
    data: {
      title: 'Dragon Hatchling',
      slug: 'dragon-hatchling',
      description: 'Adorable baby dragon emerging from its egg. Highly detailed scales and expressive face. Great for D&D campaigns.',
      priceILS: 35.00,
      categoryId: figures.id,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1551269901-5c5e14c25df7?w=600&h=600&fit=crop' }
        ]
      }
    }
  });

  await prisma.product.create({
    data: {
      title: 'Space Marine Squad',
      slug: 'space-marine-squad',
      description: 'Set of 5 customizable space marines with modular weapons and poses. Print-optimized with minimal supports.',
      priceILS: 65.00,
      categoryId: figures.id,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1599623560574-39d485900c95?w=600&h=600&fit=crop' }
        ]
      }
    }
  });

  // Create Products - Decor
  await prisma.product.create({
    data: {
      title: 'Geometric Planter',
      slug: 'geometric-planter',
      description: 'Modern minimalist planter with geometric patterns. Water-tight design, perfect for succulents. Multiple sizes available.',
      priceILS: 25.00,
      categoryId: decor.id,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&h=600&fit=crop' }
        ]
      }
    }
  });

  await prisma.product.create({
    data: {
      title: 'Scandinavian Wall Shelf',
      slug: 'scandinavian-wall-shelf',
      description: 'Elegant floating shelf with clean lines. Easy to print and mount. Supports up to 2kg weight.',
      priceILS: 30.00,
      categoryId: decor.id,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&h=600&fit=crop' }
        ]
      }
    }
  });

  await prisma.product.create({
    data: {
      title: 'Hexagon Wall Art Set',
      slug: 'hexagon-wall-art',
      description: 'Modular hexagonal tiles for creating custom wall patterns. Set of 12 tiles with different textures.',
      priceILS: 40.00,
      categoryId: decor.id,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=600&h=600&fit=crop' }
        ]
      }
    }
  });

  // Create Products - Tools
  await prisma.product.create({
    data: {
      title: 'Precision Caliper Holder',
      slug: 'caliper-holder',
      description: 'Wall-mounted organizer for digital calipers. Snap-fit design, no screws needed. Fits most standard calipers.',
      priceILS: 15.00,
      categoryId: tools.id,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=600&h=600&fit=crop' }
        ]
      }
    }
  });

  await prisma.product.create({
    data: {
      title: 'Cable Management Kit',
      slug: 'cable-management-kit',
      description: 'Complete set of cable clips, organizers and holders for a clutter-free workspace. 15 pieces included.',
      priceILS: 20.00,
      categoryId: tools.id,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600&h=600&fit=crop' }
        ]
      }
    }
  });

  // Create Products - Art
  await prisma.product.create({
    data: {
      title: 'Low Poly Deer Head',
      slug: 'low-poly-deer',
      description: 'Stunning geometric deer head wall mount. Modern art meets nature. Available in multiple sizes.',
      priceILS: 50.00,
      categoryId: art.id,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1561214115-f2f134cc4912?w=600&h=600&fit=crop' }
        ]
      }
    }
  });

  await prisma.product.create({
    data: {
      title: 'Abstract Wave Sculpture',
      slug: 'abstract-wave',
      description: 'Flowing abstract sculpture inspired by ocean waves. Perfect centerpiece for modern interiors.',
      priceILS: 55.00,
      categoryId: art.id,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1549887534-1541e9326642?w=600&h=600&fit=crop' }
        ]
      }
    }
  });

  await prisma.product.create({
    data: {
      title: 'Fractal Tree Ornament',
      slug: 'fractal-tree',
      description: 'Mathematical beauty in 3D form. Intricate fractal pattern creates a mesmerizing tree structure.',
      priceILS: 28.00,
      categoryId: art.id,
      images: {
        create: [
          { url: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=600&h=600&fit=crop' }
        ]
      }
    }
  });

  console.log('✅ Seed completed successfully!');
  console.log('📦 Created 4 categories and 12 products');
}

main()
  .then(() => prisma.$disconnect())
  .catch(e => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
