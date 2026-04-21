// src/screens/onboarding/OnboardingQuizScreen.tsx

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  ScrollView, TextInput, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import DateTimePicker from '@react-native-community/datetimepicker';
import { OnboardingStackParamList, Gender, RelationshipType, Location } from '../../types';
import { saveOnboardingAnswers } from '../../services/user.service';
import { uploadProfilePhoto } from '../../services/storage.service';
import { pickImageFromGallery } from '../../utils/permissions';
import { buildLocation, getCurrentLocation } from '../../utils/geolocation';
import { calculateAge, isAdult } from '../../utils/age';
import { useAuth } from '../../hooks/useAuth';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius, shadow } from '../../theme/spacing';

type Props = { navigation: NativeStackNavigationProp<OnboardingStackParamList, 'OnboardingQuiz'> };

const STEPS = 7;

const INTERESTS_OPTIONS = [
  '🎵 Musique', '✈️ Voyages', '📚 Lecture', '🍳 Cuisine',
  '🏋️ Sport', '🎨 Art', '🎬 Cinéma', '🌿 Nature',
  '🎮 Gaming', '🐾 Animaux', '🍷 Gastronomie', '🧘 Bien-être',
  '📸 Photo', '🎭 Théâtre', '🚴 Vélo', '🏄 Surf',
];

