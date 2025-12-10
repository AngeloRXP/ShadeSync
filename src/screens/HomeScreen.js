// src/screens/HomeScreen.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { signOut } from 'firebase/auth';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import COLORS from '../constants/colors';
import { SPACING, FONTS, RADIUS, SHADOWS } from '../constants/theme';

const ROOM_ICONS = {
  living_room: '🛋️',
  bedroom: '🛏️',
  kitchen: '🍳',
  bathroom: '🚿',
  office: '💼',
  dining_room: '🍽️',
  other: '🏠',
};

export default function HomeScreen({ navigation }) {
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

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const getPositionColor = (position) => {
    if (position === 0) return COLORS.closed;
    if (position === 100) return COLORS.open;
    return COLORS.partial;
  };

  const getPositionStatus = (position) => {
    if (position === 0) return 'Closed';
    if (position === 100) return 'Open';
    return `${position}% Open`;
  };

  const averagePosition = curtains.length > 0
    ? Math.round(curtains.reduce((sum, c) => sum + c.position, 0) / curtains.length)
    : 0;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>ShadeSync</Text>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : (
          <>
            <View style={styles.welcomeCard}>
              <Text style={styles.welcomeEmoji}>🪟</Text>
              <Text style={styles.welcomeTitle}>Welcome to ShadeSync!</Text>
              <Text style={styles.welcomeText}>
                {curtains.length === 0
                  ? 'Add your first curtain to start'
                  : 'Control your smart curtains with ease'
                }
              </Text>
            </View>

            {/* System Overview */}
            <View style={styles.overviewCard}>
              <Text style={styles.overviewTitle}>System Overview</Text>
              <View style={styles.overviewStats}>
                <View style={styles.overviewItem}>
                  <Text style={styles.overviewNumber}>{curtains.length}</Text>
                  <Text style={styles.overviewLabel}>Curtains</Text>
                </View>
                <View style={styles.overviewDivider} />
                <View style={styles.overviewItem}>
                  <Text style={styles.overviewNumber}>{averagePosition}%</Text>
                  <Text style={styles.overviewLabel}>Avg Position</Text>
                </View>
              </View>
            </View>

            {/* Curtains List */}
            {curtains.length > 0 && (
              <View style={styles.curtainsSection}>
                <Text style={styles.sectionTitle}>Your Curtains</Text>
                {curtains.map(curtain => {
                  const icon = ROOM_ICONS[curtain.roomType] || ROOM_ICONS.other;
                  const positionColor = getPositionColor(curtain.position);
                  const positionStatus = getPositionStatus(curtain.position);

                  return (
                    <TouchableOpacity
                      key={curtain.id}
                      style={styles.curtainCard}
                      onPress={() => navigation.navigate('Curtains')}
                    >
                      <View style={styles.curtainIcon}>
                        <Text style={styles.curtainIconText}>{icon}</Text>
                      </View>
                      <View style={styles.curtainInfo}>
                        <Text style={styles.curtainName}>{curtain.name}</Text>
                        <Text style={styles.curtainLocation}>{curtain.location}</Text>
                      </View>
                      <View style={styles.curtainStatus}>
                        <View style={styles.positionBar}>
                          <View style={[styles.positionFill, { 
                            width: `${curtain.position}%`,
                            backgroundColor: positionColor 
                          }]} />
                        </View>
                        <Text style={[styles.positionText, { color: positionColor }]}>
                          {positionStatus}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            {/* Manage Button */}
            <TouchableOpacity
              style={styles.manageButton}
              onPress={() => navigation.navigate('Curtains')}
            >
              <Text style={styles.manageButtonIcon}>🪟</Text>
              <View style={styles.manageButtonContent}>
                <Text style={styles.manageButtonTitle}>Manage Curtains</Text>
                <Text style={styles.manageButtonSubtitle}>
                  {curtains.length === 0
                    ? 'Add your first curtain'
                    : `Control your ${curtains.length} curtain${curtains.length > 1 ? 's' : ''}`
                  }
                </Text>
              </View>
              <Text style={styles.manageButtonArrow}>›</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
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
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  logoutButton: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.background,
  },
  logoutText: {
    color: COLORS.text,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  content: {
    padding: SPACING.lg,
  },
  loadingContainer: {
    paddingVertical: SPACING.xxl * 2,
    alignItems: 'center',
  },
  welcomeCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    marginBottom: SPACING.lg,
    ...SHADOWS.md,
  },
  welcomeEmoji: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  welcomeTitle: {
    fontSize: FONTS.sizes.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  welcomeText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  overviewCard: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    ...SHADOWS.sm,
  },
  overviewTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  overviewStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  overviewItem: {
    flex: 1,
    alignItems: 'center',
  },
  overviewNumber: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  overviewLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textLight,
  },
  overviewDivider: {
    width: 1,
    height: 40,
    backgroundColor: COLORS.border,
  },
  curtainsSection: {
    marginBottom: SPACING.lg,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  curtainCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
    ...SHADOWS.sm,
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
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 2,
  },
  curtainLocation: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textLight,
  },
  curtainStatus: {
    alignItems: 'flex-end',
  },
  positionBar: {
    width: 80,
    height: 8,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.xs,
    overflow: 'hidden',
  },
  positionFill: {
    height: '100%',
    borderRadius: RADIUS.full,
  },
  positionText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  manageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    ...SHADOWS.md,
  },
  manageButtonIcon: {
    fontSize: 32,
    marginRight: SPACING.md,
  },
  manageButtonContent: {
    flex: 1,
  },
  manageButtonTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  manageButtonSubtitle: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textLight,
  },
  manageButtonArrow: {
    fontSize: 32,
    color: COLORS.textMuted,
    marginLeft: SPACING.sm,
  },
});