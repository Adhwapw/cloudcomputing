import express, { NextFunction, Request, Response } from 'express';
import bodyParser from 'body-parser';
import { login256, login512 } from '../handlers/login';
import { secretKey256, secretKey512 } from '../assets/exampleSecretKey';
import { verifyToken } from '../handlers/tokens';
import cors from 'cors';

export interface CustomRequest extends Request {
    user?: {id: number; username: string;}
}

const app = express();
const port = process.env.PORT || 8000;

// CORS configuration untuk production
const corsOptions = {
    origin: process.env.NODE_ENV === 'production' 
        ? ['http://your-frontend-url', 'https://your-frontend-url'] // Akan kita update nanti
        : ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true
};

app.use(bodyParser.json());
app.use(cors(corsOptions));

// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Server is running' });
});

app.post('/login256', login256);
app.post('/login', login512);

// Route protected untuk token HMAC SHA-256
app.get('/protected256', (req: CustomRequest, res: Response, next: NextFunction) => {
    verifyToken(req, res, next, secretKey256, 'HS256');
}, (req: CustomRequest, res: Response) => {
    res.status(200).json({ message: 'Access granted (HMAC SHA-256)', user: req.user });
});

app.post('/verify-token', (req: CustomRequest, res: Response, next: NextFunction) => {
    const {secretKey} = req.body;
    verifyToken(req, res, next, secretKey, 'HS512');
}, (req: CustomRequest, res: Response) => {
    res.status(200).json({ message: 'Access granted (HMAC SHA-512)', user: req.user });
});

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
});