// ADDED: one comment above errorCode
// CHANGED: errorCode for a status under 500 with no code is named after the status, such as BAD_REQUEST (was always 'INTERNAL_SERVER_ERROR')
// REMOVED: nothing
// middleware/errorHandler.js

import httpStatus from "http-status";
// Error.stackTraceLimit = 1 // ตัด stack trace เหลือ บรรทัดเดียว
export class AppError extends Error {
    constructor(statusCode, message,) {
        super(message);
        this.statusCode = statusCode;
        this.errorCode = httpStatus[statusCode]
            .toUpperCase().replaceAll(' ', '_');
        Error.captureStackTrace(this, this.constructor);
    }
}

export const errorHandler = (err, req, res, next) => {
    console.log(err);
    const mapped = {
        P2002: [409, 'UNIQUE_CONFLICT'],
        P2003: [409, 'RELATION_CONFLICT'],
        P2025: [404, 'NOT_FOUND'],
    }[err.code];

    if (mapped) {
        err.statusCode = mapped[0]
        err.errorCode = mapped[1]
        err.message = err.message.trim().split('\n').pop().trim()
        // trim() ตัดช่องว่างและบรรทัดว่างหัวท้าย
        // split('\n') แยกเป็นบรรทัด
        // pop() เลือกบรรทัดสุดท้าย
        // trim() ตัดช่องว่างของบรรทัดที่เลือก
    }
    const statusCode = err.statusCode || 500;
    // express.json errors (bad JSON, body too large) have a status but no errorCode
    let errorCode = err.errorCode
        || (statusCode < 500 ? new AppError(statusCode, '').errorCode : 'INTERNAL_SERVER_ERROR');
    let message = err.message || 'An unexpected error occurred';

    res.status(statusCode).json({
        success: false,
        error: {
            code: errorCode,
            message: message
        },
        timestamp: new Date().toISOString()
    });
};