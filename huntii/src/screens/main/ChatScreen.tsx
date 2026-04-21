// src/screens/main/ChatScreen.tsx

import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  FlatList, TextInput, KeyboardAvoidingView, Platform,
  Image, Alert, ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList, Message } from '../../types';
import { subscribeToMessages, sendTextMessage, sendMediaMessage } from '../../services/message.service';
import { uploadChatImage, uploadChatVideo } from '../../services/storage.service';
import { notifyNewMessage } from '../../services/notification.service';
import { isSelfieStillValid } from '../../services/like.service';
import { pickImageFromGallery, pickVideoFromGallery } from '../../utils/permissions';
import { useAuth } from '../../hooks/useAuth';
import { MessageBubble } from '../../components/chat/MessageBubble';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius, shadow } from '../../theme/spacing';

type Nav = NativeStackNavigationProp<MainStackParamList>;
type RouteT = RouteProp<MainStackParamList, 'Chat'>;

export const ChatScreen = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<RouteT>();
  const { matchId, otherUser } = route.params;
  const { user } = useAuth();

  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    const unsub = subscribeToMessages(matchId, (msgs) => {
      setMessages(msgs);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    });
    return unsub;
  }, [matchId]);

  const handleSend = async () => {
    if (!text.trim() || !user) return;
    const msg = text.trim();
    setText('');
    setSending(true);
    try {
      await sendTextMessage(matchId, user.uid, msg);
      await notifyNewMessage(otherUser.uid, user.displayName || 'Quelqu\'un', matchId);
    } finally {
      setSending(false);
    }
  };

  const handleSendImage = async () => {
    const uri = await pickImageFromGallery();
    if (!uri || !user) return;
    setSending(true);
    try {
      const url = await uploadChatImage(matchId, user.uid, uri);
      await sendMediaMessage(matchId, user.uid, url, 'image');
    } catch { Alert.alert('Erreur', 'Impossible d\'envoyer l\'image.'); }
    finally { setSending(false); }
  };

  const handleSendVideo = async () => {
    const uri = await pickVideoFromGallery();
    if (!uri || !user) return;
    setSending(true);
    try {
      const url = await uploadChatVideo(matchId, user.uid, uri);
      await sendMediaMessage(matchId, user.uid, url, 'video');
    } catch { Alert.alert('Erreur', 'Impossible d\'envoyer la vidéo.'); }
    finally { setSending(false); }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerProfile}>
            <View style={styles.avatar}>
              {otherUser.photoURL
                ? <Image source={{ uri: otherUser.photoURL }} style={styles.avatarImg} />
                : <Text style={styles.avatarEmoji}>🧑</Text>}
              <View style={styles.onlineIndicator} />
            </View>
            <View>
              <Text style={styles.headerName}>{otherUser.firstName}</Text>
              <Text style={styles.headerStatus}>● En ligne</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity style={styles.moreBtn}>
            <Text style={styles.moreIcon}>•••</Text>
          </TouchableOpacity>
        </View>

        {/* Messages */}
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.messagesList}
          renderItem={({ item }) => (
            <MessageBubble message={item} isOwn={item.senderUid === user?.uid} />
          )}
          ListEmptyComponent={
            <View style={styles.emptyChat}>
              <Text style={styles.emptyChatText}>
                Dis bonjour à {otherUser.firstName} ! 👋
              </Text>
            </View>
          }
        />

        {/* Input */}
        <View style={styles.inputArea}>
          <TouchableOpacity style={styles.mediaBtn} onPress={handleSendImage}>
            <Text style={styles.mediaBtnIcon}>🖼️</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.mediaBtn} onPress={handleSendVideo}>
            <Text style={styles.mediaBtnIcon}>🎥</Text>
          </TouchableOpacity>
          <TextInput
            style={styles.input}
            placeholder="Message…"
            placeholderTextColor={colors.textMuted}
            value={text}
            onChangeText={setText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!text.trim() || sending}
          >
            {sending
              ? <ActivityIndicator color={colors.white} size="small" />
              : <Text style={styles.sendBtnIcon}>➤</Text>}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.white, paddingHorizontal: spacing.md, paddingVertical: spacing.md, borderBottomWidth: 1, borderBottomColor: colors.border, gap: spacing.sm },
  backBtn: { padding: spacing.sm },
  backIcon: { fontSize: 20, color: colors.textSecondary },
  headerProfile: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.blush, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  avatarImg: { width: '100%', height: '100%' },
  avatarEmoji: { fontSize: 20 },
  onlineIndicator: { position: 'absolute', bottom: 0, right: 0, width: 10, height: 10, borderRadius: 5, backgroundColor: colors.success, borderWidth: 1.5, borderColor: colors.white },
  headerName: { ...typography.bodyLg, fontWeight: '600', color: colors.textPrimary },
  headerStatus: { ...typography.caption, color: colors.primary },
  moreBtn: { padding: spacing.sm },
  moreIcon: { fontSize: 14, color: colors.textSecondary, letterSpacing: 1 },
  messagesList: { paddingHorizontal: spacing.md, paddingVertical: spacing.lg, gap: 2 },
  emptyChat: { flex: 1, alignItems: 'center', paddingTop: 60 },
  emptyChatText: { ...typography.body, color: colors.textMuted, textAlign: 'center' },
  inputArea: { flexDirection: 'row', alignItems: 'flex-end', backgroundColor: colors.white, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border, gap: spacing.sm },
  mediaBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  mediaBtnIcon: { fontSize: 20 },
  input: { flex: 1, backgroundColor: colors.offWhite, borderRadius: 22, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, ...typography.body, color: colors.textPrimary, maxHeight: 100, borderWidth: 1.5, borderColor: colors.border },
  sendBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', ...shadow.soft },
  sendBtnDisabled: { opacity: 0.4 },
  sendBtnIcon: { color: colors.white, fontSize: 16 },
});
