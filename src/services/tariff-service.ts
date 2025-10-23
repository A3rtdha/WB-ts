/**
 * Основной сервис для работы с тарифами
 */

import { WBApiService } from './wb-api.js';
import { GoogleSheetsService } from './google-sheets.js';
import { TariffData, TariffServiceConfig } from '#types/tariff.js';
import knex from '#postgres/knex.js';

export class TariffService {
  private wbApi: WBApiService;
  private googleSheets: GoogleSheetsService;
  private config: TariffServiceConfig;
  
  constructor(config: TariffServiceConfig) {
    this.config = config;
    this.wbApi = new WBApiService();
    this.googleSheets = new GoogleSheetsService(config.googleSheets);
  }
  
  /**
   * Ежечасное получение и обновление тарифов
   */
  async updateTariffs(): Promise<void> {
    try {
      console.log('Начало обновления тарифов...');
      
      // 1. Получение данных от WB API
      const wbData = await this.wbApi.getTariffs();
      console.log('Данные получены от WB API');
      
      // 2. Парсинг и валидация данных
      const tariffs = this.wbApi.parseTariffData(wbData);
      console.log(`Получено ${tariffs.length} тарифов`);
      
      // 3. Сохранение в БД (обновление существующих за день)
      await this.saveTariffsToDB(tariffs);
      console.log('Тарифы сохранены в БД');
      
      // 4. Обновление Google Sheets
      await this.googleSheets.updateTariffsInSheets(tariffs);
      console.log('Google Sheets обновлены');
      
      console.log('Обновление тарифов завершено');
      
    } catch (error) {
      console.error('Ошибка обновления тарифов:', error);
      throw error;
    }
  }
  
  /**
   * Сохранение тарифов в БД
   * Обновляет существующие данные за день
   */
  private async saveTariffsToDB(tariffs: TariffData[]): Promise<void> {
    const today = new Date().toISOString().split('T')[0];
    
    // Удаляем существующие данные за сегодня
    await knex('tariffs').where('date', today).del();
    
    // Добавляем новые данные
    const tariffsWithDate = tariffs.map(tariff => ({
      ...tariff,
      date: today
    }));
    
    await knex('tariffs').insert(tariffsWithDate);
  }
  
  /**
   * Получение тарифов за определенный день
   */
  async getTariffsByDate(date: string): Promise<TariffData[]> {
    return await knex('tariffs')
      .where('date', date)
      .orderBy('coefficient', 'asc');
  }
  
  /**
   * Запуск планировщика
   * TODO: Реализовать с помощью node-cron или аналогичной библиотеки
   */
  startScheduler(): void {
    console.log('Планировщик запущен');
    console.log(`Интервал обновления: ${this.config.updateInterval} часов`);
    
    // TODO: Реализовать реальный планировщик
    setInterval(() => {
      this.updateTariffs();
    }, this.config.updateInterval * 60 * 60 * 1000);
  }
}
