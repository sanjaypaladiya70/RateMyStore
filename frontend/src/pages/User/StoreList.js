import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import { getStores, submitRating, searchStores, updateUserPassword } from "../../api/stores";

export default function StoreList() {
  const { user, logout } = useContext(AuthContext);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("stores");
  
  // Password update form state
  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const res = await getStores(user.token);
        // Map backend data to frontend format
        const mappedStores = res.data.map(store => ({
          ...store,
          avgRating: store.avg_rating,
          userRating: store.user_rating
        }));
        setStores(mappedStores);
      } catch (err) {
        console.error("Error fetching stores:", err);
        setError("Failed to load stores");
      } finally {
        setLoading(false);
      }
    };
    fetchStores();
  }, [user]);

  const handleRating = async (storeId, rating) => {
    try {
      await submitRating(storeId, rating, user.token);
      alert("Rating submitted!");
      
      // Refresh the stores data to get updated ratings
      const res = searchQuery ? await searchStores(searchQuery, user.token) : await getStores(user.token);
      const mappedStores = res.data.map(store => ({
        ...store,
        avgRating: store.avg_rating,
        userRating: store.user_rating
      }));
      setStores(mappedStores);
    } catch (err) {
      console.error("Error submitting rating:", err);
      alert("Failed to submit rating");
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      // If search is empty, fetch all stores
      const res = await getStores(user.token);
      const mappedStores = res.data.map(store => ({
        ...store,
        avgRating: store.avg_rating,
        userRating: store.user_rating
      }));
      setStores(mappedStores);
      return;
    }

    try {
      const res = await searchStores(searchQuery, user.token);
      const mappedStores = res.data.map(store => ({
        ...store,
        avgRating: store.avg_rating,
        userRating: store.user_rating
      }));
      setStores(mappedStores);
    } catch (err) {
      console.error("Error searching stores:", err);
      alert("Failed to search stores");
    }
  };

  const clearSearch = async () => {
    setSearchQuery("");
    const res = await getStores(user.token);
    const mappedStores = res.data.map(store => ({
      ...store,
      avgRating: store.avg_rating,
      userRating: store.user_rating
    }));
    setStores(mappedStores);
  };

  const handlePasswordChange = (e) => {
    setPasswordForm({ ...passwordForm, [e.target.name]: e.target.value });
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("New passwords do not match");
      return;
    }

    setPasswordLoading(true);
    try {
      await updateUserPassword(passwordForm.oldPassword, passwordForm.newPassword, user.token);
      alert("Password updated successfully!");
      setPasswordForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update password");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">User Dashboard</h2>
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
            onClick={() => setActiveTab("stores")}
            className={`px-4 py-2 rounded-md transition-colors ${
              activeTab === "stores"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Stores
          </button>
          <button
            onClick={() => setActiveTab("password")}
            className={`px-4 py-2 rounded-md transition-colors ${
              activeTab === "password"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Update Password
          </button>
        </div>
      </div>

      {/* Stores Tab */}
      {activeTab === "stores" && (
        <div className="space-y-6">
          {/* Search Section */}
          <div className="bg-white p-6 rounded shadow">
            <h3 className="text-xl font-bold mb-4">Search Stores</h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by store name or address..."
                className="flex-1 p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
              <button
                onClick={handleSearch}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                Search
              </button>
              <button
                onClick={clearSearch}
                className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Stores List */}
          <div className="bg-white p-6 rounded shadow">
            <h3 className="text-xl font-bold mb-4">Available Stores</h3>
            {stores.length === 0 ? (
              <p className="text-gray-500">No stores found.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {stores.map((store) => (
                  <div key={store.id} className="bg-gray-50 shadow rounded p-4">
                    <h4 className="text-xl font-semibold">{store.name}</h4>
                    <p className="text-gray-600">{store.address}</p>
                    <p className="mt-2">⭐ Overall Rating: {store.avgRating || "0.0"}</p>

                    <div className="mt-3">
                      <span className="mr-2">Your Rating:</span>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => handleRating(store.id, star)}
                          className={`px-2 text-xl ${
                            store.userRating >= star
                              ? "text-yellow-500"
                              : "text-gray-400"
                          }`}
                        >
                          ★
                        </button>
                      ))}
                      {store.userRating && (
                        <span className="ml-2 text-sm text-gray-600">
                          ({store.userRating}/5)
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Password Update Tab */}
      {activeTab === "password" && (
        <div className="bg-white p-6 rounded shadow">
          <h3 className="text-xl font-bold mb-4">Update Password</h3>
          <form onSubmit={handlePasswordUpdate} className="max-w-md space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current Password
              </label>
              <input
                type="password"
                name="oldPassword"
                value={passwordForm.oldPassword}
                onChange={handlePasswordChange}
                className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <input
                type="password"
                name="newPassword"
                value={passwordForm.newPassword}
                onChange={handlePasswordChange}
                className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                Password must be 8-16 characters, include 1 uppercase letter and 1 special character
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={passwordForm.confirmPassword}
                onChange={handlePasswordChange}
                className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
            </div>
            
            <button
              type="submit"
              disabled={passwordLoading}
              className="w-full bg-blue-500 text-white py-2 rounded hover:bg-blue-600 disabled:opacity-50"
            >
              {passwordLoading ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
