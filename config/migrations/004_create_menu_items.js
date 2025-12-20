
    exports.up = function(knex) {
      return knex.schema.createTable('menu_items', function(table) {
        table.increments('id').primary();
        table.integer('restaurant_id').unsigned().references('id').inTable('restaurants');
        table.string('name').notNullable();
        table.text('description');
        table.float('price').notNullable();
        table.string('category');
        table.string('image');
        table.boolean('available').defaultTo(true);
        table.timestamp('created_at').defaultTo(knex.fn.now());
      });
    };
    
    exports.down = function(knex) {
      return knex.schema.dropTable('menu_items');
    };
  