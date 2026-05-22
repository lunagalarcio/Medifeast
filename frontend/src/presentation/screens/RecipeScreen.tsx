import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Image, ActivityIndicator, TouchableOpacity, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../utils/colors';
import { styles } from '../styles/Recipestyle';
import { useAuth } from '../../context/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { StorageService } from '../../services/StorageService';

interface Receta {
  id: number;
  titulo: string;
  descripcion: string;
  imagen_url: string;
  categoria: string;
}

interface Favorito extends Receta {
  tipo: string;
}

const tipoComidas = ['desayuno', 'almuerzo', 'cena', 'snack'];

const RecipeScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [recetas, setRecetas] = useState<Receta[]>([]);
  const [loading, setLoading] = useState(true);
  const [enfermedad, setEnfermedad] = useState<string>('ninguna');
  const [favoritos, setFavoritos] = useState<Favorito[]>([]);
  const [comidaSeleccionada, setComidaSeleccionada] = useState<string>('desayuno');
  const [busqueda, setBusqueda] = useState('');
  const { userId } = useAuth();

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        let condicion = enfermedad;

        if (userId) {
          const form = await StorageService.getFormByUserId(userId);
          if (form) {
            condicion = form.enfermedad;
            setEnfermedad(form.enfermedad);
          }
        }

        const recetasData = await StorageService.getRecipes({ categoria: comidaSeleccionada, condicion });
        setRecetas(recetasData);

        if (userId) {
          const favoritosData = await StorageService.getFavorites(userId);
          setFavoritos(favoritosData.map((r: any) => ({ ...r, tipo: r.categoria })));
        }
      } catch (error) {
        console.error('Error al cargar datos:', error);
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, [comidaSeleccionada, userId]);

  const toggleFavorito = async (receta: Receta) => {
    if (!userId) return;

    const existe = favoritos.some((fav) => fav.id === receta.id);
    let nuevosFavoritos: Favorito[];

    if (existe) {
      await StorageService.removeFavorite(userId, receta.id);
      nuevosFavoritos = favoritos.filter((fav) => fav.id !== receta.id);
    } else {
      await StorageService.addFavorite(userId, receta.id);
      nuevosFavoritos = [...favoritos, { ...receta, tipo: comidaSeleccionada }];
    }

    setFavoritos(nuevosFavoritos);
  };

  const esFavorito = (receta: Receta): boolean => favoritos.some((fav) => fav.id === receta.id);

  const recetasFiltradas = recetas.filter((receta) =>
    receta.titulo.toLowerCase().includes(busqueda.toLowerCase())
  );

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#FF5722" style={{ marginTop: 50 }} />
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
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Image source={{ uri: item.imagen_url }} style={styles.image} />
            <View style={styles.tituloContainer}>
              <Text style={styles.nombre}>{item.titulo}</Text>
              <TouchableOpacity
                onPress={() => toggleFavorito(item)}
                style={styles.heartButton}
              >
                <Ionicons
                  name={esFavorito(item) ? 'heart' : 'heart-outline'}
                  size={24}
                  color="#FF5722"
                />
              </TouchableOpacity>
            </View>
            <Text style={styles.descripcion}>{item.descripcion}</Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={{ textAlign: 'center', marginTop: 20 }}>
            No hay recetas disponibles para esta selección.
          </Text>
        }
      />
    </View>
  );
};

export default RecipeScreen;