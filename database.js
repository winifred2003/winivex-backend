const knex = require('knex')({
  client: 'sqlite3',
  connection: {
    filename: './winivex.db'
  },
  useNullAsDefault: true,
  migrations: {
    directory: './migrations'
  },
  pool: {
    min: 2,
    max: 10
  }
});

module.exports = knex;