import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Image, ActivityIndicator, TouchableOpacity, TextInput } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { colors } from '../../utils/colors';
import { styles } from '../styles/Recipestyle';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../../context/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';

interface Receta {
  titulo: string;
  descripcion: string;
  imagen: string;
  categoria: string;
}

interface RecetasPorTipo {
  desayuno: Receta[];
  almuerzo: Receta[];
  cena: Receta[];
  snack: Receta[];
}

interface Favorito extends Receta {
  tipo: string;
}

const tipoComidas = ['desayuno', 'almuerzo', 'cena', 'snack'];

const recetasMock: RecetasPorTipo = {
  desayuno: [
    { titulo: 'Avena con frutas', descripcion: 'Avena cocida con plátano y fresas', imagen: 'https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=400', categoria: 'desayuno' },
    { titulo: 'Huevos revocados', descripcion: 'Huevos con verduras y tostada', imagen: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400', categoria: 'desayuno' },
    { titulo: 'Yogur con granola', descripcion: 'Yogur natural con granola y miel', imagen: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400', categoria: 'desayuno' },
  ],
  almuerzo: [
    { titulo: 'Ensalada de pollo', descripcion: 'Lechuga, pollo, tomate y aderezo', imagen: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400', categoria: 'almuerzo' },
    { titulo: 'Arroz con verduras', descripcion: 'Arroz integral con verduras al wok', imagen: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400', categoria: 'almuerzo' },
    { titulo: 'Sopa de vegetales', descripcion: 'Sopa ligera con verduras frescas', imagen: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400', categoria: 'almuerzo' },
  ],
  cena: [
    { titulo: 'Pescado al horno', descripcion: 'Filete de pescado con limón y hierbas', imagen: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400', categoria: 'cena' },
    { titulo: 'Pollo a la plancha', descripcion: 'Pechuga de pollo con especias', imagen: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=400', categoria: 'cena' },
    { titulo: 'Verduras asadas', descripcion: 'Mix de verduras al horno con aceite de oliva', imagen: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=400', categoria: 'cena' },
  ],
  snack: [
    { titulo: 'Frutos secos', descripcion: 'Mix de almendras, nueces y pasas', imagen: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=400', categoria: 'snack' },
    { titulo: 'Manzana con peanut butter', descripcion: 'Manzana fresca con crema de maní', imagen: 'https://images.unsplash.com/photo-1568702846914-96b305d2uj96?w=400', categoria: 'snack' },
    { titulo: 'Galletas de arroz', descripcion: 'Galletas integrales con aguacate', imagen: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=400', categoria: 'snack' },
  ],
};

const RecipeScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [recetas, setRecetas] = useState<RecetasPorTipo>({
    desayuno: [],
    almuerzo: [],
    cena: [],
    snack: [],
  });
  const [loading, setLoading] = useState(true);
  const [enfermedad, setEnfermedad] = useState<string | null>(null);
  const [favoritos, setFavoritos] = useState<Favorito[]>([]);
  const [comidaSeleccionada, setComidaSeleccionada] = useState<string>('desayuno');
  const [busqueda, setBusqueda] = useState('');
  const { userId } = useAuth();

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const userData = await AsyncStorage.getItem('userData');
        const favoritosGuardados = await AsyncStorage.getItem('favoritos');

        if (userData) {
          const parsedData = JSON.parse(userData);
          const enf = parsedData.enfermedad || 'diabetes';
          setEnfermedad(enf);
        }

        if (favoritosGuardados) {
          setFavoritos(JSON.parse(favoritosGuardados));
        }

        setRecetas(recetasMock);
      } catch (error) {
        console.error('Error al cargar datos:', error);
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, []);

  const guardarFavoritos = async (nuevosFavoritos: Favorito[]) => {
    try {
      await AsyncStorage.setItem('favoritos', JSON.stringify(nuevosFavoritos));
    } catch (error) {
      console.error('Error al guardar favoritos:', error);
    }
  };

  const toggleFavorito = (receta: Receta) => {
    const existe = favoritos.some((fav) => fav.titulo === receta.titulo);
    let nuevosFavoritos: Favorito[];

    if (existe) {
      nuevosFavoritos = favoritos.filter((fav) => fav.titulo !== receta.titulo);
    } else {
      const recetaConTipo: Favorito = { ...receta, tipo: comidaSeleccionada };
      nuevosFavoritos = [...favoritos, recetaConTipo];
    }

    setFavoritos(nuevosFavoritos);
    guardarFavoritos(nuevosFavoritos);
  };

  const esFavorito = (receta: Receta): boolean => favoritos.some((fav) => fav.titulo === receta.titulo);

  const recetasFiltradas = recetas[comidaSeleccionada]?.filter((receta) =>
    receta.titulo.toLowerCase().includes(busqueda.toLowerCase())
  ) || [];

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#FF5722" style={{ marginTop: 50 }} />
      </View>
    );
  }

  if (!recetasFiltradas.length) {
    return (
      <View style={styles.container}>
        <Text style={{ textAlign: 'center', marginTop: 20 }}>
          No hay recetas disponibles para esta selección.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TextInput
        placeholder="Buscar receta..."
        value={busqueda}
        onChangeText={setBusqueda}
        style={styles.barraBusqueda}
        placeholderTextColor="#888"
      />

      <View style={styles.botonesContainer}>
        {tipoComidas.map((tipo) => (
          <TouchableOpacity
            key={tipo}
            onPress={() => setComidaSeleccionada(tipo)}
            style={[
              styles.boton,
              comidaSeleccionada === tipo && styles.botonActivo,
            ]}
          >
            <Text
              style={[
                styles.botonTexto,
                comidaSeleccionada === tipo && styles.botonTextoActivo,
              ]}
            >
              {tipo.charAt(0).toUpperCase() + tipo.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={recetasFiltradas}
        keyExtractor={(item, index) => item.titulo + index}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{ uri: item.imagen }} style={styles.image} />
            <View style={styles.tituloContainer}>
              <Text style={styles.nombre}>{item.titulo}</Text>
              <TouchableOpacity
                onPress={() => toggleFavorito(item)}
                style={styles.heartButton}
              >
                <Ionicons
                  name={esFavorito(item) ? 'add-circle' : 'add-circle-outline'}
                  size={24}
                  color="#FF5722"
                />
              </TouchableOpacity>
            </View>
            <Text style={styles.descripcion}>{item.descripcion}</Text>
          </View>
        )}
      />
    </View>
  );
};

export default RecipeScreen;