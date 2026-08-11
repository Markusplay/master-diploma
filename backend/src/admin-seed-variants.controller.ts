import { Controller, Get, Param, Post } from '@nestjs/common';
import { AdminSeedVariantsService } from './admin-seed-variants.service';

@Controller('admin/seed-variants')
export class AdminSeedVariantsController {
  constructor(
    private readonly adminSeedVariantsService: AdminSeedVariantsService,
  ) {}

  @Get()
  listVariants() {
    return this.adminSeedVariantsService.listVariants();
  }

  @Post(':id/apply')
  applyVariant(@Param('id') id: string) {
    return this.adminSeedVariantsService.applyVariant(id);
  }
}
