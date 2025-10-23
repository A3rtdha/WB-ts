/**
 * Основной сервис для работы с тарифами
 */

import { WBApiService } from './wb-api.js';
import { GoogleSheetsService } from './google-sheets.js';
import { TariffData, TariffServiceConfig } from '#types/tariff.js';
import knex from '#postgres/knex.js';
import * as cron from 'node-cron';

export class TariffService {
  private wbApi: WBApiService;
  private googleSheets: GoogleSheetsService;
  private config: TariffServiceConfig;
  private cronJob: cron.ScheduledTask | null = null;
  
  constructor(config: TariffServiceConfig) {
    this.config = config;
    this.wbApi = new WBApiService(process.env.WB_API_KEY);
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
      const wbTariffs = this.wbApi.parseTariffData(wbData);
      console.log(`Получено ${wbTariffs.length} тарифов`);
      
      // 3. Преобразование в TariffData с добавлением даты
      const today = new Date().toISOString().split('T')[0];
      const tariffs: TariffData[] = wbTariffs.map(tariff => ({
        ...tariff,
        date: today
      }));
      
      // 4. Сохранение в БД (обновление существующих за день)
      await this.saveTariffsToDB(tariffs);
      console.log('Тарифы сохранены в БД');
      
      // 5. Обновление Google Sheets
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
    
    // Добавляем новые данные (дата уже добавлена в tariffs)
    await knex('tariffs').insert(tariffs);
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
   * Ежечасное выполнение обновления тарифов
   */
  startScheduler(): void {
    console.log('Планировщик запущен');
    console.log('Расписание: каждый час в 0 минут');
    
    // Создаем cron задачу: каждый час в 0 минут
    this.cronJob = cron.schedule('0 * * * *', async () => {
      console.log('Выполнение запланированного обновления тарифов...');
      try {
        await this.updateTariffs();
        console.log('Запланированное обновление завершено успешно');
      } catch (error) {
        console.error('Ошибка в запланированном обновлении:', error);
      }
    });
    
    console.log('Планировщик настроен и запущен');
  }
  
  /**
   * Остановка планировщика
   */
  stopScheduler(): void {
    if (this.cronJob) {
      this.cronJob.stop();
      this.cronJob = null;
      console.log('Планировщик остановлен');
    }
  }
  
  /**
   * Ручной запуск обновления (для тестирования)
   */
  async runManualUpdate(): Promise<void> {
    console.log('Ручной запуск обновления тарифов...');
    await this.updateTariffs();
    console.log('Ручное обновление завершено');
  }
}
