// src/screens/main/SettingsScreen.tsx

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, Switch, Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../types';
import { useProfile } from '../../hooks/useProfile';
import { useAuth } from '../../hooks/useAuth';
import { logout, changeEmail, changePassword } from '../../services/auth.service';
import { deleteUserData, requestDataExport } from '../../services/moderation.service';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius, shadow } from '../../theme/spacing';

type Nav = NativeStackNavigationProp<MainStackParamList>;

export const SettingsScreen = () => {
  const navigation = useNavigation<Nav>();
  const { user } = useAuth();
  const { profile, updateProfile } = useProfile();
  const [showMe, setShowMe] = useState(profile?.settings?.showMe ?? true);
  const [notifMatch, setNotifMatch] = useState(profile?.settings?.notifications?.newMatch ?? true);
  const [notifMsg, setNotifMsg] = useState(profile?.settings?.notifications?.newMessage ?? true);
  const [notifLike, setNotifLike] = useState(profile?.settings?.notifications?.newLike ?? true);

  const handleLogout = () => {
    Alert.alert('Déconnexion', 'Tu veux vraiment te déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Déconnexion', style: 'destructive', onPress: logout },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Supprimer mon compte',
      'Cette action est irréversible. Toutes tes données seront effacées.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer définitivement',
          style: 'destructive',
          onPress: async () => {
            if (user) await deleteUserData(user.uid);
            await logout();
          },
        },
      ]
    );
  };

  const handleDataExport = () => {
    Alert.alert(
      'Exporter mes données (RGPD)',
      'Tu recevras une archive de toutes tes données par email sous 72h.',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Demander l\'export', onPress: async () => {
          if (user) await requestDataExport(user.uid);
          Alert.alert('Demande envoyée ✓', 'Tu recevras ton archive par email.');
        }},
      ]
    );
  };

  const toggleShowMe = async (val: boolean) => {
    setShowMe(val);
    await updateProfile({ settings: { ...(profile?.settings as any), showMe: val } });
  };

  const tier = profile?.subscription?.tier || 'free';

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Paramètres</Text>

        {/* Abonnement */}
        <TouchableOpacity style={styles.premiumBanner} onPress={() => navigation.navigate('Subscription')}>
          <Text style={styles.premiumEmoji}>{tier === 'free' ? '🆓' : '👑'}</Text>
          <View style={styles.premiumInfo}>
            <Text style={styles.premiumTitle}>
              {tier === 'free' ? 'Passer à Premium' : tier === 'premium' ? 'HUNTII Premium ⭐' : 'HUNTII Premium+ 👑'}
            </Text>
            <Text style={styles.premiumSub}>
              {tier === 'free' ? 'Révélations illimitées, boost de visibilité…' : 'Gérer mon abonnement'}
            </Text>
          </View>
          <Text style={styles.premiumArrow}>›</Text>
        </TouchableOpacity>

        <Section label="Mon compte">
          <Row icon="✉️" label="Email" hint={user?.email || ''} onPress={() => {}} />
          <Row icon="🔑" label="Changer de mot de passe" onPress={() => {
            Alert.prompt('Nouveau mot de passe', 'Min. 8 caractères', async (pwd) => {
              if (pwd && pwd.length >= 8) { await changePassword(pwd); Alert.alert('Mot de passe modifié ✓'); }
            }, 'secure-text');
          }} />
        </Section>

        <Section label="Découverte">
          <RowSwitch icon="👁️" label="Visible sur HUNTII" hint="Ton profil apparaît dans les recherches" value={showMe} onChange={toggleShowMe} />
          <Row icon="🔍" label="Mes filtres de recherche" onPress={() => navigation.navigate('Search')} />
        </Section>

        <Section label="Notifications">
          <RowSwitch icon="💞" label="Nouveaux matchs" value={notifMatch} onChange={async (v) => {
            setNotifMatch(v);
            await updateProfile({ settings: { ...(profile?.settings as any), notifications: { ...(profile?.settings?.notifications as any), newMatch: v } } });
          }} />
          <RowSwitch icon="💬" label="Nouveaux messages" value={notifMsg} onChange={async (v) => {
            setNotifMsg(v);
            await updateProfile({ settings: { ...(profile?.settings as any), notifications: { ...(profile?.settings?.notifications as any), newMessage: v } } });
          }} />
          <RowSwitch icon="💘" label="Quelqu'un t'a liké" value={notifLike} onChange={async (v) => {
            setNotifLike(v);
            await updateProfile({ settings: { ...(profile?.settings as any), notifications: { ...(profile?.settings?.notifications as any), newLike: v } } });
          }} />
        </Section>

        <Section label="Confidentialité & RGPD">
          <Row icon="📦" label="Exporter mes données" hint="Conforme RGPD" onPress={handleDataExport} />
          <Row icon="📜" label="Politique de confidentialité" onPress={() => {}} />
          <Row icon="📋" label="Conditions d'utilisation" onPress={() => {}} />
        </Section>

        <Section label="Danger zone">
          <TouchableOpacity style={styles.logoutRow} onPress={handleLogout}>
            <Text style={styles.logoutIcon}>🚪</Text>
            <Text style={styles.logoutText}>Se déconnecter</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteRow} onPress={handleDeleteAccount}>
            <Text style={styles.deleteIcon}>🗑️</Text>
            <Text style={styles.deleteText}>Supprimer mon compte</Text>
          </TouchableOpacity>
        </Section>

        <Text style={styles.version}>HUNTII v1.0.0 · Fait avec ❤️</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const Section = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <View style={styles.section}>
    <Text style={styles.sectionLabel}>{label}</Text>
    <View style={styles.sectionCard}>{children}</View>
  </View>
);

