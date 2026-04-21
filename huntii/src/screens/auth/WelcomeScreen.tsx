// src/screens/auth/WelcomeScreen.tsx

import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Animated,
  TouchableOpacity, SafeAreaView, Dimensions,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius, shadow } from '../../theme/spacing';

const { height } = Dimensions.get('window');
type Props = { navigation: NativeStackNavigationProp<AuthStackParamList, 'Welcome'> };

export const WelcomeScreen: React.FC<Props> = ({ navigation }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, tension: 60, friction: 10, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <View style={styles.circle1} />
        <View style={styles.circle2} />

        {/* Logo */}
        <Animated.View style={[styles.logoArea, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View style={styles.logoIcon}>
            <Text style={styles.logoEmoji}>🎯</Text>
          </View>
          <Text style={styles.appName}>HUNTII</Text>
          <Text style={styles.tagline}>L'authenticité avant tout</Text>
        </Animated.View>

        {/* Accroche */}
        <Animated.View style={[styles.copyArea, { opacity: fadeAnim }]}>
          <Text style={styles.headline}>"Rencontre quelqu'un de vrai,{'\n'}pas un filtre."</Text>
          <Text style={styles.subline}>Des selfies sans filtre. Des échanges sincères.{'\n'}Des connexions qui durent.</Text>
          <View style={styles.badges}>
            {['📸 Sans filtre', '⏳ Éphémère', '🔐 Privé'].map((b) => (
              <View key={b} style={styles.badge}>
                <Text style={styles.badgeText}>{b}</Text>
              </View>
            ))}
          </View>
        </Animated.View>

        {/* Boutons */}
        <Animated.View style={[styles.buttons, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <TouchableOpacity style={styles.btnPrimary} onPress={() => navigation.navigate('Register')} activeOpacity={0.85}>
            <Text style={styles.btnPrimaryText}>Commencer gratuitement</Text>
          </TouchableOpacity>
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>Déjà membre ?</Text>
            <View style={styles.dividerLine} />
          </View>
          <TouchableOpacity style={styles.btnSecondary} onPress={() => navigation.navigate('Login')} activeOpacity={0.85}>
            <Text style={styles.btnSecondaryText}>Se connecter</Text>
          </TouchableOpacity>
        </Animated.View>

        <Text style={styles.legal}>
          En continuant, tu acceptes nos <Text style={styles.legalLink}>CGU</Text> et notre <Text style={styles.legalLink}>Politique de confidentialité</Text>
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.gradientStart },
  container: { flex: 1, paddingHorizontal: spacing.xxl, justifyContent: 'space-between', paddingBottom: spacing.xxl },
  circle1: { position: 'absolute', top: -80, right: -60, width: 220, height: 220, borderRadius: 110, backgroundColor: colors.blush, opacity: 0.5 },
  circle2: { position: 'absolute', bottom: 100, left: -80, width: 180, height: 180, borderRadius: 90, backgroundColor: colors.peach, opacity: 0.4 },
  logoArea: { alignItems: 'center', marginTop: height * 0.08 },
  logoIcon: { width: 80, height: 80, borderRadius: 22, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', ...shadow.soft, marginBottom: spacing.md },
  logoEmoji: { fontSize: 36 },
  appName: { fontSize: 38, fontWeight: '700', color: colors.primary, letterSpacing: 3, marginBottom: 4 },
  tagline: { ...typography.bodySm, color: colors.textSecondary, letterSpacing: 1.5, textTransform: 'uppercase', marginTop: 4 },
  copyArea: { alignItems: 'center' },
  headline: { ...typography.h2, color: colors.textPrimary, textAlign: 'center', fontStyle: 'italic', marginBottom: spacing.md },
  subline: { ...typography.body, color: colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  badges: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg, flexWrap: 'wrap', justifyContent: 'center' },
  badge: { backgroundColor: colors.white, borderRadius: radius.full, paddingHorizontal: spacing.md, paddingVertical: 6, borderWidth: 1, borderColor: colors.border, ...shadow.card },
  badgeText: { ...typography.bodySm, color: colors.textSecondary, fontWeight: '500' },
  buttons: { gap: spacing.sm },
  btnPrimary: { backgroundColor: colors.primary, borderRadius: radius.full, height: 54, alignItems: 'center', justifyContent: 'center', ...shadow.button },
  btnPrimaryText: { ...typography.label, color: colors.white },
  divider: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginVertical: 2 },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { ...typography.caption, color: colors.textMuted },
  btnSecondary: { backgroundColor: colors.white, borderRadius: radius.full, height: 54, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: colors.primary },
  btnSecondaryText: { ...typography.label, color: colors.primary },
  legal: { ...typography.caption, color: colors.textMuted, textAlign: 'center', marginTop: spacing.sm },
  legalLink: { color: colors.primary, textDecorationLine: 'underline' },
});
