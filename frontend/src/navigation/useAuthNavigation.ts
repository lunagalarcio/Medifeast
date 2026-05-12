import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';

export const useAuthNavigation = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  return {
    goToLogin: () => navigation.navigate('LOGIN'),
    goToSignUp: () => navigation.navigate('SIGNUP'),
    goToForm: () => navigation.navigate('FORM'),
    goToRecipe: () => navigation.navigate('RECIPE'),
    goBack: () => navigation.goBack(),
  };
};
