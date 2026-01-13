
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
dotenv.config();

const verifyToken = (req, res, next, isAdminRequired = false) => {
    const authHeader = req.headers.token; 
    
    if (!authHeader) {
        return res.status(401).json({ 
            message: 'Yêu cầu Access Token để tiếp tục', 
            status: 'ERR' 
        });
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
        return res.status(401).json({ 
            message: 'Định dạng Token không hợp lệ. Phải là "Bearer <token>"', 
            status: 'ERR' 
        });
    }
    
    const token = parts[1];
    // Sử dụng chung ACCESS_TOKEN_SECRET để đồng bộ với JwtService
    const secret = process.env.ACCESS_TOKEN_SECRET || process.env.ACCESS_TOKEN || 'access_secret';

    jwt.verify(token, secret, (err, user) => {
        if (err) {
            return res.status(403).json({ 
                message: 'Phiên đăng nhập đã hết hạn hoặc không hợp lệ', 
                status: 'ERR' 
            });
        }
        
        req.user = user;

        if (isAdminRequired && !user.isAdmin) {
            return res.status(403).json({
                status: 'ERR',
                message: 'Quyền truy cập bị từ chối: Chỉ dành cho Quản trị viên'
            });
        }

        next();
    });
};

const authMiddleWare = (req, res, next) => {
    verifyToken(req, res, next, false);
};

const authAdminMiddleWare = (req, res, next) => {
    verifyToken(req, res, next, true);
};

const authUserMiddleWare = (req, res, next) => {
    // Middleware này cho phép Admin HOẶC chính chủ sở hữu tài khoản (dựa trên ID)
    verifyToken(req, res, () => {
        const userIdFromParams = req.params.id || req.body.userId || req.body.user;
        const currentUser = req.user;        

        if (currentUser?.isAdmin || String(currentUser?.id) === String(userIdFromParams)) {
            next();
        } else {
            return res.status(403).json({
                status: 'ERR',
                message: 'Bạn không có quyền truy cập hoặc thực hiện hành động này'
            });
        }
    }, false);
};

export {
    authMiddleWare,
    authAdminMiddleWare,
    authUserMiddleWare
};
