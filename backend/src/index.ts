import express from 'express';
import cors from 'cors';
import authRoutes from './interfaces/routes/authRoutes';
import formRoutes from './interfaces/routes/formRoutes';
import recipeRoutes from './interfaces/routes/recipesRoutes';
import favoritesRoutes from './interfaces/routes/favoritesRoutes';
import menuRoutes from './interfaces/routes/menuRoutes';
import mealTrackingRoutes from './interfaces/routes/mealTrackingRoutes';
import symptomRoutes from './interfaces/routes/symptomRoutes';
import statsRoutes from './interfaces/routes/statsRoutes';
import shoppingListRoutes from './interfaces/routes/shoppingListRoutes';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(cors());

app.use('/api', authRoutes);
app.use('/api/form', formRoutes);
app.use('/api', recipeRoutes);
app.use('/api', favoritesRoutes);
app.use('/api', menuRoutes);
app.use('/api', mealTrackingRoutes);
app.use('/api', symptomRoutes);
app.use('/api', statsRoutes);
app.use('/api', shoppingListRoutes);

app.get('/', (req, res) => {
  res.send('MediFeast API funcionando');
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`);
});