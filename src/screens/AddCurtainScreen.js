// src/screens/AddCurtainScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../services/firebase';
import COLORS from '../constants/colors';
import { SPACING, FONTS, RADIUS, SHADOWS } from '../constants/theme';

const curtainSchema = Yup.object().shape({
  name: Yup.string()
    .min(2, 'Name must be at least 2 characters')
    .required('Curtain name is required'),
  location: Yup.string()
    .min(2, 'Location must be at least 2 characters')
    .required('Specific location is required'),
});

const ROOM_TYPES = [
  { id: 'living_room', label: 'Living Room', icon: '🛋️' },
  { id: 'bedroom', label: 'Bedroom', icon: '🛏️' },
  { id: 'kitchen', label: 'Kitchen', icon: '🍳' },
  { id: 'bathroom', label: 'Bathroom', icon: '🚿' },
  { id: 'office', label: 'Office', icon: '💼' },
  { id: 'dining_room', label: 'Dining Room', icon: '🍽️' },
  { id: 'other', label: 'Other', icon: '🏠' },
];

const CURTAIN_TYPES = [
  { id: 'vertical', label: 'Vertical' },
  { id: 'horizontal', label: 'Horizontal' },
  { id: 'roller', label: 'Roller' },
];

export default function AddCurtainScreen({ navigation }) {
  const [selectedRoomType, setSelectedRoomType] = useState('');
  const [selectedCurtainType, setSelectedCurtainType] = useState('vertical');

  const handleAddCurtain = async (values, { setSubmitting }) => {
    if (!selectedRoomType) {
      Alert.alert('Error', 'Please select a room type');
      setSubmitting(false);
      return;
    }

    try {
      const userId = auth.currentUser?.uid;
      if (!userId) throw new Error('User not authenticated');

      await addDoc(collection(db, 'curtains'), {
        userId,
        name: values.name.trim(),
        location: values.location.trim(),
        roomType: selectedRoomType,
        curtainType: selectedCurtainType,
        position: 0, // Start closed
        status: 'stopped',
        createdAt: serverTimestamp(),
        lastUpdated: serverTimestamp(),
      });

      Alert.alert('Success', 'Curtain added successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('Error adding curtain:', error);
      Alert.alert('Error', 'Failed to add curtain. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Add Curtain</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Formik
          initialValues={{ name: '', location: '' }}
          validationSchema={curtainSchema}
          onSubmit={handleAddCurtain}
        >
          {({ handleChange, handleBlur, handleSubmit, values, errors, touched, isSubmitting }) => (
            <View>
              {/* Curtain Name */}
              <View style={styles.section}>
                <Text style={styles.label}>Curtain Name</Text>
                <TextInput
                  style={[
                    styles.input,
                    touched.name && errors.name && styles.inputError,
                  ]}
                  placeholder="e.g., Main Window"
                  placeholderTextColor={COLORS.textMuted}
                  onChangeText={handleChange('name')}
                  onBlur={handleBlur('name')}
                  value={values.name}
                />
                {touched.name && errors.name && (
                  <Text style={styles.errorText}>{errors.name}</Text>
                )}
              </View>

              {/* Specific Location */}
              <View style={styles.section}>
                <Text style={styles.label}>Specific Location</Text>
                <TextInput
                  style={[
                    styles.input,
                    touched.location && errors.location && styles.inputError,
                  ]}
                  placeholder="e.g., South wall, next to TV"
                  placeholderTextColor={COLORS.textMuted}
                  onChangeText={handleChange('location')}
                  onBlur={handleBlur('location')}
                  value={values.location}
                />
                {touched.location && errors.location && (
                  <Text style={styles.errorText}>{errors.location}</Text>
                )}
              </View>

              {/* Room Type */}
              <View style={styles.section}>
                <Text style={styles.label}>Room Type</Text>
                <View style={styles.optionsGrid}>
                  {ROOM_TYPES.map(type => (
                    <TouchableOpacity
                      key={type.id}
                      style={[
                        styles.optionCard,
                        selectedRoomType === type.id && styles.optionCardSelected,
                      ]}
                      onPress={() => setSelectedRoomType(type.id)}
                    >
                      <Text style={styles.optionIcon}>{type.icon}</Text>
                      <Text style={[
                        styles.optionLabel,
                        selectedRoomType === type.id && styles.optionLabelSelected,
                      ]}>
                        {type.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Curtain Type */}
              <View style={styles.section}>
                <Text style={styles.label}>Curtain Type</Text>
                <View style={styles.curtainTypeRow}>
                  {CURTAIN_TYPES.map(type => (
                    <TouchableOpacity
                      key={type.id}
                      style={[
                        styles.curtainTypeButton,
                        selectedCurtainType === type.id && styles.curtainTypeButtonSelected,
                      ]}
                      onPress={() => setSelectedCurtainType(type.id)}
                    >
                      <Text style={[
                        styles.curtainTypeText,
                        selectedCurtainType === type.id && styles.curtainTypeTextSelected,
                      ]}>
                        {type.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Add Button */}
              <TouchableOpacity
                style={[styles.addButton, isSubmitting && styles.addButtonDisabled]}
                onPress={handleSubmit}
                disabled={isSubmitting}
              >
                <Text style={styles.addButtonText}>
                  {isSubmitting ? 'Adding...' : 'Add Curtain'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </Formik>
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
  placeholder: {
    width: 40,
  },
  content: {
    padding: SPACING.lg,
  },
  section: {
    marginBottom: SPACING.lg,
  },
  label: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.sm,
  },
  input: {
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    fontSize: FONTS.sizes.md,
    color: COLORS.text,
  },
  inputError: {
    borderColor: COLORS.danger,
  },
  errorText: {
    color: COLORS.danger,
    fontSize: FONTS.sizes.xs,
    marginTop: SPACING.xs,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  optionCard: {
    width: '31%',
    aspectRatio: 1,
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.sm,
  },
  optionCardSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight + '20',
  },
  optionIcon: {
    fontSize: 32,
    marginBottom: SPACING.xs,
  },
  optionLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textLight,
    textAlign: 'center',
  },
  optionLabelSelected: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  curtainTypeRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  curtainTypeButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.card,
    borderWidth: 2,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  curtainTypeButtonSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight + '20',
  },
  curtainTypeText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textLight,
    fontWeight: '600',
  },
  curtainTypeTextSelected: {
    color: COLORS.primary,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.xl,
    ...SHADOWS.md,
  },
  addButtonDisabled: {
    opacity: 0.6,
  },
  addButtonText: {
    color: COLORS.card,
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
});