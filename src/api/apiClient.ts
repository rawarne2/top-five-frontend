import axios from "axios";
import { API_URL } from "@env";
import { deleteTokenAndUserIdFromSS, getSSAccessToken, getSSRefreshToken, isValidToken, saveTokenAndUserIdToSS } from "../utils/tokenManager";
import { triggerAuthFailure } from "./authEvents";

const isNgrok = () => API_URL.includes('ngrok');

const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
    },
    timeout: isNgrok() ? 15000 : 10000
});

// Log the current API configuration in development
if (__DEV__) {
    console.log('API URL:', API_URL);
}

// Request Interceptor
apiClient.interceptors.request.use(async (config) => {
    const publicPaths = [
        'api/token/refresh/',
        'api/users/login/',
        'api/users/signup/',
        'api/users/verify_email/',
        'api/users/resend_verification/',
        'api/users/password_reset_request/',
        'api/users/password_reset_confirm/',
    ];
    if (publicPaths.some((p) => config.url === p)) {
        return config;
    }

    const accessToken = await getSSAccessToken();
    if (accessToken && isValidToken(accessToken)) {
        config.headers.Authorization = `Bearer ${accessToken}`;
        return config;
    }

    const refreshToken = await getSSRefreshToken();
    // Only attempt a refresh when we hold a refresh token that hasn't itself expired.
    if (refreshToken && isValidToken(refreshToken)) {
        try {
            const response = await apiClient.post("api/token/refresh/", { refresh: refreshToken });
            const { access: newAccessToken, refresh: newRefreshToken } = response.data;

            if (newAccessToken) {
                // ROTATE_REFRESH_TOKENS may or may not return a new refresh token.
                await saveTokenAndUserIdToSS(newAccessToken, newRefreshToken ?? refreshToken);
                config.headers.Authorization = `Bearer ${newAccessToken}`;
                return config;
            }
        } catch (err) {
            console.error('Error refreshing tokens: ', err);
        }
    }

    // No usable access or refresh token: clear stored auth and signal the app to log out.
    await deleteTokenAndUserIdFromSS();
    triggerAuthFailure();
    return config;
});

export default apiClient;