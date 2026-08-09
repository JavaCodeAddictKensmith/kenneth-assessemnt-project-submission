import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import apiService from '../../services/api';
import { Connection, User } from '../../types';
import ConnectionRequest from '../connections/ConnectionRequest';
import UserCard from '../users/UserCard';
import Alert from '../common/Alert';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const data = await apiService.getMyConnections();
      setConnections(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveConnection = async (connectionId: string) => {
    if (!window.confirm('Remove this connection?')) return;

    try {
      await apiService.removeConnection(connectionId);
      await loadDashboardData();
    } catch (err: any) {
      setError(err.message || 'Failed to remove connection');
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
      {/* Welcome Section */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800">
          Welcome back, {user?.displayName}!
        </h2>
        <p className="text-gray-600 mt-1">
          You have {connections.length} connection{connections.length !== 1 ? 's' : ''}
        </p>
      </div>

      {error && (
        <Alert type="error" message={error} onClose={() => setError(null)} />
      )}

      {/* Connection Requests */}
      <ConnectionRequest onRequestUpdate={loadDashboardData} />

      {/* Your Network */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Your Network</h3>
          <span className="text-sm text-gray-500">
            {connections.length} connections
          </span>
        </div>

        {connections.length === 0 ? (
          <p className="text-gray-500 text-center py-8">
            No connections yet. Find developers to connect with!
          </p>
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

export default Dashboard;