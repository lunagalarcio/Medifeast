import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, ActivityIndicator, StyleSheet,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import { StorageService } from '../../services/StorageService';
import { colors } from '../../utils/colors';

const SYMPTOM_LABELS: Record<string, string> = {
  inflamacion: 'Inflamación', dolor_abdominal: 'Dolor abdominal', nauseas: 'Náuseas',
  sueno: 'Sueño', ansiedad: 'Ansiedad', acidez: 'Acidez', dolor_cabeza: 'Dolor de cabeza',
};

const StatsScreen = () => {
  const navigation = useNavigation();
  const { userId } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadStats = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await StorageService.getAllStats(userId);
      setStats(data);
    } catch (err) {
      console.error('Error loading stats:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { loadStats(); }, [loadStats]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color={colors.orange} />
      </View>
    );
  }

  if (!stats) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff', padding: 40 }}>
        <MaterialCommunityIcons name="chart-bar" size={60} color={colors.grey} />
        <Text style={{ fontSize: 16, color: '#555', textAlign: 'center', marginTop: 16 }}>
          Aún no hay datos suficientes.{'\n'}Registra comidas para ver tus estadísticas.
        </Text>
      </View>
    );
  }

  const { weekly, symptoms, streaks, favoriteRecipes, progress } = stats;
  const maxSymptomCount = symptoms?.length > 0 ? Math.max(...symptoms.map((s: any) => s.count)) : 1;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f5f5f5' }} contentContainerStyle={{ padding: 16, paddingTop: 50, paddingBottom: 30 }}>
      <Text style={s.title}>Estadísticas</Text>

      <View style={s.card}>
        <View style={s.cardHeader}>
          <MaterialCommunityIcons name="calendar-check" size={22} color={colors.orange} />
          <Text style={s.cardTitle}>Cumplimiento Semanal</Text>
        </View>
        <Text style={s.percentageText}>{weekly?.percentage || 0}%</Text>
        <View style={s.progressBg}>
          <View style={[s.progressFill, { width: `${weekly?.percentage || 0}%` }]} />
        </View>
        <View style={s.row}>
          <StatBadge label="Completadas" value={weekly?.completed || 0} color="#4CAF50" />
          <StatBadge label="Parciales" value={weekly?.partial || 0} color="#FF9800" />
          <StatBadge label="Omitidas" value={weekly?.skipped || 0} color="#F44336" />
        </View>
      </View>

      <View style={s.card}>
        <View style={s.cardHeader}>
          <MaterialCommunityIcons name="fire" size={22} color="#FF5722" />
          <Text style={s.cardTitle}>Rachas</Text>
        </View>
        <View style={s.row}>
          <View style={s.streakBox}>
            <Text style={s.streakNumber}>{streaks?.currentStreak || 0}</Text>
            <Text style={s.streakLabel}>Racha actual</Text>
            <Text style={s.streakUnit}>días</Text>
          </View>
          <View style={s.streakBox}>
            <Text style={[s.streakNumber, { color: '#FF5722' }]}>{streaks?.longestStreak || 0}</Text>
            <Text style={s.streakLabel}>Mejor racha</Text>
            <Text style={s.streakUnit}>días</Text>
          </View>
        </View>
      </View>

      {symptoms?.length > 0 && (
        <View style={s.card}>
          <View style={s.cardHeader}>
            <MaterialCommunityIcons name="alert-circle-outline" size={22} color="#F44336" />
            <Text style={s.cardTitle}>Síntomas más frecuentes</Text>
          </View>
          {symptoms.map((symptom: any) => (
            <View key={symptom.name} style={s.barRow}>
              <Text style={s.barLabel}>{SYMPTOM_LABELS[symptom.name] || symptom.name}</Text>
              <View style={s.barBg}>
                <View style={[s.barFill, { width: `${(symptom.count / maxSymptomCount) * 100}%`, backgroundColor: '#F44336' }]} />
              </View>
              <Text style={s.barCount}>{symptom.count}</Text>
            </View>
          ))}
        </View>
      )}

      <View style={s.card}>
        <View style={s.cardHeader}>
          <MaterialCommunityIcons name="star" size={22} color="#FFC107" />
          <Text style={s.cardTitle}>Recetas Favoritas</Text>
        </View>
        <Text style={s.cardValue}>{progress?.totalFavorites || 0}</Text>
        <Text style={s.cardSubtext}>recetas guardadas como favoritas</Text>
      </View>

      <View style={s.card}>
        <View style={s.cardHeader}>
          <MaterialCommunityIcons name="chart-donut" size={22} color="#2196F3" />
          <Text style={s.cardTitle}>Progreso General</Text>
        </View>
        <View style={s.metricsGrid}>
          <MetricBox icon="food-apple" label="Comidas registradas" value={progress?.totalMeals || 0} color="#4CAF50" />
          <MetricBox icon="alert" label="Malestares" value={progress?.totalSymptoms || 0} color="#F44336" />
          <MetricBox icon="book" label="Recetas probadas" value={progress?.totalRecipesTried || 0} color="#2196F3" />
          <MetricBox icon="star" label="Favoritos" value={progress?.totalFavorites || 0} color="#FFC107" />
        </View>
      </View>
    </ScrollView>
  );
};

