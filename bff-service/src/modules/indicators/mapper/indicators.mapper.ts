import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import 'dayjs/locale/es';
import {
  MindicadorApiResponseDto,
  MindicadorItemApiDto,
  MindicadorSerieApiResponseDto,
} from '../dto/indicators-api.dto';
import {
  IndicatorCategory,
  IndicatorClientDto,
  IndicatorDetailClientDto,
  IndicatorHistoryPointClientDto,
  IndicatorsResponseClientDto,
} from '../dto/indicators-client.dto';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.locale('es');

const CHILE_TIMEZONE = 'America/Santiago';

interface IndicatorMetadata {
  defaultName: string;
  shortLabel: string;
  category: IndicatorCategory;
  description: string;
}

const INDICATOR_KEYS: Array<keyof MindicadorApiResponseDto> = [
  'uf',
  'utm',
  'dolar',
  'euro',
  'dolar_intercambio',
  'ipc',
  'tpm',
  'imacec',
  'libra_cobre',
  'tasa_desempleo',
  'ivp',
  'bitcoin',
];

const INDICATOR_METADATA: Record<string, IndicatorMetadata> = {
  uf: {
    defaultName: 'Unidad de fomento (UF)',
    shortLabel: 'UF',
    category: 'Índices Tributarios',
    description:
      'Unidad de Fomento reajustable de acuerdo con la inflación chilena (IPC), usada en créditos y contratos.',
  },
  utm: {
    defaultName: 'Unidad Tributaria Mensual (UTM)',
    shortLabel: 'UTM',
    category: 'Índices Tributarios',
    description:
      'Unidad Tributaria Mensual definida por el SII para el cálculo de impuestos, multas y aranceles.',
  },
  ivp: {
    defaultName: 'Índice de Valor Promedio (IVP)',
    shortLabel: 'IVP',
    category: 'Índices Tributarios',
    description:
      'Índice de Valor Promedio, indicador financiero reajustable utilizado principalmente en operaciones hipotecarias.',
  },
  dolar: {
    defaultName: 'Dólar observado',
    shortLabel: 'USD',
    category: 'Divisas',
    description:
      'Tipo de cambio promedio ponderado del dólar estadounidense observado por el Banco Central de Chile.',
  },
  dolar_intercambio: {
    defaultName: 'Dólar acuerdo',
    shortLabel: 'USDi',
    category: 'Divisas',
    description:
      'Valor del dólar acuerdo utilizado como referencia histórica en operaciones de comercio exterior.',
  },
  euro: {
    defaultName: 'Euro',
    shortLabel: 'EUR',
    category: 'Divisas',
    description:
      'Paridad oficial del euro respecto al peso chileno publicada diariamente por el Banco Central.',
  },
  ipc: {
    defaultName: 'IPC',
    shortLabel: 'IPC',
    category: 'Inflación y Tasas',
    description:
      'Índice de Precios al Consumidor que mide la variación mensual de la canasta básica de bienes y servicios.',
  },
  tpm: {
    defaultName: 'Tasa Política Monetaria (TPM)',
    shortLabel: 'TPM',
    category: 'Inflación y Tasas',
    description:
      'Tasa de Política Monetaria fijada por el Banco Central de Chile como referencia para el sistema financiero.',
  },
  imacec: {
    defaultName: 'Imacec',
    shortLabel: 'IMA',
    category: 'Inflación y Tasas',
    description:
      'Indicador Mensual de Actividad Económica que resume la evolución mensual del PIB chileno.',
  },
  tasa_desempleo: {
    defaultName: 'Tasa de desempleo',
    shortLabel: 'DES',
    category: 'Inflación y Tasas',
    description:
      'Porcentaje de la fuerza laboral que se encuentra desocupada según la medición trimestral del INE.',
  },
  libra_cobre: {
    defaultName: 'Libra de Cobre',
    shortLabel: 'Cu',
    category: 'Commodities',
    description:
      'Precio internacional de la libra de cobre refinado en la Bolsa de Metales de Londres (LME).',
  },
  bitcoin: {
    defaultName: 'Bitcoin',
    shortLabel: 'BTC',
    category: 'Criptomonedas',
    description:
      'Cotización referencial de Bitcoin expresada en dólares estadounidenses.',
  },
};

