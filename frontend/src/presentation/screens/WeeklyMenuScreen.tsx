import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Image, Alert, ActivityIndicator,
  ScrollView, StyleSheet,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useAuth } from '../../context/AuthContext';
import { StorageService, WeeklyMenuEntry, ComplianceStats } from '../../services/StorageService';
import { colors } from '../../utils/colors';

const DAY_LABELS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];
const MEAL_LABELS: Record<string, string> = {
  breakfast: 'Desayuno',
  lunch: 'Almuerzo',
  dinner: 'Cena',
  snack: 'Snack',
};
const MEAL_ICONS: Record<string, any> = {
  breakfast: 'sunny-outline',
  lunch: 'restaurant-outline',
  dinner: 'moon-outline',
  snack: 'cafe-outline',
};

const WeeklyMenuScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { userId } = useAuth();
  const [menuEntries, setMenuEntries] = useState<WeeklyMenuEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(0);
  const [compliance, setCompliance] = useState<ComplianceStats>({ total: 0, completed: 0, percentage: 0 });
  const [generating, setGenerating] = useState(false);

  const loadMenu = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const entries = await StorageService.getWeeklyMenu(userId);
      setMenuEntries(entries);
      const stats = await StorageService.getCompliance(userId);
      setCompliance(stats);
    } catch (err) {
      console.error('Error loading menu:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadMenu();
  }, [loadMenu]);

  const handleInitWeek = async () => {
    if (!userId) return;
    setGenerating(true);
    try {
      await StorageService.initWeeklyMenu(userId);
      await loadMenu();
      Alert.alert('Éxito', 'Menú semanal generado según tu condición médica');
    } catch (err: any) {
      Alert.alert('Error', err.message || 'No se pudo generar el menú');
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleServed = async (entry: WeeklyMenuEntry) => {
    try {
      await StorageService.toggleServed(entry.id, !entry.served);
      setMenuEntries(prev =>
        prev.map(e => e.id === entry.id ? { ...e, served: !e.served } : e)
      );
      const stats = await StorageService.getCompliance(userId!);
      setCompliance(stats);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleReplace = (entry: WeeklyMenuEntry) => {
    Alert.alert(
      'Reemplazar receta',
      `¿Qué receta quieres poner en ${MEAL_LABELS[entry.meal_type]}?`,
      [
        { text: 'Elegir de recetas', onPress: () => navigation.navigate('RECIPE') },
        { text: 'Cancelar', style: 'cancel' },
      ]
    );
  };

  const selectedEntries = menuEntries.filter(e => e.day_of_week === selectedDay);

  const renderMealSlot = (entry: WeeklyMenuEntry) => (
    <View key={entry.id} style={cardStyles.mealCard}>
      <View style={cardStyles.mealHeader}>
        <Ionicons name={MEAL_ICONS[entry.meal_type]} size={20} color={colors.orange} />
        <Text style={cardStyles.mealLabel}>{MEAL_LABELS[entry.meal_type]}</Text>
      </View>
      <View style={cardStyles.mealContent}>
        <Image
          source={{ uri: entry.recipe_imagen_url }}
          style={cardStyles.recipeImage}
        />
        <View style={cardStyles.recipeInfo}>
          <Text style={cardStyles.recipeName}>{entry.recipe_titulo}</Text>
          <Text style={cardStyles.recipeDesc} numberOfLines={2}>{entry.recipe_descripcion}</Text>
        </View>
      </View>
      <View style={cardStyles.mealActions}>
        <TouchableOpacity
          style={cardStyles.checkButton}
          onPress={() => handleToggleServed(entry)}
        >
          <MaterialCommunityIcons
            name={entry.served ? 'checkbox-marked-circle' : 'checkbox-blank-circle-outline'}
            size={24}
            color={entry.served ? '#4CAF50' : colors.grey}
          />
          <Text style={[cardStyles.checkText, entry.served && { color: '#4CAF50' }]}>
            {entry.served ? 'Servido' : 'Pendiente'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={cardStyles.replaceButton}
          onPress={() => handleReplace(entry)}
        >
          <Ionicons name="refresh-outline" size={18} color={colors.orange} />
          <Text style={cardStyles.replaceText}>Reemplazar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color={colors.orange} />
      </View>
    );
  }

  return (
    <View style={{ padding: 20, backgroundColor: '#fff', flex: 1, paddingTop: 50 }}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={cardStyles.backButton}>
        <Ionicons name="arrow-back" size={28} color={colors.black} />
      </TouchableOpacity>

      <Text style={cardStyles.title}>Menú Semanal</Text>

      {menuEntries.length === 0 ? (
        <View style={cardStyles.emptyContainer}>
          <MaterialCommunityIcons name="calendar-week" size={60} color={colors.grey} />
          <Text style={cardStyles.emptyText}>
            Aún no tienes un menú semanal.{'\n'}Genera uno personalizado según tu condición médica.
          </Text>
          <TouchableOpacity
            style={cardStyles.generateButton}
            onPress={handleInitWeek}
            disabled={generating}
          >
            <Text style={cardStyles.generateButtonText}>
              {generating ? 'Generando...' : 'Generar menú semanal'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={cardStyles.dayTabs}>
            {DAY_LABELS.map((label, index) => {
              const dayEntries = menuEntries.filter(e => e.day_of_week === index);
              const done = dayEntries.filter(e => e.served).length;
              const total = dayEntries.length;
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    cardStyles.dayTab,
                    selectedDay === index && cardStyles.dayTabActive,
                  ]}
                  onPress={() => setSelectedDay(index)}
                >
                  <Text style={[
                    cardStyles.dayLabel,
                    selectedDay === index && cardStyles.dayLabelActive,
                  ]}>
                    {label}
                  </Text>
                  <Text style={[
                    cardStyles.dayCount,
                    selectedDay === index && cardStyles.dayCountActive,
                  ]}>
                    {done}/{total}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <FlatList
            data={selectedEntries}
            keyExtractor={item => item.id.toString()}
            renderItem={({ item }) => renderMealSlot(item)}
            ListEmptyComponent={
              <Text style={cardStyles.emptyDay}>Sin comidas para este día</Text>
            }
            contentContainerStyle={{ paddingBottom: 120 }}
          />

          <View style={cardStyles.complianceBar}>
            <View style={cardStyles.complianceHeader}>
              <MaterialCommunityIcons name="chart-line" size={20} color={colors.orange} />
              <Text style={cardStyles.complianceTitle}>
                Cumplimiento semanal: {compliance.percentage}%
              </Text>
            </View>
            <View style={cardStyles.progressBarBg}>
              <View
                style={[
                  cardStyles.progressBarFill,
                  { width: `${compliance.percentage}%` },
                ]}
              />
            </View>
            <Text style={cardStyles.complianceText}>
              {compliance.completed} de {compliance.total} comidas realizadas
            </Text>
          </View>
        </>
      )}
    </View>
  );
};

const cardStyles = StyleSheet.create({
  backButton: {
    position: 'absolute',
    top: 50,
    left: 16,
    zIndex: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
    color: colors.black,
  },
  dayTabs: {
    marginBottom: 16,
  },
  dayTab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 8,
    backgroundColor: '#FFEFE6',
    borderRadius: 12,
    alignItems: 'center',
    minWidth: 60,
  },
  dayTabActive: {
    backgroundColor: colors.orange,
  },
  dayLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.orange,
  },
  dayLabelActive: {
    color: '#fff',
  },
  dayCount: {
    fontSize: 11,
    color: colors.entrar,
    marginTop: 2,
  },
  dayCountActive: {
    color: '#fff',
  },
  mealCard: {
    backgroundColor: '#FFEFE6',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
  },
  mealHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  mealLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.orange,
    marginLeft: 6,
  },
  mealContent: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  recipeImage: {
    width: 80,
    height: 80,
    borderRadius: 12,
    marginRight: 12,
  },
  recipeInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  recipeName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: colors.black,
    marginBottom: 4,
  },
  recipeDesc: {
    fontSize: 12,
    color: '#555',
  },
  mealActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    paddingTop: 8,
  },
  checkButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkText: {
    fontSize: 12,
    color: colors.grey,
    marginLeft: 4,
  },
  replaceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  replaceText: {
    fontSize: 12,
    color: colors.orange,
    marginLeft: 4,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    marginVertical: 20,
    lineHeight: 22,
  },
  emptyDay: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40,
    fontSize: 15,
  },
  generateButton: {
    backgroundColor: colors.orange,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 25,
    marginTop: 10,
  },
  generateButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  complianceBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  complianceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  complianceTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 6,
    color: colors.black,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#eee',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#4CAF50',
    borderRadius: 4,
  },
  complianceText: {
    fontSize: 12,
    color: '#555',
    marginTop: 4,
    textAlign: 'right',
  },
});

export default WeeklyMenuScreen;
