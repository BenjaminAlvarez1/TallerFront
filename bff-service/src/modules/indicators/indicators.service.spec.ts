import { BadRequestException } from '@nestjs/common';
import { of, throwError } from 'rxjs';
import { AxiosResponse } from 'axios';
import { HttpService } from '@nestjs/axios';
import { IndicatorsController } from './indicators.controller';
import { IndicatorsService } from './indicators.service';
import { IndicatorsMapper } from './mapper/indicators.mapper';
import {
  MindicadorApiResponseDto,
  MindicadorSerieApiResponseDto,
} from './dto/indicators-api.dto';

describe('IndicatorsMapper, IndicatorsService & IndicatorsController', () => {
  const mockApiResponse: MindicadorApiResponseDto = {
    version: '1.7.0',
    autor: 'mindicador.cl',
    fecha: '2026-11-24T12:00:00.000Z',
    uf: {
      codigo: 'uf',
      nombre: 'Unidad de fomento (UF)',
      unidad_medida: 'Pesos',
      fecha: '2026-11-24T03:00:00.000Z',
      valor: 38500.2,
    },
    dolar: {
      codigo: 'dolar',
      nombre: 'Dólar observado',
      unidad_medida: 'Pesos',
      fecha: '2026-11-24T03:00:00.000Z',
      valor: 975.5,
    },
    ipc: {
      codigo: 'ipc',
      nombre: 'IPC',
      unidad_medida: 'Porcentaje',
      fecha: '2026-11-01T03:00:00.000Z',
      valor: 0.4,
    },
    libra_cobre: {
      codigo: 'libra_cobre',
      nombre: 'Libra de Cobre',
      unidad_medida: 'Dólar',
      fecha: '2026-11-24T03:00:00.000Z',
      valor: 4.15,
    },
  };

  const mockSerieResponse: MindicadorSerieApiResponseDto = {
    version: '1.7.0',
    autor: 'mindicador.cl',
    codigo: 'uf',
    nombre: 'Unidad de fomento (UF)',
    unidad_medida: 'Pesos',
    serie: [
      { fecha: '2026-11-24T03:00:00.000Z', valor: 38500.2 },
      { fecha: '2026-11-23T03:00:00.000Z', valor: 38490.1 },
    ],
  };

  describe('IndicatorsMapper', () => {
    it('transforma de forma pura el DTO externo en un arreglo plano de DTOs cliente', () => {
      const fixedIso = '2026-11-24T15:30:00.000Z';
      const result = IndicatorsMapper.toClientResponse(mockApiResponse, fixedIso);

      expect(result.isFallback).toBe(false);
      expect(result.fetchedAt).toBe(fixedIso);
      expect(result.formattedFetchedAt).toBe('24/11/2026 12:30:00');
      expect(result.totalCount).toBe(4);
      expect(result.items.map((item) => item.code)).toEqual([
        'uf',
        'dolar',
        'ipc',
        'libra_cobre',
      ]);
      expect(result.items[0].category).toBe('Índices Tributarios');
      expect(result.items[1].category).toBe('Divisas');
      expect(result.items[2].formattedValue).toContain('%');
      expect(result.items[3].formattedValue).toContain('US$');
    });

    it('formatea fechas respetando el huso horario de Chile (DST y estándar) y maneja fechas inválidas', () => {
      expect(IndicatorsMapper.formatDate('2026-11-24T03:00:00.000Z')).toBe('24/11/2026');
      expect(IndicatorsMapper.formatDate('2026-07-15T04:00:00.000Z')).toBe('15/07/2026');
      expect(IndicatorsMapper.formatDate('fecha-invalida')).toBe('Fecha no disponible');
    });

    it('transforma correctamente el detalle histórico de un indicador', () => {
      const detail = IndicatorsMapper.toDetailClientDto(mockSerieResponse);

      expect(detail.isFallback).toBe(false);
      expect(detail.code).toBe('uf');
      expect(detail.history).toHaveLength(2);
      expect(detail.history[0].formattedDate).toBe('24/11/2026');
      expect(detail.history[0].formattedValue).toContain('$');
    });
  });

  describe('IndicatorsService', () => {
    it('entrega datos mapeados cuando la API externa responde correctamente', async () => {
      const httpServiceMock = {
        get: jest.fn().mockReturnValue(
          of({ data: mockApiResponse } as AxiosResponse<MindicadorApiResponseDto>),
        ),
      } as unknown as HttpService;

      const service = new IndicatorsService(httpServiceMock);
      const result = await service.getAllIndicators();

      expect(result.isFallback).toBe(false);
      expect(result.totalCount).toBe(4);
    });

    it('retorna fallback sin invocar a la API externa cuando simulateError=true', async () => {
      const httpServiceMock = {
        get: jest.fn(),
      } as unknown as HttpService;

      const service = new IndicatorsService(httpServiceMock);
      const result = await service.getAllIndicators(true);

      expect(httpServiceMock.get).not.toHaveBeenCalled();
      expect(result.isFallback).toBe(true);
      expect(result.items.length).toBeGreaterThan(0);
    });

    it('activa respuesta degradada (fallback) sin colapsar cuando falla por timeout o error 5xx', async () => {
      const httpServiceMock = {
        get: jest.fn().mockReturnValue(throwError(() => new Error('ETIMEDOUT'))),
      } as unknown as HttpService;

      const service = new IndicatorsService(httpServiceMock);
      const result = await service.getAllIndicators();

      expect(result.isFallback).toBe(true);
      expect(result.fallbackReason).toContain('ETIMEDOUT');
      expect(result.items.length).toBeGreaterThan(0);
    });

    it('activa fallback si la API externa retorna una respuesta 200 vacía sin indicadores', async () => {
      const httpServiceMock = {
        get: jest.fn().mockReturnValue(
          of({ data: {} } as AxiosResponse<MindicadorApiResponseDto>),
        ),
      } as unknown as HttpService;

      const service = new IndicatorsService(httpServiceMock);
      const result = await service.getAllIndicators();

      expect(result.isFallback).toBe(true);
      expect(result.items.length).toBeGreaterThan(0);
    });

    it('retorna la serie histórica mapeada en getIndicatorDetail', async () => {
      const httpServiceMock = {
        get: jest.fn().mockReturnValue(
          of({ data: mockSerieResponse } as AxiosResponse<MindicadorSerieApiResponseDto>),
        ),
      } as unknown as HttpService;

      const service = new IndicatorsService(httpServiceMock);
      const result = await service.getIndicatorDetail('UF');

      expect(result.isFallback).toBe(false);
      expect(result.code).toBe('uf');
      expect(result.history).toHaveLength(2);
    });

    it('activa fallback en getIndicatorDetail cuando la API falla o se simula error', async () => {
      const httpServiceMock = {
        get: jest
          .fn()
          .mockReturnValue(throwError(() => new Error('Request failed with status code 503'))),
      } as unknown as HttpService;

      const service = new IndicatorsService(httpServiceMock);
      const failedResult = await service.getIndicatorDetail('dolar');
      const simulatedResult = await service.getIndicatorDetail('uf', true);

      expect(failedResult.isFallback).toBe(true);
      expect(failedResult.name).toContain('Dólar observado');
      expect(simulatedResult.isFallback).toBe(true);
      expect(simulatedResult.history.length).toBe(5);
    });

    it('lanza BadRequestException en getIndicatorDetail cuando el código es inválido', async () => {
      const httpServiceMock = {
        get: jest.fn(),
      } as unknown as HttpService;

      const service = new IndicatorsService(httpServiceMock);

      await expect(service.getIndicatorDetail('---123')).rejects.toThrow(
        BadRequestException,
      );
      expect(httpServiceMock.get).not.toHaveBeenCalled();
    });
  });

  describe('IndicatorsController', () => {
    it('delega correctamente las consultas REST al servicio', async () => {
      const serviceMock = {
        getAllIndicators: jest.fn().mockResolvedValue({ isFallback: false, items: [] }),
        getIndicatorDetail: jest.fn().mockResolvedValue({ code: 'uf', isFallback: true }),
      } as unknown as IndicatorsService;

      const controller = new IndicatorsController(serviceMock);

      await controller.getIndicators('true');
      expect(serviceMock.getAllIndicators).toHaveBeenCalledWith(true);

      await controller.getIndicators(undefined);
      expect(serviceMock.getAllIndicators).toHaveBeenCalledWith(false);

      await controller.getIndicatorByCode('uf', 'true');
      expect(serviceMock.getIndicatorDetail).toHaveBeenCalledWith('uf', true);
    });
  });
});