const Row = ({ icon, label, hint, onPress }: { icon: string; label: string; hint?: string; onPress: () => void }) => (
  <TouchableOpacity style={styles.row} onPress={onPress} activeOpacity={0.7}>
    <Text style={styles.rowIcon}>{icon}</Text>
    <View style={styles.rowInfo}>
      <Text style={styles.rowLabel}>{label}</Text>
      {hint && <Text style={styles.rowHint}>{hint}</Text>}
    </View>
    <Text style={styles.rowArrow}>›</Text>
  </TouchableOpacity>
);

const RowSwitch = ({ icon, label, hint, value, onChange }: {
  icon: string; label: string; hint?: string; value: boolean; onChange: (v: boolean) => void;
}) => (
  <View style={styles.row}>
    <Text style={styles.rowIcon}>{icon}</Text>
    <View style={styles.rowInfo}>
      <Text style={styles.rowLabel}>{label}</Text>
      {hint && <Text style={styles.rowHint}>{hint}</Text>}
    </View>
    <Switch value={value} onValueChange={onChange} trackColor={{ true: colors.primary, false: colors.border }} thumbColor={colors.white} />
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.xl, paddingBottom: 60 },
  pageTitle: { ...typography.h1, color: colors.textPrimary, marginBottom: spacing.xl },
  premiumBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.primaryGhost, borderRadius: radius.xl, padding: spacing.lg, marginBottom: spacing.xxl, borderWidth: 1, borderColor: colors.primaryLight, ...shadow.soft, gap: spacing.md },
  premiumEmoji: { fontSize: 30 },
  premiumInfo: { flex: 1 },
  premiumTitle: { ...typography.bodyLg, fontWeight: '700', color: colors.primary },
  premiumSub: { ...typography.bodySm, color: colors.textSecondary, marginTop: 2 },
  premiumArrow: { fontSize: 20, color: colors.primary },
  section: { marginBottom: spacing.xl },
  sectionLabel: { ...typography.caption, fontWeight: '700', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: spacing.sm, paddingLeft: spacing.xs },
  sectionCard: { backgroundColor: colors.white, borderRadius: radius.xl, overflow: 'hidden', ...shadow.card },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderLight, gap: spacing.md },
  rowIcon: { fontSize: 20, width: 28, textAlign: 'center' },
  rowInfo: { flex: 1 },
  rowLabel: { ...typography.bodyLg, color: colors.textPrimary },
  rowHint: { ...typography.bodySm, color: colors.textMuted, marginTop: 2 },
  rowArrow: { fontSize: 18, color: colors.textMuted },
  logoutRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderLight, gap: spacing.md },
  logoutIcon: { fontSize: 20, width: 28, textAlign: 'center' },
  logoutText: { ...typography.bodyLg, color: colors.textSecondary },
  deleteRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: spacing.md },
  deleteIcon: { fontSize: 20, width: 28, textAlign: 'center' },
  deleteText: { ...typography.bodyLg, color: colors.error },
  version: { ...typography.caption, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl },
});
