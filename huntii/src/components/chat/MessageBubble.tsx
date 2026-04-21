// src/components/chat/MessageBubble.tsx

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Message } from '../../types';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius } from '../../theme/spacing';

interface Props {
  message: Message;
  isOwn: boolean;
  onLongPress?: () => void;
}

export const MessageBubble: React.FC<Props> = ({ message, isOwn, onLongPress }) => {
  const time = new Date(message.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

  return (
    <View style={[styles.row, isOwn && styles.rowOwn]}>
      <TouchableOpacity
        style={[styles.bubble, isOwn ? styles.bubbleOwn : styles.bubbleOther]}
        onLongPress={onLongPress}
        activeOpacity={0.85}
      >
        {message.type === 'text' && (
          <Text style={[styles.text, isOwn && styles.textOwn]}>{message.text}</Text>
        )}
        {message.type === 'image' && message.mediaURL && (
          <Image source={{ uri: message.mediaURL }} style={styles.mediaImg} resizeMode="cover" />
        )}
        {message.type === 'video' && (
          <View style={styles.videoThumb}>
            {message.mediaThumbnail
              ? <Image source={{ uri: message.mediaThumbnail }} style={styles.videoThumbImg} />
              : <View style={styles.videoThumbPlaceholder} />}
            <View style={styles.playBtn}><Text style={styles.playIcon}>▶</Text></View>
          </View>
        )}
      </TouchableOpacity>
      <Text style={[styles.time, isOwn && styles.timeOwn]}>{time}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: { alignSelf: 'flex-start', marginBottom: spacing.sm, maxWidth: '78%' },
  rowOwn: { alignSelf: 'flex-end' },
  bubble: { borderRadius: 20, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, overflow: 'hidden' },
  bubbleOther: { backgroundColor: colors.white, borderTopLeftRadius: 4, shadowColor: '#000', shadowOpacity: 0.05, shadowOffset: { width: 0, height: 1 }, shadowRadius: 4, elevation: 1 },
  bubbleOwn: { backgroundColor: colors.primary, borderTopRightRadius: 4 },
  text: { ...typography.bodyLg, color: colors.textPrimary, lineHeight: 22 },
  textOwn: { color: colors.white },
  time: { ...typography.caption, color: colors.textMuted, marginTop: 3, paddingHorizontal: 4 },
  timeOwn: { textAlign: 'right' },
  mediaImg: { width: 200, height: 200, borderRadius: radius.md },
  videoThumb: { width: 200, height: 150, borderRadius: radius.md, position: 'relative', overflow: 'hidden' },
  videoThumbImg: { width: '100%', height: '100%' },
  videoThumbPlaceholder: { flex: 1, backgroundColor: colors.nude },
  playBtn: { position: 'absolute', top: '50%', left: '50%', transform: [{ translateX: -20 }, { translateY: -20 }], width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  playIcon: { color: colors.white, fontSize: 16 },
});
