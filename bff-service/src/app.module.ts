import { Module } from '@nestjs/common';
import { IndicatorsModule } from './modules/indicators/indicators.module';

@Module({
  imports: [IndicatorsModule],
})
export class AppModule {}
