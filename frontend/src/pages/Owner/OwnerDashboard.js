import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import { getOwnerStores, getStoreRatings, updatePassword } from "../../api/owner";

export default function OwnerDashboard() {
  const { user, logout } = useContext(AuthContext);
  const [stores, setStores] = useState([]);
  const [detailedRatings, setDetailedRatings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("stores");
  
  // Password update form state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [passwordLoading, setPasswordLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [storesRes, ratingsRes] = await Promise.all([
          getOwnerStores(user.token),
          getStoreRatings(user.token)
        ]);
        
        // Map stores data
        const mappedStores = storesRes.data.map(store => ({
          ...store,
          avgRating: store.avg_rating,
          totalRatings: store.total_ratings
        }));
        setStores(mappedStores);
        setDetailedRatings(ratingsRes.data);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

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
      await updatePassword(passwordForm.currentPassword, passwordForm.newPassword, user.token);
      alert("Password updated successfully!");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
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
        <h2 className="text-2xl font-bold">Owner Dashboard</h2>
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
            My Stores
          </button>
          <button
            onClick={() => setActiveTab("ratings")}
            className={`px-4 py-2 rounded-md transition-colors ${
              activeTab === "ratings"
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Detailed Ratings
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
        <div className="bg-white p-6 rounded shadow">
          <h3 className="text-xl font-bold mb-4">My Stores</h3>
          {stores.length === 0 ? (
            <p className="text-gray-500">No stores found. Contact admin to add stores.</p>
          ) : (
            <div className="space-y-4">
              {stores.map((store) => (
                <div key={store.id} className="border rounded p-4">
                  <h4 className="text-lg font-semibold">{store.name}</h4>
                  <p className="text-gray-600">{store.address}</p>
                  <div className="mt-2 flex items-center gap-4">
                    <p>⭐ Avg Rating: {store.avgRating || "0.0"}</p>
                    <p className="text-sm text-gray-500">({store.totalRatings} ratings)</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Detailed Ratings Tab */}
      {activeTab === "ratings" && (
        <div className="bg-white p-6 rounded shadow">
          <h3 className="text-xl font-bold mb-4">Detailed Ratings</h3>
          {detailedRatings.length === 0 ? (
            <p className="text-gray-500">No ratings found for your stores.</p>
          ) : (
            <div className="space-y-6">
              {detailedRatings.map((storeData) => (
                <div key={storeData.store_id} className="border rounded p-4">
                  <h4 className="text-lg font-semibold mb-2">{storeData.store_name}</h4>
                  <p className="text-gray-600 mb-3">{storeData.store_address}</p>
                  
                  {storeData.ratings.length === 0 ? (
                    <p className="text-gray-500">No ratings yet</p>
                  ) : (
                    <div className="space-y-2">
                      <h5 className="font-medium">User Ratings:</h5>
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="bg-gray-50">
                              <th className="text-left p-2">User Name</th>
                              <th className="text-left p-2">Email</th>
                              <th className="text-left p-2">Rating</th>
                              <th className="text-left p-2">Date</th>
                            </tr>
                          </thead>
                          <tbody>
                            {storeData.ratings.map((rating, idx) => (
                              <tr key={idx} className="border-t">
                                <td className="p-2">{rating.user_name}</td>
                                <td className="p-2">{rating.user_email}</td>
                                <td className="p-2">
                                  <span className="flex items-center">
                                    {"★".repeat(rating.rating)}
                                    <span className="text-gray-400 ml-1">
                                      {"★".repeat(5 - rating.rating)}
                                    </span>
                                    <span className="ml-2">({rating.rating}/5)</span>
                                  </span>
                                </td>
                                <td className="p-2">
                                  {new Date(rating.rating_date).toLocaleDateString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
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
                name="currentPassword"
                value={passwordForm.currentPassword}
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
