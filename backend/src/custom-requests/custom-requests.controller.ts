import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { IsEnum, IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { CustomRequestsService } from './custom-requests.service';
import { AuthGuard } from '../auth/auth.guard';
import { CustomRequestStatus } from '@prisma/client';

class UpdateStatusDto {
  @IsEnum(CustomRequestStatus)
  status!: CustomRequestStatus;
}

@Controller('custom-requests')
export class CustomRequestsController {
  constructor(private readonly service: CustomRequestsService) {}

  // Public — customer submits their own model + contacts
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: '/app/uploads',
        filename: (_req, file, cb) => {
          const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
          cb(null, `req-${unique}${extname(file.originalname)}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        const allowed = ['.glb', '.gltf', '.stl', '.obj', '.3mf', '.step', '.stp', '.zip'];
        if (!allowed.includes(extname(file.originalname).toLowerCase())) {
          return cb(new BadRequestException('סוגי קבצים נתמכים: glb, gltf, stl, obj, 3mf, step, zip'), false);
        }
        cb(null, true);
      },
      limits: { fileSize: 100 * 1024 * 1024 },
    }),
  )
  create(
    @Body() body: Record<string, string>,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const customerName = (body.customerName ?? '').trim();
    const email = (body.email ?? '').trim();
    const description = (body.description ?? '').trim();

    if (!customerName || customerName.length > 200) {
      throw new BadRequestException('יש להזין שם (עד 200 תווים)');
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      throw new BadRequestException('יש להזין כתובת אימייל תקינה');
    }
    if (!description || description.length > 2000) {
      throw new BadRequestException('יש להזין תיאור (עד 2000 תווים)');
    }

    return this.service.create({
      customerName,
      email,
      phone: body.phone?.trim() || undefined,
      description,
      fileUrl: file ? `/uploads/${file.filename}` : undefined,
    });
  }

  // Admin only
  @Get()
  @UseGuards(AuthGuard)
  findAll() {
    return this.service.findAll();
  }

  @Patch(':id/status')
  @UseGuards(AuthGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateStatusDto,
  ) {
    return this.service.updateStatus(id, dto.status);
  }
}
