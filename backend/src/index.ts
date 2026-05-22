import express from 'express';
import cors from 'cors';
import authRoutes from './interfaces/routes/authRoutes';
import formRoutes from './interfaces/routes/formRoutes';
import recipeRoutes from './interfaces/routes/recipesRoutes';
import favoritesRoutes from './interfaces/routes/favoritesRoutes';
import menuRoutes from './interfaces/routes/menuRoutes';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());
app.use(cors());

app.use('/api', authRoutes);
app.use('/api/form', formRoutes);
app.use('/api', recipeRoutes);
app.use('/api', favoritesRoutes);
app.use('/api', menuRoutes);

app.get('/', (req, res) => {
  res.send('MediFeast API funcionando');
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`);
});