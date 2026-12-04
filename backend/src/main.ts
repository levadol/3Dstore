import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import * as fs from 'fs';

const PORT = Number(process.env.PORT ?? 3001);

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const uploadsDir = join('/app', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  app.useStaticAssets(uploadsDir, { prefix: '/uploads' });

  // Close cleanly on watch-mode restart / shutdown so the port
  // is released immediately for the next process.
  app.enableShutdownHooks();
  const shutdown = async (signal: string) => {
    console.log(`Received ${signal}, closing app...`);
    await app.close();
    process.exit(0);
  };
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
  process.on('SIGINT', () => void shutdown('SIGINT'));

  // Self-heal: during `nest start --watch` the old process can still
  // hold port 3001 for a moment. Retry instead of dying with EADDRINUSE.
  const maxAttempts = 10;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      await app.listen(PORT);
      console.log(`Backend listening on :${PORT}`);
      return;
    } catch (err: unknown) {
      const e = err as NodeJS.ErrnoException;
      if (e?.code === 'EADDRINUSE' && attempt < maxAttempts) {
        console.warn(
          `Port ${PORT} busy (old process still releasing), retry ${attempt}/${maxAttempts} in 1s...`,
        );
        await new Promise((r) => setTimeout(r, 1000));
        continue;
      }
      throw err;
    }
  }
}
bootstrap();
