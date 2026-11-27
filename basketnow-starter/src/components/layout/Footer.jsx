import { useNavigate } from "react-router-dom";
import Logo from "../ui/Logo";
import { useShop } from "../../context/ShopContext";
import { useCart } from "../../context/CartContext";
import { config } from "../../config/env";

/** Footer: brand, promise and cities. Developer tools (QA) appear only where the environment allows them. */
function Footer() {
  const { simulateErrors, setSimulateErrors, resetDemo } = useShop();
  const { clearCart } = useCart();
  const navigate = useNavigate();

  async function handleReset() {
    clearCart();
    navigate("/");
    await resetDemo().catch(() => {}); // POST /api/reset; the shop reloads the original data
  }

  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          <span className="logo"><Logo /></span>
          <p>Fresh groceries, daily essentials and snacks at your door in 15 minutes.</p>
        </div>
        <ul className="footer-perks">
          <li>⚡ 15-minute delivery</li>
          <li>🥬 Fresh &amp; quality checked</li>
          <li>🔒 Safe, secure payments</li>
        </ul>
        <div className="footer-cities">
          <b>We deliver in</b>
          <span>Hyderabad · Kadapa · Nellore · Vizag</span>
        </div>
      </div>

      <div className="footer-bottom">
        <span>
          © {config.appName} Technologies · v{config.version}{" "}
          <span className={`env-badge ${config.mode}`}>{config.mode}</span>
        </span>

        {/* Developer tools only where the environment allows them (VITE_ENABLE_DEV_TOOLS) */}
        {config.enableDevTools && (
          <div className="dev-tools">
            <span className="dev-label">Developer tools</span>
            <label className="toggle">
              <input type="checkbox" checked={simulateErrors} onChange={(e) => setSimulateErrors(e.target.checked)} />
              Simulate API errors
            </label>
            <button className="link" onClick={handleReset}>Reset demo data</button>
          </div>
        )}
      </div>
    </footer>
  );
}

export default Footer;