// src/screens/main/ProfileScreen.tsx

import React from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../types';
import { useProfile } from '../../hooks/useProfile';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius, shadow } from '../../theme/spacing';

type Nav = NativeStackNavigationProp<MainStackParamList>;

export const ProfileScreen = () => {
  const navigation = useNavigation<Nav>();
  const { profile } = useProfile();

  if (!profile) return null;

  const tier = profile.subscription?.tier || 'free';
  const tierLabel = tier === 'premium_plus' ? '👑 Premium+' : tier === 'premium' ? '⭐ Premium' : '🆓 Gratuit';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.heroBg}>
            <Text style={styles.heroBgEmoji}>🌸</Text>
          </View>
          <TouchableOpacity
            style={styles.editBtn}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <Text style={styles.editBtnText}>✏️ Modifier</Text>
          </TouchableOpacity>
          <View style={styles.avatarWrap}>
            {profile.photoURL
              ? <Image source={{ uri: profile.photoURL }} style={styles.avatar} />
              : <Text style={styles.avatarEmoji}>🧑</Text>}
          </View>
        </View>

        <View style={styles.body}>
          {/* Nom + info */}
          <Text style={styles.name}>{profile.firstName}, {profile.age}</Text>
          <Text style={styles.location}>📍 {profile.location?.city || 'Ville non renseignée'}</Text>

          {/* Badge abonnement */}
          <TouchableOpacity
            style={[styles.tierBadge, tier !== 'free' && styles.tierBadgePremium]}
            onPress={() => navigation.navigate('Subscription')}
          >
            <Text style={[styles.tierText, tier !== 'free' && styles.tierTextPremium]}>
              {tierLabel}
            </Text>
            {tier === 'free' && <Text style={styles.tierUpgrade}> · Passer Premium →</Text>}
          </TouchableOpacity>

          {/* Bio */}
          {profile.bio ? (
            <View style={styles.bioBox}>
              <Text style={styles.bioText}>"{profile.bio}"</Text>
            </View>
          ) : (
            <TouchableOpacity style={styles.bioEmpty} onPress={() => navigation.navigate('EditProfile')}>
              <Text style={styles.bioEmptyText}>+ Ajouter une bio</Text>
            </TouchableOpacity>
          )}

          {/* Stats */}
          <View style={styles.statsRow}>
            <StatBox value="12" label="Matchs" />
            <StatBox value="3" label="Selfies" />
            <StatBox value={`${Math.min(100, Math.round(
              ([profile.firstName, profile.bio, profile.photoURL, profile.interests?.length > 0].filter(Boolean).length / 4) * 100
            ))}%`} label="Profil" />
          </View>

          {/* Qui a vu mon profil (premium) */}
          {tier !== 'free' && (
            <TouchableOpacity style={styles.viewedRow} onPress={() => navigation.navigate('WhoViewed')}>
              <Text style={styles.viewedIcon}>👀</Text>
              <Text style={styles.viewedText}>Voir qui a consulté mon profil</Text>
              <Text style={styles.viewedArrow}>›</Text>
            </TouchableOpacity>
          )}

          {/* Centres d'intérêt */}
          {profile.interests?.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Passions</Text>
              <View style={styles.chips}>
                {profile.interests.map((i) => (
                  <View key={i} style={styles.chip}>
                    <Text style={styles.chipText}>{i}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Photos */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Photos</Text>
            <View style={styles.photosGrid}>
              {profile.photos?.map((url, idx) => (
                <Image key={idx} source={{ uri: url }} style={styles.photoThumb} resizeMode="cover" />
              ))}
              <TouchableOpacity style={styles.addPhotoBtn} onPress={() => navigation.navigate('EditProfile')}>
                <Text style={styles.addPhotoIcon}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const StatBox = ({ value, label }: { value: string; label: string }) => (
  <View style={styles.statBox}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  hero: { height: 200, backgroundColor: colors.blush, position: 'relative', overflow: 'hidden' },
  heroBg: { position: 'absolute', inset: 0, alignItems: 'center', justifyContent: 'center' },
  heroBgEmoji: { fontSize: 80, opacity: 0.25 },
  editBtn: { position: 'absolute', top: 16, right: 16, backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: 7 },
  editBtnText: { ...typography.bodySm, fontWeight: '600', color: colors.primary },
  avatarWrap: { position: 'absolute', bottom: -36, left: spacing.xl, width: 84, height: 84, borderRadius: 42, backgroundColor: colors.blush, borderWidth: 3, borderColor: colors.white, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', ...shadow.soft },
  avatar: { width: '100%', height: '100%' },
  avatarEmoji: { fontSize: 36 },
  body: { paddingHorizontal: spacing.xl, paddingTop: 48, paddingBottom: spacing.xxxl },
  name: { ...typography.h1, color: colors.textPrimary },
  location: { ...typography.body, color: colors.textSecondary, marginTop: 3 },
  tierBadge: { flexDirection: 'row', alignSelf: 'flex-start', backgroundColor: colors.offWhite, borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: 6, marginTop: spacing.md, borderWidth: 1, borderColor: colors.border },
  tierBadgePremium: { backgroundColor: colors.primaryGhost, borderColor: colors.primaryLight },
  tierText: { ...typography.bodySm, color: colors.textSecondary, fontWeight: '600' },
  tierTextPremium: { color: colors.primary },
  tierUpgrade: { ...typography.bodySm, color: colors.primary },
  bioBox: { backgroundColor: colors.offWhite, borderRadius: radius.lg, padding: spacing.lg, marginTop: spacing.lg, borderLeftWidth: 3, borderLeftColor: colors.primaryLight },
  bioText: { ...typography.body, color: colors.textSecondary, fontStyle: 'italic', lineHeight: 22 },
  bioEmpty: { marginTop: spacing.lg, paddingVertical: spacing.md, alignItems: 'center', borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.lg, borderStyle: 'dashed' },
  bioEmptyText: { ...typography.body, color: colors.textMuted },
  statsRow: { flexDirection: 'row', marginTop: spacing.xl, backgroundColor: colors.offWhite, borderRadius: radius.xl, overflow: 'hidden' },
  statBox: { flex: 1, alignItems: 'center', paddingVertical: spacing.lg, borderRightWidth: 1, borderRightColor: colors.border },
  statValue: { fontSize: 22, fontWeight: '700', color: colors.primary },
  statLabel: { ...typography.caption, color: colors.textMuted, marginTop: 2 },
  viewedRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primaryGhost, borderRadius: radius.lg, padding: spacing.lg, marginTop: spacing.lg, gap: spacing.md },
  viewedIcon: { fontSize: 20 },
  viewedText: { ...typography.body, color: colors.primary, fontWeight: '500', flex: 1 },
  viewedArrow: { fontSize: 18, color: colors.primary },
  section: { marginTop: spacing.xxl },
  sectionTitle: { ...typography.bodySm, fontWeight: '700', color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: spacing.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { backgroundColor: colors.primaryGhost, borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: 7, borderWidth: 1, borderColor: colors.primaryLight },
  chipText: { ...typography.bodySm, color: colors.primary, fontWeight: '500' },
  photosGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  photoThumb: { width: 100, height: 100, borderRadius: radius.lg, backgroundColor: colors.nude },
  addPhotoBtn: { width: 100, height: 100, borderRadius: radius.lg, borderWidth: 1.5, borderColor: colors.border, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  addPhotoIcon: { fontSize: 28, color: colors.textMuted },
});
