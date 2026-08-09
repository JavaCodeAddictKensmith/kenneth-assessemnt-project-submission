import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import apiService from '../../services/api';
import { Connection, User } from '../../types';
import Alert from '../common/Alert';

interface ConnectionRequestProps {
  onRequestUpdate?: () => void;
}

const ConnectionRequest: React.FC<ConnectionRequestProps> = ({ onRequestUpdate }) => {
  const { user } = useAuth();
  const [pendingRequests, setPendingRequests] = useState<Connection[]>([]);
  const [sentRequests, setSentRequests] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    loadRequests();
  }, []);

  const loadRequests = async () => {
    try {
      setLoading(true);
      const [pending, sent] = await Promise.all([
        apiService.getPendingRequests(),
        apiService.getSentRequests(),
      ]);
      setPendingRequests(pending);
      setSentRequests(sent);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptRequest = async (connectionId: string) => {
    try {
      setProcessingId(connectionId);
      await apiService.acceptConnectionRequest(connectionId);
      setSuccess('Connection request accepted!');

      // Update the list
      setPendingRequests(prev => prev.filter(req => req._id !== connectionId));

      // Notify parent component
      if (onRequestUpdate) onRequestUpdate();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to accept request');
      setTimeout(() => setError(null), 3000);
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectRequest = async (connectionId: string) => {
    if (!window.confirm('Are you sure you want to reject this connection request?')) {
      return;
    }

    try {
      setProcessingId(connectionId);
      await apiService.rejectConnectionRequest(connectionId);
      setSuccess('Connection request rejected');

      // Update the list
      setPendingRequests(prev => prev.filter(req => req._id !== connectionId));

      // Notify parent component
      if (onRequestUpdate) onRequestUpdate();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to reject request');
      setTimeout(() => setError(null), 3000);
    } finally {
      setProcessingId(null);
    }
  };

  const handleCancelRequest = async (connectionId: string) => {
    if (!window.confirm('Are you sure you want to cancel this request?')) {
      return;
    }

    try {
      setProcessingId(connectionId);
      await apiService.removeConnection(connectionId);
      setSuccess('Request cancelled');

      // Update the list
      setSentRequests(prev => prev.filter(req => req._id !== connectionId));

      // Notify parent component
      if (onRequestUpdate) onRequestUpdate();

      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to cancel request');
      setTimeout(() => setError(null), 3000);
    } finally {
      setProcessingId(null);
    }
  };

  const getConnectedUser = (connection: Connection): User | null => {
    const requester = typeof connection.requester === 'string' ? null : connection.requester;
    const recipient = typeof connection.recipient === 'string' ? null : connection.recipient;

    if (!requester || !recipient) return null;

    // If current user is the requester, return recipient
    if (requester._id === user?._id) {
      return recipient;
    }
    // If current user is the recipient, return requester
    if (recipient._id === user?._id) {
      return requester;
    }
    return null;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  const hasRequests = pendingRequests.length > 0 || sentRequests.length > 0;

  return (
    <div className="space-y-6">
      {/* Success and Error Alerts */}
      {success && (
        <Alert
          type="success"
          message={success}
          onClose={() => setSuccess(null)}
        />
      )}
      {error && (
        <Alert
          type="error"
          message={error}
          onClose={() => setError(null)}
        />
      )}

      {/* Pending Requests Section */}
      {pendingRequests.length > 0 && (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center">
              <span className="mr-2">📬</span>
              Pending Requests
              <span className="ml-2 px-2 py-1 bg-yellow-100 text-yellow-700 text-xs rounded-full">
                {pendingRequests.length}
              </span>
            </h3>
          </div>
          <div className="divide-y divide-gray-100">
            {pendingRequests.map((request) => {
              const requester = typeof request.requester === 'string' ? null : request.requester;
              if (!requester) return null;

              return (
                <div key={request._id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 font-semibold">
                          {requester.displayName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{requester.displayName}</p>
                          <p className="text-sm text-gray-500">@{requester.username}</p>
                          {requester.bio && (
                            <p className="text-sm text-gray-600 mt-1">{requester.bio}</p>
                          )}
                          {requester.techStack && requester.techStack.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {requester.techStack.map(tech => (
                                <span
                                  key={tech}
                                  className="px-2 py-0.5 bg-purple-50 text-purple-700 text-xs rounded-full"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}
                          {requester.location && (
                            <p className="text-xs text-gray-400 mt-1">📍 {requester.location}</p>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2 ml-4">
                      <button
                        onClick={() => handleAcceptRequest(request._id)}
                        disabled={processingId === request._id}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                      >
                        {processingId === request._id ? (
                          <>
                            <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>
                            Processing...
                          </>
                        ) : (
                          'Accept'
                        )}
                      </button>
                      <button
                        onClick={() => handleRejectRequest(request._id)}
                        disabled={processingId === request._id}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Sent Requests Section */}
      {sentRequests.length > 0 && (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-800 flex items-center">
              <span className="mr-2">📤</span>
              Sent Requests
              <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded-full">
                {sentRequests.length}
              </span>
            </h3>
          </div>
          <div className="divide-y divide-gray-100">
            {sentRequests.map((request) => {
              const recipient = typeof request.recipient === 'string' ? null : request.recipient;
              if (!recipient) return null;

              return (
                <div key={request._id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold">
                          {recipient.displayName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{recipient.displayName}</p>
                          <p className="text-sm text-gray-500">@{recipient.username}</p>
                          {recipient.techStack && recipient.techStack.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {recipient.techStack.map(tech => (
                                <span
                                  key={tech}
                                  className="px-2 py-0.5 bg-blue-50 text-blue-700 text-xs rounded-full"
                                >
                                  {tech}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3">
                      <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-sm rounded-full">
                        Pending
                      </span>
                      <button
                        onClick={() => handleCancelRequest(request._id)}
                        disabled={processingId === request._id}
                        className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {processingId === request._id ? 'Processing...' : 'Cancel'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!hasRequests && (
        <div className="bg-white rounded-xl shadow-md p-8 text-center">
          <div className="text-6xl mb-4">🔗</div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">No Connection Requests</h3>
          <p className="text-gray-500">
            You don't have any pending or sent connection requests.
            <br />
            Find developers to connect with!
          </p>
        </div>
      )}
    </div>
  );
};

export default ConnectionRequest;