// src/screens/shared/NotificationsScreen.tsx

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList, AppNotification } from '../../types';
import { subscribeToNotifications, markNotificationRead, markAllNotificationsRead } from '../../services/notification.service';
import { useAuth } from '../../hooks/useAuth';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius } from '../../theme/spacing';

type Nav = NativeStackNavigationProp<MainStackParamList>;

const NOTIF_ICONS: Record<string, string> = {
  new_like: '💘', new_match: '🎉', new_message: '💬',
  selfie_revealed: '✨', selfie_expiring: '⏳',
  profile_viewed: '👀', boost_active: '🚀',
  inactive_reminder: '💞', subscription_expiring: '👑',
};

export const NotificationsScreen = () => {
  const navigation = useNavigation<Nav>();
  const { user } = useAuth();
  const [notifs, setNotifs] = useState<AppNotification[]>([]);

  useEffect(() => {
    if (!user) return;
    return subscribeToNotifications(user.uid, setNotifs);
  }, [user?.uid]);

  const handlePress = async (notif: AppNotification) => {
    await markNotificationRead(notif.id);
    if (notif.data?.matchId) {
      // Navigate to chat si on a le matchId
    }
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    const diff = Date.now() - d.getTime();
    if (diff < 60000) return 'À l\'instant';
    if (diff < 3600000) return `Il y a ${Math.floor(diff / 60000)} min`;
    if (diff < 86400000) return `Il y a ${Math.floor(diff / 3600000)}h`;
    return d.toLocaleDateString('fr-FR');
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Notifications</Text>
        {notifs.some((n) => !n.read) && (
          <TouchableOpacity onPress={() => user && markAllNotificationsRead(user.uid)}>
            <Text style={styles.readAll}>Tout lire</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={notifs}
        keyExtractor={(n) => n.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.notifRow, !item.read && styles.notifUnread]}
            onPress={() => handlePress(item)}
          >
            <View style={styles.notifIcon}>
              <Text style={styles.notifIconText}>{NOTIF_ICONS[item.type] || '🔔'}</Text>
            </View>
            <View style={styles.notifContent}>
              <Text style={styles.notifTitle}>{item.title}</Text>
              <Text style={styles.notifBody}>{item.body}</Text>
              <Text style={styles.notifTime}>{formatTime(item.createdAt)}</Text>
            </View>
            {!item.read && <View style={styles.unreadDot} />}
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🔔</Text>
            <Text style={styles.emptyText}>Aucune notification pour l'instant</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.lg, borderBottomWidth: 1, borderBottomColor: colors.border },
  back: { ...typography.body, color: colors.textSecondary },
  title: { ...typography.h3, color: colors.textPrimary },
  readAll: { ...typography.bodySm, color: colors.primary, fontWeight: '600' },
  list: { padding: spacing.md },
  notifRow: { flexDirection: 'row', alignItems: 'flex-start', padding: spacing.lg, borderRadius: radius.lg, marginBottom: spacing.sm, gap: spacing.md, backgroundColor: colors.white },
  notifUnread: { backgroundColor: colors.primaryGhost },
  notifIcon: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.blush, alignItems: 'center', justifyContent: 'center' },
  notifIconText: { fontSize: 22 },
  notifContent: { flex: 1 },
  notifTitle: { ...typography.bodyLg, fontWeight: '600', color: colors.textPrimary },
  notifBody: { ...typography.body, color: colors.textSecondary, marginTop: 2, lineHeight: 20 },
  notifTime: { ...typography.caption, color: colors.textMuted, marginTop: 4 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.primary, marginTop: 6 },
  empty: { flex: 1, alignItems: 'center', paddingTop: 80, gap: spacing.lg },
  emptyEmoji: { fontSize: 48 },
  emptyText: { ...typography.body, color: colors.textMuted },
});