export const OnboardingQuizScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);

  // Données collectées
  const [firstName, setFirstName] = useState('');
  const [birthDate, setBirthDate] = useState(new Date(2000, 0, 1));
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [gender, setGender] = useState<Gender | null>(null);
  const [genderPreference, setGenderPreference] = useState<Gender | 'all' | null>(null);
  const [city, setCity] = useState('');
  const [bio, setBio] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [relationshipType, setRelationshipType] = useState<RelationshipType | null>(null);
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item].slice(0, 6)
    );
  };

  const handleNext = () => {
    if (step < STEPS - 1) setStep(step + 1);
    else handleSubmit();
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const handlePickPhoto = async () => {
    const uri = await pickImageFromGallery();
    if (uri) setPhotoUri(uri);
  };

  const handleSubmit = async () => {
    if (!user) return;
    setLoading(true);
    try {
      let photoURL = '';
      if (photoUri) photoURL = await uploadProfilePhoto(user.uid, photoUri);

      // Géolocalisation automatique si la ville est saisie
      let locationObj: Location | null = null;
      const coords = await getCurrentLocation();
      if (coords) {
        locationObj = await buildLocation(coords.latitude, coords.longitude);
        if (city.trim()) locationObj.city = city.trim();
      }

      const age = calculateAge(birthDate.toISOString());

      await saveOnboardingAnswers(user.uid, {
        firstName: firstName.trim(),
        birthDate: birthDate.toISOString(),
        age,
        gender: gender!,
        genderPreference: genderPreference!,
        location: locationObj || {
          city: city.trim() || 'Non renseigné',
          country: 'FR', latitude: 0, longitude: 0, geohash: '',
        },
        bio: bio.trim(),
        interests,
        relationshipType: relationshipType!,
        photoURL,
        photos: photoURL ? [photoURL] : [],
      });
      // La navigation est gérée par RootNavigator
    } catch (err) {
      Alert.alert('Erreur', 'Impossible de sauvegarder ton profil. Réessaie.');
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    switch (step) {
      case 0: return firstName.trim().length > 0;
      case 1: return isAdult(birthDate.toISOString());
      case 2: return gender !== null;
      case 3: return genderPreference !== null;
      case 4: return city.trim().length > 0;
      case 5: return bio.trim().length >= 10;
      case 6: return interests.length > 0 && relationshipType !== null;
      default: return true;
    }
  };

  const renderStep = () => {
    switch (step) {
      // ── PRÉNOM ──
      case 0:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.question}>Comment tu t'appelles ? 😊</Text>
            <Text style={styles.hint}>Ton prénom uniquement</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Camille"
              placeholderTextColor={colors.textMuted}
              value={firstName}
              onChangeText={setFirstName}
              autoCapitalize="words"
              maxLength={30}
            />
          </View>
        );

      // ── DATE DE NAISSANCE ──
      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.question}>Ta date de naissance ?</Text>
            <Text style={styles.hint}>Tu dois avoir au moins 18 ans</Text>
            <TouchableOpacity
              style={styles.datePicker}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.dateText}>
                {birthDate.toLocaleDateString('fr-FR')}
              </Text>
              <Text style={styles.ageText}>
                {calculateAge(birthDate.toISOString())} ans
              </Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={birthDate}
                mode="date"
                maximumDate={new Date(new Date().setFullYear(new Date().getFullYear() - 18))}
                minimumDate={new Date(1940, 0, 1)}
                onChange={(_, date) => {
                  setShowDatePicker(false);
                  if (date) setBirthDate(date);
                }}
              />
            )}
          </View>
        );

      // ── GENRE ──
      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.question}>Tu te identifies comme…</Text>
            {([
              { value: 'woman', label: 'Une femme', icon: '👩' },
              { value: 'man', label: 'Un homme', icon: '👨' },
              { value: 'non-binary', label: 'Non-binaire', icon: '🌈' },
              { value: 'other', label: 'Je préfère ne pas dire', icon: '✨' },
            ] as const).map((o) => (
              <Option key={o.value} icon={o.icon} label={o.label}
                selected={gender === o.value} onPress={() => setGender(o.value)} />
            ))}
          </View>
        );

      // ── PRÉFÉRENCE DE GENRE ──
      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.question}>Tu cherches…</Text>
            {([
              { value: 'woman', label: 'Des femmes', icon: '👩' },
              { value: 'man', label: 'Des hommes', icon: '👨' },
              { value: 'all', label: 'Tout le monde', icon: '💞' },
            ] as const).map((o) => (
              <Option key={o.value} icon={o.icon} label={o.label}
                selected={genderPreference === o.value} onPress={() => setGenderPreference(o.value)} />
            ))}
          </View>
        );

      // ── VILLE ──
      case 4:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.question}>Tu es basé(e) où ?</Text>
            <Text style={styles.hint}>Ta ville principale</Text>
            <TextInput
              style={styles.textInput}
              placeholder="Paris"
              placeholderTextColor={colors.textMuted}
              value={city}
              onChangeText={setCity}
              autoCapitalize="words"
            />
          </View>
        );

      // ── BIO ──
      case 5:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.question}>Parle de toi 💬</Text>
            <Text style={styles.hint}>Minimum 10 caractères · Max 250</Text>
            <TextInput
              style={[styles.textInput, styles.textArea]}
              placeholder="Passionné(e) de voyages et de bonne cuisine..."
              placeholderTextColor={colors.textMuted}
              value={bio}
              onChangeText={setBio}
              multiline
              maxLength={250}
              numberOfLines={5}
            />
            <Text style={styles.charCount}>{bio.length}/250</Text>
          </View>
        );

      // ── INTÉRÊTS + INTENTION ──
      case 6:
        return (
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.question}>Tes passions ? ✨</Text>
            <Text style={styles.hint}>Choisis jusqu'à 6</Text>
            <View style={styles.chips}>
              {INTERESTS_OPTIONS.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[styles.chip, interests.includes(item) && styles.chipSelected]}
                  onPress={() => toggleInterest(item)}
                >
                  <Text style={[styles.chipText, interests.includes(item) && styles.chipTextSelected]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.question, { marginTop: spacing.xxl }]}>Tu cherches quoi ? 💞</Text>
            {([
              { value: 'serious', label: 'Une vraie relation', icon: '💍' },
              { value: 'casual', label: 'Des rencontres légères', icon: '☀️' },
              { value: 'friendship', label: 'De l\'amitié / connexion', icon: '🤝' },
              { value: 'open', label: 'Je verrai bien', icon: '🔮' },
            ] as const).map((o) => (
              <Option key={o.value} icon={o.icon} label={o.label}
                selected={relationshipType === o.value} onPress={() => setRelationshipType(o.value)} />
            ))}
          </ScrollView>
        );

      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        {/* Progress */}
        <View style={styles.progressBar}>
          {Array.from({ length: STEPS }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.progressDot,
                i < step && styles.progressDone,
                i === step && styles.progressCurrent,
              ]}
            />
          ))}
        </View>

        <View style={styles.container}>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {renderStep()}
          </ScrollView>

          {/* Navigation */}
          <View style={styles.navButtons}>
            {step > 0 && (
              <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
                <Text style={styles.backBtnText}>← Précédent</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.nextBtn, !canProceed() && styles.nextBtnDisabled]}
              onPress={handleNext}
              disabled={!canProceed() || loading}
            >
              <Text style={styles.nextBtnText}>
                {step === STEPS - 1 ? (loading ? 'Création...' : 'Créer mon profil ✓') : 'Continuer →'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const Option: React.FC<{
  icon: string; label: string; selected: boolean; onPress: () => void;
}> = ({ icon, label, selected, onPress }) => (
  <TouchableOpacity
    style={[styles.option, selected && styles.optionSelected]}
    onPress={onPress}
    activeOpacity={0.75}
  >
    <Text style={styles.optionIcon}>{icon}</Text>
    <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>{label}</Text>
    {selected && <Text style={styles.optionCheck}>✓</Text>}
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  progressBar: {
    flexDirection: 'row', gap: 5, paddingHorizontal: spacing.xxl,
    paddingTop: spacing.lg, paddingBottom: spacing.sm,
  },
  progressDot: { flex: 1, height: 4, borderRadius: 4, backgroundColor: colors.border },
  progressDone: { backgroundColor: colors.primary },
  progressCurrent: { backgroundColor: colors.primaryLight },
  container: { flex: 1, paddingHorizontal: spacing.xxl, paddingBottom: spacing.lg },
  stepContent: { paddingTop: spacing.xl },
  question: {
    ...typography.h2, color: colors.textPrimary,
    fontFamily: 'serif', marginBottom: 4,
  },
  hint: { ...typography.bodySm, color: colors.textSecondary, marginBottom: spacing.xl },
  textInput: {
    backgroundColor: colors.offWhite, borderRadius: radius.md,
    borderWidth: 1.5, borderColor: colors.border,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.md,
    ...typography.bodyLg, color: colors.textPrimary,
  },
  textArea: { height: 120, textAlignVertical: 'top', paddingTop: spacing.md },
  charCount: { ...typography.caption, color: colors.textMuted, textAlign: 'right', marginTop: 4 },
  datePicker: {
    backgroundColor: colors.offWhite, borderRadius: radius.md,
    borderWidth: 1.5, borderColor: colors.border,
    padding: spacing.lg, flexDirection: 'row',
    justifyContent: 'space-between', alignItems: 'center',
  },
  dateText: { ...typography.bodyLg, color: colors.textPrimary },
  ageText: { ...typography.label, color: colors.primary },
  option: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.lg,
    padding: spacing.lg, marginBottom: spacing.md, backgroundColor: colors.white,
  },
  optionSelected: {
    borderColor: colors.primary, backgroundColor: colors.primaryGhost,
  },
  optionIcon: { fontSize: 22, width: 30, textAlign: 'center' },
  optionLabel: { ...typography.bodyLg, color: colors.textPrimary, flex: 1, fontWeight: '500' },
  optionLabelSelected: { color: colors.primary },
  optionCheck: { fontSize: 16, color: colors.primary, fontWeight: '700' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.full,
    paddingHorizontal: spacing.md, paddingVertical: 8, backgroundColor: colors.white,
  },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.bodySm, color: colors.textSecondary, fontWeight: '500' },
  chipTextSelected: { color: colors.white },
  navButtons: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
  backBtn: {
    flex: 1, height: 52, borderRadius: radius.full,
    borderWidth: 1.5, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  backBtnText: { ...typography.label, color: colors.textSecondary },
  nextBtn: {
    flex: 2, height: 52, borderRadius: radius.full,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
    ...shadow.button,
  },
  nextBtnDisabled: { opacity: 0.5 },
  nextBtnText: { ...typography.label, color: colors.white },
});
