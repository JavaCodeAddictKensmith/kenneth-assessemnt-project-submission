import React from 'react';
import { User } from '../../types';
import apiService from '../../services/api';

interface UserCardProps {
  user: User;
  connectionStatus?: 'pending' | 'accepted' | 'sent' | 'none';
  onConnect?: () => void;
  onRemove?: () => void;
}

const UserCard: React.FC<UserCardProps> = ({
  user,
  connectionStatus = 'none',
  onConnect,
  onRemove
}) => {
  const [loading, setLoading] = React.useState(false);

  const handleConnect = async () => {
    try {
      setLoading(true);
      await apiService.sendConnectionRequest(user._id);
      if (onConnect) onConnect();
    } catch (error) {
      console.error('Failed to send connection request:', error);
      alert('Failed to send connection request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = () => {
    switch (connectionStatus) {
      case 'accepted':
        return <span className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">Connected</span>;
      case 'pending':
        return <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-sm rounded-full">Pending Request</span>;
      case 'sent':
        return <span className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">Request Sent</span>;
      default:
        return null;
    }
  };

  return (
    <div className="bg-gray-50 rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex flex-col h-full">
        <div className="flex-grow">
          <h4 className="font-semibold text-gray-800">{user.displayName}</h4>
          <p className="text-sm text-gray-500">@{user.username}</p>
          {user.bio && <p className="text-sm text-gray-600 mt-2">{user.bio}</p>}
          {user.techStack && user.techStack.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {user.techStack.map(tech => (
                <span
                  key={tech}
                  className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full"
                >
                  {tech}
                </span>
              ))}
            </div>
          )}
          {user.location && (
            <p className="text-sm text-gray-500 mt-2">📍 {user.location}</p>
          )}
        </div>
        <div className="mt-4 flex items-center justify-between">
          {getStatusBadge()}
          {connectionStatus === 'none' && (
            <button
              onClick={handleConnect}
              disabled={loading}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Sending...' : 'Connect'}
            </button>
          )}
          {connectionStatus === 'accepted' && onRemove && (
            <button
              onClick={onRemove}
              className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
            >
              Remove
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserCard;