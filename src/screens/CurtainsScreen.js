// src/screens/CurtainsScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import COLORS from '../constants/colors';
import { SPACING, FONTS, RADIUS, SHADOWS } from '../constants/theme';
import Slider from '@react-native-community/slider';

const ROOM_ICONS = {
  living_room: '🛋️',
  bedroom: '🛏️',
  kitchen: '🍳',
  bathroom: '🚿',
  office: '💼',
  dining_room: '🍽️',
  other: '🏠',
};

export default function CurtainsScreen({ navigation }) {
  const [curtains, setCurtains] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const userId = auth.currentUser?.uid;
    if (!userId) return;

    const q = query(
      collection(db, 'curtains'),
      where('userId', '==', userId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const curtainData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }));
      setCurtains(curtainData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const updatePosition = async (curtainId, newPosition) => {
    try {
      await updateDoc(doc(db, 'curtains', curtainId), {
        position: Math.round(newPosition),
        lastUpdated: new Date(),
      });
    } catch (error) {
      console.error('Error updating position:', error);
    }
  };

  const setQuickPosition = async (curtainId, position) => {
    await updatePosition(curtainId, position);
  };

  const renderCurtainCard = ({ item }) => {
    const icon = ROOM_ICONS[item.roomType] || ROOM_ICONS.other;
    const getPositionColor = (pos) => {
      if (pos === 0) return COLORS.closed;
      if (pos === 100) return COLORS.open;
      return COLORS.partial;
    };

    return (
      <View style={styles.curtainCard}>
        <View style={styles.curtainHeader}>
          <View style={styles.curtainIcon}>
            <Text style={styles.curtainIconText}>{icon}</Text>
          </View>
          <View style={styles.curtainInfo}>
            <Text style={styles.curtainName}>{item.name}</Text>
            <Text style={styles.curtainLocation}>{item.location}</Text>
          </View>
        </View>

        <View style={styles.controlSection}>
          <View style={styles.positionDisplay}>
            <Text style={[styles.positionNumber, { color: getPositionColor(item.position) }]}>
              {item.position}%
            </Text>
            <Text style={styles.positionLabel}>
              {item.position === 0 ? 'Closed' : item.position === 100 ? 'Open' : 'Partial'}
            </Text>
          </View>

          <Slider
            style={styles.slider}
            minimumValue={0}
            maximumValue={100}
            step={10}
            value={item.position}
            onValueChange={(value) => {
              // Update local state immediately for smooth UI
              setCurtains(prev => prev.map(c => 
                c.id === item.id ? { ...c, position: Math.round(value) } : c
              ));
            }}
            onSlidingComplete={(value) => updatePosition(item.id, value)}
            minimumTrackTintColor={getPositionColor(item.position)}
            maximumTrackTintColor={COLORS.border}
            thumbTintColor={getPositionColor(item.position)}
          />

          <View style={styles.quickButtons}>
            <TouchableOpacity
              style={[styles.quickButton, item.position === 0 && styles.quickButtonActive]}
              onPress={() => setQuickPosition(item.id, 0)}
            >
              <Text style={[styles.quickButtonText, item.position === 0 && styles.quickButtonTextActive]}>
                Close
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickButton, item.position === 50 && styles.quickButtonActive]}
              onPress={() => setQuickPosition(item.id, 50)}
            >
              <Text style={[styles.quickButtonText, item.position === 50 && styles.quickButtonTextActive]}>
                50%
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.quickButton, item.position === 100 && styles.quickButtonActive]}
              onPress={() => setQuickPosition(item.id, 100)}
            >
              <Text style={[styles.quickButtonText, item.position === 100 && styles.quickButtonTextActive]}>
                Open
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={styles.emptyIcon}>🪟</Text>
      <Text style={styles.emptyTitle}>No curtains yet</Text>
      <Text style={styles.emptyText}>
        Add your first smart curtain to start controlling
      </Text>
      <TouchableOpacity
        style={styles.emptyButton}
        onPress={() => navigation.navigate('AddCurtain')}
      >
        <Text style={styles.emptyButtonText}>Add First Curtain</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.title}>My Curtains</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => navigation.navigate('AddCurtain')}
        >
          <Text style={styles.addButtonText}>+</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={curtains}
          renderItem={renderCurtainCard}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmptyState}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.card,
    ...SHADOWS.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 32,
    color: COLORS.text,
    marginTop: -4,
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    fontSize: 24,
    color: COLORS.card,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: SPACING.lg,
  },
  curtainCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...SHADOWS.sm,
  },
  curtainHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  curtainIcon: {
    width: 50,
    height: 50,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SPACING.md,
  },
  curtainIconText: {
    fontSize: 24,
  },
  curtainInfo: {
    flex: 1,
  },
  curtainName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  curtainLocation: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textLight,
  },
  controlSection: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.md,
  },
  positionDisplay: {
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  positionNumber: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    marginBottom: SPACING.xs,
  },
  positionLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textLight,
  },
  slider: {
    width: '100%',
    height: 40,
  },
  quickButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.sm,
  },
  quickButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  quickButtonText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.text,
  },
  quickButtonTextActive: {
    color: COLORS.card,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SPACING.xxl * 2,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  emptyText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textLight,
    textAlign: 'center',
    marginBottom: SPACING.xl,
    paddingHorizontal: SPACING.xl,
  },
  emptyButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    ...SHADOWS.md,
  },
  emptyButtonText: {
    color: COLORS.card,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
});