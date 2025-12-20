
    exports.up = function(knex) {
      return knex.schema.createTable('orders', function(table) {
        table.string('id').primary();
        table.integer('user_id').unsigned().references('id').inTable('users');
        table.enum('service', ['food', 'delivery']).notNullable();
        table.enum('status', ['pending', 'confirmed', 'processing', 'in-transit', 'delivered', 'cancelled']).defaultTo('pending');
        table.json('items');
        table.float('subtotal');
        table.float('delivery_fee').defaultTo(500);
        table.float('service_charge').defaultTo(200);
        table.float('total');
        table.string('payment_method');
        table.json('delivery_details');
        table.string('region');
        table.string('state');
        table.string('city');
        table.text('details');
        table.timestamp('created_at').defaultTo(knex.fn.now());
        table.timestamp('updated_at').defaultTo(knex.fn.now());
      });
    };
    
    exports.down = function(knex) {
      return knex.schema.dropTable('orders');
    };
  