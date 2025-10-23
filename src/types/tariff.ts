/**
 * Типы для работы с тарифами WB
 */

export interface TariffData {
  id?: number;
  date: string;
  coefficient: number;
  tariff_type: string;
  region?: string;
  weight_from?: number;
  weight_to?: number;
  price?: number;
  created_at?: string;
  updated_at?: string;
}

export interface WBApiResponse {
  // TODO: Определить после изучения реального API
  data: TariffData[];
  timestamp: string;
  status: string;
}

export interface GoogleSheetsConfig {
  spreadsheetId: string;
  sheetName: string;
  credentials: {
    client_email: string;
    private_key: string;
  };
}

export interface TariffServiceConfig {
  wbApiUrl: string;
  updateInterval: number; // в часах
  googleSheets: GoogleSheetsConfig[];
}
