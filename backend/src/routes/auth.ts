import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { AuthRequest, RegisterBody, LoginBody } from '../types';
import User from '../models/User';
import { auth } from '../middlewares/auth';

const router = Router();

router.post('/register', async (
  req: Request<{}, {}, RegisterBody>,
  res: Response
): Promise<void> => {
  try {
    const { username, email, password, displayName } = req.body;

    const existingUser = await User.findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      res.status(409).json({
        error: 'User with this email or username already exists'
      });
      return;
    }

    const user = new User({
      username,
      email,
      password,
      displayName
    });

    await user.save();

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'default_secret',
      { expiresIn: '7d' }
    );

    res.status(201).json({ user, token });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});


router.post('/login', async (
  req: Request<{}, {}, LoginBody>,
  res: Response
): Promise<void> => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    user.lastActive = new Date();
    await user.save();

    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET || 'default_secret',
      { expiresIn: '7d' }
    );

    res.json({ user, token });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.post('/logout', auth, async (
  _req: AuthRequest,
  res: Response
): Promise<void> => {
  res.json({ message: 'Logged out successfully' });
});

router.get('/me', auth, async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  res.json(req.user);
});

export default router;