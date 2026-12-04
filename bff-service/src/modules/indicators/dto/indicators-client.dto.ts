/**
 * DTOs limpios, simplificados y tipados que el BFF expone exclusivamente al cliente Frontend.
 */

export type IndicatorCategory =
  | 'Divisas'
  | 'Índices Tributarios'
  | 'Inflación y Tasas'
  | 'Commodities'
  | 'Criptomonedas';

export interface IndicatorClientDto {
  code: string;
  name: string;
  shortLabel: string;
  category: IndicatorCategory;
  unit: string;
  rawValue: number;
  formattedValue: string;
  isoDate: string;
  formattedDate: string;
  description: string;
}

export interface IndicatorsResponseClientDto {
  source: string;
  apiVersion: string;
  fetchedAt: string;
  formattedFetchedAt: string;
  isFallback: boolean;
  fallbackReason?: string;
  totalCount: number;
  categories: IndicatorCategory[];
  items: IndicatorClientDto[];
}

export interface IndicatorHistoryPointClientDto {
  isoDate: string;
  formattedDate: string;
  rawValue: number;
  formattedValue: string;
}

export interface IndicatorDetailClientDto {
  code: string;
  name: string;
  category: IndicatorCategory;
  unit: string;
  description: string;
  isFallback: boolean;
  fallbackReason?: string;
  history: IndicatorHistoryPointClientDto[];
}
