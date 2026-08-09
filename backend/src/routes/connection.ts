import { Router, Response } from 'express';
import { AuthRequest, ConnectionRequest } from '../types';
import Connection from '../models/Connection';
import User from '../models/User';
import { auth } from '../middlewares/auth';

const router = Router();

router.post('/request', auth, async (
  req: AuthRequest<{}, {}, ConnectionRequest>,
  res: Response
): Promise<void> => {
  try {
    const { recipientId } = req.body;

    if (recipientId === req.user!._id.toString()) {
      res.status(400).json({ error: 'Cannot connect to yourself' });
      return;
    }

    const recipient = await User.findById(recipientId);
    if (!recipient) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const existing = await Connection.findOne({
      $or: [
        { requester: req.user!._id, recipient: recipientId },
        { requester: recipientId, recipient: req.user!._id }
      ]
    });

    if (existing) {
      res.status(400).json({ error: 'Connection request already exists' });
      return;
    }

    const connection = new Connection({
      requester: req.user!._id,
      recipient: recipientId
    });

    await connection.save();
    res.status(201).json(connection);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/accept/:connectionId', auth, async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const connection = await Connection.findOne({
      _id: req.params.connectionId,
      recipient: req.user!._id,
      status: 'pending'
    });

    if (!connection) {
      res.status(404).json({ error: 'Connection request not found' });
      return;
    }

    connection.status = 'accepted';
    await connection.save();

    res.json(connection);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.put('/reject/:connectionId', auth, async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const connection = await Connection.findOne({
      _id: req.params.connectionId,
      recipient: req.user!._id,
      status: 'pending'
    });

    if (!connection) {
      res.status(404).json({ error: 'Connection request not found' });
      return;
    }

    connection.status = 'rejected';
    await connection.save();

    res.json(connection);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/my-connections', auth, async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const connections = await Connection.find({
      $or: [
        { requester: req.user!._id, status: 'accepted' },
        { recipient: req.user!._id, status: 'accepted' }
      ]
    })
      .populate('requester', 'username displayName bio techStack')
      .populate('recipient', 'username displayName bio techStack');

    res.json(connections);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/pending-requests', auth, async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const requests = await Connection.find({
      recipient: req.user!._id,
      status: 'pending'
    })
      .populate('requester', 'username displayName bio techStack');

    res.json(requests);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.get('/sent-requests', auth, async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const requests = await Connection.find({
      requester: req.user!._id,
      status: 'pending'
    })
      .populate('recipient', 'username displayName bio techStack');

    res.json(requests);
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

router.delete('/:connectionId', auth, async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const connection = await Connection.findOne({
      _id: req.params.connectionId,
      $or: [
        { requester: req.user!._id },
        { recipient: req.user!._id }
      ]
    });

    if (!connection) {
      res.status(404).json({ error: 'Connection not found' });
      return;
    }

    await connection.deleteOne();
    res.json({ message: 'Connection removed successfully' });
  } catch (error: any) {
    res.status(400).json({ error: error.message });
  }
});

export default router;