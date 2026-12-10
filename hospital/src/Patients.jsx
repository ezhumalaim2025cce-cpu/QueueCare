
import { useState } from "react";

function Patients() {
  const [patients, setPatients] = useState([]);

  const [form, setForm] = useState({
    name: "",
    age: "",
    gender: "",
    phone: "",
    email: "",
    reason: ""
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });

    setError("");
    setSuccess("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.age ||
      !form.gender ||
      !form.phone.trim() ||
      !form.reason.trim()
    ) {
      setError("Please fill all required fields.");
      return;
    }

    if (
      !/^[0-9]{10}$/.test(form.phone)
    ) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }

    if (
      Number(form.age) < 1 ||
      Number(form.age) > 120
    ) {
      setError("Please enter a valid age.");
      return;
    }

    const newPatient = {
      id: `P${String(patients.length + 1).padStart(3, "0")}`,
      ...form
    };

    setPatients([...patients, newPatient]);

    setForm({
      name: "",
      age: "",
      gender: "",
      phone: "",
      email: "",
      reason: ""
    });

    setError("");
    setSuccess("Patient registered successfully!");
  };

  return (
    <div className="patients-page">

      <div className="patient-heading">
        <div>
          <h2>Patient Management</h2>
          <p>Register and manage patient information</p>
        </div>

        <div className="patient-count">
          Total Patients: {patients.length}
        </div>
      </div>

      <div className="patient-form-card">

        <h3>➕ Register New Patient</h3>

        <form onSubmit={handleSubmit}>

          <div className="form-grid">

            <div className="form-group">
              <label>Patient Name *</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter patient name"
              />
            </div>

            <div className="form-group">
              <label>Age *</label>
              <input
                type="number"
                name="age"
                value={form.age}
                onChange={handleChange}
                placeholder="Enter age"
              />
            </div>

            <div className="form-group">
              <label>Gender *</label>
              <select
                name="gender"
                value={form.gender}
                onChange={handleChange}
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label>Phone Number *</label>
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                maxLength="10"
                placeholder="10-digit number"
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Enter email"
              />
            </div>

            <div className="form-group">
              <label>Reason for Visit *</label>
              <input
                name="reason"
                value={form.reason}
                onChange={handleChange}
                placeholder="Enter reason"
              />
            </div>

          </div>

          {error && <p className="error-message">{error}</p>}

          {success && (
            <p className="success-message">{success}</p>
          )}

          <button type="submit" className="register-btn">
            Register Patient
          </button>

        </form>
      </div>

      <div className="patient-list-card">

        <h3>Registered Patients</h3>

        {patients.length === 0 ? (
          <p className="empty-message">
            No patients registered yet.
          </p>
        ) : (

          <div className="patient-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Phone</th>
                  <th>Reason</th>
                </tr>
              </thead>

              <tbody>
                {patients.map((patient) => (
                  <tr key={patient.id}>
                    <td>{patient.id}</td>
                    <td>{patient.name}</td>
                    <td>{patient.age}</td>
                    <td>{patient.gender}</td>
                    <td>{patient.phone}</td>
                    <td>{patient.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        )}

      </div>

    </div>
  );
}

export default Patients;
