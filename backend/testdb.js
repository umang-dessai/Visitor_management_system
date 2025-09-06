const pool = require('./db');
pool.query('SELECT 1')
  .then(() => console.log('Connection successful!'))
  .catch(err => console.error('Connection failed:', err));
