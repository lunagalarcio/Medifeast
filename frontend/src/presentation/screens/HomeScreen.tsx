import React from 'react';
import { Image, Text, TouchableOpacity, View } from 'react-native';
import { colors } from '../../utils/colors';
import { styles } from '../styles/Homestyle';
import { useAuthNavigation } from '../../navigation/useAuthNavigation';

console.log('[MEDIFEAST] HomeScreen.tsx loaded');

const images = {
  logo: require('../../../assets/images/logo.png'),
  banner: require('../../../assets/images/portada.png'),
};

console.log('[MEDIFEAST] HomeScreen images loaded');

const HomeScreen = () => {
  console.log('[MEDIFEAST] HomeScreen rendering');
  const { goToLogin, goToSignUp } = useAuthNavigation();
  console.log('[MEDIFEAST] HomeScreen navigation ready');

  return (
    <View style={styles.container}>
      <Image source={images.logo} style={styles.logo} />
      <Image source={images.banner} style={styles.bannerImage} />
      <Text style={styles.title}>Bienvenido a Medifeast</Text>
      <Text style={styles.subTitle}>
        Tu alimentación, tu salud. Descubre planes nutricionales personalizados,
        recetas adaptadas y seguimiento inteligente para mejorar tu bienestar.
        ¡Empieza hoy tu cambio!
      </Text>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.loginButtonWrapper, { backgroundColor: colors.orange }]}
          onPress={goToLogin}
        >
          <Text style={styles.loginButtonText}>Iniciar Sesión</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.loginButtonWrapper} onPress={goToSignUp}>
          <Text style={styles.singupButtonText}>Registrarse</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

console.log('[MEDIFEAST] HomeScreen component defined');

export default HomeScreen;
