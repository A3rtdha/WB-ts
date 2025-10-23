/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function up(knex) {
    return knex.schema.createTable("tariffs", (table) => {
        table.increments("id").primary();
        table.date("date").notNullable();
        table.decimal("coefficient", 10, 4).notNullable();
        table.string("tariff_type", 50).notNullable();
        table.string("region", 100);
        table.string("warehouse_name", 100);
        table.string("box_delivery_base", 20);
        table.string("box_delivery_liter", 20);
        table.string("box_delivery_marketplace_base", 20);
        table.string("box_delivery_marketplace_coef", 20);
        table.string("box_delivery_marketplace_liter", 20);
        table.string("box_storage_base", 20);
        table.string("box_storage_coef", 20);
        table.string("box_storage_liter", 20);
        table.decimal("weight_from", 8, 2);
        table.decimal("weight_to", 8, 2);
        table.decimal("price", 10, 2);
        table.timestamp("created_at").defaultTo(knex.fn.now());
        table.timestamp("updated_at").defaultTo(knex.fn.now());

        // Индексы для оптимизации запросов
        table.index(["date", "coefficient"]);
        table.index(["date", "tariff_type"]);
        table.index(["date", "region"]);
        table.unique(["date", "tariff_type", "region", "warehouse_name"]);
    });
}

/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function down(knex) {
    return knex.schema.dropTable("tariffs");
}