const StatBadge = ({ label, value, color }: { label: string; value: number; color: string }) => (
  <View style={s.badge}>
    <View style={[s.badgeDot, { backgroundColor: color }]} />
    <Text style={s.badgeText}>{value} {label}</Text>
  </View>
);

const MetricBox = ({ icon, label, value, color }: { icon: string; label: string; value: number; color: string }) => (
  <View style={s.metricBox}>
    <MaterialCommunityIcons name={icon as any} size={24} color={color} />
    <Text style={[s.metricValue, { color }]}>{value}</Text>
    <Text style={s.metricLabel}>{label}</Text>
  </View>
);

const s = StyleSheet.create({
  title: { fontSize: 26, fontWeight: 'bold', color: colors.black, marginBottom: 16, textAlign: 'center' },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8, elevation: 2 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: colors.black, marginLeft: 8, flex: 1 },
  cardValue: { fontSize: 36, fontWeight: 'bold', color: colors.orange, textAlign: 'center' },
  cardSubtext: { fontSize: 14, color: '#666', textAlign: 'center', marginTop: 4 },
  percentageText: { fontSize: 42, fontWeight: 'bold', color: '#4CAF50', textAlign: 'center', marginVertical: 8 },
  progressBg: { height: 10, backgroundColor: '#eee', borderRadius: 5, overflow: 'hidden', marginBottom: 12 },
  progressFill: { height: '100%', backgroundColor: '#4CAF50', borderRadius: 5 },
  row: { flexDirection: 'row', justifyContent: 'space-around' },
  badge: { flexDirection: 'row', alignItems: 'center' },
  badgeDot: { width: 8, height: 8, borderRadius: 4, marginRight: 4 },
  badgeText: { fontSize: 12, color: '#555' },
  streakBox: { alignItems: 'center', flex: 1 },
  streakNumber: { fontSize: 36, fontWeight: 'bold', color: '#4CAF50' },
  streakLabel: { fontSize: 13, color: '#555', marginTop: 4 },
  streakUnit: { fontSize: 12, color: '#999' },
  barRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  barLabel: { fontSize: 12, color: '#333', width: 100 },
  barBg: { flex: 1, height: 16, backgroundColor: '#f0f0f0', borderRadius: 8, marginHorizontal: 8, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 8 },
  barCount: { fontSize: 12, fontWeight: 'bold', color: '#333', width: 24, textAlign: 'right' },
  metricsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  metricBox: { width: '48%', backgroundColor: '#f9f9f9', borderRadius: 12, padding: 16, alignItems: 'center', marginBottom: 8 },
  metricValue: { fontSize: 28, fontWeight: 'bold', marginVertical: 4 },
  metricLabel: { fontSize: 11, color: '#666', textAlign: 'center' },
});

export default StatsScreen;
