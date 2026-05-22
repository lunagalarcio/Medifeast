import { Text, TextInput, TouchableOpacity, View, Alert } from 'react-native'
import React, { useState } from 'react'
import { Fontisto, SimpleLineIcons, AntDesign } from '@expo/vector-icons';
import { colors } from '../../utils/colors'
import { styles } from '../styles/Singupstyle';
import { useAuthNavigation } from '../../navigation/useAuthNavigation';
import { StorageService } from '../../services/StorageService';

const SignUpScreen = () => {
  const [secureEntery, setSecureEntery] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { goToLogin, goBack } = useAuthNavigation();

  const handleGoBack = () => {
    goBack();
  };

  const handleRegister = async () => {
    if (!email || !password || !nombre) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    setIsLoading(true);

    try {
      await StorageService.saveUser({ name: nombre, email, password });
      Alert.alert('Éxito', 'Usuario registrado correctamente', [
        { text: 'OK', onPress: () => goToLogin() }
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo registrar');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backbuttonWrapper} onPress={handleGoBack}>
        <AntDesign name={"arrow-left"} color={colors.white} size={30} />
      </TouchableOpacity>
      <View style={styles.textConatiner}>
        <Text style={styles.headingText}>Hola, únete</Text>
        <Text style={styles.headingText}>por tu salud</Text>
      </View>
      <View style={styles.formContainer}>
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
            <SimpleLineIcons name={secureEntery ? "eye" as any : "eye-off" as any} color={colors.grey} size={20} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          style={[styles.loginButtonWrapper, isLoading && { opacity: 0.5 }]}
          onPress={handleRegister}
          disabled={isLoading}
        >
          <Text style={styles.loginText}>{isLoading ? 'Registrando...' : 'Registrarse'}</Text>
        </TouchableOpacity>
        <View style={styles.footerContainer}>
          <Text style={styles.cuentaText}>¿Ya tienes una cuenta?</Text>
          <TouchableOpacity onPress={goToLogin}>
            <Text style={styles.registrateText}>Iniciar Sesión</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

export default SignUpScreen;