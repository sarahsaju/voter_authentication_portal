import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function AdminDashboard({ admin, onLogout }) {
  const [verifications, setVerifications] = useState([]);
  const [voters, setVoters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('verifications');
  const [selectedVerification, setSelectedVerification] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (activeTab === 'verifications') {
      fetchVerifications(token);
    } else {
      fetchVoters(token);
    }
  }, [activeTab]);

  const fetchVerifications = async (token) => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/audit', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setVerifications(response.data.verifications || []);
    } catch (error) {
      console.error('Error fetching verifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchVoters = async (token) => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/voters', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setVoters(response.data.voters || []);
    } catch (error) {
      console.error('Error fetching voters:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-blue-600 text-white p-6 shadow-md">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-blue-100">Voter Authentication Audit & Management</p>
          </div>
          <div className="text-right">
            <p className="text-sm">Logged in as: <strong>{admin?.email}</strong></p>
            <button
              onClick={onLogout}
              className="mt-2 px-4 py-2 bg-red-500 hover:bg-red-600 rounded text-white text-sm font-semibold"
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-gray-300 bg-white">
        <div className="max-w-6xl mx-auto flex">
          <button
            onClick={() => setActiveTab('verifications')}
            className={`px-6 py-4 font-semibold border-b-2 transition ${
              activeTab === 'verifications'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            Verification Audit ({verifications.length})
          </button>
          <button
            onClick={() => setActiveTab('voters')}
            className={`px-6 py-4 font-semibold border-b-2 transition ${
              activeTab === 'voters'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-800'
            }`}
          >
            Registered Voters ({voters.length})
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto p-6">
        {loading && <div className="text-center py-8">Loading...</div>}

        {!loading && activeTab === 'verifications' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Verification Audit Log</h2>
            {verifications.length === 0 ? (
              <p className="text-gray-600">No verifications recorded yet.</p>
            ) : (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Voter ID</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Timestamp</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Similarity</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Result</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {verifications.map((v, idx) => (
                      <tr key={idx} className="border-b hover:bg-gray-50">
                        <td className="px-6 py-3 text-sm text-gray-800">{v.id_visible}</td>
                        <td className="px-6 py-3 text-sm text-gray-600">
                          {new Date(v.timestamp).toLocaleString()}
                        </td>
                        <td className="px-6 py-3 text-sm font-semibold">
                          {(parseFloat(v.similarity) || 0).toFixed(4)}
                        </td>
                        <td className="px-6 py-3 text-sm">
                          <span
                            className={`px-3 py-1 rounded-full text-white text-xs font-bold ${
                              v.result === 'MATCH' ? 'bg-green-500' : 'bg-red-500'
                            }`}
                          >
                            {v.result}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-sm">
                          <button
                            onClick={() => setSelectedVerification(v)}
                            className="text-blue-600 hover:text-blue-800 font-semibold"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {!loading && activeTab === 'voters' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Registered Voters</h2>
            {voters.length === 0 ? (
              <p className="text-gray-600">No voters registered yet.</p>
            ) : (
              <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">ID Visible</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Name</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Registered</th>
                    </tr>
                  </thead>
                  <tbody>
                    {voters.map((voter, idx) => (
                      <tr key={idx} className="border-b hover:bg-gray-50">
                        <td className="px-6 py-3 text-sm text-gray-800 font-mono">{voter.id_visible}</td>
                        <td className="px-6 py-3 text-sm text-gray-800">{voter.name}</td>
                        <td className="px-6 py-3 text-sm text-gray-600">{voter.email}</td>
                        <td className="px-6 py-3 text-sm">
                          <span className={`px-3 py-1 rounded-full text-white text-xs font-bold ${
                            voter.enrolled ? 'bg-green-500' : 'bg-yellow-500'
                          }`}>
                            {voter.enrolled ? 'Active' : 'Pending'}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-sm text-gray-600">
                          {new Date(voter.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Details Modal */}
      {selectedVerification && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full p-6">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Verification Details</h3>

            <div className="space-y-4 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-600 text-sm font-semibold">Voter ID</p>
                  <p className="text-gray-800 font-mono">{selectedVerification.id_visible}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm font-semibold">Timestamp</p>
                  <p className="text-gray-800">{new Date(selectedVerification.timestamp).toLocaleString()}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-600 text-sm font-semibold">Similarity Score</p>
                  <p className="text-gray-800 font-bold text-lg">
                    {(parseFloat(selectedVerification.similarity) || 0).toFixed(4)}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm font-semibold">Result</p>
                  <p className={`font-bold text-lg ${
                    selectedVerification.result === 'MATCH' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {selectedVerification.result}
                  </p>
                </div>
              </div>

              {selectedVerification.stdout && (
                <div>
                  <p className="text-gray-600 text-sm font-semibold mb-2">Verification Output</p>
                  <pre className="bg-gray-100 p-3 rounded text-xs overflow-auto max-h-32 text-gray-800">
                    {selectedVerification.stdout}
                  </pre>
                </div>
              )}

              {selectedVerification.attempt_image_path && (
                <div>
                  <p className="text-gray-600 text-sm font-semibold mb-2">Attempt Image</p>
                  <p className="text-gray-600 text-sm font-mono">{selectedVerification.attempt_image_path}</p>
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedVerification(null)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
