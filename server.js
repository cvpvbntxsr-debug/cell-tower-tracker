const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Initialize SQLite database
const db = new sqlite3.Database('./cellmapper.db', (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database tables
function initializeDatabase() {
  db.run(`
    CREATE TABLE IF NOT EXISTS towers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      cell_id TEXT,
      lac TEXT,
      mcc TEXT,
      mnc TEXT,
      network TEXT,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      signal_strength INTEGER,
      technology TEXT,
      frequency TEXT,
      address TEXT,
      notes TEXT,
      contributor_name TEXT,
      contributor_email TEXT,
      source TEXT DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      verified BOOLEAN DEFAULT 0
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS contributions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tower_id INTEGER,
      contributor_name TEXT,
      contribution_type TEXT,
      data TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tower_id) REFERENCES towers(id)
    )
  `);

  console.log('Database tables initialized');
}

// API Routes

// Get all towers
app.get('/api/towers', (req, res) => {
  const { network, technology, verified } = req.query;
  let query = 'SELECT * FROM towers WHERE 1=1';
  const params = [];

  if (network) {
    query += ' AND network = ?';
    params.push(network);
  }
  if (technology) {
    query += ' AND technology = ?';
    params.push(technology);
  }
  if (verified !== undefined) {
    query += ' AND verified = ?';
    params.push(verified === 'true' ? 1 : 0);
  }

  query += ' ORDER BY created_at DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ towers: rows, count: rows.length });
  });
});

// Get tower by ID
app.get('/api/towers/:id', (req, res) => {
  db.get('SELECT * FROM towers WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(404).json({ error: 'Tower not found' });
      return;
    }
    res.json(row);
  });
});

// Add new tower
app.post('/api/towers', (req, res) => {
  const {
    cell_id,
    lac,
    mcc,
    mnc,
    network,
    latitude,
    longitude,
    signal_strength,
    technology,
    frequency,
    address,
    notes,
    contributor_name,
    contributor_email
  } = req.body;

  // Validation
  if (!latitude || !longitude) {
    res.status(400).json({ error: 'Latitude and longitude are required' });
    return;
  }

  const query = `
    INSERT INTO towers (
      cell_id, lac, mcc, mnc, network, latitude, longitude,
      signal_strength, technology, frequency, address, notes,
      contributor_name, contributor_email, source
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'user')
  `;

  db.run(
    query,
    [
      cell_id, lac, mcc, mnc, network, latitude, longitude,
      signal_strength, technology, frequency, address, notes,
      contributor_name, contributor_email
    ],
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({
        message: 'Tower added successfully',
        id: this.lastID
      });
    }
  );
});

// Update tower
app.put('/api/towers/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  const allowedFields = [
    'cell_id', 'lac', 'mcc', 'mnc', 'network', 'latitude', 'longitude',
    'signal_strength', 'technology', 'frequency', 'address', 'notes', 'verified'
  ];

  const fields = Object.keys(updates).filter(key => allowedFields.includes(key));

  if (fields.length === 0) {
    res.status(400).json({ error: 'No valid fields to update' });
    return;
  }

  const setClause = fields.map(field => `${field} = ?`).join(', ');
  const values = fields.map(field => updates[field]);
  values.push(id);

  db.run(
    `UPDATE towers SET ${setClause} WHERE id = ?`,
    values,
    function (err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      res.json({ message: 'Tower updated successfully', changes: this.changes });
    }
  );
});

// Delete tower
app.delete('/api/towers/:id', (req, res) => {
  db.run('DELETE FROM towers WHERE id = ?', [req.params.id], function (err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: 'Tower deleted successfully', changes: this.changes });
  });
});

// Get statistics
app.get('/api/stats', (req, res) => {
  const stats = {};

  db.get('SELECT COUNT(*) as total FROM towers', (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    stats.total_towers = row.total;

    db.all('SELECT network, COUNT(*) as count FROM towers GROUP BY network', (err, rows) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      stats.by_network = rows;

      db.all('SELECT technology, COUNT(*) as count FROM towers GROUP BY technology', (err, rows) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        stats.by_technology = rows;
        res.json(stats);
      });
    });
  });
});

// Serve frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err);
    }
    console.log('Database connection closed');
    process.exit(0);
  });
});
