import { Link } from "react-router-dom";
import styles from "./Home.module.css";

export default function Home() {
  return (
    <div className={styles.container}>
      {/* Hero Section */}
      <header className={styles.hero}>
        <h1>🌾 Agronomy Assistant</h1>
        <p>AI-powered crop planning, seasonal guidance & market connect for new farmers.</p>
        <Link to="/crops" className={styles.ctaButton}>
          🚀 Get Started
        </Link>
      </header>

      {/* Features Section */}
      <section className={styles.features}>
        <div className={styles.card}>
          <h2>🌱 Crop Recommendation</h2>
          <p>Upload soil data, enter location & resources to get AI-based crop suggestions.</p>
          <Link to="/crops">👉 Try Now</Link>
        </div>

        <div className={styles.card}>
          <h2>📅 Seasonal Calendar</h2>
          <p>View a month-by-month guide for planting, growing, and harvesting crops.</p>
          <Link to="/calendar">👉 View Calendar</Link>
        </div>

        <div className={styles.card}>
          <h2>🛒 Market Connect</h2>
          <p>Connect directly with buyers & local mandis to maximize profits.</p>
          <Link to="/market">👉 Explore Market</Link>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <p>🌍 Empowering Farmers with AI & Data • Agronomy © {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}
