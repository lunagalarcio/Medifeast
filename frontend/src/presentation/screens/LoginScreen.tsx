import { Text, TextInput, TouchableOpacity, View, Alert } from 'react-native'
import React, { useState } from 'react'
import { Fontisto, SimpleLineIcons, AntDesign } from '@expo/vector-icons';
import { colors } from '../../utils/colors'
import { useNavigation } from '@react-navigation/native';
import { styles } from '../styles/Loginstyle';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuthNavigation } from '../../navigation/useAuthNavigation';
import { useAuth } from '../../context/AuthContext';
import { StorageService } from '../../services/StorageService';
import { RootStackParamList } from '../../navigation/types';

const LoginScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [secureEntery, setSecureEntery] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { goToSignUp, goToForm, goBack } = useAuthNavigation();
  const { setUserId } = useAuth();

  const handleGoBack = () => {
    goBack();
  };

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    setIsLoading(true);

    try {
      const user = await StorageService.login(email, password);
      setUserId(user.id);

      const form = await StorageService.getFormByUserId(user.id);
      const next = form ? 'TABS' : 'FORM';

      Alert.alert('Éxito', 'Sesión iniciada correctamente', [
        { text: 'OK', onPress: () => navigation.navigate(next as any) }
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo iniciar sesión');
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
            <SimpleLineIcons name={secureEntery ? "eye" as any : "eye-off" as any} color={colors.grey} size={20} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity>
          <Text style={styles.forgotPasswordText}>¿Olvidaste tu contraseña?</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.loginButtonWrapper, isLoading && { opacity: 0.5 }]}
          onPress={handleLogin}
          disabled={isLoading}
        >
          <Text style={styles.loginText}>{isLoading ? 'Ingresando...' : 'Iniciar sesión'}</Text>
        </TouchableOpacity>
        <View style={styles.footerContainer}>
          <Text style={styles.cuentaText}>¿No tienes una cuenta?</Text>
          <TouchableOpacity onPress={goToSignUp}>
            <Text style={styles.registrateText}>Regístrate</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

export default LoginScreen;