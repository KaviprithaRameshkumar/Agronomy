import { useState, useEffect } from "react";

export default function MarketConnect() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    crop: '',
    location: '',
    verified: ''
  });
  const [showAddForm, setShowAddForm] = useState(false);

  // Fetch vendors with optional filters
  const fetchVendors = async (queryParams = {}) => {
  setLoading(true);
  setError(null);

  try {
    // Build query string
    const params = new URLSearchParams();
    Object.entries(queryParams).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });

    const queryString = params.toString();
    const url = `http://localhost:5000/api/vendors${queryString ? `?${queryString}` : ''}`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // ✅ Accept both array and object formats
    if (Array.isArray(data)) {
      setVendors(data);
    } else if (data.success) {
      setVendors(data.vendors || []);
    } else {
      throw new Error(data.message || "Failed to fetch vendors");
    }
  } catch (err) {
    console.error("Error fetching vendors:", err);
    setError(err.message);
    setVendors([]);
  } finally {
    setLoading(false);
  }
};

  // Initial load
  useEffect(() => {
    fetchVendors();
  }, []);

  // Handle filter changes
  const handleFilterChange = (filterType, value) => {
    const newFilters = { ...filters, [filterType]: value };
    setFilters(newFilters);
    fetchVendors(newFilters);
  };

  // Clear all filters
  const clearFilters = () => {
    setFilters({ crop: '', location: '', verified: '' });
    fetchVendors({});
  };

  // Add new vendor
  const handleAddVendor = async (vendorData) => {
    try {
      const response = await fetch('http://localhost:5000/api/vendors', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(vendorData)
      });
      
      const data = await response.json();
      
      if (data.success) {
        setShowAddForm(false);
        fetchVendors(filters); // Refresh the list
        alert('Vendor added successfully!');
      } else {
        throw new Error(data.message);
      }
    } catch (err) {
      alert('Error adding vendor: ' + err.message);
    }
  };

  return (
    <div style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center",
        marginBottom: "30px",
        borderBottom: "2px solid #e0e0e0",
        paddingBottom: "20px"
      }}>
        <h1 style={{ margin: 0, color: "#2c5530" }}>🛒 Market Connect</h1>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          style={{
            padding: "10px 20px",
            backgroundColor: "#4CAF50",
            color: "white",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
            fontWeight: "bold"
          }}
        >
          {showAddForm ? 'Cancel' : '+ Add Vendor'}
        </button>
      </div>

      {/* Add Vendor Form */}
      {showAddForm && (
        <AddVendorForm onSubmit={handleAddVendor} onCancel={() => setShowAddForm(false)} />
      )}

      {/* Filters */}
      <div style={{ 
        backgroundColor: "#f8f9fa",
        padding: "20px",
        borderRadius: "8px",
        marginBottom: "20px",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: "15px",
        alignItems: "end"
      }}>
        <div>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Filter by Crop:
          </label>
          <input
            type="text"
            value={filters.crop}
            onChange={(e) => handleFilterChange('crop', e.target.value)}
            placeholder="e.g., Tomatoes"
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ddd",
              borderRadius: "4px"
            }}
          />
        </div>
        
        <div>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Filter by Location:
          </label>
          <input
            type="text"
            value={filters.location}
            onChange={(e) => handleFilterChange('location', e.target.value)}
            placeholder="e.g., California"
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ddd",
              borderRadius: "4px"
            }}
          />
        </div>
        
        <div>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Verified Only:
          </label>
          <select
            value={filters.verified}
            onChange={(e) => handleFilterChange('verified', e.target.value)}
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ddd",
              borderRadius: "4px"
            }}
          >
            <option value="">All Vendors</option>
            <option value="true">Verified Only</option>
            <option value="false">Unverified Only</option>
          </select>
        </div>
        
        <button
          onClick={clearFilters}
          style={{
            padding: "8px 16px",
            backgroundColor: "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          Clear Filters
        </button>
      </div>

      {/* Loading State */}
      {loading && (
        <div style={{ textAlign: "center", padding: "40px" }}>
          <p style={{ fontSize: "18px", color: "#666" }}>Loading vendors…</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div style={{ 
          backgroundColor: "#f8d7da",
          color: "#721c24",
          padding: "15px",
          borderRadius: "5px",
          marginBottom: "20px",
          border: "1px solid #f5c6cb"
        }}>
          <strong>Error:</strong> {error}
          <button
            onClick={() => fetchVendors(filters)}
            style={{
              marginLeft: "10px",
              padding: "5px 10px",
              backgroundColor: "#721c24",
              color: "white",
              border: "none",
              borderRadius: "3px",
              cursor: "pointer"
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* No Vendors Message */}
      {!loading && !error && vendors.length === 0 && (
        <div style={{ textAlign: "center", padding: "40px", color: "#666" }}>
          <p style={{ fontSize: "18px" }}>No vendors found.</p>
          <p>Try adjusting your filters or add a new vendor.</p>
        </div>
      )}

      {/* Vendors Grid */}
      <div style={{ 
        display: "grid", 
        gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
        gap: "20px",
        marginTop: "20px" 
      }}>
        {vendors.map((vendor) => (
          <VendorCard key={vendor.id} vendor={vendor} />
        ))}
      </div>
    </div>
  );
}

// Vendor Card Component
function VendorCard({ vendor }) {
  return (
    <div style={{
      padding: "20px",
      borderRadius: "12px",
      boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
      backgroundColor: "#ffffff",
      border: "1px solid #e0e0e0",
      transition: "transform 0.2s, box-shadow 0.2s",
      position: "relative"
    }}
    onMouseEnter={(e) => {
      e.target.style.transform = "translateY(-2px)";
      e.target.style.boxShadow = "0 8px 12px rgba(0,0,0,0.15)";
    }}
    onMouseLeave={(e) => {
      e.target.style.transform = "translateY(0)";
      e.target.style.boxShadow = "0 4px 6px rgba(0,0,0,0.1)";
    }}
    >
      {vendor.verified && (
        <div style={{
          position: "absolute",
          top: "10px",
          right: "10px",
          backgroundColor: "#28a745",
          color: "white",
          padding: "2px 8px",
          borderRadius: "12px",
          fontSize: "12px",
          fontWeight: "bold"
        }}>
          ✓ Verified
        </div>
      )}
      
      <h3 style={{ 
        margin: "0 0 10px 0", 
        color: "#2c5530",
        fontSize: "20px"
      }}>
        {vendor.name}
      </h3>
      
      <p style={{ margin: "8px 0", color: "#666" }}>
        <strong>Company:</strong> {vendor.company}
      </p>
      
      <p style={{ margin: "8px 0", color: "#666" }}>
        <strong>Crops:</strong> 
        <span style={{ 
          display: "block", 
          marginTop: "4px",
          fontWeight: "normal"
        }}>
          {vendor.crops.map((crop, idx) => (
            <span key={idx} style={{
              display: "inline-block",
              backgroundColor: "#e8f5e8",
              color: "#2c5530",
              padding: "2px 8px",
              borderRadius: "12px",
              fontSize: "12px",
              margin: "2px",
              fontWeight: "bold"
            }}>
              {crop}
            </span>
          ))}
        </span>
      </p>
      
      <p style={{ margin: "8px 0", color: "#666" }}>
        <strong>Contact:</strong> {vendor.contact}
      </p>
      
      {vendor.phone && (
        <p style={{ margin: "8px 0", color: "#666" }}>
          <strong>Phone:</strong> {vendor.phone}
        </p>
      )}
      
      {vendor.location && (
        <p style={{ margin: "8px 0", color: "#666" }}>
          <strong>Location:</strong> {vendor.location}
        </p>
      )}
      
      {vendor.rating > 0 && (
        <p style={{ margin: "8px 0", color: "#666" }}>
          <strong>Rating:</strong> ⭐ {vendor.rating}/5
        </p>
      )}
    </div>
  );
}

// Add Vendor Form Component
function AddVendorForm({ onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    crops: '',
    contact: '',
    phone: '',
    location: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const cropsArray = formData.crops.split(',').map(crop => crop.trim()).filter(crop => crop);
    onSubmit({
      ...formData,
      crops: cropsArray
    });
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div style={{
      backgroundColor: "#f8f9fa",
      padding: "20px",
      borderRadius: "8px",
      marginBottom: "20px",
      border: "2px solid #4CAF50"
    }}>
      <h3 style={{ marginTop: 0, color: "#2c5530" }}>Add New Vendor</h3>
      
      <form onSubmit={handleSubmit} style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
        gap: "15px"
      }}>
        <div>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Vendor Name *
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ddd",
              borderRadius: "4px"
            }}
          />
        </div>
        
        <div>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Company *
          </label>
          <input
            type="text"
            required
            value={formData.company}
            onChange={(e) => handleChange('company', e.target.value)}
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ddd",
              borderRadius: "4px"
            }}
          />
        </div>
        
        <div>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Crops * (comma-separated)
          </label>
          <input
            type="text"
            required
            value={formData.crops}
            onChange={(e) => handleChange('crops', e.target.value)}
            placeholder="e.g., Tomatoes, Lettuce, Carrots"
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ddd",
              borderRadius: "4px"
            }}
          />
        </div>
        
        <div>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Contact Email *
          </label>
          <input
            type="email"
            required
            value={formData.contact}
            onChange={(e) => handleChange('contact', e.target.value)}
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ddd",
              borderRadius: "4px"
            }}
          />
        </div>
        
        <div>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Phone
          </label>
          <input
            type="tel"
            value={formData.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ddd",
              borderRadius: "4px"
            }}
          />
        </div>
        
        <div>
          <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
            Location
          </label>
          <input
            type="text"
            value={formData.location}
            onChange={(e) => handleChange('location', e.target.value)}
            style={{
              width: "100%",
              padding: "8px",
              border: "1px solid #ddd",
              borderRadius: "4px"
            }}
          />
        </div>
        
        <div style={{ 
          gridColumn: "1 / -1", 
          display: "flex", 
          gap: "10px", 
          justifyContent: "flex-end",
          marginTop: "10px"
        }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              padding: "10px 20px",
              backgroundColor: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer"
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            style={{
              padding: "10px 20px",
              backgroundColor: "#4CAF50",
              color: "white",
              border: "none",
              borderRadius: "4px",
              cursor: "pointer",
              fontWeight: "bold"
            }}
          >
            Add Vendor
          </button>
        </div>
      </form>
    </div>
  );
}