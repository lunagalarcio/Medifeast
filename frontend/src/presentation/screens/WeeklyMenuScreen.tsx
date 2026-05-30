import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Image, Alert, ActivityIndicator,
  ScrollView, StyleSheet, Modal, TextInput,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useAuth } from '../../context/AuthContext';
import { StorageService, WeeklyMenuEntry } from '../../services/StorageService';
import { colors } from '../../utils/colors';

const DAY_LABELS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MEAL_LABELS: Record<string, string> = {
  breakfast: 'Desayuno', lunch: 'Almuerzo', dinner: 'Cena', snack: 'Snack',
};
const MEAL_ICONS: Record<string, any> = {
  breakfast: 'sunny-outline', lunch: 'restaurant-outline',
  dinner: 'moon-outline', snack: 'cafe-outline',
};
const STATUS_OPTIONS = [
  { key: 'completed', label: 'Completada', icon: 'checkmark-circle', color: '#4CAF50' },
  { key: 'partial', label: 'Parcial', icon: 'adjust', color: '#FF9800' },
  { key: 'skipped', label: 'Omitida', icon: 'close-circle', color: '#F44336' },
];
const SYMPTOM_OPTIONS = [
  'inflamacion', 'dolor_abdominal', 'nauseas', 'sueno', 'ansiedad', 'acidez', 'dolor_cabeza', 'ninguno',
];
const SYMPTOM_LABELS: Record<string, string> = {
  inflamacion: 'Inflamación', dolor_abdominal: 'Dolor abdominal', nauseas: 'Náuseas',
  sueno: 'Sueño', ansiedad: 'Ansiedad', acidez: 'Acidez', dolor_cabeza: 'Dolor de cabeza', ninguno: 'Ninguno',
};
const TIME_AFTER_OPTIONS = [
  { key: 'inmediato', label: 'Inmediato' },
  { key: '30min', label: '30 min' },
  { key: '1hora', label: '1 hora' },
  { key: '2horas', label: '2 horas' },
  { key: 'mas_2horas', label: 'Más de 2h' },
];

const WeeklyMenuScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { userId } = useAuth();
  const [menuEntries, setMenuEntries] = useState<WeeklyMenuEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(0);
  const [generating, setGenerating] = useState(false);

  const [mealStatuses, setMealStatuses] = useState<Record<number, string>>({});
  const [compliance, setCompliance] = useState({ total: 0, completed: 0, partial: 0, skipped: 0, percentage: 0 });

  const [symptomModal, setSymptomModal] = useState(false);
  const [trackingMeal, setTrackingMeal] = useState<WeeklyMenuEntry | null>(null);
  const [selectedSymptom, setSelectedSymptom] = useState('');
  const [symptomIntensity, setSymptomIntensity] = useState(3);
  const [timeAfter, setTimeAfter] = useState('');
  const [symptomNotes, setSymptomNotes] = useState('');

  const today = new Date().toISOString().split('T')[0];
  const weekStart = getWeekStart(new Date());

  function getWeekStart(date: Date): string {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    return d.toISOString().split('T')[0];
  }

  const loadMenu = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const entries = await StorageService.getWeeklyMenu(userId, weekStart);
      setMenuEntries(entries);

      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);
      const endStr = weekEnd.toISOString().split('T')[0];

      const stats = await StorageService.getMealCompliance(userId, weekStart, endStr);
      setCompliance(stats);

      const tracking = await StorageService.getMealTracking(userId);
      const statusMap: Record<number, string> = {};
      tracking.forEach((t: any) => {
        const entry = entries.find(e => e.recipe_id === t.recipe_id && e.meal_type === t.meal_type);
        if (entry) statusMap[entry.id] = t.status;
      });
      setMealStatuses(statusMap);
    } catch (err) {
      console.error('Error loading menu:', err);
    } finally {
      setLoading(false);
    }
  }, [userId, weekStart]);

  useEffect(() => { loadMenu(); }, [loadMenu]);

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

  const handleTrackMeal = async (entry: WeeklyMenuEntry, status: string) => {
    if (!userId) return;
    const percentage = status === 'completed' ? 100 : status === 'partial' ? 50 : 0;
    try {
      await StorageService.trackMeal({
        userId, recipeId: entry.recipe_id, mealType: entry.meal_type,
        date: today, status, percentage,
      });
      setMealStatuses(prev => ({ ...prev, [entry.id]: status }));

      if (status === 'completed' || status === 'partial') {
        setTrackingMeal(entry);
        setSelectedSymptom('');
        setSymptomIntensity(3);
        setTimeAfter('');
        setSymptomNotes('');
        setSymptomModal(true);
      }

      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);
      const stats = await StorageService.getMealCompliance(userId, weekStart, weekEnd.toISOString().split('T')[0]);
      setCompliance(stats);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const handleSubmitSymptom = async () => {
    if (!userId || !trackingMeal) return;
    try {
      await StorageService.logSymptom({
        userId, recipeId: trackingMeal.recipe_id, date: today,
        symptom: selectedSymptom || 'ninguno',
        intensity: selectedSymptom !== 'ninguno' ? symptomIntensity : undefined,
        timeAfterEating: timeAfter || undefined,
        notes: symptomNotes || undefined,
      });
      setSymptomModal(false);
      setTrackingMeal(null);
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

  const renderStatusButtons = (entry: WeeklyMenuEntry) => {
    const currentStatus = mealStatuses[entry.id];
    return (
      <View style={cardStyles.statusRow}>
        {STATUS_OPTIONS.map(opt => {
          const active = currentStatus === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              style={[cardStyles.statusBtn, active && { backgroundColor: opt.color }]}
              onPress={() => handleTrackMeal(entry, opt.key)}
            >
              <Ionicons
                name={active ? opt.icon : `${opt.icon}-outline` as any}
                size={16}
                color={active ? '#fff' : opt.color}
              />
              <Text style={[cardStyles.statusBtnText, active && { color: '#fff' }]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  const renderMealSlot = (entry: WeeklyMenuEntry) => (
    <View key={entry.id} style={cardStyles.mealCard}>
      <View style={cardStyles.mealHeader}>
        <Ionicons name={MEAL_ICONS[entry.meal_type]} size={20} color={colors.orange} />
        <Text style={cardStyles.mealLabel}>{MEAL_LABELS[entry.meal_type]}</Text>
        <TouchableOpacity onPress={() => handleReplace(entry)} style={cardStyles.replaceSmall}>
          <Ionicons name="refresh-outline" size={16} color={colors.orange} />
        </TouchableOpacity>
      </View>
      <View style={cardStyles.mealContent}>
        <Image source={{ uri: entry.recipe_imagen_url }} style={cardStyles.recipeImage} />
        <View style={cardStyles.recipeInfo}>
          <Text style={cardStyles.recipeName}>{entry.recipe_titulo}</Text>
          <Text style={cardStyles.recipeDesc} numberOfLines={2}>{entry.recipe_descripcion}</Text>
        </View>
      </View>
      {renderStatusButtons(entry)}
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
          <TouchableOpacity style={cardStyles.generateButton} onPress={handleInitWeek} disabled={generating}>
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
              const done = dayEntries.filter(e => mealStatuses[e.id] === 'completed' || mealStatuses[e.id] === 'partial').length;
              return (
                <TouchableOpacity
                  key={index}
                  style={[cardStyles.dayTab, selectedDay === index && cardStyles.dayTabActive]}
                  onPress={() => setSelectedDay(index)}
                >
                  <Text style={[cardStyles.dayLabel, selectedDay === index && cardStyles.dayLabelActive]}>
                    {label}
                  </Text>
                  <Text style={[cardStyles.dayCount, selectedDay === index && cardStyles.dayCountActive]}>
                    {done}/{dayEntries.length}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <FlatList
            data={selectedEntries}
            keyExtractor={item => item.id.toString()}
            renderItem={({ item }) => renderMealSlot(item)}
            ListEmptyComponent={<Text style={cardStyles.emptyDay}>Sin comidas para este día</Text>}
            contentContainerStyle={{ paddingBottom: 120 }}
          />

          <View style={cardStyles.complianceBar}>
            <View style={cardStyles.complianceHeader}>
              <MaterialCommunityIcons name="chart-line" size={20} color={colors.orange} />
              <Text style={cardStyles.complianceTitle}>Cumplimiento semanal: {compliance.percentage}%</Text>
            </View>
            <View style={cardStyles.progressBarBg}>
              <View style={[cardStyles.progressBarFill, { width: `${compliance.percentage}%` }]} />
            </View>
            <Text style={cardStyles.complianceText}>
              {compliance.completed} completadas | {compliance.partial} parciales | {compliance.skipped} omitidas
            </Text>
          </View>
        </>
      )}

      <Modal visible={symptomModal} transparent animationType="slide">
        <View style={cardStyles.modalOverlay}>
          <View style={cardStyles.modalContent}>
            <Text style={cardStyles.modalTitle}>¿Tuviste algún malestar?</Text>
            <Text style={cardStyles.modalSubtitle}>
              Después de {trackingMeal ? MEAL_LABELS[trackingMeal.meal_type] : ''}
            </Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              {SYMPTOM_OPTIONS.map(s => (
                <TouchableOpacity
                  key={s}
                  style={[cardStyles.symptomChip, selectedSymptom === s && cardStyles.symptomChipActive]}
                  onPress={() => setSelectedSymptom(s)}
                >
                  <Text style={[cardStyles.symptomChipText, selectedSymptom === s && cardStyles.symptomChipTextActive]}>
                    {SYMPTOM_LABELS[s]}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {selectedSymptom !== 'ninguno' && selectedSymptom !== '' && (
              <>
                <Text style={cardStyles.fieldLabel}>Intensidad (1-5): {symptomIntensity}</Text>
                <View style={cardStyles.intensityRow}>
                  {[1, 2, 3, 4, 5].map(n => (
                    <TouchableOpacity
                      key={n}
                      style={[cardStyles.intensityDot, symptomIntensity === n && cardStyles.intensityDotActive]}
                      onPress={() => setSymptomIntensity(n)}
                    >
                      <Text style={[cardStyles.intensityText, symptomIntensity === n && cardStyles.intensityTextActive]}>
                        {n}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={cardStyles.fieldLabel}>Tiempo después de comer</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
                  {TIME_AFTER_OPTIONS.map(t => (
                    <TouchableOpacity
                      key={t.key}
                      style={[cardStyles.chip, timeAfter === t.key && cardStyles.chipActive]}
                      onPress={() => setTimeAfter(t.key)}
                    >
                      <Text style={[cardStyles.chipText, timeAfter === t.key && cardStyles.chipTextActive]}>
                        {t.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>

                <TextInput
                  style={cardStyles.notesInput}
                  placeholder="Notas opcionales..."
                  value={symptomNotes}
                  onChangeText={setSymptomNotes}
                  multiline
                />
              </>
            )}

            <View style={cardStyles.modalButtons}>
              <TouchableOpacity style={cardStyles.modalCancel} onPress={() => setSymptomModal(false)}>
                <Text style={cardStyles.modalCancelText}>Omitir</Text>
              </TouchableOpacity>
              <TouchableOpacity style={cardStyles.modalConfirm} onPress={handleSubmitSymptom}>
                <Text style={cardStyles.modalConfirmText}>Guardar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const cardStyles = StyleSheet.create({
  backButton: { position: 'absolute', top: 50, left: 16, zIndex: 10 },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 16, color: colors.black },
  dayTabs: { marginBottom: 16 },
  dayTab: { paddingVertical: 8, paddingHorizontal: 16, marginRight: 8, backgroundColor: '#FFEFE6', borderRadius: 12, alignItems: 'center', minWidth: 60 },
  dayTabActive: { backgroundColor: colors.orange },
  dayLabel: { fontSize: 14, fontWeight: 'bold', color: colors.orange },
  dayLabelActive: { color: '#fff' },
  dayCount: { fontSize: 11, color: colors.entrar, marginTop: 2 },
  dayCountActive: { color: '#fff' },
  mealCard: { backgroundColor: '#FFEFE6', borderRadius: 16, padding: 12, marginBottom: 12 },
  mealHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  mealLabel: { fontSize: 14, fontWeight: 'bold', color: colors.orange, marginLeft: 6, flex: 1 },
  replaceSmall: { padding: 4 },
  mealContent: { flexDirection: 'row', marginBottom: 8 },
  recipeImage: { width: 80, height: 80, borderRadius: 12, marginRight: 12 },
  recipeInfo: { flex: 1, justifyContent: 'center' },
  recipeName: { fontSize: 15, fontWeight: 'bold', color: colors.black, marginBottom: 4 },
  recipeDesc: { fontSize: 12, color: '#555' },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#ddd', paddingTop: 8 },
  statusBtn: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, backgroundColor: '#fff', flex: 1, marginHorizontal: 2, justifyContent: 'center' },
  statusBtnText: { fontSize: 11, color: '#555', marginLeft: 4, fontWeight: '600' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
  emptyText: { fontSize: 16, color: '#555', textAlign: 'center', marginVertical: 20, lineHeight: 22 },
  emptyDay: { textAlign: 'center', color: '#999', marginTop: 40, fontSize: 15 },
  generateButton: { backgroundColor: colors.orange, paddingVertical: 14, paddingHorizontal: 32, borderRadius: 25, marginTop: 10 },
  generateButtonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  complianceBar: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', padding: 16, borderTopWidth: 1, borderTopColor: '#eee' },
  complianceHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  complianceTitle: { fontSize: 14, fontWeight: 'bold', marginLeft: 6, color: colors.black },
  progressBarBg: { height: 8, backgroundColor: '#eee', borderRadius: 4, overflow: 'hidden' },
  progressBarFill: { height: '100%', backgroundColor: '#4CAF50', borderRadius: 4 },
  complianceText: { fontSize: 12, color: '#555', marginTop: 4, textAlign: 'right' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: colors.black, marginBottom: 4 },
  modalSubtitle: { fontSize: 14, color: '#666', marginBottom: 16 },
  symptomChip: { paddingVertical: 8, paddingHorizontal: 16, backgroundColor: '#f0f0f0', borderRadius: 20, marginRight: 8, marginBottom: 8 },
  symptomChipActive: { backgroundColor: colors.orange },
  symptomChipText: { fontSize: 13, color: '#333' },
  symptomChipTextActive: { color: '#fff' },
  fieldLabel: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 8 },
  intensityRow: { flexDirection: 'row', marginBottom: 16 },
  intensityDot: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  intensityDotActive: { backgroundColor: colors.orange },
  intensityText: { fontSize: 16, fontWeight: 'bold', color: '#555' },
  intensityTextActive: { color: '#fff' },
  chip: { paddingVertical: 6, paddingHorizontal: 14, backgroundColor: '#f0f0f0', borderRadius: 16, marginRight: 8 },
  chipActive: { backgroundColor: colors.orange },
  chipText: { fontSize: 13, color: '#333' },
  chipTextActive: { color: '#fff' },
  notesInput: { borderWidth: 1, borderColor: '#ddd', borderRadius: 12, padding: 12, fontSize: 14, height: 60, textAlignVertical: 'top', marginBottom: 16 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between' },
  modalCancel: { flex: 1, paddingVertical: 12, alignItems: 'center', marginRight: 8, borderRadius: 12, backgroundColor: '#f0f0f0' },
  modalCancelText: { fontSize: 16, color: '#555', fontWeight: '600' },
  modalConfirm: { flex: 1, paddingVertical: 12, alignItems: 'center', marginLeft: 8, borderRadius: 12, backgroundColor: colors.orange },
  modalConfirmText: { fontSize: 16, color: '#fff', fontWeight: '600' },
});

export default WeeklyMenuScreen;
