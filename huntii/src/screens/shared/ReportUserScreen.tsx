// src/screens/shared/ReportUserScreen.tsx

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  TextInput, Alert, ScrollView, ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { MainStackParamList, ReportReason } from '../../types';
import { reportUser, blockUser } from '../../services/moderation.service';
import { useAuth } from '../../hooks/useAuth';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius, shadow } from '../../theme/spacing';

type RouteT = RouteProp<MainStackParamList, 'ReportUser'>;

const REASONS: { value: ReportReason; label: string; emoji: string }[] = [
  { value: 'nudity', label: 'Nudité / contenu inapproprié', emoji: '🔞' },
  { value: 'harassment', label: 'Harcèlement', emoji: '⚠️' },
  { value: 'fake_profile', label: 'Faux profil / usurpation', emoji: '🎭' },
  { value: 'spam', label: 'Spam', emoji: '📵' },
  { value: 'other', label: 'Autre', emoji: '🚩' },
];

export const ReportUserScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<RouteT>();
  const { reportedUid, reportedName } = route.params;
  const { user } = useAuth();

  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [alsoBlock, setAlsoBlock] = useState(true);

  const handleReport = async () => {
    if (!reason || !user) return;
    setLoading(true);
    try {
      const { autoSuspended } = await reportUser(user.uid, reportedUid, reason, details);
      if (alsoBlock) await blockUser(user.uid, reportedUid);

      Alert.alert(
        'Signalement envoyé ✓',
        autoSuspended
          ? `Ce profil a été automatiquement suspendu suite à plusieurs signalements.${alsoBlock ? '\nTu as aussi bloqué cet utilisateur.' : ''}`
          : `Notre équipe va examiner ce profil.${alsoBlock ? '\nTu as aussi bloqué cet utilisateur.' : ''}`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.cancel}>Annuler</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Signaler</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.target}>Signaler {reportedName}</Text>
        <Text style={styles.subtitle}>
          Aide-nous à maintenir HUNTII sûr et bienveillant.{'\n'}
          Ton signalement est anonyme.
        </Text>

        <Text style={styles.sectionLabel}>Motif du signalement</Text>
        {REASONS.map((r) => (
          <TouchableOpacity
            key={r.value}
            style={[styles.reasonRow, reason === r.value && styles.reasonRowSelected]}
            onPress={() => setReason(r.value)}
          >
            <Text style={styles.reasonEmoji}>{r.emoji}</Text>
            <Text style={[styles.reasonLabel, reason === r.value && styles.reasonLabelSelected]}>
              {r.label}
            </Text>
            {reason === r.value && <Text style={styles.check}>✓</Text>}
          </TouchableOpacity>
        ))}

        <Text style={[styles.sectionLabel, { marginTop: spacing.xxl }]}>Détails (optionnel)</Text>
        <TextInput
          style={styles.detailsInput}
          placeholder="Décris ce qui s'est passé…"
          placeholderTextColor={colors.textMuted}
          value={details}
          onChangeText={setDetails}
          multiline
          numberOfLines={4}
          maxLength={500}
        />

        {/* Bloquer aussi */}
        <TouchableOpacity style={styles.blockRow} onPress={() => setAlsoBlock(!alsoBlock)}>
          <View style={[styles.checkbox, alsoBlock && styles.checkboxChecked]}>
            {alsoBlock && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.blockLabel}>Bloquer aussi cet utilisateur</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.submitBtn, !reason && styles.submitBtnDisabled]}
          onPress={handleReport}
          disabled={!reason || loading}
        >
          {loading
            ? <ActivityIndicator color={colors.white} />
            : <Text style={styles.submitBtnText}>Envoyer le signalement</Text>}
        </TouchableOpacity>

        <Text style={styles.note}>
          Au bout de 3 signalements, un compte est automatiquement suspendu en attente de vérification.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border },
  cancel: { ...typography.body, color: colors.textSecondary },
  title: { ...typography.h3, color: colors.textPrimary },
  scroll: { padding: spacing.xl, paddingBottom: 60 },
  target: { ...typography.h2, color: colors.textPrimary, marginBottom: spacing.sm },
  subtitle: { ...typography.body, color: colors.textSecondary, lineHeight: 22, marginBottom: spacing.xxl },
  sectionLabel: { ...typography.bodySm, fontWeight: '700', color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.md },
  reasonRow: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1.5, borderColor: colors.border, marginBottom: spacing.md, gap: spacing.md, backgroundColor: colors.white },
  reasonRowSelected: { borderColor: colors.primary, backgroundColor: colors.primaryGhost },
  reasonEmoji: { fontSize: 22, width: 30, textAlign: 'center' },
  reasonLabel: { flex: 1, ...typography.bodyLg, color: colors.textPrimary },
  reasonLabelSelected: { color: colors.primary, fontWeight: '600' },
  check: { fontSize: 16, color: colors.primary, fontWeight: '700' },
  detailsInput: { backgroundColor: colors.offWhite, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, padding: spacing.lg, ...typography.body, color: colors.textPrimary, textAlignVertical: 'top', minHeight: 100 },
  blockRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.xl },
  checkbox: { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: colors.border, alignItems: 'center', justifyContent: 'center' },
  checkboxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkmark: { color: colors.white, fontSize: 12, fontWeight: '700' },
  blockLabel: { ...typography.bodyLg, color: colors.textPrimary },
  submitBtn: { backgroundColor: colors.error, borderRadius: radius.full, height: 54, alignItems: 'center', justifyContent: 'center', marginTop: spacing.xxl, ...shadow.button },
  submitBtnDisabled: { opacity: 0.4 },
  submitBtnText: { ...typography.label, color: colors.white },
  note: { ...typography.caption, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl, lineHeight: 18 },
});
