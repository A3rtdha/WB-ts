/**
 * WB Tariffs Service - Main Application
 * Запуск сервиса получения тарифов WB и обновления Google Sheets
 */

import { TariffService } from './services/tariff-service.js';
import { TariffServiceConfig } from '#types/tariff.js';
import knex, { migrate, seed } from "#postgres/knex.js";

async function main() {
  try {
    console.log('🚀 Запуск WB Tariffs Service...');
    
    // 1. Инициализация БД
    console.log('📊 Инициализация базы данных...');
    await migrate.latest();
    await seed.run();
    console.log('✅ База данных готова');
    
    // 2. Конфигурация сервиса
    const config: TariffServiceConfig = {
      wbApiUrl: 'https://common-api.wildberries.ru/api/v1/tariffs/box',
      updateInterval: 1, // 1 час
      googleSheets: [
        {
          spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_IDS?.split(',')[0] || 'test-spreadsheet-id',
          sheetName: process.env.GOOGLE_SHEETS_SHEET_NAME || 'stocks_coefs',
          credentialsPath: process.env.GOOGLE_SHEETS_CREDENTIALS_PATH
        }
      ]
    };
    
    // 3. Создание и запуск сервиса
    console.log('⚙️ Инициализация сервиса тарифов...');
    const tariffService = new TariffService(config);
    
    // 4. Ручной запуск для тестирования
    console.log('🧪 Тестовый запуск обновления тарифов...');
    await tariffService.runManualUpdate();
    
    // 5. Запуск планировщика
    console.log('⏰ Запуск планировщика...');
    tariffService.startScheduler();
    
    console.log('✅ WB Tariffs Service запущен успешно!');
    console.log('📅 Планировщик: каждый час в 0 минут');
    console.log('🔄 Для остановки нажмите Ctrl+C');
    
    // Обработка сигналов для корректного завершения
    process.on('SIGINT', async () => {
      console.log('\n🛑 Получен сигнал завершения...');
      tariffService.stopScheduler();
      await knex.destroy();
      console.log('✅ Сервис остановлен корректно');
      process.exit(0);
    });
    
  } catch (error) {
    console.error('❌ Ошибка запуска сервиса:', error);
    process.exit(1);
  }
}

// Запуск приложения
main();