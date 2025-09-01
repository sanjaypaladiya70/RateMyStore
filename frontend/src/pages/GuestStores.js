import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getGuestStores } from "../api/stores";

export default function GuestStores() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const res = await getGuestStores();
        // Map backend data to frontend format
        const mappedStores = res.data.map(store => ({
          ...store,
          avgRating: store.avg_rating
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
  }, []);

  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">Browse Stores</h2>
        <div className="flex gap-2">
          <Link
            to="/login"
            className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
          >
            Login
          </Link>
          <Link
            to="/signup"
            className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
          >
            Sign Up
          </Link>
        </div>
      </div>

      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-blue-800">
          <strong>Guest View:</strong> You're browsing stores as a guest. 
          <Link to="/signup" className="text-blue-600 hover:underline ml-1">
            Sign up
          </Link> or 
          <Link to="/login" className="text-blue-600 hover:underline ml-1">
            login
          </Link> to rate stores and access more features.
        </p>
      </div>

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
                
                <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
                  <p className="text-yellow-800 text-sm">
                    <strong>Want to rate this store?</strong> 
                    <Link to="/signup" className="text-yellow-600 hover:underline ml-1">
                      Sign up
                    </Link> or 
                    <Link to="/login" className="text-yellow-600 hover:underline ml-1">
                      login
                    </Link> to submit your rating.
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
