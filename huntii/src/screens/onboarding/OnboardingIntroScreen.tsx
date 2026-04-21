// src/screens/onboarding/OnboardingIntroScreen.tsx

import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, TouchableOpacity,
  Dimensions, Animated, FlatList,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { OnboardingStackParamList } from '../../types';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius, shadow } from '../../theme/spacing';

const { width } = Dimensions.get('window');
type Props = { navigation: NativeStackNavigationProp<OnboardingStackParamList, 'OnboardingIntro'> };

const SLIDES = [
  { emoji: '🎯', title: 'Bienvenue sur HUNTII', body: 'L\'appli de rencontre qui mise sur l\'authenticité plutôt que les filtres.', color: colors.blush },
  { emoji: '📸', title: 'Le selfie authentique', body: 'Quand tu likes quelqu\'un, tu peux choisir d\'envoyer un selfie sans filtre. Un geste vrai, pas une vitrine.', color: colors.peach },
  { emoji: '✨', title: 'Révélation réciproque', body: 'Si c\'est un match, les selfies se dévoilent mutuellement pendant 24h. Une vraie connexion, un vrai moment.', color: colors.primaryGhost },
  { emoji: '💞', title: 'Prêt(e) ?', body: 'Crée ton profil en 2 minutes et rencontre des gens qui assument vraiment qui ils sont.', color: colors.blush },
];

export const OnboardingIntroScreen: React.FC<Props> = ({ navigation }) => {
  const [current, setCurrent] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const goNext = () => {
    if (current < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: current + 1 });
      setCurrent(current + 1);
    } else {
      navigation.navigate('OnboardingQuiz');
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        keyExtractor={(_, i) => String(i)}
        renderItem={({ item }) => (
          <View style={[styles.slide, { backgroundColor: item.color }]}>
            <Text style={styles.emoji}>{item.emoji}</Text>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.body}>{item.body}</Text>
          </View>
        )}
      />

      {/* Dots */}
      <View style={styles.dots}>
        {SLIDES.map((_, i) => (
          <View key={i} style={[styles.dot, i === current && styles.dotActive]} />
        ))}
      </View>

      {/* Bouton */}
      <View style={styles.btnArea}>
        <TouchableOpacity style={styles.btn} onPress={goNext} activeOpacity={0.85}>
          <Text style={styles.btnText}>
            {current === SLIDES.length - 1 ? 'Créer mon profil →' : 'Suivant →'}
          </Text>
        </TouchableOpacity>
        {current < SLIDES.length - 1 && (
          <TouchableOpacity onPress={() => navigation.navigate('OnboardingQuiz')}>
            <Text style={styles.skip}>Passer</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.blush },
  slide: { width, flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xxxl },
  emoji: { fontSize: 80, marginBottom: spacing.xxl },
  title: { ...typography.h1, textAlign: 'center', color: colors.textPrimary, marginBottom: spacing.lg },
  body: { ...typography.bodyLg, textAlign: 'center', color: colors.textSecondary, lineHeight: 26 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, paddingVertical: spacing.xl },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border },
  dotActive: { backgroundColor: colors.primary, width: 24 },
  btnArea: { paddingHorizontal: spacing.xxl, paddingBottom: spacing.xxxl, gap: spacing.md },
  btn: { backgroundColor: colors.primary, borderRadius: radius.full, height: 54, alignItems: 'center', justifyContent: 'center', ...shadow.button },
  btnText: { ...typography.label, color: colors.white },
  skip: { ...typography.body, color: colors.textSecondary, textAlign: 'center' },
});
