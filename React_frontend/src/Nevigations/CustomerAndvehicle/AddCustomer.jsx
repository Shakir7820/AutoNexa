
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AddCustomer.css";

function AddCustomer() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const emptyVehicle = () => ({
    vehicleType: "",
    registrationNumber: "",
    brand: "",
    model: "",
    fuelType: "",
    manufacturingYear: "",
  });

  const [customer, setCustomer] = useState({
    name: "",
    mobile: "",
    email: "",
    address: "",
  });

  const [vehicles, setVehicles] = useState([emptyVehicle()]);

  const handleCustomerChange = (e) => {
    const { name, value } = e.target;

    setCustomer((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleVehicleChange = (index, e) => {
    const { name, value } = e.target;

    setVehicles((prev) =>
      prev.map((vehicle, i) =>
        i === index
          ? { ...vehicle, [name]: value }
          : vehicle
      )
    );
  };

  const addVehicle = () => {
    setVehicles((prev) => [...prev, emptyVehicle()]);
  };

  const removeVehicle = (index) => {
    if (vehicles.length === 1) {
      alert("At least one vehicle is required.");
      return;
    }

    setVehicles((prev) =>
      prev.filter((_, i) => i !== index)
    );
  };

  // Save customer and vehicles in PostgreSQL through Django API
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    const validVehicles = vehicles.every(
      (vehicle) =>
        vehicle.vehicleType &&
        vehicle.registrationNumber.trim() &&
        vehicle.brand.trim() &&
        vehicle.model.trim()
    );

    if (!validVehicles) {
      alert("Please complete all required vehicle details.");
      return;
    }

    const accessToken = sessionStorage.getItem("access");

    if (!accessToken) {
      alert("Please login first.");
      navigate("/login");
      return;
    }

    const payload = {
      name: customer.name.trim(),
      mobile: customer.mobile.trim(),
      email: customer.email.trim(),
      address: customer.address.trim(),

      vehicles: vehicles.map((vehicle) => ({
        vehicle_type: vehicle.vehicleType,
        registration_number: vehicle.registrationNumber.trim(),
        brand: vehicle.brand.trim(),
        model: vehicle.model.trim(),
        fuel_type: vehicle.fuelType,
        manufacturing_year: vehicle.manufacturingYear
          ? Number(vehicle.manufacturingYear)
          : null,
      })),
    };

    try {
      setLoading(true);

      const response = await fetch(
        "http://127.0.0.1:8000/api/customers/",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        console.error("API Error:", data);

        if (response.status === 401) {
          alert("Login session expired. Please login again.");
          sessionStorage.removeItem("access");
          sessionStorage.removeItem("refresh");
          navigate("/login");
          return;
        }

        alert("Customer save nahi hua: " + JSON.stringify(data));
        return;
      }

      alert("Customer and vehicles saved successfully!");

      navigate("/customersAndVehiclesInformation");

    } catch (error) {
      console.error("Save Error:", error);
      alert("Django server se connection nahi ho raha hai.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="customer-page">

      <div className="page-heading">
        <div>
          <span className="eyebrow">
            WORKSHOP MANAGEMENT
          </span>

          <h1>Add New Customer</h1>

          <p>
            Register customer information and multiple vehicles.
          </p>
        </div>

        <button
          type="button"
          className="cancel-btn"
          onClick={() =>
            navigate("/customersAndVehiclesInformation")
          }
        >
          Back to Dashboard
        </button>
      </div>

      <form onSubmit={handleSubmit}>

        <div className="form-card">
          <div className="section-heading">
            <div>
              <h2>Customer Information</h2>
              <p>Enter basic customer details.</p>
            </div>
          </div>

          <div className="customer-form-grid">

            <div className="form-group">
              <label>Customer Name *</label>

              <input
                type="text"
                name="name"
                placeholder="Enter customer name"
                value={customer.name}
                onChange={handleCustomerChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Mobile Number *</label>

              <input
                type="tel"
                name="mobile"
                placeholder="Enter mobile number"
                value={customer.mobile}
                onChange={handleCustomerChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>

              <input
                type="email"
                name="email"
                placeholder="Enter email address"
                value={customer.email}
                onChange={handleCustomerChange}
              />
            </div>

            <div className="form-group">
              <label>Address *</label>

              <input
                type="text"
                name="address"
                placeholder="Enter customer address"
                value={customer.address}
                onChange={handleCustomerChange}
                required
              />
            </div>

          </div>
        </div>

        <div className="form-card vehicle-form-card">

          <div className="section-heading">
            <div>
              <h2>Vehicle Information</h2>

              <p>
                Add one or more vehicles for this customer.
              </p>
            </div>

            <span className="status-tag">
              {vehicles.length} Vehicle(s)
            </span>
          </div>

          {vehicles.map((vehicle, index) => (
            <div className="vehicle-entry" key={index}>

              <div className="vehicle-entry-heading">
                <h3>Vehicle {index + 1}</h3>

                {vehicles.length > 1 && (
                  <button
                    type="button"
                    className="remove-vehicle-btn"
                    onClick={() => removeVehicle(index)}
                  >
                    Remove Vehicle
                  </button>
                )}
              </div>

              <div className="customer-form-grid">

                <div className="form-group">
                  <label>Vehicle Type *</label>

                  <select
                    name="vehicleType"
                    value={vehicle.vehicleType}
                    onChange={(e) =>
                      handleVehicleChange(index, e)
                    }
                    required
                  >
                    <option value="">Select Vehicle Type</option>
                    <option value="Two Wheeler">Two Wheeler</option>
                    <option value="Four Wheeler">Four Wheeler</option>
                    <option value="Three Wheeler">Three Wheeler</option>
                    <option value="Commercial Vehicle">
                      Commercial Vehicle
                    </option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Registration Number *</label>

                  <input
                    type="text"
                    name="registrationNumber"
                    placeholder="MH 26 AB 1234"
                    value={vehicle.registrationNumber}
                    onChange={(e) =>
                      handleVehicleChange(index, e)
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Vehicle Brand *</label>

                  <input
                    type="text"
                    name="brand"
                    placeholder="Example: Honda, Maruti"
                    value={vehicle.brand}
                    onChange={(e) =>
                      handleVehicleChange(index, e)
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Vehicle Model *</label>

                  <input
                    type="text"
                    name="model"
                    placeholder="Enter vehicle model"
                    value={vehicle.model}
                    onChange={(e) =>
                      handleVehicleChange(index, e)
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Fuel Type</label>

                  <select
                    name="fuelType"
                    value={vehicle.fuelType}
                    onChange={(e) =>
                      handleVehicleChange(index, e)
                    }
                  >
                    <option value="">Select Fuel Type</option>
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                    <option value="CNG">CNG</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Manufacturing Year</label>

                  <input
                    type="number"
                    name="manufacturingYear"
                    placeholder="Example: 2024"
                    value={vehicle.manufacturingYear}
                    onChange={(e) =>
                      handleVehicleChange(index, e)
                    }
                  />
                </div>

              </div>
            </div>
          ))}

          <button
            type="button"
            className="add-vehicle-btn"
            onClick={addVehicle}
          >
            + Add Another Vehicle
          </button>

        </div>

        <div className="form-actions">

          <button
            type="button"
            className="cancel-btn"
            onClick={() =>
              navigate("/customersAndVehiclesInformation")
            }
          >
            Cancel
          </button>

          <button
            type="submit"
            className="primary-btn"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Customer"}
          </button>

        </div>

      </form>
    </div>
  );
}

export default AddCustomer;
