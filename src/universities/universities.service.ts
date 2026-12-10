import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { University } from './entities/university.entity.js';

@Injectable()
export class UniversitiesService {
  constructor(
    @InjectRepository(University)
    private readonly universities: Repository<University>,
  ) {}

  findAll(): Promise<University[]> {
    return this.universities.find({ order: { name: 'ASC' } });
  }
}
