/* =========================================================
   sanitize.js — XSS + Input Protection Layer
   All user input passes through here before Firestore write
========================================================= */

/* =========================================================
   HTML ENTITY ESCAPE — prevents XSS via innerHTML injection
========================================================= */

export function escapeHtml(value) {
    if (typeof value !== "string") return value;
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#x27;")
        .replace(/\//g, "&#x2F;")
        .replace(/`/g, "&#x60;")
        .replace(/=/g, "&#x3D;");
}

/* =========================================================
   STRIP DANGEROUS PATTERNS — removes script tags, event
   handlers, javascript: URIs, and data: URIs from strings
========================================================= */

export function stripDangerous(value) {
    if (typeof value !== "string") return value;
    return value
        // remove <script> blocks
        .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
        // remove on* event handlers
        .replace(/\bon\w+\s*=\s*["'][^"']*["']/gi, "")
        .replace(/\bon\w+\s*=\s*[^\s>]*/gi, "")
        // remove javascript: and data: URIs
        .replace(/javascript\s*:/gi, "")
        .replace(/data\s*:/gi, "")
        // remove vbscript:
        .replace(/vbscript\s*:/gi, "")
        // remove expression()
        .replace(/expression\s*\(/gi, "")
        // trim whitespace
        .trim();
}

/* =========================================================
   SANITIZE STRING — escape + strip, enforce max length
========================================================= */

export function sanitizeStr(value, maxLen = 2000) {
    if (typeof value !== "string") return "";
    const stripped = stripDangerous(value);
    const trimmed = stripped.slice(0, maxLen);
    return escapeHtml(trimmed);
}

/* =========================================================
   SANITIZE URL — only allow http/https, block javascript:
========================================================= */

export function sanitizeUrl(value) {
    if (typeof value !== "string" || value.trim() === "") return "";
    const clean = value.trim().toLowerCase();
    if (
        clean.startsWith("javascript:") ||
        clean.startsWith("data:") ||
        clean.startsWith("vbscript:")
    ) {
        return "";
    }
    // only allow http/https URLs
    if (!/^https?:\/\//i.test(value.trim())) return "";
    return sanitizeStr(value.trim(), 500);
}

/* =========================================================
   SANITIZE EMAIL — basic format check + escape
========================================================= */

export function sanitizeEmail(value) {
    if (typeof value !== "string") return "";
    const trimmed = value.trim().slice(0, 254);
    // basic email pattern
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return trimmed;
    return escapeHtml(trimmed);
}

/* =========================================================
   SANITIZE PHONE — digits, spaces, +, -, () only
========================================================= */

export function sanitizePhone(value) {
    if (typeof value !== "string") return "";
    return value.replace(/[^\d\s\+\-\(\)]/g, "").trim().slice(0, 20);
}

/* =========================================================
   SANITIZE ARRAY — sanitize each string in an array
========================================================= */

export function sanitizeArray(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.map(v => sanitizeStr(v, 200));
}

/* =========================================================
   SANITIZE OBJECT — recursively sanitize all string values
========================================================= */

export function sanitizeObject(obj) {
    if (obj === null || typeof obj !== "object") return obj;
    if (Array.isArray(obj)) return sanitizeArray(obj);

    const clean = {};
    for (const [key, val] of Object.entries(obj)) {
        if (typeof val === "string") {
            clean[key] = sanitizeStr(val);
        } else if (typeof val === "boolean" || typeof val === "number") {
            clean[key] = val;
        } else if (Array.isArray(val)) {
            clean[key] = sanitizeArray(val);
        } else if (val && typeof val === "object") {
            clean[key] = sanitizeObject(val);
        } else {
            clean[key] = val;
        }
    }
    return clean;
}

/* =========================================================
   CSRF TOKEN — generate and store in sessionStorage
========================================================= */

export function generateCsrfToken() {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    const token = Array.from(array, b => b.toString(16).padStart(2, "0")).join("");
    sessionStorage.setItem("_csrf_token", token);
    return token;
}

export function getCsrfToken() {
    return sessionStorage.getItem("_csrf_token") || "";
}

export function validateCsrfToken(submittedToken) {
    const stored = sessionStorage.getItem("_csrf_token");
    if (!stored || !submittedToken) return false;
    // constant-time comparison to prevent timing attacks
    if (stored.length !== submittedToken.length) return false;
    let mismatch = 0;
    for (let i = 0; i < stored.length; i++) {
        mismatch |= stored.charCodeAt(i) ^ submittedToken.charCodeAt(i);
    }
    return mismatch === 0;
}

/* =========================================================
   RATE LIMITER — max N submits per window (ms)
========================================================= */

const _rateLimitMap = new Map();

export function checkRateLimit(key, maxAttempts = 3, windowMs = 60000) {
    const now = Date.now();
    const entry = _rateLimitMap.get(key) || { count: 0, start: now };

    // reset window if expired
    if (now - entry.start > windowMs) {
        entry.count = 0;
        entry.start = now;
    }

    entry.count++;
    _rateLimitMap.set(key, entry);

    return entry.count <= maxAttempts;
}
