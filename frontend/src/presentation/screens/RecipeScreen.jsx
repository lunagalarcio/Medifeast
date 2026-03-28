import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Image, ActivityIndicator, TouchableOpacity, TextInput } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { colors } from '../utils/colors';
import { styles } from '../styles/Recipestyle';
import AsyncStorage from '@react-native-async-storage/async-storage';

const tipoComidas = ['desayuno', 'almuerzo', 'cena', 'snack'];

const RecipeScreen = () => {
  const [recetas, setRecetas] = useState({});
  const [loading, setLoading] = useState(true);
  const [enfermedad, setEnfermedad] = useState(null);
  const [favoritos, setFavoritos] = useState([]);
  const [comidaSeleccionada, setComidaSeleccionada] = useState('desayuno');
  const [busqueda, setBusqueda] = useState('');



useEffect(() => {
    const cargarDatos = async () => {
      try {
        const userData = await AsyncStorage.getItem('userData');
        const favoritosGuardados = await AsyncStorage.getItem('favoritos');

        if (userData) {
          const parsedData = JSON.parse(userData);
          const enf = parsedData.enfermedad || 'diabetes';
          setEnfermedad(enf);

          // Petición con filtro de condición (enfermedad)
          const response = await fetch(`http://192.168.20.170:3000/api/recipes?condicion=${enf}`);
          const data = await response.json();

          // Organiza las recetas por tipo (desayuno, almuerzo, etc.)
          const recetasPorTipo = {
            desayuno: [],
            almuerzo: [],
            cena: [],
            snack: [],
          };

          data.forEach((receta) => {
            const tipo = receta.categoria?.toLowerCase();
            if (recetasPorTipo[tipo]) {
              recetasPorTipo[tipo].push(receta);
            }
          });

          setRecetas(recetasPorTipo);
        }

        if (favoritosGuardados) {
          setFavoritos(JSON.parse(favoritosGuardados));
        }
      } catch (error) {
        console.error('Error al cargar datos:', error);
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, []);

  const guardarFavoritos = async (nuevosFavoritos) => {
    try {
      await AsyncStorage.setItem('favoritos', JSON.stringify(nuevosFavoritos));
    } catch (error) {
      console.error('Error al guardar favoritos:', error);
    }
  };

  const toggleFavorito = (receta) => {
    const existe = favoritos.some((fav) => fav.titulo === receta.titulo);
    let nuevosFavoritos;

    if (existe) {
      nuevosFavoritos = favoritos.filter((fav) => fav.titulo !== receta.titulo);
    } else {
      const recetaConTipo = { ...receta, tipo: comidaSeleccionada };
      nuevosFavoritos = [...favoritos, recetaConTipo];
    }

    setFavoritos(nuevosFavoritos);
    guardarFavoritos(nuevosFavoritos);
  };

  const esFavorito = (receta) => favoritos.some((fav) => fav.titulo === receta.titulo);

  const recetasFiltradas =
    recetas[comidaSeleccionada]?.filter((receta) =>
      receta.titulo.toLowerCase().includes(busqueda.toLowerCase())
    ) || [];

  if (loading) {
    return <ActivityIndicator size="large" color="#FF5722" style={{ marginTop: 50 }} />;
  }

  if (!recetasFiltradas.length) {
    return (
      <Text style={{ textAlign: 'center', marginTop: 20 }}>
        No hay recetas disponibles para esta selección.
      </Text>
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
