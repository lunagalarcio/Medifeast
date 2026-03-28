import { Text, TextInput, TouchableOpacity, View, Alert } from 'react-native'
import React, { useState } from 'react'
import Fontisto from "react-native-vector-icons/Fontisto";
import SimpleLineIcons from "react-native-vector-icons/SimpleLineIcons";
import AntDesign from "react-native-vector-icons/AntDesign";
import { colors } from '../../utils/colors'
import { useNavigation } from '@react-navigation/native';
import { styles } from '../styles/Singupstyle';
import { RootStackParamList } from '../../navigation/types'; 
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuthNavigation } from '../../navigation/useAuthNavigation';


const SignUpScreen = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const [secureEntery, setSecureEntery] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [nombre, setNombre] = useState('');
    const { goToLogin, goBack } = useAuthNavigation();
    
    

    const handleGoBack = () => {
    goBack();
    };

    const handleChange = () => {
    goToLogin();
    };

const handleRegister = async () => {
  if (!email || !password || !nombre) {
    Alert.alert('Error', 'Por favor completa todos los campos');
    return;
  }

  try {
    const response = await fetch('http://192.168.20.170:3000/api/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: nombre,
        email,
        password,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Error al registrar');
    }

    Alert.alert('Éxito', 'Usuario registrado correctamente');
    goToLogin();

  } catch (error: any) {
    console.error(error);
    Alert.alert('Error', error.message || 'No se pudo registrar');
  }
};


    return (
      <View style={styles.container}>
          <TouchableOpacity style={styles.backbuttonWrapper} onPress={handleGoBack}>
              <AntDesign name={"arrowleft"} color={colors.white} size={30} />
          </TouchableOpacity>
          <View style={styles.textConatiner}>
              <Text style={styles.headingText}>Hola, únete</Text>
              <Text style={styles.headingText}>por tu salud</Text>
          </View>
          <View style={styles.formContainer}>
              <View style={styles.inputContainer}>
                <Fontisto name={"email"} color={colors.grey} size={25} />
                <TextInput
                  style={styles.textInput}
                  placeholder='Ingresa tu correo electrónico'
                  placeholderTextColor={colors.grey}
                  keyboardType='email-address'
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                />
              </View>
              <View style={styles.inputContainer}>
                <SimpleLineIcons name={"lock"} color={colors.grey} size={25} />
                <TextInput
                  style={styles.textInput}
                  placeholder='Ingresa tu contraseña'
                  placeholderTextColor={colors.grey}
                  secureTextEntry={secureEntery}
                  value={password}
                  onChangeText={setPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity onPress={() => setSecureEntery(prev => !prev)}>
                  <SimpleLineIcons name={"eye"} color={colors.grey} size={20} />
                </TouchableOpacity>
              </View>
              <View style={styles.inputContainer}>
                <SimpleLineIcons name={"star"} color={colors.grey} size={25} />
                <TextInput
                  style={styles.textInput}
                  placeholder='Ingresa tu nombre'
                  placeholderTextColor={colors.grey}
                  value={nombre}
                  onChangeText={setNombre}
                />
              </View>
              <TouchableOpacity style={styles.loginButtonWrapper} onPress={handleRegister}>
                  <Text style={styles.loginText}>Registrarse</Text>
              </TouchableOpacity>
              <View style={styles.footerContainer}>
                <Text style={styles.cuentaText}>¿Ya tienes una cuenta?</Text>
                <TouchableOpacity onPress={handleChange}>
                  <Text style={styles.registrateText}>Iniciar Sesión</Text>
                </TouchableOpacity>
              </View>
          </View>
      </View>
    )
}

export default SignUpScreen

