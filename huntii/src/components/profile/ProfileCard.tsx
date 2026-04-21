// src/components/profile/ProfileCard.tsx

import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Dimensions, Image,
} from 'react-native';
import { UserProfile, SubscriptionTier } from '../../types';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius, shadow } from '../../theme/spacing';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - spacing.xxl * 2;

interface Props {
  profile: UserProfile;
  distance?: number;
  viewerTier: SubscriptionTier;
  onLike: () => void;
  onPass: () => void;
  onPress?: () => void;
  // Mode liste (SearchScreen) vs mode plein écran (DiscoverScreen)
  compact?: boolean;
}

export const ProfileCard: React.FC<Props> = ({
  profile, distance, viewerTier, onLike, onPass, onPress, compact = false,
}) => {
  // En mode découverte (swipe), la photo est toujours visible
  // Le flou s'applique uniquement dans les notifications de like reçu
  const showExtraInfo = viewerTier === 'premium' || viewerTier === 'premium_plus';

  if (compact) {
    return (
      <TouchableOpacity style={styles.compactCard} onPress={onPress} activeOpacity={0.9}>
        <View style={styles.compactPhoto}>
          {profile.photoURL ? (
            <Image source={{ uri: profile.photoURL }} style={styles.compactPhotoImg} />
          ) : (
            <Text style={styles.compactPhotoPlaceholder}>🧑</Text>
          )}
        </View>
        <View style={styles.compactInfo}>
          <Text style={styles.compactName}>{profile.firstName}, {profile.age}</Text>
          <Text style={styles.compactCity}>📍 {profile.location?.city || 'Inconnu'}</Text>
          {distance !== undefined && (
            <Text style={styles.compactDist}>À {distance} km</Text>
          )}
          {showExtraInfo && profile.interests?.length > 0 && (
            <View style={styles.compactChips}>
              {profile.interests.slice(0, 2).map((i) => (
                <View key={i} style={styles.compactChip}>
                  <Text style={styles.compactChipText}>{i}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
        <View style={styles.compactActions}>
          <TouchableOpacity style={styles.passSmall} onPress={onPass}>
            <Text style={styles.passSmallText}>✕</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.likeSmall} onPress={onLike}>
            <Text style={styles.likeSmallText}>♥</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  }

  // Carte plein écran (DiscoverScreen)
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.97}
    >
      {/* Photo */}
      <View style={styles.photoArea}>
        {profile.photoURL ? (
          <Image source={{ uri: profile.photoURL }} style={styles.photo} resizeMode="cover" />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.photoPlaceholderText}>🧑</Text>
          </View>
        )}
        <View style={styles.gradient} />

        {/* Infos sur la photo */}
        <View style={styles.cardInfo}>
          <Text style={styles.cardName}>{profile.firstName}, {profile.age}</Text>
          <Text style={styles.cardSub}>
            📍 {profile.location?.city || 'Inconnu'}
            {distance !== undefined ? `  ·  À ${distance} km` : ''}
          </Text>

          {/* Centres d'intérêt (premium : tous, free : 2 max) */}
          {profile.interests?.length > 0 && (
            <View style={styles.tags}>
              {(showExtraInfo ? profile.interests : profile.interests.slice(0, 2)).map((tag) => (
                <View key={tag} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
              {!showExtraInfo && profile.interests.length > 2 && (
                <View style={[styles.tag, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
                  <Text style={styles.tagText}>+{profile.interests.length - 2} 👑</Text>
                </View>
              )}
            </View>
          )}

          {/* Bio courte (premium uniquement) */}
          {showExtraInfo && profile.bio ? (
            <Text style={styles.bioPreview} numberOfLines={2}>
              "{profile.bio}"
            </Text>
          ) : null}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // ── FULL CARD ──
  card: {
    width: CARD_WIDTH, height: CARD_WIDTH * 1.35,
    borderRadius: 28, overflow: 'hidden',
    ...shadow.soft, backgroundColor: colors.nude,
  },
  photoArea: { flex: 1, position: 'relative' },
  photo: { width: '100%', height: '100%' },
  photoPlaceholder: {
    flex: 1, backgroundColor: colors.blush,
    alignItems: 'center', justifyContent: 'center',
  },
  photoPlaceholderText: { fontSize: 80, opacity: 0.4 },
  gradient: {
    position: 'absolute', bottom: 0, left: 0, right: 0, height: '55%',
    backgroundColor: 'transparent',
    // Simulé avec une vue opaque — remplacer par LinearGradient pour prod
  },
  cardInfo: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: spacing.xl },
  cardName: {
    fontSize: 24, fontWeight: '700', color: colors.white,
    textShadowColor: 'rgba(0,0,0,0.4)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4,
  },
  cardSub: { ...typography.bodySm, color: 'rgba(255,255,255,0.8)', marginTop: 3 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: spacing.sm },
  tag: {
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: radius.full,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  tagText: { ...typography.caption, color: colors.white, fontWeight: '500' },
  bioPreview: {
    ...typography.bodySm, color: 'rgba(255,255,255,0.75)',
    marginTop: spacing.sm, fontStyle: 'italic', lineHeight: 18,
  },

  // ── COMPACT CARD ──
  compactCard: {
    flexDirection: 'row', backgroundColor: colors.white, borderRadius: radius.lg,
    padding: spacing.md, marginBottom: spacing.md, ...shadow.card,
    alignItems: 'center', gap: spacing.md,
  },
  compactPhoto: {
    width: 64, height: 64, borderRadius: 16,
    backgroundColor: colors.blush, overflow: 'hidden',
    alignItems: 'center', justifyContent: 'center',
  },
  compactPhotoImg: { width: '100%', height: '100%' },
  compactPhotoPlaceholder: { fontSize: 28 },
  compactInfo: { flex: 1 },
  compactName: { ...typography.h3, color: colors.textPrimary },
  compactCity: { ...typography.bodySm, color: colors.textSecondary, marginTop: 2 },
  compactDist: { ...typography.caption, color: colors.primary, marginTop: 2, fontWeight: '600' },
  compactChips: { flexDirection: 'row', gap: 6, marginTop: 6 },
  compactChip: {
    backgroundColor: colors.primaryGhost, borderRadius: radius.full,
    paddingHorizontal: 8, paddingVertical: 3,
  },
  compactChipText: { ...typography.caption, color: colors.primary, fontWeight: '500' },
  compactActions: { gap: 8 },
  passSmall: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.offWhite, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: colors.border,
  },
  passSmallText: { fontSize: 14, color: colors.textSecondary },
  likeSmall: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
    ...shadow.soft,
  },
  likeSmallText: { fontSize: 16, color: colors.white },
});
