import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import { getAllStores } from "../../api/admin";

export default function AdminStores() {
  const { user } = useContext(AuthContext);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const res = await getAllStores(user.token);
        setStores(res.data);
      } catch (err) {
        console.error("Error loading stores:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStores();
  }, [user]);

  if (loading) return <div className="p-6">Loading stores...</div>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-6">All Stores</h2>

      <div className="bg-white p-6 rounded shadow">
        {stores.length === 0 ? (
          <p>No stores available</p>
        ) : (
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-2 border">ID</th>
                <th className="p-2 border">Name</th>
                <th className="p-2 border">Address</th>
                <th className="p-2 border">Avg Rating</th>
              </tr>
            </thead>
            <tbody>
              {stores.map((store) => (
                <tr key={store.id}>
                  <td className="p-2 border">{store.id}</td>
                  <td className="p-2 border">{store.name}</td>
                  <td className="p-2 border">{store.address}</td>
                  <td className="p-2 border">{store.avgRating || "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
