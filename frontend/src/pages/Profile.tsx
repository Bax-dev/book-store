import React from 'react';
import { useAuth } from '../contexts/AuthContext';

const Profile: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Profile</h1>
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">User Information</h2>
        <p>Welcome, {user?.first_name} {user?.last_name}!</p>
        <p>Email: {user?.email}</p>
        <p>Role: {user?.role}</p>
        {/* Add more profile functionality here */}
      </div>
    </div>
  );
};

export default Profile;
