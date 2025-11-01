import jwt from 'jsonwebtoken';

export const authMiddleware = async (req, res, next) => {
    const { token } = req.headers;
    if (!token) {
        return res.status(401).json({ error: "Not Authorized, Login again" })
    }
    try {
        const secret_key = process.env.JWT_SECRET;
        const token_decode = jwt.verify(token, secret_key)
        req.body.userId = token_decode.id;
        next();
    } catch (error) {
        console.log(error.message);
        res.status(400).json({ message: error.message })
    }
}

