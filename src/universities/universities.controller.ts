import { Controller, Get } from '@nestjs/common';
import { UniversitiesService } from './universities.service.js';

@Controller('universities')
export class UniversitiesController {
  constructor(private readonly universities: UniversitiesService) {}

  @Get()
  findAll() {
    return this.universities.findAll();
  }
}
