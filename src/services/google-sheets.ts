/**
 * Google Sheets Service
 * Обновление данных в Google таблицах
 */

import { GoogleSheetsConfig, TariffData } from '#types/tariff.js';
import { google } from 'googleapis';

export class GoogleSheetsService {
  private config: GoogleSheetsConfig[];
  private sheets: any;
  
  constructor(config: GoogleSheetsConfig[]) {
    this.config = config;
    this.initializeSheets();
  }
  
  /**
   * Инициализация Google Sheets API
   */
  private initializeSheets(): void {
    try {
      let auth;

      // Проверяем, есть ли путь к файлу credentials
      if (this.config[0]?.credentialsPath) {
        auth = new google.auth.GoogleAuth({
          keyFile: this.config[0].credentialsPath,
          scopes: ['https://www.googleapis.com/auth/spreadsheets']
        });
        console.log('Google Sheets API инициализирован с файлом credentials');
      } else if (this.config[0]?.credentials) {
        auth = new google.auth.GoogleAuth({
          credentials: this.config[0].credentials,
          scopes: ['https://www.googleapis.com/auth/spreadsheets']
        });
        console.log('Google Sheets API инициализирован с объектом credentials');
      } else {
        console.log('⚠️ Credentials для Google Sheets не настроены');
        return;
      }

      this.sheets = google.sheets({ version: 'v4', auth });
      console.log('✅ Google Sheets API готов к работе');
    } catch (error) {
      console.error('❌ Ошибка инициализации Google Sheets:', error);
    }
  }
  
  /**
   * Обновление данных в Google таблицах
   */
  async updateTariffsInSheets(tariffs: TariffData[]): Promise<void> {
    try {
      console.log('Обновление Google Sheets...');
      console.log(`Количество тарифов: ${tariffs.length}`);
      console.log(`Количество таблиц: ${this.config.length}`);
      
      // Проверяем наличие credentials
      if (!this.config[0]?.credentialsPath && (!this.config[0]?.credentials?.client_email || !this.config[0]?.credentials?.private_key)) {
        console.log('⚠️ Google Sheets credentials не настроены, используем тестовый режим');
        this.simulateGoogleSheetsUpdate(tariffs);
        return;
      }
      
      // Сортируем тарифы по коэффициенту
      const sortedTariffs = this.sortTariffsByCoefficient(tariffs);
      
      // Форматируем данные для таблиц
      const formattedData = this.formatDataForSheets(sortedTariffs);
      
      // Обновляем каждую таблицу
      for (const sheetConfig of this.config) {
        await this.updateSingleSheet(sheetConfig, formattedData);
      }
      
      console.log('Google Sheets обновлены успешно');
      
    } catch (error) {
      console.error('Ошибка обновления Google Sheets:', error);
      console.log('🔄 Переключение в тестовый режим...');
      this.simulateGoogleSheetsUpdate(tariffs);
    }
  }
  
  /**
   * Симуляция обновления Google Sheets (для тестирования)
   */
  private simulateGoogleSheetsUpdate(tariffs: TariffData[]): void {
    console.log('🧪 ТЕСТОВЫЙ РЕЖИМ: Симуляция обновления Google Sheets');
    
    const sortedTariffs = this.sortTariffsByCoefficient(tariffs);
    const formattedData = this.formatDataForSheets(sortedTariffs);
    
    console.log('📊 Данные для Google Sheets:');
    console.log('Заголовки:', ['Дата', 'Коэффициент', 'Тип тарифа', 'Регион', 'Склад', 'Базовая доставка', 'Литраж доставки', 'Базовое хранение', 'Коэф хранение']);
    
    formattedData.forEach((row, index) => {
      console.log(`Строка ${index + 1}:`, row);
    });
    
    console.log(`✅ Симуляция завершена: ${formattedData.length} строк подготовлено`);
  }
  
  /**
   * Обновление одной таблицы
   */
  private async updateSingleSheet(config: GoogleSheetsConfig, data: any[][]): Promise<void> {
    try {
      console.log(`Обновление таблицы: ${config.spreadsheetId}`);
      console.log(`Лист: ${config.sheetName}`);
      
      // Очищаем лист
      await this.sheets.spreadsheets.values.clear({
        spreadsheetId: config.spreadsheetId,
        range: `${config.sheetName}!A:Z`
      });
      
      // Добавляем заголовки
      const headers = ['Дата', 'Коэффициент', 'Тип тарифа', 'Регион', 'Склад', 'Базовая доставка', 'Литраж доставки', 'Базовое хранение', 'Коэф хранение'];
      await this.sheets.spreadsheets.values.update({
        spreadsheetId: config.spreadsheetId,
        range: `${config.sheetName}!A1:I1`,
        valueInputOption: 'RAW',
        requestBody: {
          values: [headers]
        }
      });

      // Добавляем данные
      if (data.length > 0) {
        await this.sheets.spreadsheets.values.update({
          spreadsheetId: config.spreadsheetId,
          range: `${config.sheetName}!A2:I${data.length + 1}`,
          valueInputOption: 'RAW',
          requestBody: {
            values: data
          }
        });
      }
      
      console.log(`Таблица ${config.spreadsheetId} обновлена`);
      
    } catch (error) {
      console.error(`Ошибка обновления таблицы ${config.spreadsheetId}:`, error);
      throw error;
    }
  }
  
  /**
   * Сортировка тарифов по коэффициенту
   */
  sortTariffsByCoefficient(tariffs: TariffData[]): TariffData[] {
    return tariffs.sort((a, b) => a.coefficient - b.coefficient);
  }
  
  /**
   * Форматирование данных для Google Sheets
   */
  formatDataForSheets(tariffs: TariffData[]): any[][] {
    return tariffs.map(tariff => [
      tariff.date,
      tariff.coefficient,
      tariff.tariff_type,
      tariff.region || '',
      tariff.warehouse_name || '',
      tariff.box_delivery_base || '',
      tariff.box_delivery_liter || '',
      tariff.box_storage_base || '',
      tariff.box_storage_coef || ''
    ]);
  }
}
