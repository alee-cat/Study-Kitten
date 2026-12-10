//server/src/services/token.service.js

import jwt from "jsonwebtoken";

if (["production", "staging"].includes(process.env.NODE_ENV)) {
    if (!process.env.ACCESS_TOKEN_SECRET || !process.env.REFRESH_TOKEN_SECRET) {
        throw new Error("JWT secrets must be configured.");
    }
}

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || "dev-access-secret";
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || "dev-refresh-secret";

const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL = "7d";

export const TokenService = {
    issueTokens(user) {
        const id = (user.id ?? user._id)?.toString();
        if (!id) throw new Error("issueTokens: user has no id");

        const payload = { sub: id, email: user.email };
        const accessToken = jwt.sign(payload, ACCESS_TOKEN_SECRET, {
            expiresIn: ACCESS_TOKEN_TTL,
        });

        const refreshToken = jwt.sign(payload, REFRESH_TOKEN_SECRET, {
            expiresIn: REFRESH_TOKEN_TTL,
        });
        return {accessToken, refreshToken};
    },
    
    verifyAccessToken(token) {
        return jwt.verify(token, ACCESS_TOKEN_SECRET);
    },

    verifyRefreshToken(token) {
        return jwt.verify(token, REFRESH_TOKEN_SECRET);
    },

    createAccessToken(payload) {
        return jwt.sign(
            {
                sub: payload.sub,
                email: payload.email,
            },
            ACCESS_TOKEN_SECRET,
            {
                expiresIn: ACCESS_TOKEN_TTL,
            }
        );
    },
};