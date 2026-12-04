import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('=== Анализ фиктивных данных ===\n');

  // --- Показываем что будет удалено ---

  const fakeImages = await prisma.productImage.findMany({
    where: {
      url: { contains: 'unsplash.com' },
    },
    include: { product: { select: { title: true } } },
  });

  const productsWithModelUrl = await prisma.product.findMany({
    where: { modelUrl: { not: null } },
    select: { id: true, title: true, modelUrl: true },
  });

  console.log(`ProductImage с Unsplash URL: ${fakeImages.length} записей`);
  for (const img of fakeImages) {
    console.log(`  [id=${img.id}] ${img.product.title} → ${img.url}`);
  }

  console.log(`\nProduct с непустым modelUrl: ${productsWithModelUrl.length} записей`);
  for (const p of productsWithModelUrl) {
    console.log(`  [id=${p.id}] ${p.title} → ${p.modelUrl}`);
  }

  if (fakeImages.length === 0 && productsWithModelUrl.length === 0) {
    console.log('\nНичего удалять не нужно. База уже чистая.');
    return;
  }

  console.log('\n=== Выполняем очистку ===\n');

  // --- Удаляем фиктивные изображения ---
  const deletedImages = await prisma.productImage.deleteMany({
    where: {
      url: { contains: 'unsplash.com' },
    },
  });
  console.log(`✅ Удалено ProductImage: ${deletedImages.count}`);

  // --- Обнуляем modelUrl ---
  const clearedModels = await prisma.product.updateMany({
    where: { modelUrl: { not: null } },
    data: { modelUrl: null },
  });
  console.log(`✅ Обнулено modelUrl у Product: ${clearedModels.count}`);

  console.log('\n=== Готово ===');
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
