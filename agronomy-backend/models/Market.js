import React, { useState, useEffect } from "react";

export default function MarketConnect() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5000/api/vendors")
      .then((res) => res.json())
      .then((data) => {
        setVendors(data.vendors);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching vendors:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h1>🛒 Market Connect</h1>
      {loading && <p>Loading vendors…</p>}
      {!loading && vendors.length === 0 && <p>No vendors available.</p>}
      <div style={{ display: "grid", gap: "15px", marginTop: "20px" }}>
        {vendors.map((v, idx) => (
          <div
            key={idx}
            style={{
              padding: "15px",
              borderRadius: "8px",
              boxShadow: "0 0 10px rgba(0,0,0,0.1)",
              backgroundColor: "#f9f9f9",
            }}
          >
            <h3>{v.name}</h3>
            <p>
              <strong>Company:</strong> {v.company}
            </p>
            <p>
              <strong>Crops:</strong> {v.crops.join(", ")}
            </p>
            <p>
              <strong>Contact:</strong> {v.contact}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
