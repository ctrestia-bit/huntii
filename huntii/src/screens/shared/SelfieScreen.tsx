// src/screens/shared/SelfieScreen.tsx

import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  Alert, ActivityIndicator,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList } from '../../types';
import { fullSelfieValidation } from '../../utils/moderation';
import { uploadAuthenticSelfie } from '../../services/storage.service';
import { sendLike } from '../../services/like.service';
import { useAuth } from '../../hooks/useAuth';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius, shadow } from '../../theme/spacing';

type Nav = NativeStackNavigationProp<MainStackParamList>;
type RouteT = RouteProp<MainStackParamList, 'Selfie'>;

export const SelfieScreen = () => {
  const navigation = useNavigation<Nav>();
  const route = useRoute<RouteT>();
  const { toUid } = route.params;
  const { user } = useAuth();

  const [permission, requestPermission] = useCameraPermissions();
  const [capturing, setCapturing] = useState(false);
  const [processing, setProcessing] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  const handleCapture = async () => {
    if (!cameraRef.current || !user) return;
    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.8, base64: false });
      if (!photo) return;

      setCapturing(false);
      setProcessing(true);

      // 1. Validation : visage obligatoire
      const validation = await fullSelfieValidation(photo.uri);
      if (!validation.isValid) {
        Alert.alert('Photo refusée', validation.errorMessage || 'Envoie un selfie avec ton visage visible.', [{ text: 'Réessayer' }]);
        setProcessing(false);
        return;
      }

      // 2. Upload
      const selfieURL = await uploadAuthenticSelfie(user.uid, toUid, photo.uri);

      // 3. Like avec selfie
      const match = await sendLike(user.uid, toUid, 'withSelfie', selfieURL);

      setProcessing(false);

      if (match) {
        // Récupère le profil de l'autre pour l'écran match
        const { getUserProfile } = await import('../../services/user.service');
        const otherUser = await getUserProfile(toUid);
        if (otherUser) {
          navigation.replace('MatchReveal', { match, otherUser });
          return;
        }
      }

      // Pas de match → retour discover
      Alert.alert('Selfie envoyé ! 📸', 'Tu recevras une notification si c\'est un match.', [
        { text: 'Super !', onPress: () => navigation.navigate('MainTabs') },
      ]);
    } catch (err) {
      Alert.alert('Erreur', 'Impossible de prendre la photo. Réessaie.');
    } finally {
      setCapturing(false);
      setProcessing(false);
    }
  };

  const handleSkipSelfie = async () => {
    if (!user) return;
    const match = await sendLike(user.uid, toUid, 'simple');
    if (match) {
      const { getUserProfile } = await import('../../services/user.service');
      const otherUser = await getUserProfile(toUid);
      if (otherUser) { navigation.replace('MatchReveal', { match, otherUser }); return; }
    }
    navigation.navigate('MainTabs');
  };

  if (!permission) return <View style={styles.safe} />;

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.permissionScreen}>
          <Text style={styles.permEmoji}>📸</Text>
          <Text style={styles.permTitle}>Caméra requise</Text>
          <Text style={styles.permSub}>HUNTII a besoin de ta caméra pour les selfies authentiques. Aucun filtre, juste toi.</Text>
          <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
            <Text style={styles.permBtnText}>Autoriser la caméra</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.skipBtn} onPress={handleSkipSelfie}>
            <Text style={styles.skipBtnText}>Like simple sans selfie</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.safe}>
      <CameraView ref={cameraRef} style={styles.camera} facing="front">
        {/* Coins de cadrage */}
        <View style={[styles.corner, styles.cornerTL]} />
        <View style={[styles.corner, styles.cornerTR]} />
        <View style={[styles.corner, styles.cornerBL]} />
        <View style={[styles.corner, styles.cornerBR]} />

        {/* Guide oval visage */}
        <View style={styles.faceGuide} />

        {/* Fermer */}
        <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.closeBtnText}>✕</Text>
        </TouchableOpacity>
      </CameraView>

      {/* Bottom panel */}
      <View style={styles.bottomPanel}>
        <Text style={styles.panelTitle}>"Montre ton vrai toi" ✨</Text>
        <Text style={styles.panelHint}>
          Ce selfie sera révélé uniquement si c'est un match.{'\n'}
          Pas de filtre. 100% authentique.
        </Text>

        {processing ? (
          <View style={styles.processingArea}>
            <ActivityIndicator color={colors.primary} size="large" />
            <Text style={styles.processingText}>Validation en cours…</Text>
          </View>
        ) : (
          <View style={styles.btnsRow}>
            <TouchableOpacity style={styles.skipBtn2} onPress={handleSkipSelfie}>
              <Text style={styles.skipBtn2Text}>Like simple</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.captureBtn} onPress={handleCapture} disabled={capturing}>
              <View style={styles.captureInner}>
                {capturing ? <ActivityIndicator color={colors.white} /> : <Text style={styles.captureIcon}>📸</Text>}
              </View>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#1A0E10' },
  camera: { flex: 1, position: 'relative' },
  faceGuide: {
    position: 'absolute', top: '20%', left: '20%', right: '20%', bottom: '30%',
    borderWidth: 2, borderColor: 'rgba(212,80,106,0.5)', borderStyle: 'dashed',
    borderRadius: 999,
  },
  corner: { position: 'absolute', width: 28, height: 28, borderColor: colors.primary, borderStyle: 'solid' },
  cornerTL: { top: 40, left: 24, borderTopWidth: 3, borderLeftWidth: 3, borderTopLeftRadius: 8 },
  cornerTR: { top: 40, right: 24, borderTopWidth: 3, borderRightWidth: 3, borderTopRightRadius: 8 },
  cornerBL: { bottom: 0, left: 24, borderBottomWidth: 3, borderLeftWidth: 3, borderBottomLeftRadius: 8 },
  cornerBR: { bottom: 0, right: 24, borderBottomWidth: 3, borderRightWidth: 3, borderBottomRightRadius: 8 },
  closeBtn: { position: 'absolute', top: 48, right: 20, width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' },
  closeBtnText: { color: colors.white, fontSize: 16 },
  bottomPanel: { backgroundColor: '#1A0E10', padding: spacing.xxl, gap: spacing.lg, paddingBottom: spacing.xxxl },
  panelTitle: { ...typography.h3, color: colors.white, textAlign: 'center', fontStyle: 'italic' },
  panelHint: { ...typography.bodySm, color: 'rgba(255,255,255,0.5)', textAlign: 'center', lineHeight: 20 },
  btnsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.xxl },
  captureBtn: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'rgba(255,255,255,0.3)', ...shadow.button },
  captureInner: { alignItems: 'center', justifyContent: 'center' },
  captureIcon: { fontSize: 28 },
  skipBtn2: { paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderRadius: radius.full, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.25)' },
  skipBtn2Text: { ...typography.bodySm, color: 'rgba(255,255,255,0.6)' },
  processingArea: { alignItems: 'center', gap: spacing.md },
  processingText: { ...typography.body, color: 'rgba(255,255,255,0.6)' },
  // Permission screen
  permissionScreen: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxxl, gap: spacing.lg },
  permEmoji: { fontSize: 64 },
  permTitle: { ...typography.h2, color: colors.white, textAlign: 'center' },
  permSub: { ...typography.body, color: 'rgba(255,255,255,0.6)', textAlign: 'center', lineHeight: 22 },
  permBtn: { backgroundColor: colors.primary, borderRadius: radius.full, paddingHorizontal: spacing.xxl, paddingVertical: spacing.md, ...shadow.button },
  permBtnText: { ...typography.label, color: colors.white },
  skipBtn: { paddingVertical: spacing.sm },
  skipBtnText: { ...typography.body, color: 'rgba(255,255,255,0.5)', textAlign: 'center' },
});
