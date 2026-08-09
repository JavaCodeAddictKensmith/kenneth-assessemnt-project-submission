import React, { useState, useEffect } from 'react';
import { User } from '../../types';
import apiService from '../../services/api';
import UserCard from './UserCard';
import Alert from '../common/Alert';

const UserList: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [techFilter, setTechFilter] = useState('');
  const [connections, setConnections] = useState<Set<string>>(new Set());
  const [pendingRequests, setPendingRequests] = useState<Set<string>>(new Set());
  const [sentRequests, setSentRequests] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadUsers();
    loadConnectionData();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await apiService.getUsers();
      setUsers(data);
      setFilteredUsers(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const loadConnectionData = async () => {
    try {
      const [connectionsData, pendingData, sentData] = await Promise.all([
        apiService.getMyConnections(),
        apiService.getPendingRequests(),
        apiService.getSentRequests(),
      ]);

      const connectedIds = new Set<string>();
      connectionsData.forEach(conn => {
        const requesterId = typeof conn.requester === 'string' ? conn.requester : conn.requester._id;
        const recipientId = typeof conn.recipient === 'string' ? conn.recipient : conn.recipient._id;
        connectedIds.add(requesterId);
        connectedIds.add(recipientId);
      });
      setConnections(connectedIds);

      const pendingIds = new Set<string>();
      pendingData.forEach(conn => {
        const requesterId = typeof conn.requester === 'string' ? conn.requester : conn.requester._id;
        pendingIds.add(requesterId);
      });
      setPendingRequests(pendingIds);

      const sentIds = new Set<string>();
      sentData.forEach(conn => {
        const recipientId = typeof conn.recipient === 'string' ? conn.recipient : conn.recipient._id;
        sentIds.add(recipientId);
      });
      setSentRequests(sentIds);
    } catch (err) {
      console.error('Failed to load connection data:', err);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const data = await apiService.getUsers({
        search: searchTerm || undefined,
        tech: techFilter || undefined,
      });
      setFilteredUsers(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = async () => {
    setSearchTerm('');
    setTechFilter('');
    await loadUsers();
  };

  const getConnectionStatus = (userId: string): 'accepted' | 'pending' | 'sent' | 'none' => {
    if (connections.has(userId)) return 'accepted';
    if (pendingRequests.has(userId)) return 'pending';
    if (sentRequests.has(userId)) return 'sent';
    return 'none';
  };

  if (loading && users.length === 0) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Find Developers</h2>
        <div className="flex flex-wrap gap-3">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by name..."
            className="flex-1 min-w-[200px] px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <input
            type="text"
            value={techFilter}
            onChange={(e) => setTechFilter(e.target.value)}
            placeholder="Filter by tech..."
            className="flex-1 min-w-[200px] px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-purple-500 focus:outline-none"
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button
            onClick={handleSearch}
            className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Search
          </button>
          <button
            onClick={handleClear}
            className="px-6 py-2 border-2 border-purple-600 text-purple-600 rounded-lg hover:bg-purple-600 hover:text-white transition-colors"
          >
            Clear
          </button>
        </div>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredUsers.length === 0 ? (
          <p className="text-gray-500 text-center col-span-full py-8">
            No users found
          </p>
        ) : (
          filteredUsers.map((user) => (
            <UserCard
              key={user._id}
              user={user}
              connectionStatus={getConnectionStatus(user._id)}
              onConnect={loadConnectionData}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default UserList;