import React from "react";

export default function Profile() {
  const staff = {
    name: "Juan Dela Cruz",
    email: "juan.delacruz@msu.edu.ph",
    position: "Scholarship Staff",
    department: "Scholarship and Grants Office",
    phone: "+63 912 345 6789",
    joined: "March 2024",
  };

  return (
    <div className="min-h-screen bg-[honeydew] p-8">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-lg p-8">
        {/* Header */}
        <div className="flex items-center gap-6 mb-6">
          <img
            src="https://ui-avatars.com/api/?name=Juan+Dela+Cruz&background=6ee7b7&color=fff"
            alt="Profile"
            className="w-24 h-24 rounded-full border-4 border-green-300"
          />
          <div>
            <h1 className="text-3xl font-bold text-green-800">{staff.name}</h1>
            <p className="text-gray-600">{staff.position}</p>
            <p className="text-gray-500 text-sm">{staff.department}</p>
          </div>
        </div>

        {/* Divider */}
        <hr className="my-6 border-green-200" />

        {/* Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <p className="text-gray-500 text-sm">Email</p>
            <p className="text-gray-800 font-semibold">{staff.email}</p>
          </div>
          <div>
            <p className="text-gray-500 text-sm">Phone</p>
            <p className="text-gray-800 font-semibold">{staff.phone}</p>
          </div>
          <div>
            <p className="text-gray-500 text-sm">Department</p>
            <p className="text-gray-800 font-semibold">{staff.department}</p>
          </div>
          <div>
            <p className="text-gray-500 text-sm">Joined</p>
            <p className="text-gray-800 font-semibold">{staff.joined}</p>
          </div>
        </div>

        {/* Edit Button */}
        <div className="mt-8 text-right">
          <button className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg shadow-md transition-all">
            Edit Profile
          </button>
        </div>
      </div>
    </div>
  );
}
