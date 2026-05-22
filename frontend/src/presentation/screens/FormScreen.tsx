import { Image, StyleSheet, Text, TextInput, TouchableOpacity, View, Alert, ScrollView } from 'react-native'
import React, { useState, useEffect } from 'react';
import { colors } from '../../utils/colors'
import { AntDesign, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Dropdown } from 'react-native-element-dropdown';
import { styles } from '../styles/Formstyle';
import { useAuth } from '../../context/AuthContext';
import { StorageService } from '../../services/StorageService';
import { RootStackParamList } from '../../navigation/types';

const datasexo = [
  { label: 'Femenino', value: 'femenino' },
  { label: 'Masculino', value: 'masculino' },
  { label: 'Otro', value: 'otro' }
];

const dataenfermedad = [
  { label: 'Diabetes', value: 'diabetes' },
  { label: 'Enfermedad renal crónica', value: 'renal' },
  { label: 'Hipertensión', value: 'hipertension' },
  { label: 'Ninguna', value: 'ninguna' }
];

const dataactividadfisica = [
  { label: 'Sedentario', value: 'sedentario' },
  { label: 'Moderado', value: 'moderado' },
  { label: 'Intenso', value: 'intenso' },
];

const FormScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [edad, setEdad] = useState('');
  const [peso, setPeso] = useState('');
  const [altura, setAltura] = useState('');
  const [genero, setGenero] = useState<string | null>(null);
  const [enfermedad, setEnfermedad] = useState<string | null>(null);
  const [actividadFisica, setActividadFisica] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { userId } = useAuth();

  const handleGoBack = () => {
    navigation.goBack();
  };

  const handleForm = async () => {
    if (!edad || !peso || !altura || !genero || !enfermedad || !actividadFisica) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    if (!userId) {
      Alert.alert('Error', 'Usuario no autenticado');
      return;
    }

    setIsLoading(true);

    const formData = {
      userId,
      edad: Number(edad),
      peso: Number(peso),
      altura: Number(altura),
      genero,
      enfermedad,
      actividadFisica,
    };

    try {
      await StorageService.saveForm(formData);
      Alert.alert('Éxito', 'Formulario guardado correctamente', [
        { text: 'OK', onPress: () => navigation.navigate('TABS' as any) }
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo guardar el formulario');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <TouchableOpacity style={styles.backbuttonWrapper} onPress={handleGoBack}>
        <AntDesign name={"arrow-left"} color={colors.white} size={30} />
      </TouchableOpacity>
      <Image source={require("../../../assets/images/naranjita.png")} style={styles.bannerImage} />
      <View>
        <Text style={styles.title}>Cuéntanos sobre ti</Text>
        <Text style={styles.subTitle}>Esta información nos ayudará a recomendarte las recetas ideales</Text>
      </View>
      <View style={styles.buttonContainer}>
        <View style={[styles.loginButtonWrapper, { backgroundColor: colors.white }]}>
          <Text style={styles.loginButtonText}>Género</Text>
        </View>
        <Dropdown
          style={styles.dropdown}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          inputSearchStyle={styles.inputSearchStyle}
          iconStyle={styles.iconStyle}
          data={datasexo}
          maxHeight={300}
          labelField="label"
          valueField="value"
          placeholder="Seleccionar"
          value={genero}
          onChange={item => setGenero(item.value)}
          renderLeftIcon={() => (
            <MaterialCommunityIcons style={styles.icon} color="black" name="human-male-female" size={20} />
          )}
        />
      </View>
      <View style={styles.buttonContainer}>
        <View style={[styles.loginButtonWrapper, { backgroundColor: colors.white }]}>
          <Text style={styles.loginButtonText}>Edad</Text>
        </View>
        <TextInput
          style={styles.textInput}
          keyboardType="numeric"
          value={edad}
          onChangeText={setEdad}
        />
      </View>
      <View style={styles.buttonContainer}>
        <View style={[styles.loginButtonWrapper, { backgroundColor: colors.white }]}>
          <Text style={styles.loginButtonText}>Peso (kg)</Text>
        </View>
        <TextInput
          style={styles.textInput}
          keyboardType="numeric"
          placeholder='Ingresa el peso en kg'
          placeholderTextColor={colors.grey}
          value={peso}
          onChangeText={setPeso}
        />
      </View>
      <View style={styles.buttonContainer}>
        <View style={[styles.loginButtonWrapper, { backgroundColor: colors.white }]}>
          <Text style={styles.loginButtonText}>Altura (cm)</Text>
        </View>
        <TextInput
          style={styles.textInput}
          keyboardType="numeric"
          placeholder='Ingresa la altura en cm'
          placeholderTextColor={colors.grey}
          value={altura}
          onChangeText={setAltura}
        />
      </View>
      <View style={styles.buttonContainer}>
        <View style={[styles.loginButtonWrapper, { backgroundColor: colors.white }]}>
          <Text style={styles.loginButtonText}>Condición médica</Text>
        </View>
        <Dropdown
          style={styles.dropdown}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          inputSearchStyle={styles.inputSearchStyle}
          iconStyle={styles.iconStyle}
          data={dataenfermedad}
          maxHeight={300}
          labelField="label"
          valueField="value"
          placeholder="Seleccionar"
          value={enfermedad}
          onChange={item => setEnfermedad(item.value)}
          renderLeftIcon={() => (
            <MaterialCommunityIcons style={styles.icon} color="black" name="medical-bag" size={20} />
          )}
        />
      </View>
      <View style={styles.buttonContainer}>
        <View style={[styles.loginButtonWrapper, { backgroundColor: colors.white }]}>
          <Text style={styles.loginButtonText}>Actividad física</Text>
        </View>
        <Dropdown
          style={styles.dropdown}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          inputSearchStyle={styles.inputSearchStyle}
          iconStyle={styles.iconStyle}
          data={dataactividadfisica}
          maxHeight={300}
          labelField="label"
          valueField="value"
          placeholder="Seleccionar"
          value={actividadFisica}
          onChange={item => setActividadFisica(item.value)}
          renderLeftIcon={() => (
            <MaterialCommunityIcons style={styles.icon} color="black" name="run" size={20} />
          )}
        />
      </View>
      <View>
        <TouchableOpacity
          style={[styles.continueBotton, isLoading && { opacity: 0.5 }]}
          onPress={handleForm}
          disabled={isLoading}
        >
          <Text style={styles.continueText}>{isLoading ? 'Guardando...' : 'Continuar'}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

export default FormScreen;