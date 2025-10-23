/**
 * Типы для работы с тарифами WB
 */

export interface TariffData {
  id?: number;
  date: string;
  coefficient: number;
  tariff_type: string;
  region?: string;
  warehouse_name?: string;
  box_delivery_base?: string;
  box_delivery_liter?: string;
  box_delivery_marketplace_base?: string;
  box_delivery_marketplace_coef?: string;
  box_delivery_marketplace_liter?: string;
  box_storage_base?: string;
  box_storage_coef?: string;
  box_storage_liter?: string;
  weight_from?: number;
  weight_to?: number;
  price?: number;
  created_at?: string;
  updated_at?: string;
}

export interface WBApiResponse {
  data: TariffData[];
  timestamp: string;
  status: string;
}

export interface GoogleSheetsConfig {
  spreadsheetId: string;
  sheetName: string;
  credentials?: {
    client_email: string;
    private_key: string;
  };
  credentialsPath?: string;
}

export interface TariffServiceConfig {
  wbApiUrl: string;
  updateInterval: number; // в часах
  googleSheets: GoogleSheetsConfig[];
}
