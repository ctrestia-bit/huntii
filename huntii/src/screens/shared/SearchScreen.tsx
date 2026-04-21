// src/screens/shared/SearchScreen.tsx

import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  TouchableOpacity, TextInput, FlatList, ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { MainStackParamList, SearchFilters, UserProfile, Gender, RelationshipType } from '../../types';
import { searchProfiles } from '../../services/user.service';
import { getSeenUids, sendLike, skipProfile } from '../../services/like.service';
import { getCurrentLocation, buildLocation } from '../../utils/geolocation';
import { useAuth } from '../../hooks/useAuth';
import { useProfile } from '../../hooks/useProfile';
import { ProfileCard } from '../../components/profile/ProfileCard';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { spacing, radius, shadow } from '../../theme/spacing';

type Nav = NativeStackNavigationProp<MainStackParamList>;

const DISTANCES = [5, 10, 25, 50, 100, 300];
const INTERESTS = ['🎵 Musique', '✈️ Voyages', '📚 Lecture', '🍳 Cuisine', '🏋️ Sport', '🎨 Art', '🎬 Cinéma', '🌿 Nature', '🎮 Gaming', '🐾 Animaux'];

export const SearchScreen = () => {
  const navigation = useNavigation<Nav>();
  const { user } = useAuth();
  const { profile } = useProfile();

  const [results, setResults] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [cityInput, setCityInput] = useState(profile?.location?.city || '');

  const [filters, setFilters] = useState<SearchFilters>({
    ageMin: profile?.settings?.ageMin || 18,
    ageMax: profile?.settings?.ageMax || 45,
    distanceMax: profile?.settings?.distanceMax || 50,
    gender: (profile?.settings?.genderFilter as Gender | 'all') || 'all',
    interests: [],
    relationshipType: 'all',
    location: profile?.location,
  });

  const handleSearch = async () => {
    if (!user) return;
    setLoading(true);
    setHasSearched(true);
    try {
      // Géolocalisation en direct
      const coords = await getCurrentLocation();
      let loc = filters.location;
      if (coords) loc = await buildLocation(coords.latitude, coords.longitude);
      if (cityInput && cityInput !== loc?.city) {
        const { geocodeCity } = await import('../../utils/geolocation');
        const geo = await geocodeCity(cityInput);
        if (geo) loc = await buildLocation(geo.latitude, geo.longitude);
      }

      const seenUids = await getSeenUids(user.uid);
      const profiles = await searchProfiles(user.uid, { ...filters, location: loc || filters.location }, seenUids);
      setResults(profiles);
    } finally {
      setLoading(false);
    }
  };

  const toggleInterest = (item: string) => {
    setFilters((prev) => ({
      ...prev,
      interests: prev.interests.includes(item)
        ? prev.interests.filter((i) => i !== item)
        : [...prev.interests, item],
    }));
  };

  const tier = profile?.subscription?.tier || 'free';

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.closeBtn}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Recherche</Text>
        <TouchableOpacity onPress={handleSearch} disabled={loading}>
          <Text style={styles.searchBtn}>Chercher</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Ville */}
        <View style={styles.filterBlock}>
          <Text style={styles.filterLabel}>📍 Zone géographique</Text>
          <TextInput
            style={styles.cityInput}
            placeholder="Paris, Lyon, Bordeaux…"
            placeholderTextColor={colors.textMuted}
            value={cityInput}
            onChangeText={setCityInput}
            autoCapitalize="words"
          />
        </View>

        {/* Distance */}
        <View style={styles.filterBlock}>
          <Text style={styles.filterLabel}>📏 Distance max : {filters.distanceMax} km</Text>
          <View style={styles.pillsRow}>
            {DISTANCES.map((d) => (
              <TouchableOpacity
                key={d}
                style={[styles.pill, filters.distanceMax === d && styles.pillActive]}
                onPress={() => setFilters((p) => ({ ...p, distanceMax: d }))}
              >
                <Text style={[styles.pillText, filters.distanceMax === d && styles.pillTextActive]}>
                  {d} km
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Âge */}
        <View style={styles.filterBlock}>
          <Text style={styles.filterLabel}>🎂 Âge : {filters.ageMin} – {filters.ageMax} ans</Text>
          <View style={styles.ageRow}>
            <View style={styles.ageField}>
              <Text style={styles.ageFieldLabel}>De</Text>
              <TextInput
                style={styles.ageInput}
                value={String(filters.ageMin)}
                keyboardType="numeric"
                maxLength={2}
                onChangeText={(v) => { const n = parseInt(v) || 18; setFilters((p) => ({ ...p, ageMin: Math.max(18, Math.min(n, p.ageMax - 1)) })); }}
              />
            </View>
            <Text style={styles.ageSep}>—</Text>
            <View style={styles.ageField}>
              <Text style={styles.ageFieldLabel}>À</Text>
              <TextInput
                style={styles.ageInput}
                value={String(filters.ageMax)}
                keyboardType="numeric"
                maxLength={2}
                onChangeText={(v) => { const n = parseInt(v) || 99; setFilters((p) => ({ ...p, ageMax: Math.max(p.ageMin + 1, Math.min(n, 80)) })); }}
              />
            </View>
          </View>
        </View>

        {/* Genre */}
        <View style={styles.filterBlock}>
          <Text style={styles.filterLabel}>👤 Genre</Text>
          <View style={styles.pillsRow}>
            {([
              { value: 'all', label: 'Tous' },
              { value: 'woman', label: 'Femmes 👩' },
              { value: 'man', label: 'Hommes 👨' },
              { value: 'non-binary', label: 'Non-binaire 🌈' },
            ] as const).map((g) => (
              <TouchableOpacity
                key={g.value}
                style={[styles.pill, filters.gender === g.value && styles.pillActive]}
                onPress={() => setFilters((p) => ({ ...p, gender: g.value }))}
              >
                <Text style={[styles.pillText, filters.gender === g.value && styles.pillTextActive]}>
                  {g.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Centres d'intérêt */}
        <View style={styles.filterBlock}>
          <Text style={styles.filterLabel}>✨ Centres d'intérêt</Text>
          <View style={styles.chipsWrap}>
            {INTERESTS.map((item) => (
              <TouchableOpacity
                key={item}
                style={[styles.chip, filters.interests.includes(item) && styles.chipActive]}
                onPress={() => toggleInterest(item)}
              >
                <Text style={[styles.chipText, filters.interests.includes(item) && styles.chipTextActive]}>
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Type de relation */}
        <View style={styles.filterBlock}>
          <Text style={styles.filterLabel}>💞 Cherche</Text>
          <View style={styles.pillsRow}>
            {([
              { value: 'all', label: 'Tout' },
              { value: 'serious', label: 'Relation sérieuse' },
              { value: 'casual', label: 'Légère' },
              { value: 'friendship', label: 'Amitié' },
            ] as const).map((r) => (
              <TouchableOpacity
                key={r.value}
                style={[styles.pill, filters.relationshipType === r.value && styles.pillActive]}
                onPress={() => setFilters((p) => ({ ...p, relationshipType: r.value }))}
              >
                <Text style={[styles.pillText, filters.relationshipType === r.value && styles.pillTextActive]}>
                  {r.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Bouton chercher */}
        <TouchableOpacity style={styles.searchBtnBig} onPress={handleSearch} disabled={loading}>
          {loading
            ? <ActivityIndicator color={colors.white} />
            : <Text style={styles.searchBtnBigText}>🔍 Lancer la recherche</Text>}
        </TouchableOpacity>

        {/* Résultats */}
        {hasSearched && !loading && (
          <View style={styles.results}>
            <Text style={styles.resultsTitle}>
              {results.length > 0
                ? `${results.length} profil${results.length > 1 ? 's' : ''} trouvé${results.length > 1 ? 's' : ''}`
                : 'Aucun profil trouvé'}
            </Text>
            {results.map((p) => (
              <ProfileCard
                key={p.uid}
                profile={p}
                distance={(p as any)._distance}
                viewerTier={tier}
                onLike={() => sendLike(user!.uid, p.uid, 'simple')}
                onPass={() => skipProfile(user!.uid, p.uid)}
                compact
              />
            ))}
            {results.length === 0 && (
              <Text style={styles.noResults}>Essaie d'élargir ta zone ou tes critères 🌍</Text>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.xl, paddingVertical: spacing.lg, backgroundColor: colors.white, borderBottomWidth: 1, borderBottomColor: colors.border },
  closeBtn: { fontSize: 18, color: colors.textSecondary, padding: spacing.xs },
  headerTitle: { ...typography.h3, color: colors.textPrimary },
  searchBtn: { ...typography.bodyLg, color: colors.primary, fontWeight: '700' },
  scroll: { flex: 1, padding: spacing.xl },
  filterBlock: { marginBottom: spacing.xxl },
  filterLabel: { ...typography.bodySm, fontWeight: '700', color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: spacing.md },
  cityInput: { backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, paddingHorizontal: spacing.lg, paddingVertical: spacing.md, ...typography.bodyLg, color: colors.textPrimary },
  pillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  pill: { paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: radius.full, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.white },
  pillActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  pillText: { ...typography.bodySm, color: colors.textSecondary, fontWeight: '500' },
  pillTextActive: { color: colors.white },
  ageRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  ageField: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, backgroundColor: colors.white, borderRadius: radius.md, borderWidth: 1.5, borderColor: colors.border, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  ageFieldLabel: { ...typography.bodySm, color: colors.textMuted },
  ageInput: { flex: 1, ...typography.bodyLg, color: colors.textPrimary, textAlign: 'center' },
  ageSep: { ...typography.h3, color: colors.textMuted },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: { paddingHorizontal: spacing.md, paddingVertical: 8, borderRadius: radius.full, borderWidth: 1.5, borderColor: colors.border, backgroundColor: colors.white },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.bodySm, color: colors.textSecondary, fontWeight: '500' },
  chipTextActive: { color: colors.white },
  searchBtnBig: { backgroundColor: colors.primary, borderRadius: radius.full, height: 54, alignItems: 'center', justifyContent: 'center', ...shadow.button, marginBottom: spacing.xxl },
  searchBtnBigText: { ...typography.label, color: colors.white },
  results: { paddingBottom: spacing.xxxl },
  resultsTitle: { ...typography.h3, color: colors.textPrimary, marginBottom: spacing.lg },
  noResults: { ...typography.body, color: colors.textMuted, textAlign: 'center', marginTop: spacing.xl },
});
