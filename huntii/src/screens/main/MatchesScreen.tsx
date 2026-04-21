// src/screens/main/MatchesScreen.tsx

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, FlatList,
  TouchableOpacity, Image, ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList, Match, UserProfile } from '../../types';
import { useMatches } from '../../hooks/useMatches';
import { useAuth } from '../../hooks/useAuth';
import { getUserProfile } from '../../services/user.service';
import { markMatchAsRead } from '../../services/match.service';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius, shadow } from '../../theme/spacing';

type Nav = NativeStackNavigationProp<MainStackParamList>;

export const MatchesScreen = () => {
  const navigation = useNavigation<Nav>();
  const { user } = useAuth();
  const { matches, loading } = useMatches();
  const [otherUsers, setOtherUsers] = useState<Record<string, UserProfile>>({});

  useEffect(() => {
    if (!user || matches.length === 0) return;
    matches.forEach(async (m) => {
      const otherUid = m.users.find((u) => u !== user.uid);
      if (otherUid && !otherUsers[otherUid]) {
        const p = await getUserProfile(otherUid);
        if (p) setOtherUsers((prev) => ({ ...prev, [otherUid]: p }));
      }
    });
  }, [matches]);

  const openChat = async (match: Match) => {
    if (!user) return;
    const otherUid = match.users.find((u) => u !== user.uid);
    const otherUser = otherUid ? otherUsers[otherUid] : null;
    if (!otherUser) return;
    await markMatchAsRead(match.id, user.uid);
    navigation.navigate('Chat', { matchId: match.id, otherUser });
  };

  const formatTime = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 86400000) return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    if (diff < 604800000) return ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'][d.getDay()];
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
  };

  if (loading) return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.centered}><ActivityIndicator color={colors.primary} size="large" /></View>
    </SafeAreaView>
  );

  const newMatches = matches.filter((m) => !m.lastMessageAt);
  const conversations = matches.filter((m) => !!m.lastMessageAt);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Mes Matchs 💞</Text>
        <Text style={styles.subtitle}>{matches.length} connexion{matches.length !== 1 ? 's' : ''}</Text>
      </View>

      <FlatList
        data={[{ type: 'new' }, { type: 'list' }] as const}
        keyExtractor={(item) => item.type}
        renderItem={({ item }) => {
          if (item.type === 'new') {
            return newMatches.length > 0 ? (
              <View>
                <Text style={styles.sectionLabel}>Nouveaux matchs</Text>
                <FlatList
                  horizontal data={newMatches} keyExtractor={(m) => m.id}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.newMatchesList}
                  renderItem={({ item: m }) => {
                    const otherUid = m.users.find((u) => u !== user?.uid);
                    const other = otherUid ? otherUsers[otherUid] : null;
                    return (
                      <TouchableOpacity style={styles.newMatchItem} onPress={() => openChat(m)}>
                        <View style={styles.newMatchAvatar}>
                          {other?.photoURL
                            ? <Image source={{ uri: other.photoURL }} style={styles.newMatchAvatarImg} />
                            : <Text style={styles.avatarEmoji}>🧑</Text>}
                          <View style={styles.sparkle}><Text style={{ fontSize: 10 }}>✨</Text></View>
                        </View>
                        <Text style={styles.newMatchName} numberOfLines={1}>{other?.firstName || '…'}</Text>
                      </TouchableOpacity>
                    );
                  }}
                />
              </View>
            ) : null;
          }
          return (
            <View>
              {conversations.length > 0 && <Text style={styles.sectionLabel}>Messages</Text>}
              {conversations.map((m) => {
                const otherUid = m.users.find((u) => u !== user?.uid);
                const other = otherUid ? otherUsers[otherUid] : null;
                const unread = (m.unreadCount?.[user?.uid || ''] || 0);
                return (
                  <TouchableOpacity key={m.id} style={styles.convRow} onPress={() => openChat(m)}>
                    <View style={styles.convAvatar}>
                      {other?.photoURL
                        ? <Image source={{ uri: other.photoURL }} style={styles.convAvatarImg} />
                        : <Text style={styles.avatarEmoji}>🧑</Text>}
                    </View>
                    <View style={styles.convInfo}>
                      <Text style={styles.convName}>{other?.firstName || '…'}</Text>
                      <Text style={styles.convPreview} numberOfLines={1}>
                        {m.selfiesRevealed && '📸 '}Dernier message…
                      </Text>
                    </View>
                    <View style={styles.convMeta}>
                      <Text style={styles.convTime}>{formatTime(m.lastMessageAt)}</Text>
                      {unread > 0 && (
                        <View style={styles.unreadBadge}>
                          <Text style={styles.unreadText}>{unread}</Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>💞</Text>
            <Text style={styles.emptyTitle}>Pas encore de match</Text>
            <Text style={styles.emptySub}>Continue à explorer des profils !</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border },
  title: { ...typography.h2, color: colors.textPrimary },
  subtitle: { ...typography.bodySm, color: colors.textSecondary, marginTop: 2 },
  sectionLabel: { ...typography.caption, color: colors.textMuted, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.sm },
  newMatchesList: { paddingHorizontal: spacing.xl, gap: spacing.lg },
  newMatchItem: { alignItems: 'center', gap: 6 },
  newMatchAvatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: colors.blush, borderWidth: 2.5, borderColor: colors.primary, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  newMatchAvatarImg: { width: '100%', height: '100%' },
  sparkle: { position: 'absolute', bottom: -2, right: -2, backgroundColor: colors.white, borderRadius: 10, width: 18, height: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  newMatchName: { ...typography.caption, color: colors.textSecondary, fontWeight: '600', maxWidth: 60, textAlign: 'center' },
  convRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.borderLight, gap: spacing.md },
  convAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.blush, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  convAvatarImg: { width: '100%', height: '100%' },
  convInfo: { flex: 1 },
  convName: { ...typography.bodyLg, fontWeight: '600', color: colors.textPrimary },
  convPreview: { ...typography.bodySm, color: colors.textMuted, marginTop: 2 },
  convMeta: { alignItems: 'flex-end', gap: 4 },
  convTime: { ...typography.caption, color: colors.textMuted },
  unreadBadge: { backgroundColor: colors.primary, borderRadius: 10, minWidth: 20, height: 20, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  unreadText: { ...typography.caption, color: colors.white, fontWeight: '700' },
  avatarEmoji: { fontSize: 24 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxxl, gap: spacing.lg, marginTop: 80 },
  emptyEmoji: { fontSize: 56 },
  emptyTitle: { ...typography.h2, color: colors.textPrimary, textAlign: 'center' },
  emptySub: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
});
