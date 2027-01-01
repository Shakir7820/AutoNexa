
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./customersAndVehiclesInformation.css";

function CustomersAndVehiclesInformation() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch customers from Django API
  useEffect(() => {
    const fetchCustomers = async () => {
      const accessToken = sessionStorage.getItem("access");

      if (!accessToken) {
        alert("Please login first.");
        navigate("/login");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          "http://127.0.0.1:8000/api/customers/",
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          if (response.status === 401) {
            sessionStorage.removeItem("access");
            sessionStorage.removeItem("refresh");
            alert("Session expired. Please login again.");
            navigate("/login");
            return;
          }

          throw new Error(
            data.error || JSON.stringify(data)
          );
        }

        setCustomers(Array.isArray(data) ? data : []);

      } catch (err) {
        console.error("Customer Fetch Error:", err);
        setError(err.message || "Unable to load customers.");

      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, [navigate]);

  // Total vehicles from database records
  const totalVehicles = customers.reduce(
    (total, customer) =>
      total + (customer.vehicles?.length || 0),
    0
  );

  // Search functionality
  const filteredCustomers = customers.filter((customer) => {
    const searchText = search.toLowerCase().trim();

    const customerId = `CUST${String(customer.id).padStart(3, "0")}`;

    return (
      customer.name?.toLowerCase().includes(searchText) ||
      customer.mobile?.toLowerCase().includes(searchText) ||
      customer.email?.toLowerCase().includes(searchText) ||
      customer.address?.toLowerCase().includes(searchText) ||
      customerId.toLowerCase().includes(searchText)
    );
  });

  return (
    <div className="customer-page">

      {/* Dashboard Heading */}
      <div className="page-heading">

        <div>
          <span className="eyebrow">
            WORKSHOP MANAGEMENT
          </span>

          <h1>Customer Dashboard</h1>

          <p>
            Manage all registered customers and their vehicles.
          </p>
        </div>

        <button
          type="button"
          className="primary-btn"
          onClick={() => navigate("/addCustomer")}
        >
          + Add New Customer
        </button>

      </div>

      {/* Dashboard Statistics */}
      <div className="customer-stats">

        <div className="stat-card">
          <span>Total Customers</span>
          <h2>{customers.length}</h2>
          <small>All registered customers</small>
        </div>

        <div className="stat-card">
          <span>Total Vehicles</span>
          <h2>{totalVehicles}</h2>
          <small>All registered vehicles</small>
        </div>

        <div className="stat-card">
          <span>Customer Records</span>
          <h2>{customers.length}</h2>
          <small>Complete customer records</small>
        </div>

      </div>

      {/* Customer List */}
      <div className="form-card customer-list-card">

        <div className="section-heading">

          <div>
            <h2>All Customers</h2>

            <p>
              Complete list of registered customers.
            </p>
          </div>

          <span className="status-tag">
            {filteredCustomers.length} Customers
          </span>

        </div>

        {/* Search */}
        <div className="customer-search">

          <input
            type="text"
            placeholder="Search by name, mobile, email, address or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

        </div>

        {/* Customer Table */}
        <div className="table-responsive">

          <table className="customer-table">

            <thead>
              <tr>
                <th>Customer ID</th>
                <th>Customer Name</th>
                <th>Mobile Number</th>
                <th>Email Address</th>
                <th>Address</th>
                <th>Total Vehicles</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {loading ? (

                <tr>
                  <td colSpan="7">
                    Loading customers...
                  </td>
                </tr>

              ) : error ? (

                <tr>
                  <td colSpan="7">
                    {error}
                  </td>
                </tr>

              ) : filteredCustomers.length === 0 ? (

                <tr>
                  <td colSpan="7">
                    {search
                      ? "No matching customers found."
                      : "No customers registered yet."}
                  </td>
                </tr>

              ) : (

                filteredCustomers.map((customer) => (

                  <tr key={customer.id}>

                    <td>
                      CUST{String(customer.id).padStart(3, "0")}
                    </td>

                    <td>
                      <strong>{customer.name}</strong>
                    </td>

                    <td>{customer.mobile}</td>

                    <td>{customer.email || "-"}</td>

                    <td>{customer.address}</td>

                    <td>
                      <span className="vehicle-count">
                        {customer.vehicles?.length || 0}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="view-btn"
                        onClick={() =>
                          navigate("/customerDetails", {
                            state: { customer },
                          })
                        }
                      >
                        View
                      </button>
                    </td>

                  </tr>

                ))

              )}

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}

export default CustomersAndVehiclesInformation;
