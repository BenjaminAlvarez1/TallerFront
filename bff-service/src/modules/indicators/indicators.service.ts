import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import {
  MindicadorApiResponseDto,
  MindicadorSerieApiResponseDto,
} from './dto/indicators-api.dto';
import {
  IndicatorDetailClientDto,
  IndicatorsResponseClientDto,
} from './dto/indicators-client.dto';
import { IndicatorsMapper } from './mapper/indicators.mapper';

@Injectable()
export class IndicatorsService {
  private readonly logger = new Logger(IndicatorsService.name);
  private readonly externalApiBaseUrl =
    process.env.EXTERNAL_API_URL || 'https://mindicador.cl/api';

  constructor(private readonly httpService: HttpService) {}

  async getAllIndicators(
    simulateError = false,
  ): Promise<IndicatorsResponseClientDto> {
    if (simulateError) {
      this.logger.warn(
        'Simulación de caída de API externa activada; retornando respuesta degradada (fallback).',
      );
      return IndicatorsMapper.buildFallbackResponse(
        'Simulación de error activada para demostrar resiliencia del BFF.',
      );
    }

    try {
      const response = await firstValueFrom(
        this.httpService.get<MindicadorApiResponseDto>(this.externalApiBaseUrl, {
          timeout: 5000,
        }),
      );

      if (!response?.data || typeof response.data !== 'object') {
        throw new Error('Respuesta vacía o inválida desde la API externa.');
      }

      const mapped = IndicatorsMapper.toClientResponse(response.data);
      if (mapped.items.length === 0) {
        throw new Error('La API externa no entregó indicadores económicos válidos.');
      }

      return mapped;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Error de red desconocido';
      this.logger.error(
        `Fallo al consultar API externa (${this.externalApiBaseUrl}): ${message}. Activando fallback.`,
      );
      return IndicatorsMapper.buildFallbackResponse(
        `No fue posible conectar con mindicador.cl (${message}). Se entregan datos referenciales degradados.`,
      );
    }
  }

  async getIndicatorDetail(
    code: string,
    simulateError = false,
  ): Promise<IndicatorDetailClientDto> {
    const safeCode = code.trim().toLowerCase().replace(/[^a-z_]/g, '');
    if (!safeCode) {
      throw new BadRequestException('Código de indicador inválido.');
    }

    if (simulateError) {
      return IndicatorsMapper.buildFallbackDetail(
        safeCode,
        'Simulación de error activada para demostrar resiliencia del BFF.',
      );
    }

    try {
      const url = `${this.externalApiBaseUrl}/${safeCode}`;
      const response = await firstValueFrom(
        this.httpService.get<MindicadorSerieApiResponseDto>(url, {
          timeout: 5000,
        }),
      );

      if (!response?.data || !Array.isArray(response.data.serie)) {
        throw new Error('Serie histórica vacía o inválida.');
      }

      return IndicatorsMapper.toDetailClientDto(response.data);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Error de red desconocido';
      this.logger.error(
        `Fallo al consultar detalle de indicador "${safeCode}": ${message}. Activando fallback.`,
      );
      return IndicatorsMapper.buildFallbackDetail(
        safeCode,
        `No fue posible obtener el historial de ${safeCode} desde mindicador.cl (${message}).`,
      );
    }
  }
}
