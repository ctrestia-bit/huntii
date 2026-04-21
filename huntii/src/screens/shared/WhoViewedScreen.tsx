// src/screens/shared/WhoViewedScreen.tsx

import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, FlatList,
  TouchableOpacity, Image, ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList, UserProfile } from '../../types';
import { getWhoViewedMe } from '../../services/subscription.service';
import { getUserProfile } from '../../services/user.service';
import { useAuth } from '../../hooks/useAuth';
import { useProfile } from '../../hooks/useProfile';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius, shadow } from '../../theme/spacing';

type Nav = NativeStackNavigationProp<MainStackParamList>;

export const WhoViewedScreen = () => {
  const navigation = useNavigation<Nav>();
  const { user } = useAuth();
  const { profile } = useProfile();
  const [viewers, setViewers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  const tier = profile?.subscription?.tier || 'free';

  useEffect(() => {
    if (!user || tier === 'free') { setLoading(false); return; }
    (async () => {
      const uids = await getWhoViewedMe(user.uid);
      const profiles = await Promise.all(uids.map((uid) => getUserProfile(uid)));
      setViewers(profiles.filter(Boolean) as UserProfile[]);
      setLoading(false);
    })();
  }, [user?.uid]);

  if (tier === 'free') {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.back}>← Retour</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Qui a vu mon profil</Text>
          <View style={{ width: 60 }} />
        </View>
        <View style={styles.locked}>
          <Text style={styles.lockEmoji}>👀</Text>
          <Text style={styles.lockTitle}>Fonctionnalité Premium</Text>
          <Text style={styles.lockSub}>
            Découvre qui a consulté ton profil.{'\n'}
            Disponible avec HUNTII Premium.
          </Text>
          <TouchableOpacity style={styles.upgradeBtn} onPress={() => navigation.navigate('Subscription')}>
            <Text style={styles.upgradeBtnText}>Découvrir Premium →</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Qui a vu mon profil</Text>
        <View style={{ width: 60 }} />
      </View>

      {loading ? (
        <View style={styles.centered}><ActivityIndicator color={colors.primary} size="large" /></View>
      ) : (
        <FlatList
          data={viewers}
          keyExtractor={(v) => v.uid}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <View style={styles.viewerRow}>
              <View style={styles.viewerAvatar}>
                {item.photoURL
                  ? <Image source={{ uri: item.photoURL }} style={styles.viewerAvatarImg} />
                  : <Text style={styles.viewerAvatarEmoji}>🧑</Text>}
              </View>
              <View style={styles.viewerInfo}>
                <Text style={styles.viewerName}>{item.firstName}, {item.age}</Text>
                <Text style={styles.viewerCity}>📍 {item.location?.city || '—'}</Text>
              </View>
              <TouchableOpacity
                style={styles.viewerLikeBtn}
                onPress={() => navigation.navigate('Selfie', { toUid: item.uid })}
              >
                <Text style={styles.viewerLikeIcon}>♥</Text>
              </TouchableOpacity>
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>👀</Text>
              <Text style={styles.emptyText}>Personne n'a encore consulté ton profil. Continue à être toi-même !</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border },
  back: { ...typography.body, color: colors.textSecondary },
  title: { ...typography.h3, color: colors.textPrimary },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  locked: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxxl, gap: spacing.lg },
  lockEmoji: { fontSize: 64 },
  lockTitle: { ...typography.h2, color: colors.textPrimary, textAlign: 'center' },
  lockSub: { ...typography.body, color: colors.textSecondary, textAlign: 'center', lineHeight: 22 },
  upgradeBtn: { backgroundColor: colors.primary, borderRadius: radius.full, paddingHorizontal: spacing.xxl, paddingVertical: spacing.md, ...shadow.button },
  upgradeBtnText: { ...typography.label, color: colors.white },
  list: { padding: spacing.xl },
  viewerRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderLight, gap: spacing.md },
  viewerAvatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.blush, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  viewerAvatarImg: { width: '100%', height: '100%' },
  viewerAvatarEmoji: { fontSize: 24 },
  viewerInfo: { flex: 1 },
  viewerName: { ...typography.bodyLg, fontWeight: '600', color: colors.textPrimary },
  viewerCity: { ...typography.bodySm, color: colors.textSecondary, marginTop: 2 },
  viewerLikeBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', ...shadow.soft },
  viewerLikeIcon: { fontSize: 18, color: colors.white },
  empty: { paddingTop: 80, alignItems: 'center', gap: spacing.lg, paddingHorizontal: spacing.xl },
  emptyEmoji: { fontSize: 48 },
  emptyText: { ...typography.body, color: colors.textMuted, textAlign: 'center', lineHeight: 22 },
});
