/**
 * DTOs que representan la respuesta cruda entregada por la API externa mindicador.cl.
 * Nunca deben exponerse directamente al frontend.
 */

export interface MindicadorItemApiDto {
  codigo: string;
  nombre: string;
  unidad_medida: string;
  fecha: string;
  valor: number;
}

export interface MindicadorApiResponseDto {
  version: string;
  autor: string;
  fecha: string;
  uf?: MindicadorItemApiDto;
  ivp?: MindicadorItemApiDto;
  dolar?: MindicadorItemApiDto;
  dolar_intercambio?: MindicadorItemApiDto;
  euro?: MindicadorItemApiDto;
  ipc?: MindicadorItemApiDto;
  utm?: MindicadorItemApiDto;
  imacec?: MindicadorItemApiDto;
  tpm?: MindicadorItemApiDto;
  libra_cobre?: MindicadorItemApiDto;
  tasa_desempleo?: MindicadorItemApiDto;
  bitcoin?: MindicadorItemApiDto;
}

export interface MindicadorSeriePointApiDto {
  fecha: string;
  valor: number;
}

export interface MindicadorSerieApiResponseDto {
  version: string;
  autor: string;
  codigo: string;
  nombre: string;
  unidad_medida: string;
  serie: MindicadorSeriePointApiDto[];
}
