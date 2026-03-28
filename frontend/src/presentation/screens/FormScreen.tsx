import { Image, StyleSheet, Text, TextInput, TouchableOpacity, View, Alert, ScrollView } from 'react-native'
import React, { useState, useEffect } from 'react';
import { colors } from '../../utils/colors'
import AntDesign from "react-native-vector-icons/AntDesign";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import { useNavigation } from '@react-navigation/native';
import { Dropdown } from 'react-native-element-dropdown';
import { styles } from '../styles/Formstyle';
import { useAuth } from '../../context/AuthContext';



const datasexo = [
  { label: 'femenino', value: 'femenino' },
  { label: 'masculino', value: 'masculino' },
  { label: 'otro', value: 'otro' }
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
  const navigation = useNavigation();
  const [edad, setEdad] = useState('');
  const [peso, setPeso] = useState('');
  const [altura, setAltura] = useState('');
  const [genero, setGenero] = useState(null);
  const [enfermedad, setEnfermedad] = useState(null);
  const [actividadFisica, setActividadFisica] = useState(null);
  const { userId } = useAuth();



  useEffect(() => {

  }, []);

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

  const formData = {
    userId,
    edad: Number(edad),
    peso: Number(peso),
    altura: Number(altura),
    genero,
    enfermedad,
    actividadFisica,
  };

  console.log('Enviando formulario:', formData);

  try {
    const response = await fetch('http://192.168.20.170:3000/api/form', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Error al guardar');
    }

    Alert.alert('Formulario guardado correctamente');
    // navigation.navigate('TABS');
  } catch (error: any) {
    console.error('🚨 Error en handleForm:', error); // <<--- también importante
    Alert.alert('Error', error.message || 'No se pudo guardar el formulario');
  }
};



  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 40 }}>
      <TouchableOpacity style={styles.backbuttonWrapper} onPress={handleGoBack}>
        <AntDesign name={"arrowleft"} color={colors.white} size={30} />
      </TouchableOpacity>
      <Image source={require("../../../assets/images/naranjita.png")} style={styles.bannerImage} />
      <View>
        <Text style={styles.title}>Cuéntanos sobre ti</Text>
        <Text style={styles.subTitle}>Esta información nos ayudara recomendarte las recetas ideales basadas en tus necesidades</Text>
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
          backgroundColor={colors.beish}
          value={edad}
          onChangeText={setEdad}
        />
      </View>
      <View style={styles.buttonContainer}>
        <View style={[styles.loginButtonWrapper, { backgroundColor: colors.white }]}>
          <Text style={styles.loginButtonText}>Peso</Text>
        </View>
        <TextInput
          style={styles.textInput}
          keyboardType="numeric"
          placeholder='Ingresa el peso en kg'
          placeholderTextColor={colors.grey}
          backgroundColor={colors.beish}
          value={peso}
          onChangeText={setPeso}
        />
      </View>
      <View style={styles.buttonContainer}>
        <View style={[styles.loginButtonWrapper, { backgroundColor: colors.white }]}>
          <Text style={styles.loginButtonText}>Altura</Text>
        </View>
        <TextInput
          style={styles.textInput}
          keyboardType="numeric"
          placeholder='Ingresa la altura en cm'
          placeholderTextColor={colors.grey}
          backgroundColor={colors.beish}
          value={altura}
          onChangeText={setAltura}
        />
      </View>
      <View style={styles.buttonContainer}>
        <View style={[styles.loginButtonWrapper, { backgroundColor: colors.white }]}>
          <Text style={styles.loginButtonText}>Enfermedad</Text>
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
            <MaterialCommunityIcons style={styles.icon} color="black" name="human-male-female" size={20} />
          )}
        />
      </View>
      <View style={styles.buttonContainer}>
        <View style={[styles.loginButtonWrapper, { backgroundColor: colors.white }]}>
          <Text style={styles.loginButtonText}>Actividad fisica</Text>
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
            <MaterialCommunityIcons style={styles.icon} color="black" name="human-male-female" size={20} />
          )}
        />
      </View>
      <View>
        <TouchableOpacity style={styles.continueBotton} onPress={handleForm}>
          <Text style={styles.continueText}>Continuar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  )
}

export default FormScreen;

