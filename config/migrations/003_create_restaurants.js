
    exports.up = function(knex) {
      return knex.schema.createTable('restaurants', function(table) {
        table.increments('id').primary();
        table.string('name').notNullable();
        table.string('cuisine');
        table.float('rating').defaultTo(0);
        table.string('delivery_time');
        table.float('delivery_fee');
        table.string('location');
        table.string('image');
        table.text('description');
        table.boolean('featured').defaultTo(false);
        table.boolean('popular').defaultTo(false);
        table.integer('owner_id').unsigned().references('id').inTable('users');
        table.timestamp('created_at').defaultTo(knex.fn.now());
      });
    };
    
    exports.down = function(knex) {
      return knex.schema.dropTable('restaurants');
    };
  