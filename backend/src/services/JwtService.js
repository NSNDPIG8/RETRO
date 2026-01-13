
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export const genneralAccessToken = async (payload) => {
    const secret = process.env.ACCESS_TOKEN_SECRET || process.env.ACCESS_TOKEN || 'access_secret';
    return jwt.sign({
        id: payload.id,
        isAdmin: payload.isAdmin
    }, secret, { expiresIn: '1d' });
};

export const genneralRefreshToken = async (payload) => {
    const secret = process.env.REFRESH_TOKEN_SECRET || process.env.REFRESH_TOKEN || 'refresh_secret';
    return jwt.sign({
        id: payload.id,
        isAdmin: payload.isAdmin
    }, secret, { expiresIn: '365d' });
};

export const refreshTokenService = (token) => {
    return new Promise((resolve, reject) => {
        try {
            const secret = process.env.REFRESH_TOKEN_SECRET || process.env.REFRESH_TOKEN || 'refresh_secret';
            jwt.verify(token, secret, async (err, user) => {
                if (err) {
                    resolve({ status: 'ERR', message: 'Phiên làm việc không hợp lệ' });
                    return;
                }
                const access_token = await genneralAccessToken({
                    id: user?.id,
                    isAdmin: user?.isAdmin
                });
                resolve({ status: 'OK', message: 'SUCCESS', access_token });
            });
        } catch (e) {
            reject(e);
        }
    });
};

export default {
    genneralAccessToken,
    genneralRefreshToken,
    refreshTokenService
};
