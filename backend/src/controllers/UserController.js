
import UserService from "../services/UserService.js";
import * as JwtService from "../services/JwtService.js";

const createUser = async (req, res) => {
    try {
        const { name, email, password, confirmPassword, phone } = req.body;
        const reg = /^\w+([-+.']\w+)*@\w+([-.]\w+)*\.\w+([-.]\w+)*$/;
        const isCheckEmail = reg.test(email);
        if (!email || !password || !confirmPassword) {
            return res.status(200).json({ status: 'ERR', message: 'Vui lòng nhập đầy đủ thông tin' });
        } else if (!isCheckEmail) {
            return res.status(200).json({ status: 'ERR', message: 'Email không hợp lệ' });
        } else if (password !== confirmPassword) {
            return res.status(200).json({ status: 'ERR', message: 'Mật khẩu nhập lại không khớp' });
        }
        const response = await UserService.createUser(req.body);
        return res.status(200).json(response);
    } catch (e) {
        return res.status(500).json({ message: e.message });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(200).json({ status: 'ERR', message: 'Vui lòng nhập đầy đủ thông tin' });
        }
        const response = await UserService.loginUser(req.body);
        return res.status(200).json(response);
    } catch (e) {
        return res.status(500).json({ message: e.message });
    }
};

const updateUser = async (req, res) => {
    try {
        const userId = req.params.id;
        const data = req.body;
        if (!userId) return res.status(200).json({ status: 'ERR', message: 'User ID là bắt buộc' });
        const response = await UserService.updateUser(userId, data);
        return res.status(200).json(response);
    } catch (e) {
        return res.status(500).json({ message: e.message });
    }
};

const deleteUser = async (req, res) => {
    try {
        const userId = req.params.id;
        if (!userId) return res.status(200).json({ status: 'ERR', message: 'User ID là bắt buộc' });
        const response = await UserService.deleteUser(userId);
        return res.status(200).json(response);
    } catch (e) {
        return res.status(500).json({ message: e.message });
    }
};

const getAllUser = async (req, res) => {
    try {
        const response = await UserService.getAllUser();
        return res.status(200).json(response);
    } catch (e) {
        return res.status(500).json({ message: e.message });
    }
};

const detailsUser = async (req, res) => {
    try {
        const userId = req.params.id;
        if (!userId) return res.status(200).json({ status: 'ERR', message: 'User ID là bắt buộc' });
        const response = await UserService.getDetailsUser(userId);
        return res.status(200).json(response);
    } catch (e) {
        return res.status(500).json({ message: e.message });
    }
};

const refreshToken = async (req, res) => {
    try {
        const token = req.body.refresh_token;
        if (!token) return res.status(200).json({ status: 'ERR', message: 'Token là bắt buộc' });
        const response = await JwtService.refreshTokenService(token);
        return res.status(200).json(response);
    } catch (e) {
        return res.status(500).json({ message: e.message });
    }
};

const logoutUser = async (req, res) => {
    try {
        return res.status(200).json({ status: 'OK', message: 'Logout successfully' });
    } catch (e) {
        return res.status(500).json({ message: e.message });
    }
};

export default {
    createUser,
    loginUser,
    updateUser,
    deleteUser,
    getAllUser,
    detailsUser,
    refreshToken,
    logoutUser
};
