export enum Gender {
    Male = 'male',
    Female = 'female',
    NonBinary = 'non-binary',
    PreferNotToSay = 'prefer_not_to_say',
}

export type MbtiType =
    | 'INTJ' | 'INTP' | 'ENTJ' | 'ENTP'
    | 'INFJ' | 'INFP' | 'ENFJ' | 'ENFP'
    | 'ISTJ' | 'ISFJ' | 'ESTJ' | 'ESFJ'
    | 'ISTP' | 'ISFP' | 'ESTP' | 'ESFP'
    | 'unknown';

export interface Profile {
    id: number;
    user: number;
    user_details: {
        id: number;
        email: string;
        first_name: string;
        last_name: string;
        birthdate: string;
    };
    age: number | null;

    alcohol_frequency: 'never' | 'rarely' | 'socially' | 'regularly' | 'prefer_not_to_say' | null;
    alcohol_frequency_display: string;

    bio: string;

    body_type: 'athletic' | 'muscular' | 'average' | 'slim' | 'curvy' | 'plus_size' | 'prefer_not_to_say' | null;
    body_type_display: string;

    cannabis_friendly: 'never' | 'occasionally' | 'regularly' | 'friendly' | 'prefer_not_to_say' | null;
    cannabis_friendly_display: string;

    communication_style: 'in_person' | 'phone_calls' | 'video_calls' | 'texting' | 'mixed';
    communication_style_display: string;

    company: string | null;

    dietary_preferences: 'omnivore' | 'vegetarian' | 'vegan' | 'pescatarian' | 'keto' | 'gluten_free' | 'kosher' | 'halal' | 'other';
    dietary_preferences_display: string;

    drug_friendly: 'never' | 'occasionally' | 'regularly' | 'friendly' | 'prefer_not_to_say' | null;
    drug_friendly_display: string;

    ethnicity: 'asian' | 'black' | 'hispanic' | 'middle_eastern' | 'native_american' | 'pacific_islander' | 'white' | 'multiracial' | 'other' | null;
    ethnicity_display: string;

    exercise_level: 'daily' | 'often' | 'sometimes' | 'rarely' | 'never' | null;
    exercise_level_display: string;

    family_plans: 'no_children' | 'have_and_want_more' | 'have_and_dont_want_more' | 'want_children' | 'cannot_have_children' | 'dont_want_children' | 'undecided';
    family_plans_display: string;

    gender: Gender;
    gender_display: string;

    height: number | null;

    highest_education: 'high_school' | 'trade_school' | 'associate' | 'bachelor' | 'master' | 'doctorate' | 'other' | null;
    highest_education_display: string;

    interests: string[];
    interests_display: string[];

    job_title: string | null;

    life_goals: string | null;

    location: string;

    love_languages: ('words' | 'acts' | 'gifts' | 'time' | 'touch')[];
    love_languages_display: string[];

    max_preferred_age: number;
    min_preferred_age: number;

    personality_type: MbtiType;
    personality_type_display: string;

    pet_preferences: 'dogs' | 'cats' | 'birds' | 'fish' | 'reptiles' | 'small_animals' | 'multiple' | 'none' | 'allergic' | 'dislike';
    pet_preferences_display: string;

    phone_number: string | null;
    picture_urls: string[];

    political_views: 'liberal' | 'moderate' | 'conservative' | 'apolitical' | 'other' | null;
    political_views_display: string;

    preferred_gender: Gender;
    preferred_gender_display: string;

    pronouns: ('he_him' | 'she_her' | 'they_them' | 'he_they' | 'she_they' | 'ze_zir' | 'ze_hir' | 'xe_xem' | 'any' | 'other' | 'prefer_not_to_say')[];
    pronouns_display: string[];

    relationship_goals: 'long_term' | 'short_term' | 'short_open_to_long' | 'casual' | 'friends' | 'not_sure';
    relationship_goals_display: string;

    religion: 'christianity' | 'islam' | 'judaism' | 'hinduism' | 'buddhism' | 'sikhism' | 'spiritual' | 'agnostic' | 'atheist' | 'other' | 'prefer_not_to_say' | null;
    religion_display: string;

    sexual_orientation: 'straight' | 'gay' | 'lesbian' | 'bisexual' | 'pansexual' | 'demisexual' | 'questioning' | 'asexual' | 'queer' | 'other' | null;
    sexual_orientation_display: string;

    sleep_pattern: 'early_bird' | 'night_owl' | 'regular' | 'irregular';
    sleep_pattern_display: string;

    social_media_usage: 'very_active' | 'moderate' | 'minimal' | 'none';
    social_media_usage_display: string;

    special_talents: string | null;
    zodiac_sign: 'aries' | 'taurus' | 'gemini' | 'cancer' | 'leo' | 'virgo' | 'libra' | 'scorpio' | 'sagittarius' | 'capricorn' | 'aquarius' | 'pisces' | null;
    zodiac_sign_display: string;

    prompt_responses: PromptResponse[];
}

export interface User {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    birthdate: string;
}

export interface Choice {
    value: string;
    label: string;
}

export interface PromptResponse {
    id: number;
    prompt: number;
    prompt_text: string;
    response: string;
    created_at: string;
    updated_at: string;
}

export interface ProfileChoices {
    alcohol: Choice[];
    body_type: Choice[];
    cannabis: Choice[];
    communication_style: Choice[];
    diet: Choice[];
    drug: Choice[];
    education: Choice[];
    ethnicity: Choice[];
    exercise: Choice[];
    family_plans: Choice[];
    gender: Choice[];
    interests: Choice[];
    love_languages: Choice[];
    personality_type: Choice[];
    pets: Choice[];
    political: Choice[];
    pronouns: Choice[];
    relationship_goals: Choice[];
    religion: Choice[];
    sexual_orientation: Choice[];
    sleep_pattern: Choice[];
    social_media_usage: Choice[];
    zodiac: Choice[];
}
