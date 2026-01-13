
import User from "../models/UserModel.js";
import bcrypt from "bcrypt";
import * as JwtService from "./JwtService.js";

const createUser = (newUser) => {
    return new Promise(async (resolve, reject) => {
        const { name, email, password, phone, isAdmin, address, avatar, city } = newUser;
        try {
            const checkUser = await User.findOne({ email: email });
            if (checkUser !== null) {
                resolve({ status: 'ERR', message: 'Email đã tồn tại' });
                return;
            }
            const hash = bcrypt.hashSync(password, 10);
            const createdUser = await User.create({
                name, 
                email, 
                password: hash, 
                phone, 
                isAdmin,
                address,
                avatar,
                city
            });
            if (createdUser) {
                resolve({ status: 'OK', message: 'SUCCESS', data: createdUser });
            }
        } catch (e) {
            reject(e);
        }
    });
};

const loginUser = (userLogin) => {
    return new Promise(async (resolve, reject) => {
        const { email, password } = userLogin;
        try {
            const checkUser = await User.findOne({ email: email });
            if (checkUser === null) {
                return resolve({ status: 'ERR', message: 'Người dùng không tồn tại' });
            }
            const comparePassword = bcrypt.compareSync(password, checkUser.password);
            if (!comparePassword) {
                return resolve({ status: 'ERR', message: 'Mật khẩu không chính xác' });
            }
            
            const access_token = await JwtService.genneralAccessToken({
                id: String(checkUser._id),
                isAdmin: checkUser.isAdmin
            });
            
            const refresh_token = await JwtService.genneralRefreshToken({
                id: String(checkUser._id),
                isAdmin: checkUser.isAdmin
            });

            resolve({
                status: 'OK',
                message: 'SUCCESS',
                access_token,
                refresh_token,
                data: checkUser
            });
        } catch (e) {
            reject(e);
        }
    });
};

const updateUser = (id, data) => {
    return new Promise(async (resolve, reject) => {
        try {
            const checkUser = await User.findOne({ _id: id });
            if (checkUser === null) {
                return resolve({ status: 'ERR', message: 'Người dùng không tồn tại' });
            }
            
            const updateData = { ...data };
            
            if (updateData.password && updateData.password.trim() !== "") {
                updateData.password = bcrypt.hashSync(updateData.password, 10);
            } else {
                delete updateData.password;
            }

            const updatedUser = await User.findByIdAndUpdate(id, updateData, { new: true });
            resolve({ status: 'OK', message: 'SUCCESS', data: updatedUser });
        } catch (e) {
            reject(e);
        }
    });
};

const deleteUser = (id) => {
    return new Promise(async (resolve, reject) => {
        try {
            const checkUser = await User.findOne({ _id: id });
            if (checkUser === null) {
                resolve({ status: 'ERR', message: 'Người dùng không tồn tại' });
                return;
            }
            await User.findByIdAndDelete(id);
            resolve({ status: 'OK', message: 'SUCCESS' });
        } catch (e) {
            reject(e);
        }
    });
};

const getAllUser = () => {
    return new Promise(async (resolve, reject) => {
        try {
            const allUser = await User.find().sort({createdAt: -1});
            resolve({ status: 'OK', message: 'Success', data: allUser });
        } catch (e) {
            reject(e);
        }
    });
};

const getDetailsUser = (id) => {
    return new Promise(async (resolve, reject) => {
        try {
            const user = await User.findOne({ _id: id });
            if (user === null) {
                resolve({ status: 'ERR', message: 'Người dùng không tồn tại' });
                return;
            }
            resolve({ status: 'OK', message: 'SUCCESS', data: user });
        } catch (e) {
            reject(e);
        }
    });
};

export default {
    createUser,
    loginUser,
    updateUser,
    deleteUser,
    getAllUser,
    getDetailsUser
};
