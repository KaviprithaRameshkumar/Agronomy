import { Link } from "react-router-dom";

export default function Navbar() {
  return (
    <nav
      style={{
        background: "#2E7D32",
        padding: "12px",
        display: "flex",
        gap: "20px",
        justifyContent: "center",
      }}
    >
      <Link to="/" style={{ color: "white", textDecoration: "none" }}>
        Home
      </Link>
      <Link to="/recommendation" style={{ color: "white", textDecoration: "none" }}>
        Crop Recommendation
      </Link>
      <Link to="/calendar" style={{ color: "white", textDecoration: "none" }}>
        Seasonal Calendar
      </Link>
      <Link to="/market" style={{ color: "white", textDecoration: "none" }}>
        Market Connect
      </Link>
    </nav>
  );
}

