// src/screens/shared/MatchRevealScreen.tsx

import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  Animated, Image, Dimensions,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../types';
import { isSelfieStillValid } from '../../services/like.service';
import { useAuth } from '../../hooks/useAuth';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius, shadow } from '../../theme/spacing';

type Nav = NativeStackNavigationProp<MainStackParamList>;
type RouteT = RouteProp<MainStackParamList, 'MatchReveal'>;

const { width } = Dimensions.get('window');

export const MatchRevealScreen = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<RouteT>();
  const { match, otherUser } = route.params;
  const { user } = useAuth();

  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const heartAnim = useRef(new Animated.Value(0)).current;

  const isUserA = match.userA === user?.uid;
  const mySelfie = isUserA ? match.selfieA : match.selfieB;
  const theirSelfie = isUserA ? match.selfieB : match.selfieA;
  const selfiesValid = match.selfiesRevealed &&
    match.selfieRevealExpiresAt &&
    isSelfieStillValid(match.selfieRevealExpiresAt);

  // Calcule le temps restant
  const getTimeRemaining = () => {
    if (!match.selfieRevealExpiresAt) return '';
    const diff = new Date(match.selfieRevealExpiresAt).getTime() - Date.now();
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    return `${h}h ${m}m`;
  };

  useEffect(() => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
      Animated.spring(heartAnim, { toValue: 1, tension: 80, friction: 5, useNativeDriver: true }),
    ]).start();
  }, []);

  const goToChat = () => {
    navigation.replace('Chat', { matchId: match.id, otherUser });
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Particules décoratives */}
      {['❤️', '✨', '💕', '🌸', '💫', '❤️', '✨'].map((p, i) => (
        <Text key={i} style={[styles.particle, { left: `${10 + i * 13}%` as any, top: `${5 + (i % 3) * 8}%` as any }]}>{p}</Text>
      ))}

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <Animated.Text style={[styles.matchTitle, { transform: [{ scale: scaleAnim }] }]}>
          C'est un Match ! 🎉
        </Animated.Text>
        <Text style={styles.matchSub}>
          Toi & {otherUser.firstName} vous vous êtes likés
        </Text>

        {/* Selfies révélés */}
        <View style={styles.selfiesRow}>
          <SelfieCircle uri={mySelfie} label="Toi" valid={!!selfiesValid} />
          <Animated.Text style={[styles.heartCenter, { transform: [{ scale: heartAnim }] }]}>❤️</Animated.Text>
          <SelfieCircle uri={theirSelfie} label={otherUser.firstName} valid={!!selfiesValid} />
        </View>

        {/* Timer éphémère */}
        {selfiesValid && (
          <View style={styles.timerBadge}>
            <Text style={styles.timerText}>⏳ Selfies révélés · Disparaissent dans {getTimeRemaining()}</Text>
          </View>
        )}

        {/* Cas : pas de selfies */}
        {!match.selfiesRevealed && (
          <View style={styles.noSelfieBox}>
            <Text style={styles.noSelfieTitle}>🫣 Selfie non révélé</Text>
            <Text style={styles.noSelfieHint}>
              {!mySelfie && !theirSelfie
                ? 'Aucun de vous n\'a envoyé de selfie cette fois.'
                : !theirSelfie
                ? `${otherUser.firstName} n'a pas envoyé de selfie. Le tien reste privé.`
                : 'Tu n\'as pas envoyé de selfie.'}
            </Text>
          </View>
        )}

        {/* Citation authenticité */}
        {selfiesValid && (
          <Text style={styles.quote}>
            "Vous avez tous les deux osé vous montrer{'\n'}tels que vous êtes 💫"
          </Text>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity style={styles.btnPrimary} onPress={goToChat}>
            <Text style={styles.btnPrimaryText}>💬 Envoyer un message</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnSecondary} onPress={() => navigation.navigate('MainTabs')}>
            <Text style={styles.btnSecondaryText}>Continuer à explorer</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </SafeAreaView>
  );
};

const SelfieCircle = ({ uri, label, valid }: { uri?: string; label: string; valid: boolean }) => (
  <View style={styles.selfieWrap}>
    <View style={styles.selfieCircle}>
      {uri && valid ? (
        <Image source={{ uri }} style={styles.selfieImg} />
      ) : (
        <View style={styles.selfiePlaceholder}>
          <Text style={styles.selfieEmoji}>{valid ? '🙂' : '🫣'}</Text>
        </View>
      )}
    </View>
    <Text style={styles.selfieLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#3D1520', overflow: 'hidden' },
  particle: { position: 'absolute', fontSize: 20, opacity: 0.3 },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxl, gap: spacing.lg },
  matchTitle: { fontSize: 34, fontWeight: '700', color: colors.white, textAlign: 'center' },
  matchSub: { ...typography.body, color: 'rgba(255,255,255,0.7)', textAlign: 'center' },
  selfiesRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xl, marginVertical: spacing.sm },
  selfieWrap: { alignItems: 'center', gap: spacing.sm },
  selfieCircle: { width: 110, height: 110, borderRadius: 55, borderWidth: 3, borderColor: 'rgba(255,255,255,0.5)', overflow: 'hidden', ...shadow.soft },
  selfieImg: { width: '100%', height: '100%' },
  selfiePlaceholder: { flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center' },
  selfieEmoji: { fontSize: 42 },
  selfieLabel: { ...typography.bodySm, color: 'rgba(255,255,255,0.7)', fontWeight: '600' },
  heartCenter: { fontSize: 32 },
  timerBadge: { backgroundColor: 'rgba(255,255,255,0.15)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)', borderRadius: radius.full, paddingHorizontal: spacing.xl, paddingVertical: spacing.sm },
  timerText: { ...typography.bodySm, color: 'rgba(255,255,255,0.85)', fontWeight: '500' },
  noSelfieBox: { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: radius.lg, padding: spacing.lg, alignItems: 'center', gap: spacing.sm, width: '100%' },
  noSelfieTitle: { ...typography.h3, color: colors.white },
  noSelfieHint: { ...typography.bodySm, color: 'rgba(255,255,255,0.6)', textAlign: 'center', lineHeight: 20 },
  quote: { ...typography.body, color: 'rgba(255,255,255,0.65)', textAlign: 'center', fontStyle: 'italic', lineHeight: 22 },
  actions: { width: '100%', gap: spacing.md },
  btnPrimary: { backgroundColor: colors.white, borderRadius: radius.full, height: 54, alignItems: 'center', justifyContent: 'center', ...shadow.card },
  btnPrimaryText: { ...typography.label, color: colors.primary },
  btnSecondary: { borderRadius: radius.full, height: 48, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.3)' },
  btnSecondaryText: { ...typography.body, color: 'rgba(255,255,255,0.7)' },
});
