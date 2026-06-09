/*
Lightweight bridge so the Axios interceptor (a plain module, outside React) can
notify the app when authentication can no longer be recovered — e.g. the refresh
token is missing/expired/blacklisted. AuthContext registers a handler on mount
that clears stored tokens and flips isLoggedIn to false.
*/

type AuthFailureHandler = () => void;

let handler: AuthFailureHandler | null = null;

export const setOnAuthFailure = (cb: AuthFailureHandler | null): void => {
    handler = cb;
};

export const triggerAuthFailure = (): void => {
    if (handler) handler();
};
