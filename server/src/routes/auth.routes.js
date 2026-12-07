//server/src/routes/auth.routes.js

import { Router } from "express";
import { AuthService, EmailAlreadyRegisteredError, WeakPasswordError, InvalidCredentialsError } from "../services/auth.service.js";
import { TokenService } from "../services/token.service.js";

const router = Router();

router.post("/auth/register", async (req, res) => {
    try {
        const result = await AuthService.register(req.body);
        res.status(201).json(result);
    } catch (err) {
        if (err instanceof EmailAlreadyRegisteredError) {
            return res.status(400).json({ error: { code: "EMAIL_ALREADY_REGISTERED", message: "This email is already registered." } });
        }
        else if (err instanceof WeakPasswordError) {
            return res.status(400).json({ error: { code: "WEAK_PASSWORD_ERROR", message: "Password is too weak. Try to add more characters/symbols." } })
        }
        res.status(400).json({ error: { code: err.code || "VALIDATION_ERROR", message: err.message } });
    }
});

router.post("/auth/login", async (req, res) => {
    try {
        const result = await AuthService.login(req.body);
        res.status(201).json(result);
    } catch (err) {
        if (err instanceof InvalidCredentialsError) {
            return res.status(401).json({ error: { code: "INVALID_CREDENTIALS", message: "Invalid email or password." } });
        }
        res.status(400).json({ error: { code: "BAD_REQUEST", message: err.message } });
    }
});

router.post("/auth/refresh", async (req, res) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(401).json({
                error: {
                    code: "INVALID_REFRESH_TOKEN",
                    message: "Refresh token is required.",
                },
            });
        }

        const payload = TokenService.verifyRefreshToken(refreshToken);
        const accessToken = TokenService.createAccessToken(payload);

        res.status(200).json({ accessToken });
    } catch {
        res.status(401).json({
            error: {
                code: "INVALID_REFRESH_TOKEN",
                message: "Invalid or expired refresh token.",
            },
        });
    }
});

export default router;