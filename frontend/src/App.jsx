import React, { useState, useEffect } from 'react'
import VoterLogin from './components/VoterLogin'
import AdminLogin from './components/AdminLogin'
import AdminDashboard from './components/AdminDashboard'

export default function App(){
  const [currentPage, setCurrentPage] = useState('home')
  const [admin, setAdmin] = useState(null)

  useEffect(() => {
    const savedAdmin = localStorage.getItem('admin')
    if (savedAdmin) {
      setAdmin(JSON.parse(savedAdmin))
      setCurrentPage('admin-dashboard')
    }
  }, [])

  const handleAdminLogout = () => {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('admin')
    setAdmin(null)
    setCurrentPage('home')
  }

  if (admin) {
    return <AdminDashboard admin={admin} onLogout={handleAdminLogout} />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {currentPage === 'home' && (
        <div className="flex items-center justify-center min-h-screen p-6">
          <div className="w-full max-w-4xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Voter Portal */}
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h2 className="text-2xl font-bold text-blue-600 mb-4">Voter Portal</h2>
                <p className="text-gray-600 mb-6">
                  Verify your identity and cast your vote securely using face recognition.
                </p>
                <button
                  onClick={() => setCurrentPage('voter')}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition"
                >
                  Start Voting
                </button>
              </div>

              {/* Admin Portal */}
              <div className="bg-white rounded-lg shadow-lg p-8">
                <h2 className="text-2xl font-bold text-purple-600 mb-4">Admin Portal</h2>
                <p className="text-gray-600 mb-6">
                  View verification audit logs and manage registered voters.
                </p>
                <button
                  onClick={() => setCurrentPage('admin')}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-lg transition"
                >
                  Admin Dashboard
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {currentPage === 'voter' && (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
          <div className="w-full max-w-xl bg-white rounded-lg shadow-lg p-6">
            <button
              onClick={() => setCurrentPage('home')}
              className="text-blue-600 hover:text-blue-800 font-semibold mb-4"
            >
              ← Back to Home
            </button>
            <header className="mb-6">
              <h1 className="text-3xl font-bold text-blue-600">SmartVote</h1>
              <p className="text-sm text-gray-500">Secure online voting with face verification</p>
            </header>
            <main>
              <VoterLogin />
            </main>
          </div>
        </div>
      )}

      {currentPage === 'admin' && (
        <AdminLogin onLoginSuccess={(admin) => {
          setAdmin(admin)
          setCurrentPage('admin-dashboard')
        }} />
      )}
    </div>
  )
}
