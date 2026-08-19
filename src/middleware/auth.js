import { createRemoteJWKSet, jwtVerify } from "jose-cjs";
if (!process.env.BETTER_AUTH_JWKS_URL) {
    throw new Error('Missing environment variable: "BETTER_AUTH_JWKS_URL"');
}
const JWKS = createRemoteJWKSet(new URL(process.env.BETTER_AUTH_JWKS_URL));
export const requireAuth = async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
        res.status(401).json({ error: "Unauthorized" });
        return;
    }
    const token = authHeader.split(" ")[1];
    if (!token) {
        res.status(401).json({ error: "Unauthorized" });
        return;
    }
    try {
        const { payload } = await jwtVerify(token, JWKS, {
            issuer: process.env.BETTER_AUTH_URL,
            audience: process.env.BETTER_AUTH_URL,
        });
        req.user = {
            id: payload.sub,
            email: payload.email,
            role: payload.role || "user",
        };
        next();
    }
    catch (err) {
        res.status(401).json({ error: "Invalid token" });
        return;
    }
};
export const requireAdmin = (req, res, next) => {
    if (req.user?.role !== "admin") {
        res.status(403).json({ error: "Forbidden" });
        return;
    }
    next();
};
//# sourceMappingURL=auth.js.map