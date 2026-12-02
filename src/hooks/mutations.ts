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

export type ApiError = {
    status?: number;
    /** Stable machine-readable code from the backend, e.g. `email_not_verified`. */
    code?: string;
    message: string;
};

/** Normalize an Axios error into something a screen can branch on and display. */
export const getApiError = (error: any, fallback = 'Something went wrong. Please try again.'): ApiError => {
    const status: number | undefined = error?.response?.status;
    const data = error?.response?.data;
    if (status === 429) {
        return { status, code: 'throttled', message: 'Too many attempts. Please wait a minute and try again.' };
    }
    return { status, code: data?.code, message: data?.error ?? data?.detail ?? fallback };
};

const persistSession = async (data: LoginResponse): Promise<LoginResponse> => {
    const { access, refresh } = data.tokens;
    await saveTokenAndUserIdToSS(access, refresh, data.user.id.toString());
    return { user: data.user, tokens: { access, refresh } };
};

export const useLogin = (useAuth: () => AuthContextType) => {
    const queryClient = useQueryClient();
    const { setIsLoggedIn } = useAuth();

    return useMutation({
        mutationKey: ['login'],
        // Rejects on failure so the screen can show the error (and branch on
        // `email_not_verified`); only a real session flips the auth state.
        mutationFn: async (credentials: {
            email: string;
            password: string;
        }): Promise<LoginResponse> => {
            const response = await apiClient.post('api/users/login/', credentials);
            return persistSession(response.data);
        },
        onSuccess: (data) => {
            queryClient.setQueryData(['user'], data.user);
            setIsLoggedIn(true);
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

export type SignupResult =
    | ({ verificationRequired: false } & LoginResponse)
    | { verificationRequired: true; user: User };

export const useSignup = (useAuth: () => AuthContextType) => {
    const queryClient = useQueryClient();
    const { setIsLoggedIn } = useAuth();

    return useMutation({
        mutationKey: ['signup'],
        mutationFn: async (credentials: SignupCredentials): Promise<SignupResult> => {
            const response = await apiClient.post('api/users/signup/', credentials);
            // With email verification on, the backend returns no tokens: the
            // user must verify first (verify_email then logs them in).
            if (response.data.verification_required || !response.data.tokens) {
                return { verificationRequired: true, user: response.data.user };
            }
            const session = await persistSession(response.data);
            return { verificationRequired: false, ...session };
        },
        onSuccess: (data) => {
            if (data.verificationRequired) return;
            queryClient.setQueryData(['user'], data.user);
            setIsLoggedIn(true);
        },
    });
};

/** Exchange the token from the verification email for a session. */
export const useVerifyEmail = (useAuth: () => AuthContextType) => {
    const queryClient = useQueryClient();
    const { setIsLoggedIn } = useAuth();

    return useMutation({
        mutationKey: ['verifyEmail'],
        mutationFn: async (token: string): Promise<LoginResponse> => {
            const response = await apiClient.post('api/users/verify_email/', { token });
            return persistSession(response.data);
        },
        onSuccess: (data) => {
            queryClient.setQueryData(['user'], data.user);
            setIsLoggedIn(true);
        },
    });
};

export const useResendVerification = () =>
    useMutation({
        mutationKey: ['resendVerification'],
        mutationFn: async (email: string) => {
            await apiClient.post('api/users/resend_verification/', { email });
        },
    });

export const useRequestPasswordReset = () =>
    useMutation({
        mutationKey: ['requestPasswordReset'],
        mutationFn: async (email: string) => {
            await apiClient.post('api/users/password_reset_request/', { email });
        },
    });

export const useConfirmPasswordReset = () =>
    useMutation({
        mutationKey: ['confirmPasswordReset'],
        mutationFn: async ({ token, newPassword }: { token: string; newPassword: string }) => {
            await apiClient.post('api/users/password_reset_confirm/', {
                token,
                new_password: newPassword,
            });
        },
    });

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