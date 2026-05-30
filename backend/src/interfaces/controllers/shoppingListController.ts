import { Request, Response } from 'express';
import { pool } from '../../infrastructure/shared/database';

function getWeekStart(date: Date): string {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  return d.toISOString().split('T')[0];
}

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  verduras: ['lechuga', 'tomate', 'cebolla', 'espinaca', 'brócoli', 'zanahoria', 'calabacín', 'berenjena', 'pimiento', 'apio', 'calabaza', 'verdura', 'vegetal', 'verduras'],
  frutas: ['plátano', 'banana', 'fresa', 'manzana', 'arándano', 'berry', 'fruta', 'limón', 'aguacate'],
  proteinas: ['pollo', 'pechuga', 'pescado', 'huevo', 'tofu', 'carne', 'filete'],
  granos: ['avena', 'arroz', 'quinoa', 'pan', 'tostada', 'galleta', 'grano', 'cereal', 'integral'],
  lacteos: ['yogur', 'yogurt', 'leche', 'queso', 'crema'],
  condimentos: ['sal', 'aceite', 'vinagreta', 'salsa', 'canela', 'hierba', 'especia', 'aderezo', 'limón', 'miel'],
  frutos_secos: ['almendra', 'nuez', 'pasa', 'semilla', 'fruto seco', 'granola', 'peanut', 'maní', 'cacahuate'],
};

function categorizeIngredient(name: string): string {
  const lower = name.toLowerCase();
  for (const [cat, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    if (keywords.some(k => lower.includes(k))) return cat;
  }
  return 'otros';
}

function parseQuantity(qty: string): { quantity: string; unit: string } {
  const match = qty.match(/^(\d+\s*\/?\d*)\s*(.*)/);
  if (match) return { quantity: match[1].trim(), unit: match[2].trim() };
  return { quantity: '', unit: '' };
}

export const ShoppingListController = {
  async autoGenerate(req: Request, res: Response) {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: 'userId requerido' });

    try {
      const weekStart = getWeekStart(new Date());

      await pool.query('DELETE FROM shopping_list_items WHERE shopping_list_id IN (SELECT id FROM shopping_lists WHERE user_id = $1 AND week_start = $2)', [userId, weekStart]);
      await pool.query('DELETE FROM shopping_lists WHERE user_id = $1 AND week_start = $2', [userId, weekStart]);

      const listResult = await pool.query(
        'INSERT INTO shopping_lists (user_id, week_start) VALUES ($1, $2) RETURNING id',
        [userId, weekStart]
      );
      const listId = listResult.rows[0].id;

      const menuResult = await pool.query(
        `SELECT DISTINCT r.ingredientes FROM weekly_menus wm
         JOIN recipes r ON r.id = wm.recipe_id
         WHERE wm.user_id = $1 AND wm.week_start = $2`,
        [userId, weekStart]
      );

      const allIngredients = new Map<string, { qty: string; unit: string; category: string }>();

      for (const row of menuResult.rows) {
        if (!row.ingredientes) continue;
        const lines = row.ingredientes.split('\n');
        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;

          const nameMatch = trimmed.match(/(\d+\s*\/?\d*\s*)?(.+)/);
          const rawName = nameMatch ? nameMatch[2].trim() : trimmed;
          const cleanName = rawName.replace(/^(de|al|con|sin|en)\s+/i, '').trim().toLowerCase();
          if (!cleanName) continue;

          const { quantity, unit } = parseQuantity(trimmed);

          if (allIngredients.has(cleanName)) {
            const existing = allIngredients.get(cleanName)!;
            if (quantity && !existing.qty) existing.qty = quantity;
            if (unit && !existing.unit) existing.unit = unit;
          } else {
            allIngredients.set(cleanName, {
              qty: quantity,
              unit,
              category: categorizeIngredient(cleanName),
            });
          }
        }
      }

      for (const [name, info] of allIngredients) {
        await pool.query(
          'INSERT INTO shopping_list_items (shopping_list_id, ingredient_name, category, quantity, unit) VALUES ($1, $2, $3, $4, $5)',
          [listId, name, info.category, info.qty || null, info.unit || null]
        );
      }

      res.status(201).json({ listId, weekStart, itemCount: allIngredients.size });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async getList(req: Request, res: Response) {
    const { userId } = req.params;
    const weekStart = (req.query.weekStart as string) || getWeekStart(new Date());

    try {
      const listResult = await pool.query(
        'SELECT id FROM shopping_lists WHERE user_id = $1 AND week_start = $2',
        [userId, weekStart]
      );
      if (listResult.rows.length === 0) {
        return res.status(200).json({ listId: null, items: [] });
      }

      const listId = listResult.rows[0].id;
      const itemsResult = await pool.query(
        'SELECT * FROM shopping_list_items WHERE shopping_list_id = $1 ORDER BY category, ingredient_name',
        [listId]
      );
      res.status(200).json({ listId, items: itemsResult.rows });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async togglePurchased(req: Request, res: Response) {
    const { id, purchased } = req.body;
    if (id === undefined || purchased === undefined) {
      return res.status(400).json({ error: 'id y purchased requeridos' });
    }

    try {
      await pool.query('UPDATE shopping_list_items SET purchased = $1 WHERE id = $2', [purchased, id]);
      res.status(200).json({ message: 'Actualizado' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async updateItem(req: Request, res: Response) {
    const { id, ingredient_name, category, quantity, unit } = req.body;
    if (!id) return res.status(400).json({ error: 'id requerido' });

    try {
      await pool.query(
        'UPDATE shopping_list_items SET ingredient_name = COALESCE($1, ingredient_name), category = COALESCE($2, category), quantity = COALESCE($3, quantity), unit = COALESCE($4, unit) WHERE id = $5',
        [ingredient_name, category, quantity, unit, id]
      );
      res.status(200).json({ message: 'Actualizado' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async deleteItem(req: Request, res: Response) {
    const { id } = req.params;
    try {
      await pool.query('DELETE FROM shopping_list_items WHERE id = $1', [id]);
      res.status(200).json({ message: 'Eliminado' });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },
};
