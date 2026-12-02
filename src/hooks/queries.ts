import { useQuery } from "@tanstack/react-query";
import { getSecureStoreUID } from "../utils/secureStoreManager";
import apiClient from "../api/apiClient";
import { Profile, ProfileChoices } from "../types/profile";




// The list endpoints return either a bare array / `{ matches }` (legacy) or a DRF
// page `{ count, next, previous, results }` once the backend enables pagination
// (see CONTRACT.md in top-five-backend). Normalize every shape to an array.
export const toList = <T = any>(data: any): T[] => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.results)) return data.results;
    if (Array.isArray(data?.matches)) return data.matches;
    return [];
};

const fetchProfile = async (): Promise<Profile> => {
    try {
        const userId = await getSecureStoreUID();
        if (!userId) throw new Error('User ID not found');

        const { data } = await apiClient.get<Profile>(`/api/users/get_profile/${userId}/`);
        return data;
    } catch (error) {
        console.error('Error fetching profile:', error);
        throw error;
    }
};

export const useFetchProfileQuery = () => {
    return useQuery({
        queryKey: ['profile'],
        queryFn: fetchProfile,
    });
};

export const fetchPotentialMatches = async () => {
    try {
        const response = await apiClient.get('/api/users/potential_matches/');
        return toList(response.data);
    } catch (error) {
        console.error('Error fetching potential matches:', error);
        throw error;
    }
}

export const useFetchPotentialMatches = () => {
    return useQuery({
        queryKey: ['potentialMatches'],
        queryFn: fetchPotentialMatches,
    });
}

export const fetchMatches = async () => {
    try {
        const response = await apiClient.get('/api/users/matches/');
        return toList(response.data);
    } catch (error) {
        const status = (error as any)?.response?.status;
        if (status === 404) return [];
        console.error('Error fetching matches:', error);
        throw error;
    }
}

export const useFetchMatches = () => {
    return useQuery({
        queryKey: ['matches'],
        queryFn: fetchMatches,
    })
}

export const useMessages = (matchId: number) => {
    return useQuery({
        queryKey: ['messages', matchId],
        queryFn: async () => {
            const response = await apiClient.get(`/api/users/matches/${matchId}/messages/`);
            return toList(response.data);
        },
        // Lightweight near-real-time: poll while the chat is open.
        refetchInterval: 5000,
        enabled: !!matchId,
    });
};

const fetchProfileChoices = async (): Promise<ProfileChoices> => {
    try {
        const response = await apiClient.get('/api/users/profile_choices/');
        return response.data;
    } catch (error) {
        console.error('Error fetching profile choices:', error);
        throw error;
    }
};

export const useProfileChoices = () => {
    return useQuery({
        queryKey: ['profileChoices'],
        queryFn: fetchProfileChoices,
        staleTime: Infinity,
    });
};