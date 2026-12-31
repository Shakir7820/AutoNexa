
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

const MENU = [
  { name: "Overview", path: "/dashboard", icon: "📊" },
  { name: "Customers & vehicles Information +", path: "/customersAndVehiclesInformation", icon: "👥" },
  { name: "Workshops +", path: "/workshops", icon: "🏭" },
  { name: "Employees +", path: "/employees", icon: "👨‍🔧" },
  { name: "Service Bookings", path: "/service-bookings", icon: "📅" },
  { name: "Spare Parts +", path: "/spare-parts", icon: "⚙️" },
  { name: "Billing", path: "/billing", icon: "💳" },
  { name: "Reports", path: "/reports", icon: "📈" },
  { name: "Settings", path: "/settings", icon: "⚙️" },
];

const Dashboard = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    customers: 0,
    workshops: 0,
    employees: 0,
    vehicles: 0,
    spare_parts: 0,
    waiting_customers: 0,
    in_service: 0,
    revenue: 0,
  });

  const [workshops, setWorkshops] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("access");

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const loadDashboard = async () => {
      try {
        // Logged-in user API
        const userResponse = await fetch(
          "http://127.0.0.1:8000/api/me/",
          { headers }
        );

        if (userResponse.status === 401) {
          sessionStorage.clear();
          navigate("/login", { replace: true });
          return;
        }

        if (!userResponse.ok) {
          throw new Error("Unable to load user details.");
        }

        const userData = await userResponse.json();
        setUser(userData);

        // Dashboard statistics API
        const statsResponse = await fetch(
          "http://127.0.0.1:8000/api/dashboard-stats/",
          { headers }
        );

        if (statsResponse.ok) {
          const data = await statsResponse.json();
          setStats(data);
          setWorkshops(data.workshops || []);
        }

      } catch (err) {
        setError(err.message || "Server not connected.");
      }
    };

    loadDashboard();
  }, [navigate]);

  const handleLogout = () => {
    sessionStorage.clear();
    navigate("/login", { replace: true });
  };

  const today = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const STAT_CARDS = [
    {
      label: "Total Customers",
      value: stats.customers,
      icon: "👥",
    },
    {
      label: "Total Workshops",
      value: stats.workshops,
      icon: "🏭",
    },
    {
      label: "Total Employees",
      value: stats.employees,
      icon: "👨‍🔧",
    },
    {
      label: "Vehicles",
      value: stats.vehicles,
      icon: "🚗",
    },
    {
      label: "Spare Parts",
      value: stats.spare_parts,
      icon: "⚙️",
    },
    {
      label: "Waiting Customers",
      value: stats.waiting_customers,
      icon: "⏳",
    },
    {
      label: "Vehicles In Service",
      value: stats.in_service,
      icon: "🔧",
    },
    {
      label: "Today's Revenue",
      value: `₹${stats.revenue}`,
      icon: "💰",
    },
  ];

  return (
    <div className="dashboard">

      {/* Sidebar */}
      <aside className="sidebar">

        <div>
          <h2 className="logo">AutoNexa</h2>
          <p className="sidebar-subtitle">
            GARAGE MANAGEMENT
          </p>
        </div>

        <nav className="menu">
          {MENU.map((item) => (
            <button
              key={item.name}
              className={
                window.location.pathname === item.path
                  ? "menu-item active"
                  : "menu-item"
              }
              onClick={() => navigate(item.path)}
              type="button"
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          🚪 Log Out
        </button>

      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Header */}
        <header className="topbar">

          <div>
            <h1>
              {user?.garage_name || "AutoNexa Dashboard"}
            </h1>

            <p>
              Welcome back, {user?.full_name || "User"}
            </p>

            <span className="today">{today}</span>
          </div>

        </header>

        {error && (
          <p className="error-message">{error}</p>
        )}

        {/* Statistics */}
        <section className="stats-grid">

          {STAT_CARDS.map((item) => (
            <div className="stat-card" key={item.label}>

              <div className="stat-icon">
                {item.icon}
              </div>

              <h2>{item.value}</h2>
              <p>{item.label}</p>

            </div>
          ))}

        </section>

        {/* Workshop Overview */}
        <section className="workshop">

          <div className="section-heading">
            <h2>Workshop Overview</h2>
            <p>Workshop-wise activity and availability</p>
          </div>

          <div className="workshop-grid">

            {workshops.length > 0 ? (
              workshops.map((workshop) => (
                <div
                  className="workshop-card"
                  key={workshop.id}
                >
                  <h3>{workshop.name}</h3>

                  <p>
                    Capacity: {workshop.capacity}
                  </p>

                  <p>
                    Vehicles: {workshop.vehicles}
                  </p>

                  <p>
                    Waiting: {workshop.waiting}
                  </p>

                  <span
                    className={`status ${
                      workshop.available
                        ? "ready"
                        : "booked"
                    }`}
                  >
                    {workshop.available
                      ? "Available"
                      : "Busy"}
                  </span>
                </div>
              ))
            ) : (
              <p>No workshop data available.</p>
            )}

          </div>

        </section>

      </main>

    </div>
  );
};

export default Dashboard;
