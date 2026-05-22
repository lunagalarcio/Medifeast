import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';

console.log('[MEDIFEAST] useAuthNavigation.ts loaded');

export const useAuthNavigation = () => {
  console.log('[MEDIFEAST] useAuthNavigation hook called');
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  console.log('[MEDIFEAST] useAuthNavigation navigation obtained');

  return {
    goToLogin: () => navigation.navigate('LOGIN'),
    goToSignUp: () => navigation.navigate('SIGNUP'),
    goToForm: () => navigation.navigate('FORM'),
    goToRecipe: () => navigation.navigate('RECIPE'),
    goToWeeklyMenu: () => navigation.navigate('TABS' as any),
    goToHome: () => navigation.navigate('HOME'),
    goBack: () => navigation.goBack(),
  };
};
