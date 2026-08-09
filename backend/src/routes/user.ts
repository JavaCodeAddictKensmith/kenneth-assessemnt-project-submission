import { Router, Request, Response } from 'express';
import { AuthRequest, UpdateProfileBody } from '../types';
import User from '../models/User';
import { auth } from '../middlewares/auth';

const router = Router();

router.get('/', auth, async (req: Request, res: Response): Promise<void> => {
  try {
    const { search, tech } = req.query;
    const authReq = req as AuthRequest;
    const filter: any = { _id: { $ne: authReq.user!._id } };

    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: 'i' } },
        { displayName: { $regex: search, $options: 'i' } }
      ];
    }

    if (tech) {
      filter.techStack = { $in: [tech] };
    }

    const users = await User.find(filter)
      .select('username displayName bio techStack location lastActive')
      .limit(50);

    res.json(users);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/:id', auth, async (req: Request, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.params.id)
      .select('username displayName bio techStack location lastActive createdAt');

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json(user);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.patch('/me', auth, async (
  req: Request<{}, {}, UpdateProfileBody>,
  res: Response
): Promise<void> => {
  try {
    const authReq = req as AuthRequest;
    const userId = authReq.user?._id;

    if (!userId) {
      res.status(401).json({ error: 'User not authenticated' });
      return;
    }

    const allowedUpdates = ['displayName', 'bio', 'techStack', 'location'];
    const updates: any = {};

    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key) && req.body[key as keyof UpdateProfileBody] !== undefined) {
        updates[key] = req.body[key as keyof UpdateProfileBody];
      }
    });

    if (Object.keys(updates).length === 0) {
      res.status(400).json({ error: 'No valid fields to update' });
      return;
    }

    const user = await User.findByIdAndUpdate(
      userId,
      updates,
      { new: true, runValidators: true }
    );

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json(user);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;