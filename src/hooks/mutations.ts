import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as FileSystem from 'expo-file-system';
import { ImagePickerAsset } from 'expo-image-picker';
import { AuthContextType, useAuth } from '../contexts/AuthContext';
import apiClient from '../api/apiClient';
import { deleteTokenAndUserIdFromSS, saveTokenAndUserIdToSS } from '../utils/tokenManager';

type LoginResponse = {
    user: User;
    tokens: {
        access: string;
        refresh: string;
    };
};

type PhotoUpload = {
    key: number;
    image: ImagePickerAsset;
};

const findUrlByPhotoNumber = (urls: string[], photoNumber: number): string | null => {
    const regex = new RegExp(`photo_${photoNumber}\\.[^/]+$`);
    return urls.find(url => regex.test(url)) || null;
};


import { getSecureStoreUID } from '../utils/secureStoreManager';
import { User, Profile } from '../types/profile';

const uploadPhotos = async (photos: PhotoUpload[]): Promise<Profile> => {
    const userId = await getSecureStoreUID();
    const photoIndexes = photos.map(photo => photo?.key);

    try {
        // Get pre-signed URLs from backend
        const { data: { presigned_urls: presignedUrls } } = await apiClient.put(
            `/api/users/get_presigned_urls/${userId}/`,
            { photo_indexes: photoIndexes }
        );

        // Upload photos to S3
        const uploadPromises = photos.map(async (photo) => {
            const presignedUrl = findUrlByPhotoNumber(presignedUrls, photo.key);
            if (!presignedUrl) throw new Error(`No presigned URL found for photo ${photo.key}`);

            await FileSystem.uploadAsync(presignedUrl, photo.image.uri, {
                httpMethod: 'PUT',
                headers: {
                    'Content-Type': photo.image.mimeType || 'image/jpeg'
                }
            });
            return presignedUrl.split('?')[0]; // Return base URL without S3 presigned parameters
        });

        const uploadedPhotoUrls = await Promise.all(uploadPromises);

        // Update profile with new photo URLs
        const { data: updatedProfile } = await apiClient.patch(
            `/api/users/update_profile/${userId}/`,
            { picture_urls: uploadedPhotoUrls }
        );

        return updatedProfile;
    } catch (error) {
        console.error('Error uploading photos:', error);
        throw error;
    }
};

export const useLogin = (useAuth: () => AuthContextType) => {
    const queryClient = useQueryClient();
    const { setIsLoggedIn } = useAuth();

    return useMutation({
        mutationKey: ['login'],
        mutationFn: async (credentials: {
            email: string;
            password: string;
        }): Promise<LoginResponse | null> => {
            try {
                const response = await apiClient.post('api/users/login/', credentials);
                if (!response) return null;

                const { access, refresh } = response?.data?.tokens;
                const user: User = response.data.user;
                const userId = user?.id;

                await saveTokenAndUserIdToSS(access, refresh, userId.toString());

                return { user, tokens: { access, refresh } };
            } catch (error) {
                console.error('useLogin mutation error: ', error);
                return null;
            }
        },
        onSuccess: (user) => {
            queryClient.setQueryData(['user'], user);
            setIsLoggedIn(true);
        },
        onError: (error) => {
            console.error('Error logging in: ', error);
        },
    });
};

type SignupCredentials = {
    email: string;
    password: string;
    first_name: string;
    last_name?: string;
    birthdate: string; // YYYY-MM-DD
};

export const useSignup = (useAuth: () => AuthContextType) => {
    const queryClient = useQueryClient();
    const { setIsLoggedIn } = useAuth();

    return useMutation({
        mutationKey: ['signup'],
        mutationFn: async (credentials: SignupCredentials): Promise<LoginResponse> => {
            const response = await apiClient.post('api/users/signup/', credentials);
            const { access, refresh } = response.data.tokens;
            const user: User = response.data.user;
            await saveTokenAndUserIdToSS(access, refresh, user.id.toString());
            return { user, tokens: { access, refresh } };
        },
        onSuccess: (data) => {
            queryClient.setQueryData(['user'], data.user);
            setIsLoggedIn(true);
        },
    });
};

export const useLogout = () => {
    const queryClient = useQueryClient();
    const { setIsLoggedIn } = useAuth();

    return useMutation({
        mutationKey: ['logout'],
        mutationFn: async () => {
            await deleteTokenAndUserIdFromSS();
        },
        onSuccess: () => {
            queryClient.setQueryData(['user'], null);
            delete apiClient.defaults.headers.common.Authorization;
            setIsLoggedIn(false);
        },
    });
};

export const useUpdateProfile = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (profileData: Partial<Profile>) => {
            const userId = await getSecureStoreUID();
            const response = await apiClient.patch(`/api/users/update_profile/${userId}/`, profileData);
            return response.data;
        },
        onSuccess: (data) => {
            queryClient.setQueryData(['profile'], data);
        },
    });
};

export const useUploadPhotosMutation = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['uploadPhotos'],
        mutationFn: ({ photos }: { photos: PhotoUpload[] }) => uploadPhotos(photos),
        onSuccess: (updatedProfile) => {
            queryClient.setQueryData(['profile'], updatedProfile);
            queryClient.invalidateQueries({ queryKey: ['profile'] });
        },
        onError: (error) => {
            console.error('Error uploading photos:', error);
        }
    });
};

export type SwipeResult = {
    matched: boolean;
    match?: {
        id: number;
        user: { id: number; first_name: string; picture_url: string | null };
    };
};

export const useSwipe = () => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['swipe'],
        mutationFn: async ({ toUser, action }: { toUser: number; action: 'like' | 'pass' }): Promise<SwipeResult> => {
            const { data } = await apiClient.post('/api/users/swipe/', {
                to_user: toUser,
                action,
            });
            return data;
        },
        onSuccess: (result) => {
            // A new match means the matches list is stale.
            if (result.matched) {
                queryClient.invalidateQueries({ queryKey: ['matches'] });
            }
        },
    });
};

export type Message = {
    id: number;
    match: number;
    sender: number;
    text: string;
    created_at: string;
    read: boolean;
};

export const useSendMessage = (matchId: number) => {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['sendMessage', matchId],
        mutationFn: async (text: string): Promise<Message> => {
            const { data } = await apiClient.post(`/api/users/matches/${matchId}/messages/`, { text });
            return data;
        },
        onSuccess: (message) => {
            queryClient.setQueryData<Message[]>(['messages', matchId], (prev) =>
                prev ? [...prev, message] : [message]
            );
            queryClient.invalidateQueries({ queryKey: ['matches'] });
        },
    });
};