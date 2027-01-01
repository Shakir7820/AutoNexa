
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import "./ViewCustomerDetail.css";

function ViewCustomerDetail() {
  const navigate = useNavigate();
  const location = useLocation();

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [saving, setSaving] = useState(false);

  const customerId =
    location.state?.customer?.id ||
    sessionStorage.getItem("selectedCustomerId");

  const token = sessionStorage.getItem("access");

  const emptyVehicle = {
    vehicle_type: "",
    registration_number: "",
    brand: "",
    model: "",
    fuel_type: "",
    manufacturing_year: "",
  };

  const [vehicle, setVehicle] = useState(emptyVehicle);

  // Fetch customer details from PostgreSQL through Django
  const fetchCustomer = async () => {
    if (!customerId || !token) {
      setError("Customer ID ya login session nahi mila.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `http://127.0.0.1:8000/api/customers/${customerId}/`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Customer details load nahi hue.");
      }

      setCustomer(data);
      setError("");

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomer();
  }, [customerId]);

  // Vehicle input change
  const handleVehicleChange = (e) => {
    const { name, value } = e.target;

    setVehicle((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Add vehicle
  const handleAddVehicle = async (e) => {
    e.preventDefault();

    if (saving) return;

    try {
      setSaving(true);

      const payload = {
        ...vehicle,
        manufacturing_year: vehicle.manufacturing_year
          ? Number(vehicle.manufacturing_year)
          : null,
      };

      const response = await fetch(
        `http://127.0.0.1:8000/api/customers/${customerId}/vehicles/`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(JSON.stringify(data));
        return;
      }

      setVehicle(emptyVehicle);
      setShowAddForm(false);

      await fetchCustomer();

      alert("Vehicle added successfully!");

    } catch (err) {
      alert("Vehicle add nahi hui. Server check karein.");
    } finally {
      setSaving(false);
    }
  };

  // Delete vehicle
  const handleDeleteVehicle = async (vehicleId) => {
    if (!window.confirm("Kya aap ye vehicle delete karna chahte hain?")) {
      return;
    }

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/vehicles/${vehicleId}/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || "Vehicle delete nahi hui.");
        return;
      }

      await fetchCustomer();

      alert("Vehicle deleted successfully!");

    } catch (err) {
      alert("Server connection failed.");
    }
  };

  if (loading) {
    return (
      <div className="customer-details-page">
        <h2>Loading customer details...</h2>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="customer-details-page">
        <h2>{error || "Customer not found."}</h2>

        <button
          className="back-btn"
          onClick={() => navigate("/customersAndVehiclesInformation")}
        >
          Back to Customers
        </button>
      </div>
    );
  }

  return (
    <div className="customer-details-page">

      {/* Page Header */}
      <div className="details-header">
        <div>
          <span className="details-eyebrow">
            WORKSHOP MANAGEMENT
          </span>

          <h1>Customer Details</h1>

          <p>View customer information and manage vehicles.</p>
        </div>

        <button
          className="back-btn"
          onClick={() => navigate("/customersAndVehiclesInformation")}
        >
          Back to Customers
        </button>
      </div>

      {/* Customer Information */}
      <div className="details-card">

        <div className="details-card-heading">
          <div>
            <h2>Customer Information</h2>
            <p>Registered customer details</p>
          </div>

          <span className="read-only-tag">View Only</span>
        </div>

        <div className="details-grid">

          <div className="details-field">
            <label>Customer ID</label>
            <p>CUST{String(customer.id).padStart(3, "0")}</p>
          </div>

          <div className="details-field">
            <label>Customer Name</label>
            <p>{customer.name}</p>
          </div>

          <div className="details-field">
            <label>Mobile Number</label>
            <p>{customer.mobile}</p>
          </div>

          <div className="details-field">
            <label>Email Address</label>
            <p>{customer.email || "-"}</p>
          </div>

          <div className="details-field full-field">
            <label>Address</label>
            <p>{customer.address}</p>
          </div>

        </div>
      </div>

      {/* Vehicle Information */}
      <div className="details-card">

        <div className="details-card-heading">
          <div>
            <h2>Vehicle Information</h2>
            <p>{customer.vehicles?.length || 0} Vehicle(s)</p>
          </div>

          <button
            className="add-detail-vehicle-btn"
            onClick={() => setShowAddForm(!showAddForm)}
          >
            {showAddForm ? "Cancel" : "+ Add Vehicle"}
          </button>
        </div>

        {/* Add Vehicle Form */}
        {showAddForm && (
          <form
            className="add-detail-vehicle-form"
            onSubmit={handleAddVehicle}
          >
            <h3>Add New Vehicle</h3>

            <div className="details-grid">

              <div className="details-field">
                <label>Vehicle Type *</label>
                <select
                  name="vehicle_type"
                  value={vehicle.vehicle_type}
                  onChange={handleVehicleChange}
                  required
                >
                  <option value="">Select Vehicle Type</option>
                  <option value="Two Wheeler">Two Wheeler</option>
                  <option value="Four Wheeler">Four Wheeler</option>
                  <option value="Three Wheeler">Three Wheeler</option>
                  <option value="Commercial Vehicle">Commercial Vehicle</option>
                </select>
              </div>

              <div className="details-field">
                <label>Registration Number *</label>
                <input
                  name="registration_number"
                  value={vehicle.registration_number}
                  onChange={handleVehicleChange}
                  placeholder="MH 26 AB 1234"
                  required
                />
              </div>

              <div className="details-field">
                <label>Brand *</label>
                <input
                  name="brand"
                  value={vehicle.brand}
                  onChange={handleVehicleChange}
                  placeholder="Honda, Maruti..."
                  required
                />
              </div>

              <div className="details-field">
                <label>Model *</label>
                <input
                  name="model"
                  value={vehicle.model}
                  onChange={handleVehicleChange}
                  placeholder="Enter model"
                  required
                />
              </div>

              <div className="details-field">
                <label>Fuel Type</label>
                <select
                  name="fuel_type"
                  value={vehicle.fuel_type}
                  onChange={handleVehicleChange}
                >
                  <option value="">Select Fuel Type</option>
                  <option value="Petrol">Petrol</option>
                  <option value="Diesel">Diesel</option>
                  <option value="CNG">CNG</option>
                  <option value="Electric">Electric</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>

              <div className="details-field">
                <label>Manufacturing Year</label>
                <input
                  type="number"
                  name="manufacturing_year"
                  value={vehicle.manufacturing_year}
                  onChange={handleVehicleChange}
                  placeholder="2024"
                />
              </div>

            </div>

            <button
              type="submit"
              className="save-detail-vehicle-btn"
              disabled={saving}
            >
              {saving ? "Saving..." : "Save Vehicle"}
            </button>
          </form>
        )}

        {/* Vehicle List */}
        {customer.vehicles?.length > 0 ? (
          customer.vehicles.map((item, index) => (

            <div className="details-vehicle-item" key={item.id}>

              <div className="details-vehicle-heading">
                <h3>Vehicle {index + 1}</h3>

                <button
                  className="delete-detail-vehicle-btn"
                  onClick={() => handleDeleteVehicle(item.id)}
                >
                  Delete
                </button>
              </div>

              <div className="details-grid">

                <div className="details-field">
                  <label>Vehicle Type</label>
                  <p>{item.vehicle_type}</p>
                </div>

                <div className="details-field">
                  <label>Registration Number</label>
                  <p>{item.registration_number}</p>
                </div>

                <div className="details-field">
                  <label>Brand</label>
                  <p>{item.brand}</p>
                </div>

                <div className="details-field">
                  <label>Model</label>
                  <p>{item.model}</p>
                </div>

                <div className="details-field">
                  <label>Fuel Type</label>
                  <p>{item.fuel_type || "-"}</p>
                </div>

                <div className="details-field">
                  <label>Manufacturing Year</label>
                  <p>{item.manufacturing_year || "-"}</p>
                </div>

              </div>
            </div>

          ))
        ) : (
          <p className="no-vehicles">
            No vehicles registered for this customer.
          </p>
        )}

      </div>
    </div>
  );
}

export default ViewCustomerDetail;
