import React from 'react';
import {
  View,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Profile } from '../types/profile';
import { convertCmToFeetInches } from '../utils/helperFunctions';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH - 32;
const PHOTO_HEIGHT = CARD_WIDTH * 1.05;

export type RankSection = 'image' | 'name' | 'job_title' | 'bio';

type ProfileSwipeCardProps = {
  cardData: Profile;
  selectedSection: RankSection | null;
  onSelectSection: (section: RankSection) => void;
};

const RANK_OPTIONS: { id: RankSection; label: string; icon: keyof typeof MaterialCommunityIcons.glyphMap }[] = [
  { id: 'image', label: 'Photo', icon: 'camera-outline' },
  { id: 'name', label: 'Name', icon: 'account-outline' },
  { id: 'job_title', label: 'Career', icon: 'briefcase-outline' },
  { id: 'bio', label: 'Bio', icon: 'text-box-outline' },
];

function formatHeight(cm: number | null): string | null {
  if (!cm) return null;
  const { feet, inches } = convertCmToFeetInches(cm);
  return `${feet}'${inches}"`;
}

function InfoChip({
  icon,
  label,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
}) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.infoChip,
        { backgroundColor: theme.colors.primaryContainer },
      ]}
    >
      <MaterialCommunityIcons
        name={icon}
        size={14}
        color={theme.colors.primary}
      />
      <Text
        variant="labelMedium"
        style={{ color: theme.colors.onPrimaryContainer, marginLeft: 4 }}
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  label: string;
  value: string;
}) {
  const theme = useTheme();
  return (
    <View style={styles.detailRow}>
      <MaterialCommunityIcons
        name={icon}
        size={18}
        color={theme.colors.primary}
        style={styles.detailIcon}
      />
      <View style={styles.detailText}>
        <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
          {label}
        </Text>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurface }}>
          {value}
        </Text>
      </View>
    </View>
  );
}

