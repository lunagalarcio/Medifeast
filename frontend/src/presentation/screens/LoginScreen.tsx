import { Text, TextInput, TouchableOpacity, View, Alert } from 'react-native'
import React, { useState } from 'react'
import Fontisto from "react-native-vector-icons/Fontisto";
import SimpleLineIcons from "react-native-vector-icons/SimpleLineIcons";
import AntDesign from "react-native-vector-icons/AntDesign";
import { colors } from '../../utils/colors'
import { useNavigation } from '@react-navigation/native';
import { styles } from '../styles/Loginstyle';
import { RootStackParamList } from '../../navigation/types'; 
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuthNavigation } from '../../navigation/useAuthNavigation'; 
import { useAuth } from '../../context/AuthContext';


const LoginScreen = () => {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const [secureEntery, setSecureEntery] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    
    const { goToSignUp, goToForm, goBack } = useAuthNavigation();
    const { setUserId } = useAuth(); 



    const handleGoBack = () => {
      goBack();
    };

    const handleChange = () => {
      goToSignUp();
    };

    const handleLogin = async () => {
  if (!email || !password) {
    Alert.alert('Error', 'Por favor completa todos los campos');
    return;
  }

  try {
    const response = await fetch('http://192.168.20.170:3000/api/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Credenciales inválidas');
    }

    setUserId(data.id); 
    Alert.alert('Éxito', 'Sesión iniciada correctamente');
    goToForm();


  } catch (error: any) {
    console.error(error);
    Alert.alert('Error', error.message || 'No se pudo iniciar sesión');
  }

};


  return (
    <View style={styles.container}>
        <TouchableOpacity style={styles.backbuttonWrapper} onPress={handleGoBack}>
          <AntDesign name={"arrowleft"} color={colors.white} size={30} />
        </TouchableOpacity>
        <View style={styles.textConatiner}>
            <Text style={styles.headingText}>Hola,</Text>
            <Text style={styles.headingText}>Bienvenido</Text>
            <Text style={styles.headingText}>de nuevo</Text>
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
            <TouchableOpacity>
              <Text style={styles.forgotPasswordText}>¿Olvidaste tu contraseña?</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.loginButtonWrapper} onPress={handleLogin}>
                <Text style={styles.loginText}>Iniciar sesión</Text>
            </TouchableOpacity>
            <View style={styles.footerContainer}>
              <Text style={styles.cuentaText}>¿No tienes una cuenta?</Text>
              <TouchableOpacity onPress={handleChange}>
                <Text style={styles.registrateText}>Regístrate</Text>
              </TouchableOpacity>
            </View>
        </View>
    </View>
  )
}

export default LoginScreen;

