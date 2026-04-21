// src/screens/main/DiscoverScreen.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  Animated, PanResponder, Dimensions, ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList, UserProfile } from '../../types';
import { useAuth } from '../../hooks/useAuth';
import { useProfile } from '../../hooks/useProfile';
import { getDiscoveryProfiles } from '../../services/user.service';
import { getSeenUids, sendLike, skipProfile } from '../../services/like.service';
import { canViewProfile, incrementProfileViewCount, recordProfileView } from '../../services/subscription.service';
import { getCurrentLocation } from '../../utils/geolocation';
import { ProfileCard } from '../../components/profile/ProfileCard';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius, shadow } from '../../theme/spacing';

const { width, height } = Dimensions.get('window');
const SWIPE_THRESHOLD = width * 0.28;

type Nav = NativeStackNavigationProp<MainStackParamList>;

export const DiscoverScreen = () => {
  const navigation = useNavigation<Nav>();
  const { user } = useAuth();
  const { profile } = useProfile();
  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [limitReached, setLimitReached] = useState(false);
  const [likeOverlay, setLikeOverlay] = useState<'like' | 'pass' | null>(null);

  // Animation du swipe
  const position = useRef(new Animated.ValueXY()).current;

  useEffect(() => { loadProfiles(); }, []);

  const loadProfiles = async () => {
    if (!user || !profile) return;
    setLoading(true);
    try {
      const seenUids = await getSeenUids(user.uid);
      const coords = await getCurrentLocation();
      const results = await getDiscoveryProfiles(
        user.uid,
        profile.settings?.genderFilter || profile.genderPreference || 'all',
        seenUids,
        coords?.latitude, coords?.longitude,
        20
      );
      setProfiles(results);
    } finally {
      setLoading(false);
    }
  };

  const currentProfile = profiles[currentIndex];
  const nextProfile = profiles[currentIndex + 1];

  // PanResponder pour le swipe tactile
  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderMove: (_, g) => {
      position.setValue({ x: g.dx, y: g.dy });
      if (g.dx > 40) setLikeOverlay('like');
      else if (g.dx < -40) setLikeOverlay('pass');
      else setLikeOverlay(null);
    },
    onPanResponderRelease: (_, g) => {
      setLikeOverlay(null);
      if (g.dx > SWIPE_THRESHOLD) handleSwipe('like');
      else if (g.dx < -SWIPE_THRESHOLD) handleSwipe('pass');
      else Animated.spring(position, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
    },
  });

  const handleSwipe = async (direction: 'like' | 'pass') => {
    if (!user || !currentProfile) return;

    // Vérifie la limite free
    const canView = await canViewProfile(user.uid);
    if (!canView) { setLimitReached(true); return; }

    const swipeOut = { x: direction === 'like' ? width * 1.5 : -width * 1.5, y: 0 };

    Animated.timing(position, {
      toValue: swipeOut,
      duration: 280,
      useNativeDriver: false,
    }).start(async () => {
      position.setValue({ x: 0, y: 0 });
      setCurrentIndex((prev) => prev + 1);
      await incrementProfileViewCount(user.uid);

      if (direction === 'like') {
        // Si on like → propose le selfie authentique
        navigation.navigate('Selfie', { toUid: currentProfile.uid });
      } else {
        await skipProfile(user.uid, currentProfile.uid);
      }
    });
  };

  const rotate = position.x.interpolate({
    inputRange: [-width / 2, 0, width / 2],
    outputRange: ['-8deg', '0deg', '8deg'],
    extrapolate: 'clamp',
  });

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </SafeAreaView>
    );
  }

  if (limitReached) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>👑</Text>
          <Text style={styles.emptyTitle}>Limite atteinte</Text>
          <Text style={styles.emptySub}>Tu as consulté 10 profils aujourd'hui.{'\n'}Passe à Premium pour continuer !</Text>
          <TouchableOpacity style={styles.upgradeBtn} onPress={() => navigation.navigate('Subscription')}>
            <Text style={styles.upgradeBtnText}>Découvrir Premium</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!currentProfile) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🌸</Text>
          <Text style={styles.emptyTitle}>C'est tout pour aujourd'hui !</Text>
          <Text style={styles.emptySub}>Reviens demain pour de nouveaux profils,{'\n'}ou élargis ta zone de recherche.</Text>
          <TouchableOpacity style={styles.upgradeBtn} onPress={() => navigation.navigate('Search')}>
            <Text style={styles.upgradeBtnText}>Modifier ma recherche</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>huntii</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => navigation.navigate('Notifications')}>
            <Text style={styles.headerBtnIcon}>🔔</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn} onPress={() => navigation.navigate('Search')}>
            <Text style={styles.headerBtnIcon}>🔍</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Compteur free */}
      {profile?.subscription?.tier === 'free' && (
        <View style={styles.limitBanner}>
          <Text style={styles.limitText}>
            {10 - (profile.subscription.dailyProfileViews || 0)} profils restants aujourd'hui
          </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Subscription')}>
            <Text style={styles.limitUpgrade}>👑 Illimité</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Cartes */}
      <View style={styles.cardStack}>
        {/* Carte suivante (fond) */}
        {nextProfile && (
          <View style={[styles.cardWrap, styles.cardBack]}>
            <ProfileCard
              profile={nextProfile}
              viewerTier={profile?.subscription?.tier || 'free'}
              onLike={() => {}}
              onPass={() => {}}
            />
          </View>
        )}

        {/* Carte courante (devant) */}
        <Animated.View
          style={[styles.cardWrap, { transform: [{ translateX: position.x }, { translateY: position.y }, { rotate }] }]}
          {...panResponder.panHandlers}
        >
          {/* Overlay LIKE */}
          {likeOverlay === 'like' && (
            <View style={[styles.swipeOverlay, styles.likeOverlay]}>
              <Text style={styles.overlayText}>💘 LIKE</Text>
            </View>
          )}
          {/* Overlay PASS */}
          {likeOverlay === 'pass' && (
            <View style={[styles.swipeOverlay, styles.passOverlay]}>
              <Text style={styles.overlayText}>PASS ✕</Text>
            </View>
          )}

          <ProfileCard
            profile={currentProfile}
            distance={(currentProfile as any)._distance}
            viewerTier={profile?.subscription?.tier || 'free'}
            onLike={() => handleSwipe('like')}
            onPass={() => handleSwipe('pass')}
          />
        </Animated.View>
      </View>

      {/* Boutons */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.passBtn} onPress={() => handleSwipe('pass')} activeOpacity={0.8}>
          <Text style={styles.passBtnText}>✕</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.likeBtn} onPress={() => handleSwipe('like')} activeOpacity={0.8}>
          <Text style={styles.likeBtnText}>♥</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.xl, paddingVertical: spacing.md },
  logo: { fontSize: 22, fontWeight: '700', color: colors.primary, fontStyle: 'italic' },
  headerActions: { flexDirection: 'row', gap: spacing.sm },
  headerBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  headerBtnIcon: { fontSize: 18 },
  limitBanner: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.primaryGhost, marginHorizontal: spacing.xl, borderRadius: radius.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, marginBottom: spacing.sm },
  limitText: { ...typography.caption, color: colors.primary },
  limitUpgrade: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  cardStack: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  cardWrap: { position: 'absolute' },
  cardBack: { transform: [{ scale: 0.95 }], opacity: 0.85 },
  swipeOverlay: { position: 'absolute', top: 40, zIndex: 10, paddingHorizontal: spacing.xl, paddingVertical: spacing.sm, borderRadius: radius.md, borderWidth: 3 },
  likeOverlay: { left: 20, borderColor: colors.primary, backgroundColor: colors.primaryGhost },
  passOverlay: { right: 20, borderColor: colors.textSecondary, backgroundColor: 'rgba(0,0,0,0.05)' },
  overlayText: { fontSize: 22, fontWeight: '800', letterSpacing: 1 },
  actions: { flexDirection: 'row', justifyContent: 'center', gap: spacing.xxl, paddingVertical: spacing.xl },
  passBtn: { width: 58, height: 58, borderRadius: 29, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', ...shadow.card, borderWidth: 1.5, borderColor: colors.border },
  passBtnText: { fontSize: 22, color: colors.textSecondary },
  likeBtn: { width: 70, height: 70, borderRadius: 35, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', ...shadow.button },
  likeBtnText: { fontSize: 28, color: colors.white },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxxl, gap: spacing.lg },
  emptyEmoji: { fontSize: 64 },
  emptyTitle: { ...typography.h2, color: colors.textPrimary, textAlign: 'center' },
  emptySub: { ...typography.body, color: colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  upgradeBtn: { backgroundColor: colors.primary, borderRadius: radius.full, paddingHorizontal: spacing.xxl, paddingVertical: spacing.md, ...shadow.button },
  upgradeBtnText: { ...typography.label, color: colors.white },
});
