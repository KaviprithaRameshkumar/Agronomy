import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar/Navbar";
import Home from "./pages/Home/Home";
import CropRecommendation from "./pages/CropRecommendation/CropRecommendation";
import SeasonalCalendar from "./pages/SeasonalCalendar/SeasonalCalendar";
import MarketConnect from "./pages/MarketConnect/MarketConnect";

export default function App() {
  return (
    <>
      <Navbar />
      <main style={{ padding: "16px", maxWidth: "960px", margin: "0 auto" }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/recommendation" element={<CropRecommendation />} />
          <Route path="/calendar" element={<SeasonalCalendar />} />
          <Route path="/market" element={<MarketConnect />} />
        </Routes>
      </main>
    </>
  );
}
