import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert, StyleSheet,
} from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { StorageService } from '../../services/StorageService';
import { colors } from '../../utils/colors';

const CATEGORY_LABELS: Record<string, string> = {
  verduras: 'Verduras', frutas: 'Frutas', proteinas: 'Proteínas',
  granos: 'Granos', lacteos: 'Lácteos', condimentos: 'Condimentos',
  frutos_secos: 'Frutos Secos', otros: 'Otros',
};
const CATEGORY_ICONS: Record<string, string> = {
  verduras: 'leaf', frutas: 'apple', proteinas: 'food-drumstick',
  granos: 'bread-slice', lacteos: 'cup', condimentos: 'shaker-outline',
  frutos_secos: 'seed', otros: 'basket',
};
const CATEGORY_ORDER = ['verduras', 'frutas', 'proteinas', 'granos', 'lacteos', 'condimentos', 'frutos_secos', 'otros'];

const ShoppingListScreen = () => {
  const { userId } = useAuth();
  const [listId, setListId] = useState<number | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  const loadList = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const data = await StorageService.getShoppingList(userId);
      setListId(data.listId);
      setItems(data.items || []);
    } catch (err) {
      console.error('Error loading shopping list:', err);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { loadList(); }, [loadList]);

  const handleGenerate = async () => {
    if (!userId) return;
    setGenerating(true);
    try {
      await StorageService.generateShoppingList(userId);
      await loadList();
      Alert.alert('Éxito', 'Lista de compras generada desde tu menú semanal');
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleToggle = async (item: any) => {
    try {
      await StorageService.toggleShoppingItem(item.id, !item.purchased);
      setItems(prev => prev.map(i => i.id === item.id ? { ...i, purchased: !i.purchased } : i));
    } catch (err: any) {
      Alert.alert('Error', err.message);
    }
  };

  const groupedItems = CATEGORY_ORDER
    .map(cat => ({ category: cat, label: CATEGORY_LABELS[cat] || cat, items: items.filter(i => (i.category || 'otros') === cat) }))
    .filter(g => g.items.length > 0);

  const purchasedCount = items.filter(i => i.purchased).length;

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color={colors.orange} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#f5f5f5', paddingTop: 50 }}>
      <Text style={s.title}>Lista de Compras</Text>

      {items.length > 0 && (
        <View style={s.progressRow}>
          <View style={s.progressBg}>
            <View style={[s.progressFill, { width: `${items.length > 0 ? (purchasedCount / items.length) * 100 : 0}%` }]} />
          </View>
          <Text style={s.progressText}>{purchasedCount}/{items.length}</Text>
        </View>
      )}

      {items.length === 0 ? (
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 }}>
          <MaterialCommunityIcons name="cart-outline" size={60} color={colors.grey} />
          <Text style={{ fontSize: 16, color: '#555', textAlign: 'center', marginVertical: 16, lineHeight: 22 }}>
            Aún no tienes una lista de compras.{'\n'}Genérala automáticamente desde tu menú semanal.
          </Text>
          <TouchableOpacity style={s.generateBtn} onPress={handleGenerate} disabled={generating}>
            <Ionicons name="cart" size={20} color="#fff" />
            <Text style={s.generateBtnText}>
              {generating ? 'Generando...' : 'Generar lista de compras'}
            </Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={groupedItems}
          keyExtractor={g => g.category}
          contentContainerStyle={{ paddingBottom: 30 }}
          renderItem={({ item: group }) => (
            <View style={s.section}>
              <View style={s.sectionHeader}>
                <MaterialCommunityIcons name={CATEGORY_ICONS[group.category] as any} size={20} color={colors.orange} />
                <Text style={s.sectionTitle}>{group.label}</Text>
                <Text style={s.sectionCount}>{group.items.length}</Text>
              </View>
              {group.items.map((ing: any) => (
                <TouchableOpacity key={ing.id} style={s.itemRow} onPress={() => handleToggle(ing)}>
                  <Ionicons
                    name={ing.purchased ? 'checkbox' : 'square-outline'}
                    size={22}
                    color={ing.purchased ? '#4CAF50' : colors.grey}
                  />
                  <Text style={[s.itemName, ing.purchased && s.itemPurchased]}>{ing.ingredient_name}</Text>
                  {(ing.quantity || ing.unit) && (
                    <Text style={s.itemQty}>{ing.quantity} {ing.unit}</Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
          ListHeaderComponent={
            <TouchableOpacity style={s.regenerateBtn} onPress={handleGenerate} disabled={generating}>
              <Ionicons name="refresh" size={18} color={colors.orange} />
              <Text style={s.regenerateText}>Regenerar lista</Text>
            </TouchableOpacity>
          }
        />
      )}
    </View>
  );
};

const s = StyleSheet.create({
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', color: colors.black, marginBottom: 12 },
  progressRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 12 },
  progressBg: { flex: 1, height: 8, backgroundColor: '#eee', borderRadius: 4, overflow: 'hidden', marginRight: 8 },
  progressFill: { height: '100%', backgroundColor: '#4CAF50', borderRadius: 4 },
  progressText: { fontSize: 13, fontWeight: 'bold', color: '#555' },
  generateBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.orange, paddingVertical: 14, paddingHorizontal: 24, borderRadius: 25 },
  generateBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold', marginLeft: 8 },
  regenerateBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 8, marginBottom: 8 },
  regenerateText: { color: colors.orange, fontSize: 14, fontWeight: '600', marginLeft: 4 },
  section: { marginBottom: 12, paddingHorizontal: 16 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', padding: 12, borderTopLeftRadius: 12, borderTopRightRadius: 12, borderBottomWidth: 1, borderBottomColor: '#f0f0f0' },
  sectionTitle: { flex: 1, fontSize: 15, fontWeight: 'bold', color: colors.black, marginLeft: 8 },
  sectionCount: { fontSize: 13, color: '#999' },
  itemRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingVertical: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#f5f5f5' },
  itemName: { flex: 1, fontSize: 14, color: '#333', marginLeft: 10 },
  itemPurchased: { textDecorationLine: 'line-through', color: '#bbb' },
  itemQty: { fontSize: 12, color: '#999' },
});

export default ShoppingListScreen;