export class IndicatorsMapper {
  static formatValue(value: number, unit: string): string {
    const normalizedUnit = (unit || '').toLowerCase();

    if (normalizedUnit.includes('porcentaje')) {
      return `${value.toLocaleString('es-CL', {
        minimumFractionDigits: 1,
        maximumFractionDigits: 2,
      })} %`;
    }

    if (normalizedUnit.includes('dólar') || normalizedUnit.includes('dolar')) {
      return `US$ ${value.toLocaleString('es-CL', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;
    }

    // Por defecto: Pesos chilenos (CLP)
    return `$ ${value.toLocaleString('es-CL', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  static formatDate(isoDate: string): string {
    const parsed = dayjs(isoDate);
    return parsed.isValid()
      ? parsed.tz(CHILE_TIMEZONE).format('DD/MM/YYYY')
      : 'Fecha no disponible';
  }

  static formatDateTime(isoDate: string): string {
    const parsed = dayjs(isoDate);
    return parsed.isValid()
      ? parsed.tz(CHILE_TIMEZONE).format('DD/MM/YYYY HH:mm:ss')
      : 'Fecha no disponible';
  }

  static getMetadata(code: string): IndicatorMetadata {
    return (
      INDICATOR_METADATA[code] ?? {
        defaultName: `Indicador ${code.toUpperCase()}`,
        shortLabel: code.slice(0, 3).toUpperCase(),
        category: 'Divisas',
        description: 'Indicador económico oficial obtenido desde mindicador.cl.',
      }
    );
  }

  static toClientItem(apiItem: MindicadorItemApiDto): IndicatorClientDto {
    const meta = this.getMetadata(apiItem.codigo);
    const safeName = (apiItem.nombre || meta.defaultName).trim();
    const safeUnit = (apiItem.unidad_medida || 'Pesos').trim();
    const numericValue = Number(apiItem.valor);

    return {
      code: apiItem.codigo,
      name: safeName,
      shortLabel: meta.shortLabel,
      category: meta.category,
      unit: safeUnit,
      rawValue: numericValue,
      formattedValue: this.formatValue(numericValue, safeUnit),
      isoDate: apiItem.fecha,
      formattedDate: this.formatDate(apiItem.fecha),
      description: meta.description,
    };
  }

  static toClientResponse(
    apiResponse: MindicadorApiResponseDto,
    fetchedAtIso: string = new Date().toISOString(),
  ): IndicatorsResponseClientDto {
    const items: IndicatorClientDto[] = [];

    for (const key of INDICATOR_KEYS) {
      const candidate = apiResponse[key];
      if (
        candidate &&
        typeof candidate === 'object' &&
        'codigo' in candidate &&
        'valor' in candidate &&
        Number.isFinite(Number((candidate as MindicadorItemApiDto).valor))
      ) {
        items.push(this.toClientItem(candidate as MindicadorItemApiDto));
      }
    }

    const categories = Array.from(new Set(items.map((item) => item.category)));

    return {
      source: apiResponse.autor || 'mindicador.cl',
      apiVersion: apiResponse.version || '1.7.0',
      fetchedAt: fetchedAtIso,
      formattedFetchedAt: this.formatDateTime(fetchedAtIso),
      isFallback: false,
      totalCount: items.length,
      categories,
      items,
    };
  }

  static toDetailClientDto(
    apiSerie: MindicadorSerieApiResponseDto,
  ): IndicatorDetailClientDto {
    const meta = this.getMetadata(apiSerie.codigo);
    const safeName = (apiSerie.nombre || meta.defaultName).trim();
    const safeUnit = (apiSerie.unidad_medida || 'Pesos').trim();

    const history: IndicatorHistoryPointClientDto[] = (apiSerie.serie || [])
      .filter((point) => point && Number.isFinite(Number(point.valor)))
      .slice(0, 10)
      .map((point) => {
        const numericValue = Number(point.valor);
        return {
          isoDate: point.fecha,
          formattedDate: this.formatDate(point.fecha),
          rawValue: numericValue,
          formattedValue: this.formatValue(numericValue, safeUnit),
        };
      });

    return {
      code: apiSerie.codigo,
      name: safeName,
      category: meta.category,
      unit: safeUnit,
      description: meta.description,
      isFallback: false,
      history,
    };
  }

  static buildFallbackResponse(
    reason: string,
    fetchedAtIso: string = new Date().toISOString(),
  ): IndicatorsResponseClientDto {
    const fallbackItems: MindicadorItemApiDto[] = [
      {
        codigo: 'uf',
        nombre: 'Unidad de fomento (UF)',
        unidad_medida: 'Pesos',
        fecha: fetchedAtIso,
        valor: 38450.0,
      },
      {
        codigo: 'utm',
        nombre: 'Unidad Tributaria Mensual (UTM)',
        unidad_medida: 'Pesos',
        fecha: fetchedAtIso,
        valor: 67294.0,
      },
      {
        codigo: 'dolar',
        nombre: 'Dólar observado',
        unidad_medida: 'Pesos',
        fecha: fetchedAtIso,
        valor: 970.5,
      },
      {
        codigo: 'euro',
        nombre: 'Euro',
        unidad_medida: 'Pesos',
        fecha: fetchedAtIso,
        valor: 1035.2,
      },
      {
        codigo: 'ipc',
        nombre: 'IPC',
        unidad_medida: 'Porcentaje',
        fecha: fetchedAtIso,
        valor: 0.4,
      },
      {
        codigo: 'libra_cobre',
        nombre: 'Libra de Cobre',
        unidad_medida: 'Dólar',
        fecha: fetchedAtIso,
        valor: 4.15,
      },
    ];

    const mappedItems = fallbackItems.map((item) => this.toClientItem(item));
    const categories = Array.from(new Set(mappedItems.map((item) => item.category)));

    return {
      source: 'BFF Fallback Cache (Datos Referenciales)',
      apiVersion: 'fallback-1.0',
      fetchedAt: fetchedAtIso,
      formattedFetchedAt: this.formatDateTime(fetchedAtIso),
      isFallback: true,
      fallbackReason: reason,
      totalCount: mappedItems.length,
      categories,
      items: mappedItems,
    };
  }

  static buildFallbackDetail(
    code: string,
    reason: string,
    referenceDateIso: string = new Date().toISOString(),
  ): IndicatorDetailClientDto {
    const meta = this.getMetadata(code);
    const baseDate = dayjs(referenceDateIso).tz(CHILE_TIMEZONE);
    const unit =
      code === 'ipc' || code === 'tpm' || code === 'imacec' || code === 'tasa_desempleo'
        ? 'Porcentaje'
        : code === 'libra_cobre' || code === 'bitcoin'
          ? 'Dólar'
          : 'Pesos';

    const history: IndicatorHistoryPointClientDto[] = [0, 1, 2, 3, 4].map((offset) => {
      const date = baseDate.subtract(offset, 'day');
      return {
        isoDate: date.toISOString(),
        formattedDate: date.format('DD/MM/YYYY'),
        rawValue: 0,
        formattedValue: 'Dato referencial no disponible',
      };
    });

    return {
      code,
      name: `${meta.defaultName} (Modo Degradado)`,
      category: meta.category,
      unit,
      description: meta.description,
      isFallback: true,
      fallbackReason: reason,
      history,
    };
  }
}
