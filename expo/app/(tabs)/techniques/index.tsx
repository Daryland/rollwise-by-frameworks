import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Search, Filter, ChevronRight } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useTechniques } from '@/providers/TechniqueProvider';
import { POSITIONS, TECHNIQUE_TYPES } from '@/constants/positions';
import { Position, TechniqueType, Technique } from '@/types';


export default function TechniquesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { techniques } = useTechniques();
  const [search, setSearch] = useState('');
  const [filterPosition, setFilterPosition] = useState<Position | null>(null);
  const [filterType, setFilterType] = useState<TechniqueType | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const filteredTechniques = useMemo(() => {
    let result = techniques;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((t) => t.name.toLowerCase().includes(q));
    }
    if (filterPosition) {
      result = result.filter((t) => t.position === filterPosition);
    }
    if (filterType) {
      result = result.filter((t) => t.type === filterType);
    }
    return result;
  }, [techniques, search, filterPosition, filterType]);

  const positionGroups = useMemo(() => {
    const groups: Record<string, Technique[]> = {};
    filteredTechniques.forEach((t) => {
      const pos = t.position || 'other';
      if (!groups[pos]) groups[pos] = [];
      groups[pos].push(t);
    });
    return groups;
  }, [filteredTechniques]);

  const getPositionLabel = (pos: string) => {
    return POSITIONS.find((p) => p.value === pos)?.label || pos;
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Technique Library</Text>
        <Text style={styles.subtitle}>{techniques.length} techniques tracked</Text>
      </View>

      <View style={styles.searchRow}>
        <View style={styles.searchBar}>
          <Search color={Colors.gray400} size={18} />
          <TextInput
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
            placeholder="Search techniques..."
            placeholderTextColor={Colors.gray400}
          />
        </View>
        <TouchableOpacity
          style={[styles.filterBtn, showFilters && styles.filterBtnActive]}
          onPress={() => setShowFilters(!showFilters)}
        >
          <Filter color={showFilters ? Colors.navy : Colors.gray300} size={20} />
        </TouchableOpacity>
      </View>

      {showFilters && (
        <View style={styles.filtersSection}>
          <Text style={styles.filterLabel}>Position</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.filterChips}>
              <TouchableOpacity
                style={[styles.chip, !filterPosition && styles.chipActive]}
                onPress={() => setFilterPosition(null)}
              >
                <Text style={[styles.chipText, !filterPosition && styles.chipTextActive]}>
                  All
                </Text>
              </TouchableOpacity>
              {POSITIONS.map((pos) => (
                <TouchableOpacity
                  key={pos.value}
                  style={[styles.chip, filterPosition === pos.value && styles.chipActive]}
                  onPress={() =>
                    setFilterPosition(filterPosition === pos.value ? null : pos.value)
                  }
                >
                  <Text
                    style={[
                      styles.chipText,
                      filterPosition === pos.value && styles.chipTextActive,
                    ]}
                  >
                    {pos.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <Text style={[styles.filterLabel, { marginTop: 12 }]}>Type</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.filterChips}>
              <TouchableOpacity
                style={[styles.chip, !filterType && styles.chipActive]}
                onPress={() => setFilterType(null)}
              >
                <Text style={[styles.chipText, !filterType && styles.chipTextActive]}>
                  All
                </Text>
              </TouchableOpacity>
              {TECHNIQUE_TYPES.map((tt) => (
                <TouchableOpacity
                  key={tt.value}
                  style={[styles.chip, filterType === tt.value && styles.chipActive]}
                  onPress={() => setFilterType(filterType === tt.value ? null : tt.value)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      filterType === tt.value && styles.chipTextActive,
                    ]}
                  >
                    {tt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {filteredTechniques.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🧠</Text>
            <Text style={styles.emptyTitle}>
              {techniques.length === 0
                ? 'No techniques yet'
                : 'No matches found'}
            </Text>
            <Text style={styles.emptyText}>
              {techniques.length === 0
                ? 'Techniques are added when you tag them in sessions.'
                : 'Try adjusting your search or filters.'}
            </Text>
          </View>
        )}

        {Object.entries(positionGroups).map(([position, techs]) => (
          <View key={position} style={styles.group}>
            <View style={styles.groupHeader}>
              <Text style={styles.groupTitle}>{getPositionLabel(position)}</Text>
              <View style={styles.groupCount}>
                <Text style={styles.groupCountText}>{techs.length}</Text>
              </View>
            </View>
            {techs.map((tech) => (
              <TouchableOpacity
                key={tech.id}
                style={styles.techCard}
                onPress={() => router.push(`/technique-detail?id=${tech.id}`)}
                activeOpacity={0.8}
              >
                <View style={styles.techCardLeft}>
                  <Text style={styles.techName}>{tech.name}</Text>
                  <View style={styles.techMeta}>
                    <View style={styles.techTypeBadge}>
                      <Text style={styles.techTypeText}>{tech.type}</Text>
                    </View>
                    <Text style={styles.techCount}>
                      {tech.timesLogged}× logged
                    </Text>
                  </View>
                </View>
                <View style={styles.techCardRight}>
                  <View style={styles.recallBar}>
                    <View
                      style={[
                        styles.recallFill,
                        { width: `${tech.recallScore}%` },
                        tech.recallScore > 70 && { backgroundColor: Colors.success },
                        tech.recallScore < 40 && { backgroundColor: Colors.error },
                      ]}
                    />
                  </View>
                  <ChevronRight color={Colors.gray400} size={18} />
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ))}

        <View style={{ height: insets.bottom + 80 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: {
    color: Colors.offWhite,
    fontSize: 28,
    fontWeight: '700' as const,
  },
  subtitle: {
    color: Colors.gray300,
    fontSize: 14,
    marginTop: 4,
  },
  searchRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginTop: 12,
    marginBottom: 8,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingHorizontal: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  searchInput: {
    flex: 1,
    color: Colors.offWhite,
    fontSize: 15,
    paddingVertical: 12,
  },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  filterBtnActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  filtersSection: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  filterLabel: {
    color: Colors.gray400,
    fontSize: 12,
    fontWeight: '600' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  filterChips: {
    flexDirection: 'row',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  chipActive: {
    backgroundColor: Colors.gold,
    borderColor: Colors.gold,
  },
  chipText: {
    color: Colors.gray300,
    fontSize: 13,
    fontWeight: '600' as const,
  },
  chipTextActive: {
    color: Colors.navy,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    gap: 8,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  emptyTitle: {
    color: Colors.offWhite,
    fontSize: 20,
    fontWeight: '700' as const,
  },
  emptyText: {
    color: Colors.gray300,
    fontSize: 14,
    textAlign: 'center' as const,
    paddingHorizontal: 32,
  },
  group: {
    marginBottom: 24,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 10,
  },
  groupTitle: {
    color: Colors.gold,
    fontSize: 15,
    fontWeight: '700' as const,
    textTransform: 'uppercase' as const,
    letterSpacing: 1,
  },
  groupCount: {
    backgroundColor: Colors.navyLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  groupCountText: {
    color: Colors.gray300,
    fontSize: 12,
    fontWeight: '600' as const,
  },
  techCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  techCardLeft: {
    flex: 1,
    gap: 6,
  },
  techName: {
    color: Colors.offWhite,
    fontSize: 15,
    fontWeight: '600' as const,
  },
  techMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  techTypeBadge: {
    backgroundColor: Colors.navyLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  techTypeText: {
    color: Colors.gray300,
    fontSize: 11,
    fontWeight: '600' as const,
    textTransform: 'uppercase' as const,
  },
  techCount: {
    color: Colors.gray400,
    fontSize: 12,
  },
  techCardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  recallBar: {
    width: 50,
    height: 6,
    backgroundColor: Colors.navyLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  recallFill: {
    height: '100%',
    backgroundColor: Colors.gold,
    borderRadius: 3,
  },
});
