import { Controller, Get, Param, Query } from '@nestjs/common';
import { IndicatorsService } from './indicators.service';
import {
  IndicatorDetailClientDto,
  IndicatorsResponseClientDto,
} from './dto/indicators-client.dto';

@Controller('api/indicators')
export class IndicatorsController {
  constructor(private readonly indicatorsService: IndicatorsService) {}

  @Get()
  async getIndicators(
    @Query('simulateError') simulateError?: string,
  ): Promise<IndicatorsResponseClientDto> {
    const shouldSimulateError = simulateError === 'true';
    return this.indicatorsService.getAllIndicators(shouldSimulateError);
  }

  @Get(':code')
  async getIndicatorByCode(
    @Param('code') code: string,
    @Query('simulateError') simulateError?: string,
  ): Promise<IndicatorDetailClientDto> {
    const shouldSimulateError = simulateError === 'true';
    return this.indicatorsService.getIndicatorDetail(code, shouldSimulateError);
  }
}
