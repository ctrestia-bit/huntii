// src/screens/auth/RegisterScreen.tsx

import React, { useState } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  ScrollView, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types';
import { registerWithEmail } from '../../services/auth.service';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius } from '../../theme/spacing';

type Props = { navigation: NativeStackNavigationProp<AuthStackParamList, 'Register'> };

export const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [gdpr, setGdpr] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (!firstName.trim()) e.firstName = 'Prénom requis';
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) e.email = 'Email invalide';
    if (password.length < 8) e.password = 'Minimum 8 caractères';
    if (password !== confirm) e.confirm = 'Les mots de passe ne correspondent pas';
    if (!gdpr) e.gdpr = 'Tu dois accepter nos CGU pour continuer';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      await registerWithEmail(email.trim(), password, firstName.trim());
    } catch (err: any) {
      const msg = err.code === 'auth/email-already-in-use'
        ? 'Cet email est déjà utilisé.'
        : 'Erreur lors de l\'inscription. Réessaie.';
      Alert.alert('Inscription impossible', msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.back}>
            <Text style={styles.backText}>← Retour</Text>
          </TouchableOpacity>

          <Text style={styles.title}>Crée ton compte ✨</Text>
          <Text style={styles.subtitle}>Gratuit, sans engagement</Text>

          <Input label="Prénom" placeholder="Camille" value={firstName} onChangeText={setFirstName} autoCapitalize="words" error={errors.firstName} />
          <Input label="Email" placeholder="ton@email.com" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" error={errors.email} />
          <Input label="Mot de passe" placeholder="Min. 8 caractères" value={password} onChangeText={setPassword} secureTextEntry error={errors.password} />
          <Input label="Confirme le mot de passe" placeholder="••••••••" value={confirm} onChangeText={setConfirm} secureTextEntry error={errors.confirm} />

          {/* RGPD Consent */}
          <TouchableOpacity style={styles.gdprRow} onPress={() => setGdpr(!gdpr)}>
            <View style={[styles.checkbox, gdpr && styles.checkboxChecked]}>
              {gdpr && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.gdprText}>
              J'accepte les{' '}
              <Text style={styles.link}>CGU</Text>,{' '}
              <Text style={styles.link}>Politique de confidentialité</Text>
              {' '}et le traitement de mes données personnelles (RGPD)
            </Text>
          </TouchableOpacity>
          {errors.gdpr && <Text style={styles.errorText}>{errors.gdpr}</Text>}

          <Button
            label="Créer mon compte"
            onPress={handleRegister}
            loading={loading}
            style={{ marginTop: spacing.lg }}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Déjà un compte ?</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.footerLink}>  Se connecter</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.white },
  scroll: { flexGrow: 1, paddingHorizontal: spacing.xxl, paddingTop: 20, paddingBottom: 40 },
  back: { marginBottom: spacing.xl },
  backText: { ...typography.body, color: colors.textSecondary },
  title: { ...typography.h1, color: colors.textPrimary, fontFamily: 'serif', marginBottom: 6 },
  subtitle: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.xxl },
  gdprRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.sm, alignItems: 'flex-start' },
  checkbox: {
    width: 22, height: 22, borderRadius: 6, borderWidth: 2,
    borderColor: colors.border, alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, marginTop: 2,
  },
  checkboxChecked: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkmark: { color: colors.white, fontSize: 12, fontWeight: '700' },
  gdprText: { ...typography.bodySm, color: colors.textSecondary, flex: 1, lineHeight: 18 },
  link: { color: colors.primary, textDecorationLine: 'underline' },
  errorText: { ...typography.caption, color: colors.error, marginTop: -spacing.xs, marginBottom: spacing.sm },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.xxl },
  footerText: { ...typography.body, color: colors.textSecondary },
  footerLink: { ...typography.body, color: colors.primary, fontWeight: '600' },
});
