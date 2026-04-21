// src/screens/auth/ForgotPasswordScreen.tsx

import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types';
import { resetPassword } from '../../services/auth.service';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing } from '../../theme/spacing';

type Props = { navigation: NativeStackNavigationProp<AuthStackParamList, 'ForgotPassword'> };

export const ForgotPasswordScreen: React.FC<Props> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleReset = async () => {
    if (!email.trim()) return;
    setLoading(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
    } catch {
      Alert.alert('Erreur', 'Email introuvable ou invalide.');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.emoji}>📧</Text>
          <Text style={styles.title}>Email envoyé !</Text>
          <Text style={styles.sub}>
            Vérifie ta boîte mail pour réinitialiser ton mot de passe.
          </Text>
          <Button label="Retour à la connexion" onPress={() => navigation.navigate('Login')} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.back}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Mot de passe oublié ?</Text>
        <Text style={styles.sub}>
          Saisis ton email pour recevoir un lien de réinitialisation.
        </Text>
        <Input
          label="Email"
          placeholder="ton@email.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <Button label="Envoyer le lien" onPress={handleReset} loading={loading} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  container: { flex: 1, paddingHorizontal: spacing.xxl, paddingTop: 20 },
  center: { flex: 1, paddingHorizontal: spacing.xxl, justifyContent: 'center', alignItems: 'center', gap: spacing.lg },
  back: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.xxl },
  title: { ...typography.h1, color: colors.textPrimary, fontFamily: 'serif', marginBottom: 8 },
  sub: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.xxl, lineHeight: 22 },
  emoji: { fontSize: 56, marginBottom: spacing.lg },
});
