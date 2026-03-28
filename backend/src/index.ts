import express from 'express';
import cors from 'cors';
import authRoutes from './interfaces/routes/authRoutes'; // ruta que ya creaste
import formRoutes from './interfaces/routes/formRoutes';
import recipeRoutes from './interfaces/routes/recipesRoutes';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use(cors());


app.use('/api', authRoutes);
app.use('/api/form', formRoutes); 
app.use('/api', recipeRoutes);


app.get('/', (req, res) => {
  res.send('Servidor funcionando');
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://192.168.20.170:${PORT}`);
});
