exports.up = function(knex) {
  return knex.schema
    .table('orders', (table) => {
      table.index('user_id');
      table.index('status');
      table.index('created_at');
    })
    .table('menu_items', (table) => {
      table.index('restaurant_id');
    })
    .table('restaurants', (table) => {
      table.index('owner_id');
    });
};

exports.down = function(knex) {
  return knex.schema
    .table('orders', (table) => {
      table.dropIndex('user_id');
      table.dropIndex('status');
      table.dropIndex('created_at');
    })
    .table('menu_items', (table) => {
      table.dropIndex('restaurant_id');
    })
    .table('restaurants', (table) => {
      table.dropIndex('owner_id');
    });
};