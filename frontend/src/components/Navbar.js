import { useContext } from "react";
import { Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);

  if (!user) return null; // hide navbar if not logged in

  return (
    <nav className="bg-gray-800 text-white px-6 py-3 flex justify-between items-center">
      <div className="flex space-x-4">
        {user.role === "USER" && (
          <Link to="/stores" className="hover:underline">Stores</Link>
        )}
        {user.role === "OWNER" && (
          <Link to="/owner/dashboard" className="hover:underline">Owner Dashboard</Link>
        )}
        {user.role === "ADMIN" && (
          <>
            <Link to="/admin/dashboard" className="hover:underline">Admin Dashboard</Link>
            <Link to="/admin/stores" className="hover:underline">Stores</Link>
            <Link to="/admin/users" className="hover:underline">Users</Link>
          </>
        )}
      </div>

      <div className="flex items-center space-x-4">
        <span>{user.name} ({user.role})</span>
        <button
          onClick={logout}
          className="bg-red-500 hover:bg-red-600 px-3 py-1 rounded"
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
