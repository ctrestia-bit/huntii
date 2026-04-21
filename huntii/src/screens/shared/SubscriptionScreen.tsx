// src/screens/shared/SubscriptionScreen.tsx

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useProfile } from '../../hooks/useProfile';
import { useAuth } from '../../hooks/useAuth';
import { activateSubscription } from '../../services/subscription.service';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius, shadow } from '../../theme/spacing';

const PLANS = [
  {
    tier: 'free' as const,
    name: 'Gratuit',
    price: '0 €',
    period: '',
    emoji: '🆓',
    color: colors.textSecondary,
    bgColor: colors.offWhite,
    borderColor: colors.border,
    features: [
      '✓ Créer son profil',
      '✓ 10 profils par jour',
      '✓ Messagerie illimitée après match',
      '✗ Révélations de selfies',
      '✗ Voir qui a consulté ton profil',
      '✗ Boost de visibilité',
      '✗ Infos complètes des profils',
    ],
    cta: 'Ton offre actuelle',
    popular: false,
  },
  {
    tier: 'premium' as const,
    name: 'Premium',
    price: '9,99 €',
    period: '/ mois',
    emoji: '⭐',
    color: colors.primary,
    bgColor: colors.primaryGhost,
    borderColor: colors.primary,
    features: [
      '✓ Profils illimités',
      '✓ 6 révélations de selfie / semaine',
      '✓ Voir qui a consulté ton profil',
      '✓ Boost de visibilité (30 min/semaine)',
      '✓ Infos complètes (centres d\'intérêt…)',
      '✓ Profil semi-visible dans les likes',
      '✓ Messagerie illimitée',
    ],
    cta: 'Choisir Premium',
    popular: true,
  },
  {
    tier: 'premium_plus' as const,
    name: 'Premium+',
    price: '14,99 €',
    period: '/ mois',
    emoji: '👑',
    color: '#B8860B',
    bgColor: '#FFFDF0',
    borderColor: '#DAA520',
    features: [
      '✓ Tout Premium inclus',
      '✓ Révélations illimitées 🔥',
      '✓ Boost de visibilité illimité',
      '✓ Priorité dans les résultats',
      '✓ Badge Premium+ visible',
      '✓ Support prioritaire',
    ],
    cta: 'Choisir Premium+',
    popular: false,
  },
];

export const SubscriptionScreen = () => {
  const navigation = useNavigation();
  const { user } = useAuth();
  const { profile } = useProfile();
  const [loading, setLoading] = useState<string | null>(null);

  const currentTier = profile?.subscription?.tier || 'free';

  const handleSubscribe = async (tier: 'premium' | 'premium_plus') => {
    // Dans une vraie app : intégrer Stripe / RevenueCat ici
    // Pour le MVP, on active directement
    Alert.alert(
      'Activer l\'abonnement',
      `Activer ${tier === 'premium' ? 'Premium (9,99 €/mois)' : 'Premium+ (14,99 €/mois)'} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          onPress: async () => {
            if (!user) return;
            setLoading(tier);
            try {
              await activateSubscription(user.uid, tier);
              Alert.alert('Abonnement activé ! 🎉', 'Profite de toutes les fonctionnalités HUNTII.', [
                { text: 'Super !', onPress: () => navigation.goBack() },
              ]);
            } finally {
              setLoading(null);
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.closeBtn}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Choisir un plan</Text>
        <View style={{ width: 32 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.headline}>Révèle ta vraie personnalité 💫</Text>
        <Text style={styles.subline}>
          Plus tu t'engages dans l'authenticité, plus tu rencontres des gens vrais.
        </Text>

        {PLANS.map((plan) => {
          const isCurrent = currentTier === plan.tier;
          return (
            <View
              key={plan.tier}
              style={[
                styles.planCard,
                { borderColor: plan.borderColor, backgroundColor: plan.bgColor },
                plan.popular && styles.planCardPopular,
              ]}
            >
              {plan.popular && (
                <View style={styles.popularBadge}>
                  <Text style={styles.popularText}>⭐ Le plus populaire</Text>
                </View>
              )}

              <View style={styles.planHeader}>
                <Text style={styles.planEmoji}>{plan.emoji}</Text>
                <View style={styles.planNameWrap}>
                  <Text style={[styles.planName, { color: plan.color }]}>{plan.name}</Text>
                  <View style={styles.priceRow}>
                    <Text style={[styles.price, { color: plan.color }]}>{plan.price}</Text>
                    <Text style={styles.period}>{plan.period}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.features}>
                {plan.features.map((f, i) => (
                  <Text key={i} style={[styles.feature, f.startsWith('✗') && styles.featureOff]}>
                    {f}
                  </Text>
                ))}
              </View>

              {plan.tier === 'free' ? (
                <View style={[styles.ctaBtn, styles.ctaBtnDisabled]}>
                  <Text style={styles.ctaBtnTextDisabled}>
                    {isCurrent ? '✓ Plan actuel' : plan.cta}
                  </Text>
                </View>
              ) : (
                <TouchableOpacity
                  style={[styles.ctaBtn, isCurrent && styles.ctaBtnCurrent, { backgroundColor: plan.color }]}
                  onPress={() => !isCurrent && handleSubscribe(plan.tier)}
                  disabled={isCurrent || loading === plan.tier}
                >
                  <Text style={styles.ctaBtnText}>
                    {loading === plan.tier ? 'Activation…' : isCurrent ? '✓ Plan actuel' : plan.cta}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}

        <Text style={styles.legal}>
          Les abonnements se renouvellent automatiquement. Tu peux annuler à tout moment dans les paramètres.{'\n'}
          Conformément au RGPD, tes données de paiement sont gérées par notre prestataire sécurisé.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.lg, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border },
  closeBtn: { fontSize: 18, color: colors.textSecondary, padding: spacing.xs },
  headerTitle: { ...typography.h3, color: colors.textPrimary },
  scroll: { padding: spacing.xl, paddingBottom: 60, gap: spacing.lg },
  headline: { ...typography.h1, color: colors.textPrimary, textAlign: 'center' },
  subline: { ...typography.body, color: colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  planCard: { borderRadius: radius.xl, borderWidth: 2, padding: spacing.xl, ...shadow.card },
  planCardPopular: { ...shadow.soft },
  popularBadge: { backgroundColor: colors.primary, borderRadius: radius.full, alignSelf: 'flex-start', paddingHorizontal: spacing.md, paddingVertical: 5, marginBottom: spacing.md },
  popularText: { ...typography.caption, color: colors.white, fontWeight: '700' },
  planHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.lg },
  planEmoji: { fontSize: 36 },
  planNameWrap: { flex: 1 },
  planName: { ...typography.h2 },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: 2 },
  price: { fontSize: 24, fontWeight: '700' },
  period: { ...typography.bodySm, color: colors.textMuted },
  features: { gap: spacing.sm, marginBottom: spacing.xl },
  feature: { ...typography.body, color: colors.textPrimary, lineHeight: 22 },
  featureOff: { color: colors.textMuted },
  ctaBtn: { borderRadius: radius.full, height: 50, alignItems: 'center', justifyContent: 'center' },
  ctaBtnDisabled: { backgroundColor: colors.offWhite, borderWidth: 1, borderColor: colors.border },
  ctaBtnCurrent: { opacity: 0.7 },
  ctaBtnText: { ...typography.label, color: colors.white },
  ctaBtnTextDisabled: { ...typography.label, color: colors.textMuted },
  legal: { ...typography.caption, color: colors.textMuted, textAlign: 'center', lineHeight: 18 },
});
