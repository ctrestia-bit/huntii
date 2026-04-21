// src/navigation/OnboardingNavigator.tsx

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OnboardingStackParamList } from '../types';
import { OnboardingIntroScreen } from '../screens/onboarding/OnboardingIntroScreen';
import { OnboardingQuizScreen } from '../screens/onboarding/OnboardingQuizScreen';

const Stack = createNativeStackNavigator<OnboardingStackParamList>();

export const OnboardingNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
    <Stack.Screen name="OnboardingIntro" component={OnboardingIntroScreen} />
    <Stack.Screen name="OnboardingQuiz" component={OnboardingQuizScreen} />
  </Stack.Navigator>
);
