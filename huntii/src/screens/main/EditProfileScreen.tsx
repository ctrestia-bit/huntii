// src/screens/main/EditProfileScreen.tsx

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Image, Alert, ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useProfile } from '../../hooks/useProfile';
import { uploadProfilePhoto, uploadAdditionalPhoto } from '../../services/storage.service';
import { pickImageFromGallery } from '../../utils/permissions';
import { useAuth } from '../../hooks/useAuth';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius, shadow } from '../../theme/spacing';

const INTERESTS_OPTIONS = [
  '🎵 Musique', '✈️ Voyages', '📚 Lecture', '🍳 Cuisine',
  '🏋️ Sport', '🎨 Art', '🎬 Cinéma', '🌿 Nature',
  '🎮 Gaming', '🐾 Animaux', '🍷 Gastronomie', '🧘 Bien-être',
  '📸 Photo', '🎭 Théâtre', '🚴 Vélo', '🏄 Surf',
];

export const EditProfileScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { profile, updateProfile } = useProfile();

  const [bio, setBio] = useState(profile?.bio || '');
  const [city, setCity] = useState(profile?.location?.city || '');
  const [interests, setInterests] = useState<string[]>(profile?.interests || []);
  const [loading, setLoading] = useState(false);

  const toggleInterest = (item: string) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item].slice(0, 6)
    );
  };

  const handleChangePhoto = async () => {
    const uri = await pickImageFromGallery();
    if (!uri || !user) return;
    setLoading(true);
    try {
      const url = await uploadProfilePhoto(user.uid, uri);
      await updateProfile({ photoURL: url, photos: [url, ...(profile?.photos?.slice(1) || [])] });
    } catch { Alert.alert('Erreur', 'Impossible de changer la photo.'); }
    finally { setLoading(false); }
  };

  const handleAddPhoto = async () => {
    const uri = await pickImageFromGallery();
    if (!uri || !user) return;
    setLoading(true);
    try {
      const url = await uploadAdditionalPhoto(user.uid, uri);
      const newPhotos = [...(profile?.photos || []), url];
      await updateProfile({ photos: newPhotos });
    } catch { Alert.alert('Erreur', 'Impossible d\'ajouter la photo.'); }
    finally { setLoading(false); }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateProfile({
        bio,
        interests,
        location: { ...(profile?.location || {}), city } as any,
      });
      Alert.alert('Sauvegardé ✓', 'Ton profil a été mis à jour.', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch { Alert.alert('Erreur', 'Impossible de sauvegarder.'); }
    finally { setLoading(false); }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancelText}>Annuler</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle}>Modifier mon profil</Text>
        <TouchableOpacity onPress={handleSave} disabled={loading}>
          {loading
            ? <ActivityIndicator color={colors.primary} size="small" />
            : <Text style={styles.saveText}>Sauvegarder</Text>}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Photo principale */}
        <View style={styles.photoSection}>
          <TouchableOpacity style={styles.mainPhotoWrap} onPress={handleChangePhoto}>
            {profile?.photoURL
              ? <Image source={{ uri: profile.photoURL }} style={styles.mainPhoto} />
              : <Text style={styles.mainPhotoPlaceholder}>🧑</Text>}
            <View style={styles.photoEditBadge}>
              <Text style={styles.photoEditIcon}>📷</Text>
            </View>
          </TouchableOpacity>
          <Text style={styles.photoHint}>Appuie pour changer ta photo principale</Text>
        </View>

        {/* Photos additionnelles */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Photos supplémentaires</Text>
          <View style={styles.photosRow}>
            {profile?.photos?.slice(1, 5).map((url, i) => (
              <Image key={i} source={{ uri: url }} style={styles.extraPhoto} />
            ))}
            {(profile?.photos?.length || 0) < 5 && (
              <TouchableOpacity style={styles.addPhotoBtn} onPress={handleAddPhoto}>
                <Text style={styles.addPhotoIcon}>+</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Bio */}
        <View style={styles.section}>
          <Input
            label="Bio"
            placeholder="Parle de toi en quelques mots…"
            value={bio}
            onChangeText={setBio}
            multiline
            numberOfLines={4}
            maxLength={250}
          />
        </View>

        {/* Ville */}
        <View style={styles.section}>
          <Input
            label="Ville"
            placeholder="Paris"
            value={city}
            onChangeText={setCity}
            autoCapitalize="words"
          />
        </View>

        {/* Centres d'intérêt */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Centres d'intérêt (max 6)</Text>
          <View style={styles.chips}>
            {INTERESTS_OPTIONS.map((item) => (
              <TouchableOpacity
                key={item}
                style={[styles.chip, interests.includes(item) && styles.chipSelected]}
                onPress={() => toggleInterest(item)}
              >
                <Text style={[styles.chipText, interests.includes(item) && styles.chipTextSel]}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <Button label="Sauvegarder les modifications" onPress={handleSave} loading={loading} style={{ marginTop: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.xl, paddingVertical: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border },
  topTitle: { ...typography.bodyLg, fontWeight: '600', color: colors.textPrimary },
  cancelText: { ...typography.body, color: colors.textSecondary },
  saveText: { ...typography.body, color: colors.primary, fontWeight: '700' },
  scroll: { padding: spacing.xl, paddingBottom: 60 },
  photoSection: { alignItems: 'center', marginBottom: spacing.xxl },
  mainPhotoWrap: { width: 110, height: 110, borderRadius: 55, backgroundColor: colors.blush, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', position: 'relative', ...shadow.soft },
  mainPhoto: { width: '100%', height: '100%' },
  mainPhotoPlaceholder: { fontSize: 48 },
  photoEditBadge: { position: 'absolute', bottom: 4, right: 4, backgroundColor: colors.primary, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.white },
  photoEditIcon: { fontSize: 13 },
  photoHint: { ...typography.caption, color: colors.textMuted, marginTop: spacing.sm },
  section: { marginBottom: spacing.xl },
  sectionLabel: { ...typography.bodySm, fontWeight: '700', color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.md },
  photosRow: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  extraPhoto: { width: 72, height: 72, borderRadius: radius.md, backgroundColor: colors.nude },
  addPhotoBtn: { width: 72, height: 72, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  addPhotoIcon: { fontSize: 24, color: colors.textMuted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: 8 },
  chipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.bodySm, color: colors.textSecondary, fontWeight: '500' },
  chipTextSel: { color: colors.white },
});
