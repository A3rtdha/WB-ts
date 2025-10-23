/**
 * WB API Service
 * Получение тарифов Wildberries
 */

import axios from 'axios';
import { TariffData, WBApiResponse } from '#types/tariff.js';

export class WBApiService {
  private readonly baseUrl = 'https://common-api.wildberries.ru/api/v1/tariffs/box';
  private readonly apiKey: string;
  
  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.WB_API_KEY || '';
  }
  
  /**
   * Получение тарифов WB
   */
  async getTariffs(): Promise<WBApiResponse> {
    try {
      console.log('Запрос к WB API...');
      
      const headers: any = {
        'User-Agent': 'WB-Tariffs-Service/1.0',
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      };
      
      // Добавляем API ключ если есть
      if (this.apiKey) {
        headers['Authorization'] = `Bearer ${this.apiKey}`;
        console.log('Используется API ключ для аутентификации');
        console.log('Authorization header:', `Bearer ${this.apiKey.substring(0, 20)}...`);
        console.log('Все заголовки:', headers);
      }
      
      // Добавляем параметр date (обязательный для WB API)
      const today = new Date().toISOString().split('T')[0];
      const url = `${this.baseUrl}?date=${today}`;
      
      console.log('URL запроса:', url);
      
      const response = await axios.get(url, {
        timeout: 10000,
        headers
      });
      
      console.log('WB API ответ получен:', response.status);
      console.log('Структура данных:', Object.keys(response.data));
      console.log('Полный ответ:', JSON.stringify(response.data, null, 2));
      
      // Парсим реальную структуру данных WB API согласно документации
      const warehouseList = response.data.response?.data?.warehouseList || [];
      const parsedData = warehouseList.map((warehouse: any) => ({
        coefficient: parseFloat(warehouse.boxDeliveryCoefExpr?.replace(',', '.')) || 0,
        tariff_type: 'box',
        region: warehouse.geoName || '',
        warehouse_name: warehouse.warehouseName || '',
        box_delivery_base: warehouse.boxDeliveryBase || '',
        box_delivery_liter: warehouse.boxDeliveryLiter || '',
        box_delivery_marketplace_base: warehouse.boxDeliveryMarketplaceBase || '',
        box_delivery_marketplace_coef: warehouse.boxDeliveryMarketplaceCoefExpr || '',
        box_delivery_marketplace_liter: warehouse.boxDeliveryMarketplaceLiter || '',
        box_storage_base: warehouse.boxStorageBase || '',
        box_storage_coef: warehouse.boxStorageCoefExpr || '',
        box_storage_liter: warehouse.boxStorageLiter || ''
      }));

      return {
        data: parsedData,
        timestamp: new Date().toISOString(),
        status: 'success'
      };
      
    } catch (error) {
      console.error('Ошибка получения тарифов WB:', error);
      throw new Error(`Не удалось получить тарифы WB: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  
  /**
   * Парсинг данных тарифов
   */
  parseTariffData(rawData: WBApiResponse): TariffData[] {
    if (!rawData.data || !Array.isArray(rawData.data)) {
      console.warn('Неверная структура данных от WB API');
      return [];
    }
    
    return rawData.data.map(item => ({
      ...item,
      date: item.date || new Date().toISOString().split('T')[0]
    }));
  }
}