function SelectableBlock({
  sectionId,
  selectedSection,
  onSelect,
  children,
  style,
}: {
  sectionId: RankSection;
  selectedSection: RankSection | null;
  onSelect: (id: RankSection) => void;
  children: React.ReactNode;
  style?: object;
}) {
  const theme = useTheme();
  const isSelected = selectedSection === sectionId;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={() => onSelect(sectionId)}
      style={[
        style,
        isSelected && {
          borderColor: theme.colors.secondary,
          borderWidth: 2.5,
          shadowColor: theme.colors.secondary,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.35,
          shadowRadius: 8,
          elevation: 4,
        },
      ]}
    >
      {children}
      {isSelected && (
        <View
          style={[
            styles.selectedBadge,
            { backgroundColor: theme.colors.secondary },
          ]}
        >
          <MaterialCommunityIcons name="star" size={12} color={theme.colors.onSecondary} />
          <Text
            variant="labelSmall"
            style={{ color: theme.colors.onSecondary, marginLeft: 3, fontWeight: '700' }}
          >
            Top pick
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

export function ProfileSwipeCard({
  cardData,
  selectedSection,
  onSelectSection,
}: ProfileSwipeCardProps) {
  const theme = useTheme();
  const photos = cardData?.picture_urls?.filter(Boolean) ?? [];
  const mainPhoto = photos[0];
  const additionalPhotos = photos.slice(1);
  const firstName = cardData?.user_details?.first_name ?? '';
  const lastName = cardData?.user_details?.last_name ?? '';
  const fullName = `${firstName}${lastName ? ` ${lastName}` : ''}`.trim();
  const heightLabel = formatHeight(cardData?.height);

  const quickStats: { icon: keyof typeof MaterialCommunityIcons.glyphMap; label: string }[] = [];
  if (cardData?.location) quickStats.push({ icon: 'map-marker-outline', label: cardData.location });
  if (heightLabel) quickStats.push({ icon: 'human-male-height', label: heightLabel });
  if (cardData?.zodiac_sign_display) quickStats.push({ icon: 'moon-waning-crescent', label: cardData.zodiac_sign_display });

  const lifestyleItems: { icon: keyof typeof MaterialCommunityIcons.glyphMap; label: string; value: string }[] = [];
  if (cardData?.exercise_level_display)
    lifestyleItems.push({ icon: 'run', label: 'Exercise', value: cardData.exercise_level_display });
  if (cardData?.pet_preferences_display)
    lifestyleItems.push({ icon: 'paw', label: 'Pets', value: cardData.pet_preferences_display });
  if (cardData?.dietary_preferences_display)
    lifestyleItems.push({ icon: 'food-apple-outline', label: 'Diet', value: cardData.dietary_preferences_display });
  if (cardData?.sleep_pattern_display)
    lifestyleItems.push({ icon: 'weather-night', label: 'Sleep', value: cardData.sleep_pattern_display });
  if (cardData?.alcohol_frequency_display)
    lifestyleItems.push({ icon: 'glass-wine', label: 'Drinks', value: cardData.alcohol_frequency_display });

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.outlineVariant,
        },
      ]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        bounces={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Hero photos */}
        <View
          style={[
            styles.photoSection,
            {
              borderColor:
                selectedSection === 'image'
                  ? theme.colors.secondary
                  : theme.colors.outlineVariant,
              borderWidth: selectedSection === 'image' ? 2.5 : 1,
              borderRadius: 16,
              overflow: 'hidden',
            },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.95}
            onPress={() => onSelectSection('image')}
            style={{ flex: 1 }}
          >
            {mainPhoto ? (
              <Image
                source={{ uri: mainPhoto }}
                style={{ width: CARD_WIDTH - 2, height: PHOTO_HEIGHT }}
                resizeMode="cover"
              />
            ) : (
              <View
                style={[
                  styles.photoPlaceholder,
                  { backgroundColor: theme.colors.surfaceVariant },
                ]}
              >
                <MaterialCommunityIcons
                  name="account-circle-outline"
                  size={64}
                  color={theme.colors.outline}
                />
              </View>
            )}
            {selectedSection === 'image' && (
              <View
                style={[
                  styles.selectedBadge,
                  { backgroundColor: theme.colors.secondary },
                ]}
              >
                <MaterialCommunityIcons name="star" size={12} color={theme.colors.onSecondary} />
                <Text
                  variant="labelSmall"
                  style={{ color: theme.colors.onSecondary, marginLeft: 3, fontWeight: '700' }}
                >
                  Top pick
                </Text>
              </View>
            )}
          </TouchableOpacity>

          {/* Name overlay on photo */}
          <SelectableBlock
            sectionId="name"
            selectedSection={selectedSection}
            onSelect={onSelectSection}
            style={[
              styles.nameOverlay,
              selectedSection === 'name' && {
                borderColor: theme.colors.secondary,
                borderWidth: 2.5,
              },
            ]}
          >
            <View style={styles.nameOverlayInner}>
              <Text variant="headlineSmall" style={styles.nameText}>
                {fullName || 'Unknown'}
                {cardData?.age != null && (
                  <Text style={styles.ageText}>, {cardData.age}</Text>
                )}
              </Text>
              {cardData?.pronouns_display?.length > 0 && (
                <Text variant="labelMedium" style={styles.pronounsText}>
                  {cardData.pronouns_display.join(' · ')}
                </Text>
              )}
            </View>
          </SelectableBlock>
        </View>

        {/* Rank picker — below hero photo */}
        <View style={[styles.rankBar, { backgroundColor: theme.colors.surfaceVariant }]}>
          <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 8 }}>
            Tap what stands out most
          </Text>
          <View style={styles.rankPills}>
            {RANK_OPTIONS.map((opt) => {
              const active = selectedSection === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  onPress={() => onSelectSection(opt.id)}
                  style={[
                    styles.rankPill,
                    {
                      backgroundColor: active
                        ? theme.colors.secondary
                        : theme.colors.surface,
                      borderColor: active
                        ? theme.colors.secondary
                        : theme.colors.outlineVariant,
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={opt.icon}
                    size={15}
                    color={active ? theme.colors.onSecondary : theme.colors.primary}
                  />
                  <Text
                    variant="labelSmall"
                    style={{
                      color: active ? theme.colors.onSecondary : theme.colors.onSurface,
                      marginLeft: 4,
                      fontWeight: active ? '700' : '500',
                    }}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Quick stats */}
        {quickStats.length > 0 && (
          <View style={styles.quickStatsRow}>
            {quickStats.map((stat) => (
              <InfoChip key={stat.label} icon={stat.icon} label={stat.label} />
            ))}
          </View>
        )}

        {/* Career block */}
        {(cardData?.job_title || cardData?.company || cardData?.highest_education_display) && (
          <SelectableBlock
            sectionId="job_title"
            selectedSection={selectedSection}
            onSelect={onSelectSection}
            style={[
              styles.careerBlock,
              {
                backgroundColor: theme.colors.surfaceVariant,
                borderColor: theme.colors.outlineVariant,
                borderWidth: 1,
              },
            ]}
          >
            {cardData?.job_title && (
              <Text variant="titleMedium" style={{ color: theme.colors.onSurface, fontWeight: '700' }}>
                {cardData.job_title}
              </Text>
            )}
            {cardData?.company && (
              <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, marginTop: 2 }}>
                {cardData.company}
              </Text>
            )}
            {cardData?.highest_education_display && (
              <View style={styles.educationRow}>
                <MaterialCommunityIcons
                  name="school-outline"
                  size={16}
                  color={theme.colors.primary}
                />
                <Text
                  variant="bodySmall"
                  style={{ color: theme.colors.onSurfaceVariant, marginLeft: 6 }}
                >
                  {cardData.highest_education_display}
                </Text>
              </View>
            )}
          </SelectableBlock>
        )}

        {/* Relationship goal */}
        {cardData?.relationship_goals_display && (
          <View
            style={[
              styles.goalBanner,
              { backgroundColor: theme.colors.primaryContainer },
            ]}
          >
            <MaterialCommunityIcons
              name="heart-outline"
              size={18}
              color={theme.colors.primary}
            />
            <Text
              variant="labelLarge"
              style={{ color: theme.colors.onPrimaryContainer, marginLeft: 8, fontWeight: '600' }}
            >
              {cardData.relationship_goals_display}
            </Text>
          </View>
        )}

        {/* Bio */}
        {cardData?.bio ? (
          <SelectableBlock
            sectionId="bio"
            selectedSection={selectedSection}
            onSelect={onSelectSection}
            style={[
              styles.bioBlock,
              {
                borderColor: theme.colors.outlineVariant,
                borderWidth: 1,
              },
            ]}
          >
            <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 6 }}>
              About
            </Text>
            <Text variant="bodyLarge" style={{ color: theme.colors.onSurface, lineHeight: 24 }}>
              {cardData.bio}
            </Text>
          </SelectableBlock>
        ) : null}

        {/* Additional photos */}
        {additionalPhotos.length > 0 && (
          <View style={styles.section}>
            <Text
              variant="labelSmall"
              style={[styles.sectionLabel, { color: theme.colors.onSurfaceVariant }]}
            >
              More photos
            </Text>
            {additionalPhotos.map((uri, index) => (
              <TouchableOpacity
                key={`${uri}-${index}`}
                activeOpacity={0.95}
                onPress={() => onSelectSection('image')}
                style={[
                  styles.additionalPhotoWrap,
                  selectedSection === 'image' && {
                    borderColor: theme.colors.secondary,
                    borderWidth: 2.5,
                  },
                ]}
              >
                <Image
                  source={{ uri }}
                  style={styles.additionalPhoto}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Interests */}
        {cardData?.interests_display?.length > 0 && (
          <View style={styles.section}>
            <Text variant="labelSmall" style={[styles.sectionLabel, { color: theme.colors.onSurfaceVariant }]}>
              Interests
            </Text>
            <View style={styles.chipWrap}>
              {cardData.interests_display.map((interest) => (
                <View
                  key={interest}
                  style={[
                    styles.interestChip,
                    { backgroundColor: theme.colors.secondaryContainer },
                  ]}
                >
                  <Text variant="labelMedium" style={{ color: theme.colors.onSecondaryContainer }}>
                    {interest}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Personality & values */}
        <View style={styles.section}>
          <Text variant="labelSmall" style={[styles.sectionLabel, { color: theme.colors.onSurfaceVariant }]}>
            Personality & values
          </Text>
          <View style={styles.detailsGrid}>
            {cardData?.personality_type_display && (
              <DetailRow icon="head-lightbulb-outline" label="Personality" value={cardData.personality_type_display} />
            )}
            {cardData?.love_languages_display?.length > 0 && (
              <DetailRow
                icon="heart-multiple-outline"
                label="Love languages"
                value={cardData.love_languages_display.join(', ')}
              />
            )}
            {cardData?.family_plans_display && (
              <DetailRow icon="human-male-female-child" label="Family plans" value={cardData.family_plans_display} />
            )}
            {cardData?.religion_display && (
              <DetailRow icon="hands-pray" label="Religion" value={cardData.religion_display} />
            )}
            {cardData?.political_views_display && (
              <DetailRow icon="vote-outline" label="Politics" value={cardData.political_views_display} />
            )}
          </View>
        </View>

        {/* Lifestyle */}
        {lifestyleItems.length > 0 && (
          <View style={styles.section}>
            <Text variant="labelSmall" style={[styles.sectionLabel, { color: theme.colors.onSurfaceVariant }]}>
              Lifestyle
            </Text>
            <View style={styles.detailsGrid}>
              {lifestyleItems.map((item) => (
                <DetailRow key={item.label} icon={item.icon} label={item.label} value={item.value} />
              ))}
            </View>
          </View>
        )}

        {/* Prompt responses */}
        {cardData?.prompt_responses?.length > 0 && (
          <View style={styles.section}>
            <Text variant="labelSmall" style={[styles.sectionLabel, { color: theme.colors.onSurfaceVariant }]}>
              Prompts
            </Text>
            {cardData.prompt_responses.map((prompt) => (
              <View
                key={prompt.id}
                style={[
                  styles.promptCard,
                  {
                    backgroundColor: theme.colors.surfaceVariant,
                    borderColor: theme.colors.outlineVariant,
                  },
                ]}
              >
                <Text variant="labelMedium" style={{ color: theme.colors.primary, fontWeight: '600' }}>
                  {prompt.prompt_text}
                </Text>
                <Text
                  variant="bodyMedium"
                  style={{ color: theme.colors.onSurface, marginTop: 6, lineHeight: 22 }}
                >
                  {prompt.response}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Life goals / talents */}
        {(cardData?.life_goals || cardData?.special_talents) && (
          <View style={styles.section}>
            {cardData.life_goals && (
              <DetailRow icon="flag-checkered" label="Life goals" value={cardData.life_goals} />
            )}
            {cardData.special_talents && (
              <DetailRow icon="star-outline" label="Special talent" value={cardData.special_talents} />
            )}
          </View>
        )}

        <View style={{ height: 12 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  rankBar: {
    marginHorizontal: 14,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
  },
  rankPills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  rankPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
  },
  scrollContent: {
    paddingHorizontal: 0,
    paddingBottom: 8,
  },
  photoSection: {
    marginHorizontal: 0,
    position: 'relative',
  },
  photoPlaceholder: {
    width: CARD_WIDTH,
    height: PHOTO_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nameOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderRadius: 0,
  },
  nameOverlayInner: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: 'rgba(26, 35, 50, 0.72)',
  },
  nameText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  ageText: {
    fontWeight: '400',
    color: 'rgba(255,255,255,0.9)',
  },
  pronounsText: {
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
  },
  selectedBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  quickStatsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  infoChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14,
  },
  careerBlock: {
    marginHorizontal: 14,
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
  },
  educationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  goalBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 14,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  bioBlock: {
    marginHorizontal: 14,
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
  },
  additionalPhotoWrap: {
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  additionalPhoto: {
    width: '100%',
    height: CARD_WIDTH * 0.85,
  },
  section: {
    paddingHorizontal: 14,
    marginTop: 16,
  },
  sectionLabel: {
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: 8,
    fontWeight: '600',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  interestChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  detailsGrid: {
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  detailIcon: {
    marginTop: 2,
    width: 24,
  },
  detailText: {
    flex: 1,
  },
  promptCard: {
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
});
