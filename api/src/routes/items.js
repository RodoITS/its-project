// -----------------------------------------------------------------------------
// Route /api/items - CRUD demo con prepared statements
// -----------------------------------------------------------------------------
import { Router } from 'express';
import { getPool } from '../db.js';

const router = Router();

// Validazione minimale (senza dipendenze extra)
function validateItemBody(body) {
  if (!body || typeof body !== 'object') return 'Body non valido';
  const { name } = body;
  if (typeof name !== 'string') return 'name deve essere string';
  const trimmed = name.trim();
  if (trimmed.length === 0) return 'name non puo essere vuoto';
  if (trimmed.length > 100) return 'name troppo lungo (max 100)';
  return null;
}

// GET /api/items
router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await getPool().execute(
      'SELECT id, name, created_at FROM items ORDER BY id DESC LIMIT 100'
    );
    res.json(rows);
  } catch (err) { next(err); }
});

// GET /api/items/:id
router.get('/:id(\\d+)', async (req, res, next) => {
  try {
    const [rows] = await getPool().execute(
      'SELECT id, name, created_at FROM items WHERE id = ?',
      [Number(req.params.id)]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Not Found' });
    res.json(rows[0]);
  } catch (err) { next(err); }
});

// POST /api/items
router.post('/', async (req, res, next) => {
  const err = validateItemBody(req.body);
  if (err) return res.status(400).json({ error: err });
  try {
    const name = req.body.name.trim();
    const [result] = await getPool().execute(
      'INSERT INTO items (name) VALUES (?)',
      [name]
    );
    res.status(201).json({ id: result.insertId, name });
  } catch (e) { next(e); }
});

// DELETE /api/items/:id
router.delete('/:id(\\d+)', async (req, res, next) => {
  try {
    const [result] = await getPool().execute(
      'DELETE FROM items WHERE id = ?',
      [Number(req.params.id)]
    );
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Not Found' });
    res.status(204).end();
  } catch (err) { next(err); }
});

export default router;
