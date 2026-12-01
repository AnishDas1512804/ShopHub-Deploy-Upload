
import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useState
} from "react";

import { api } from "../api/services";

const AuthContext = createContext(null);

const SESSION_KEY = "ecom.session";
const PROFILES_KEY = "ecom.profiles";

export const ADMIN_USERNAME = (
    import.meta.env.VITE_ADMIN_USERNAME || "admin"
).toLowerCase();

export class EmailRequiredError extends Error {
    constructor() {
        super(
            "First time on this device? Enter your account email so we can load your profile."
        );
        this.name = "EmailRequiredError";
    }
}

const readJson = (key, fallback) => {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
};

function decodeJwt(token) {
    try {
        const payload = token
            .split(".")[1]
            .replace(/-/g, "+")
            .replace(/_/g, "/");

        const json = decodeURIComponent(
            atob(payload)
                .split("")
                .map(
                    (c) =>
                        "%" +
                        ("00" + c.charCodeAt(0).toString(16)).slice(-2)
                )
                .join("")
        );

        return JSON.parse(json);
    } catch {
        return null;
    }
}

function loadSession() {
    const session = readJson(SESSION_KEY, null);

    if (!session?.token || !session?.user) {
        return null;
    }

    const expiration = decodeJwt(session.token)?.exp;

    if (expiration && expiration * 1000 < Date.now()) {
        localStorage.removeItem(SESSION_KEY);
        return null;
    }

    return session;
}

export function AuthProvider({ children }) {
    const [session, setSession] = useState(loadSession);

    const saveProfile = (username, user) => {
        const profiles = readJson(PROFILES_KEY, {});

        profiles[username.toLowerCase()] = user;

        localStorage.setItem(
            PROFILES_KEY,
            JSON.stringify(profiles)
        );
    };

    const login = useCallback(
        async (username, password, email) => {
            const response = await api.login({
                username,
                password
            });

            const token = (
                typeof response === "string"
                    ? response
                    : response?.token || ""
            )
                .replace(/^"|"$/g, "")
                .trim();

            if (!token) {
                throw new Error(
                    "Login failed: the server did not return a token."
                );
            }

            const actualUsername =
                decodeJwt(token)?.sub || username;

            let user = readJson(PROFILES_KEY, {})[
                actualUsername.toLowerCase()
                ];

            if (!user) {
                if (!email) {
                    throw new EmailRequiredError();
                }

                user = await api.getUserByEmail(email.trim());

                saveProfile(actualUsername, user);
            }

            const nextSession = {
                token,
                username: actualUsername,
                user
            };

            localStorage.setItem(
                SESSION_KEY,
                JSON.stringify(nextSession)
            );

            setSession(nextSession);

            return nextSession;
        },
        []
    );

    const register = useCallback(
        async (form) => {
            const user = await api.register(form);

            saveProfile(form.username, user);

            return login(
                form.username,
                form.password
            );
        },
        [login]
    );

    const logout = useCallback(() => {
        localStorage.removeItem(SESSION_KEY);
        setSession(null);
    }, []);

    const value = useMemo(
        () => ({
            user: session?.user ?? null,
            username: session?.username ?? null,
            isAuthenticated: !!session,

            isAdmin:
                session?.username?.toLowerCase() ===
                ADMIN_USERNAME,

            login,
            register,
            logout
        }),
        [session, login, register, logout]
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
