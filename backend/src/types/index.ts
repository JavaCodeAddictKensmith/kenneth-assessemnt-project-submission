import { Document, Types } from 'mongoose';
import { Request } from 'express';

export interface IUser extends Document {
  _id: Types.ObjectId;
  username: string;
  email: string;
  password: string;
  displayName: string;
  bio: string;
  techStack: string[];
  location: string;
  createdAt: Date;
  lastActive: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
  toJSON(): any;
}

export interface IConnection extends Document {
  _id: Types.ObjectId;
  requester: Types.ObjectId | IUser;
  recipient: Types.ObjectId | IUser;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

// Generic AuthRequest that extends Express Request
export interface AuthRequest<
  P = any,
  ResBody = any,
  ReqBody = any,
  ReqQuery = any
> extends Request<P, ResBody, ReqBody, ReqQuery> {
  user?: IUser;
  token?: string;
}


export interface RegisterBody {
  username: string;
  email: string;
  password: string;
  displayName: string;
}

export interface LoginBody {
  email: string;
  password: string;
}

export interface UpdateProfileBody {
  displayName?: string;
  bio?: string;
  techStack?: string[];
  location?: string;
}

export interface ConnectionRequest {
  recipientId: string;
}

export interface JwtPayload {
  userId: string;
}