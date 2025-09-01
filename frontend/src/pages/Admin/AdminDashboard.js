import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import { getDashboard, getAllUsers, createUser, getAllStores, createStore } from "../../api/admin";

export default function AdminDashboard() {
  const { user, logout } = useContext(AuthContext);
  const [dashboard, setDashboard] = useState({});
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  
  // User form state
  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    password: "",
    address: "",
    role: "USER",
  });
  
  // Store form state
  const [storeForm, setStoreForm] = useState({
    name: "",
    email: "",
    address: "",
    owner_id: "",
  });
  
  // Filter states
  const [userFilters, setUserFilters] = useState({
    name: "",
    email: "",
    address: "",
    role: "",
  });
  
  const [storeFilters, setStoreFilters] = useState({
    name: "",
    email: "",
    address: "",
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashboardRes, usersRes, storesRes] = await Promise.all([
          getDashboard(user.token),
          getAllUsers(user.token),
          getAllStores(user.token)
        ]);
        setDashboard(dashboardRes.data);
        setUsers(usersRes.data);
        setStores(storesRes.data);
      } catch (err) {
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  const handleUserFormChange = (e) => setUserForm({ ...userForm, [e.target.name]: e.target.value });
  const handleStoreFormChange = (e) => setStoreForm({ ...storeForm, [e.target.name]: e.target.value });
  const handleUserFilterChange = (e) => setUserFilters({ ...userFilters, [e.target.name]: e.target.value });
  const handleStoreFilterChange = (e) => setStoreFilters({ ...storeFilters, [e.target.name]: e.target.value });

  const handleAddUser = async (e) => {
    e.preventDefault();
    try {
      await createUser(userForm, user.token);
      alert("User added successfully");
      const resUsers = await getAllUsers(user.token, userFilters);
      setUsers(resUsers.data);
      setUserForm({ name: "", email: "", password: "", address: "", role: "USER" });
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add user");
    }
  };

  const handleAddStore = async (e) => {
    e.preventDefault();
    try {
      await createStore(storeForm, user.token);
      alert("Store added successfully");
      const resStores = await getAllStores(user.token, storeFilters);
      setStores(resStores.data);
      setStoreForm({ name: "", email: "", address: "", owner_id: "" });
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add store");
    }
  };

  const handleUserFilter = async () => {
    try {
      const res = await getAllUsers(user.token, userFilters);
      setUsers(res.data);
    } catch (err) {
      console.error("Error filtering users:", err);
    }
  };

  const handleStoreFilter = async () => {
    try {
      const res = await getAllStores(user.token, storeFilters);
      setStores(res.data);
    } catch (err) {
      console.error("Error filtering stores:", err);
    }
  };

  const clearUserFilters = async () => {
    setUserFilters({ name: "", email: "", address: "", role: "" });
    try {
      const res = await getAllUsers(user.token);
      setUsers(res.data);
    } catch (err) {
      console.error("Error clearing user filters:", err);
    }
  };

  const clearStoreFilters = async () => {
    setStoreFilters({ name: "", email: "", address: "" });
    try {
      const res = await getAllStores(user.token);
      setStores(res.data);
    } catch (err) {
      console.error("Error clearing store filters:", err);
    }
  };

  const handleLogout = () => {
    logout();
  };

  if (loading) return <div className="p-6">Loading...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Admin Dashboard</h2>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Logout
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="mb-6">
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab("dashboard")}
            className={`px-4 py-2 rounded-md transition-colors ${
              activeTab === "dashboard"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`px-4 py-2 rounded-md transition-colors ${
              activeTab === "users"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Users
          </button>
          <button
            onClick={() => setActiveTab("stores")}
            className={`px-4 py-2 rounded-md transition-colors ${
              activeTab === "stores"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Stores
          </button>
        </div>
      </div>

      {/* Dashboard Tab */}
      {activeTab === "dashboard" && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-100 p-6 rounded shadow">
              <h3 className="text-lg font-semibold text-blue-800">Total Users</h3>
              <p className="text-3xl font-bold text-blue-600">{dashboard.total_users || 0}</p>
            </div>
            <div className="bg-green-100 p-6 rounded shadow">
              <h3 className="text-lg font-semibold text-green-800">Total Stores</h3>
              <p className="text-3xl font-bold text-green-600">{dashboard.total_stores || 0}</p>
            </div>
            <div className="bg-yellow-100 p-6 rounded shadow">
              <h3 className="text-lg font-semibold text-yellow-800">Total Ratings</h3>
              <p className="text-3xl font-bold text-yellow-600">{dashboard.total_ratings || 0}</p>
            </div>
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === "users" && (
        <div className="space-y-6">
          {/* Add User Form */}
          <div className="bg-white p-6 rounded shadow">
            <h3 className="text-xl font-bold mb-4">Add New User</h3>
            <form onSubmit={handleAddUser} className="grid gap-3 md:grid-cols-2">
              <input
                name="name"
                value={userForm.name}
                onChange={handleUserFormChange}
                placeholder="Name"
                className="p-2 border rounded focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                name="email"
                value={userForm.email}
                onChange={handleUserFormChange}
                placeholder="Email"
                type="email"
                className="p-2 border rounded focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                name="password"
                value={userForm.password}
                onChange={handleUserFormChange}
                placeholder="Password"
                type="password"
                className="p-2 border rounded focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                name="address"
                value={userForm.address}
                onChange={handleUserFormChange}
                placeholder="Address"
                className="p-2 border rounded focus:ring-2 focus:ring-blue-500"
                required
              />
              <select
                name="role"
                value={userForm.role}
                onChange={handleUserFormChange}
                className="p-2 border rounded focus:ring-2 focus:ring-blue-500"
              >
                <option value="USER">User</option>
                <option value="OWNER">Owner</option>
                <option value="ADMIN">Admin</option>
              </select>
              <button
                type="submit"
                className="col-span-2 bg-blue-500 text-white py-2 rounded hover:bg-blue-600"
              >
                Add User
              </button>
            </form>
          </div>

          {/* User Filters */}
          <div className="bg-white p-6 rounded shadow">
            <h3 className="text-xl font-bold mb-4">Filter Users</h3>
            <div className="grid gap-3 md:grid-cols-4">
              <input
                name="name"
                value={userFilters.name}
                onChange={handleUserFilterChange}
                placeholder="Filter by Name"
                className="p-2 border rounded focus:ring-2 focus:ring-blue-500"
              />
              <input
                name="email"
                value={userFilters.email}
                onChange={handleUserFilterChange}
                placeholder="Filter by Email"
                className="p-2 border rounded focus:ring-2 focus:ring-blue-500"
              />
              <input
                name="address"
                value={userFilters.address}
                onChange={handleUserFilterChange}
                placeholder="Filter by Address"
                className="p-2 border rounded focus:ring-2 focus:ring-blue-500"
              />
              <select
                name="role"
                value={userFilters.role}
                onChange={handleUserFilterChange}
                className="p-2 border rounded focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Roles</option>
                <option value="USER">User</option>
                <option value="OWNER">Owner</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            <div className="mt-3 flex gap-2">
              <button
                onClick={handleUserFilter}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                Apply Filters
              </button>
              <button
                onClick={clearUserFilters}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-white p-6 rounded shadow">
            <h3 className="text-xl font-bold mb-4">Users List</h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="p-3 border text-left">ID</th>
                    <th className="p-3 border text-left">Name</th>
                    <th className="p-3 border text-left">Email</th>
                    <th className="p-3 border text-left">Address</th>
                    <th className="p-3 border text-left">Role</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-gray-50">
                      <td className="p-3 border">{u.id}</td>
                      <td className="p-3 border">{u.name}</td>
                      <td className="p-3 border">{u.email}</td>
                      <td className="p-3 border">{u.address}</td>
                      <td className="p-3 border">
                        <span className={`px-2 py-1 rounded text-xs ${
                          u.role === 'ADMIN' ? 'bg-red-100 text-red-800' :
                          u.role === 'OWNER' ? 'bg-blue-100 text-blue-800' :
                          'bg-green-100 text-green-800'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Stores Tab */}
      {activeTab === "stores" && (
        <div className="space-y-6">
          {/* Add Store Form */}
          <div className="bg-white p-6 rounded shadow">
            <h3 className="text-xl font-bold mb-4">Add New Store</h3>
            <form onSubmit={handleAddStore} className="grid gap-3 md:grid-cols-2">
              <input
                name="name"
                value={storeForm.name}
                onChange={handleStoreFormChange}
                placeholder="Store Name"
                className="p-2 border rounded focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                name="email"
                value={storeForm.email}
                onChange={handleStoreFormChange}
                placeholder="Store Email"
                type="email"
                className="p-2 border rounded focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                name="address"
                value={storeForm.address}
                onChange={handleStoreFormChange}
                placeholder="Store Address"
                className="p-2 border rounded focus:ring-2 focus:ring-blue-500"
                required
              />
              <input
                name="owner_id"
                value={storeForm.owner_id}
                onChange={handleStoreFormChange}
                placeholder="Owner ID"
                type="number"
                className="p-2 border rounded focus:ring-2 focus:ring-blue-500"
                required
              />
              <button
                type="submit"
                className="col-span-2 bg-green-500 text-white py-2 rounded hover:bg-green-600"
              >
                Add Store
              </button>
            </form>
          </div>

          {/* Store Filters */}
          <div className="bg-white p-6 rounded shadow">
            <h3 className="text-xl font-bold mb-4">Filter Stores</h3>
            <div className="grid gap-3 md:grid-cols-3">
              <input
                name="name"
                value={storeFilters.name}
                onChange={handleStoreFilterChange}
                placeholder="Filter by Name"
                className="p-2 border rounded focus:ring-2 focus:ring-blue-500"
              />
              <input
                name="email"
                value={storeFilters.email}
                onChange={handleStoreFilterChange}
                placeholder="Filter by Email"
                className="p-2 border rounded focus:ring-2 focus:ring-blue-500"
              />
              <input
                name="address"
                value={storeFilters.address}
                onChange={handleStoreFilterChange}
                placeholder="Filter by Address"
                className="p-2 border rounded focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="mt-3 flex gap-2">
              <button
                onClick={handleStoreFilter}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                Apply Filters
              </button>
              <button
                onClick={clearStoreFilters}
                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
              >
                Clear Filters
              </button>
            </div>
          </div>

          {/* Stores Table */}
          <div className="bg-white p-6 rounded shadow">
            <h3 className="text-xl font-bold mb-4">Stores List</h3>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="p-3 border text-left">ID</th>
                    <th className="p-3 border text-left">Name</th>
                    <th className="p-3 border text-left">Email</th>
                    <th className="p-3 border text-left">Address</th>
                    <th className="p-3 border text-left">Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {stores.map((store) => (
                    <tr key={store.id} className="hover:bg-gray-50">
                      <td className="p-3 border">{store.id}</td>
                      <td className="p-3 border">{store.name}</td>
                      <td className="p-3 border">{store.email}</td>
                      <td className="p-3 border">{store.address}</td>
                      <td className="p-3 border">
                        <span className="flex items-center">
                          ⭐ {store.avg_rating || "0.0"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
