import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import apiService from '../../services/api';
import { Connection, User } from '../../types';
import ConnectionRequest from './ConnectionRequest';
import UserCard from '../users/UserCard';
import Alert from '../common/Alert';

const ConnectionsList: React.FC = () => {
  const { user } = useAuth();
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadConnections();
  }, []);

  const loadConnections = async () => {
    try {
      setLoading(true);
      const data = await apiService.getMyConnections();
      setConnections(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load connections');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveConnection = async (connectionId: string) => {
    if (!window.confirm('Are you sure you want to remove this connection?')) {
      return;
    }

    try {
      await apiService.removeConnection(connectionId);
      setConnections(prev => prev.filter(conn => conn._id !== connectionId));
      // Refresh the list
      await loadConnections();
    } catch (err: any) {
      setError(err.message || 'Failed to remove connection');
      setTimeout(() => setError(null), 3000);
    }
  };

  const getConnectedUser = (connection: Connection): User | null => {
    const requester = typeof connection.requester === 'string' ? null : connection.requester;
    const recipient = typeof connection.recipient === 'string' ? null : connection.recipient;

    if (!requester || !recipient) return null;
    return requester._id === user?._id ? recipient : requester;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Error Alert */}
      {error && (
        <Alert
          type="error"
          message={error}
          onClose={() => setError(null)}
        />
      )}

      {/* Connection Requests Component */}
      <ConnectionRequest onRequestUpdate={loadConnections} />

      {/* Connections List */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">
            Your Connections
          </h3>
          <span className="text-sm text-gray-500">
            {connections.length} connection{connections.length !== 1 ? 's' : ''}
          </span>
        </div>

        {connections.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No connections yet</p>
            <p className="text-sm text-gray-400 mt-1">
              Start connecting with other developers!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {connections.map((connection) => {
              const connectedUser = getConnectedUser(connection);
              if (!connectedUser) return null;

              return (
                <UserCard
                  key={connection._id}
                  user={connectedUser}
                  connectionStatus="accepted"
                  onRemove={() => handleRemoveConnection(connection._id)}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default ConnectionsList;