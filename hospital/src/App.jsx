
import { useEffect, useState } from "react";
import "./App.css";

const API = `${
  import.meta.env.VITE_API_URL || "http://localhost:5000"
}/api/appointments`;

const navigation = [
  "Overview",
  "Appointments",
  "Patients",
  "Doctors",
  "Live Queue",
];

function StatusLabel({ status }) {
  const className = status.toLowerCase().replaceAll(" ", "-");

  return (
    <span className={`status-label status-${className}`}>
      {status}
    </span>
  );
}

function SearchBox({ value, onChange }) {
  return (
    <div className="search-box">
      <span>⌕</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search patient, token or doctor..."
      />
    </div>
  );
}

function QueueTable({ appointments }) {
  return (
    <div className="data-table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            <th>Token</th>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Time</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {appointments.length === 0 ? (
            <tr>
              <td colSpan="5">No appointments found.</td>
            </tr>
          ) : (
            appointments.map((item) => (
              <tr key={item._id}>
                <td className="token-cell">{item.token}</td>
                <td>
                  <strong>{item.patient}</strong>
                  <span className="sub-cell">Age {item.age}</span>
                </td>
                <td>{item.doctor}</td>
                <td>{item.time}</td>
                <td><StatusLabel status={item.status} /></td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function BookingModal({ onClose, onBook, doctors }) {
  const [form, setForm] = useState({
    patient: "",
    age: "",
    doctor: "",
    department: "",
    time: "",
  });

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (
      !form.patient.trim() ||
      !form.age ||
      !form.doctor.trim() ||
      !form.department.trim() ||
      !form.time
    ) {
      alert("Please fill in all fields.");
      return;
    }

    await onBook({
      ...form,
      age: Number(form.age),
    });
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="booking-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-heading">
          <div>
            <p className="eyebrow">NEW REGISTRATION</p>
            <h2>Book appointment</h2>
          </div>

          <button
            className="close-button"
            type="button"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>
            Patient name
            <input
              name="patient"
              value={form.patient}
              onChange={handleChange}
              placeholder="Enter patient name"
              required
            />
          </label>

          <label>
            Patient age
            <input
              name="age"
              type="number"
              min="1"
              max="120"
              value={form.age}
              onChange={handleChange}
              placeholder="Enter age"
              required
            />
          </label>

          <label>
            Doctor name
            <input
              name="doctor"
              value={form.doctor}
              onChange={handleChange}
              placeholder="Enter doctor name"
              list="doctor-options"
              required
            />

            <datalist id="doctor-options">
              {doctors.map((doctor) => (
                <option key={doctor} value={doctor} />
              ))}
            </datalist>
          </label>

          <label>
            Department
            <input
              name="department"
              value={form.department}
              onChange={handleChange}
              placeholder="Example: Cardiology"
              required
            />
          </label>

          <label>
            Appointment time
            <input
              name="time"
              type="time"
              value={form.time}
              onChange={handleChange}
              required
            />
          </label>

          <div className="modal-actions">
            <button
              className="cancel-action"
              type="button"
              onClick={onClose}
            >
              Cancel
            </button>

            <button className="primary-action" type="submit">
              Save appointment <span>↗</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState("");
  const [showBooking, setShowBooking] = useState(false);
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch database records when the application starts
  async function loadData() {
    try {
      setError("");

      const [appointmentResponse, doctorResponse] =
        await Promise.all([
          fetch(API),
          fetch(`${API}/doctors`),
        ]);

      if (!appointmentResponse.ok || !doctorResponse.ok) {
        throw new Error("Unable to fetch database records.");
      }

      const appointmentData = await appointmentResponse.json();
      const doctorData = await doctorResponse.json();

      setAppointments(appointmentData);
      setDoctors(doctorData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const waiting = appointments.filter(
    (item) => item.status === "Waiting"
  );

  const consulting = appointments.filter(
    (item) => item.status === "In Consultation"
  );

  const completed = appointments.filter(
    (item) => item.status === "Completed"
  );

  const patients = [
    ...new Map(
      appointments.map((item) => [item.patient, item])
    ).values(),
  ];

  const filteredAppointments = appointments.filter((item) => {
    const query = search.toLowerCase();

    return (
      item.patient.toLowerCase().includes(query) ||
      item.token.toLowerCase().includes(query) ||
      item.doctor.toLowerCase().includes(query)
    );
  });

  const currentPatient = consulting[0];

  const pageCopy = {
    Overview: {
      eyebrow: "HOSPITAL OPERATIONS / DAILY REPORT",
      title: "Queue overview.",
      description: "A live view of appointments and patient flow.",
    },
    Appointments: {
      eyebrow: "RECORDS / APPOINTMENT REGISTER",
      title: "Appointments.",
      description: "Manage appointments stored in MongoDB.",
    },
    Patients: {
      eyebrow: "DIRECTORY / PATIENT RECORDS",
      title: "Patient directory.",
      description: "View registered patient records.",
    },
    Doctors: {
      eyebrow: "MEDICAL TEAM / DIRECTORY",
      title: "Our doctors.",
      description: "Doctors recorded in the database.",
    },
    "Live Queue": {
      eyebrow: "REAL-TIME OPERATIONS / TOKEN SYSTEM",
      title: "Live queue.",
      description: "Manage patient consultation status.",
    },
  };

  function showMessage(message) {
    setNotice(message);
  }

  // Save appointment through Express API
  async function bookAppointment(form) {
    try {
      const response = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Booking failed.");
      }

      setShowBooking(false);
      showMessage(`Appointment saved. Token: ${data.token}`);

      await loadData();
    } catch (err) {
      showMessage(err.message);
    }
  }

  // Update status in MongoDB
  async function updateStatus(id, status) {
    try {
      const response = await fetch(`${API}/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed.");
      }

      showMessage(`${data.token} status updated.`);
      await loadData();
    } catch (err) {
      showMessage(err.message);
    }
  }

  async function callNextPatient() {
    if (consulting.length > 0) {
      showMessage("Complete the current consultation first.");
      return;
    }

    if (waiting.length === 0) {
      showMessage("No patients are waiting.");
      return;
    }

    await updateStatus(waiting[0]._id, "In Consultation");
  }

  const copy = pageCopy[activePage];

  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="app-shell">
      <aside className="side-rail">
        <div className="brand-lockup">
          <div className="brand-mark">
            <span />
            <span />
            <span />
          </div>

          <div>
            <div className="brand-name">
              Queue<span>Care</span>
            </div>
            <div className="brand-caption">
              HOSPITAL QUEUE SYSTEM
            </div>
          </div>
        </div>

        <p className="rail-label">WORKSPACE / MENU</p>

        <nav className="primary-nav">
          {navigation.map((item, index) => (
            <button
              key={item}
              className={`nav-item ${
                activePage === item ? "selected" : ""
              }`}
              onClick={() => {
                setActivePage(item);
                setSearch("");
              }}
            >
              <span className="nav-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{item}</span>
              <span className="nav-marker">
                {activePage === item ? "↗" : ""}
              </span>
            </button>
          ))}
        </nav>

        <div className="rail-bottom">
          <div className="rail-rule" />
          <div className="rail-hospital">HOSPITAL MANAGEMENT</div>

          <div className="rail-user">
            <div className="user-initials">AD</div>
            <div>
              <strong>Administrator</strong>
              <small>Hospital Admin</small>
            </div>
          </div>

          <p className="rail-note">
            QueueCare AI
            <br />
            Digital patient flow management.
          </p>
        </div>
      </aside>

      <main className="main-content">
        <header className="utility-bar">
          <div className="breadcrumb">
            QUEUECARE <span>/</span> {activePage.toUpperCase()}
          </div>

          <div className="utility-right">
            <div className="demo-indicator">
              <i />
              MONGODB CONNECTED APP
            </div>
            <div className="utility-date">{today}</div>
          </div>
        </header>

        <section className="page-heading">
          <div>
            <p className="eyebrow">{copy.eyebrow}</p>
            <h1>{copy.title}</h1>
            <p className="page-description">{copy.description}</p>
          </div>

          {(activePage === "Overview" ||
            activePage === "Appointments") && (
            <button
              className="primary-action"
              onClick={() => setShowBooking(true)}
            >
              New appointment <span>↗</span>
            </button>
          )}
        </section>

        {notice && (
          <div className="notice-bar">
            {notice}
            <button onClick={() => setNotice("")}>×</button>
          </div>
        )}

        {error && (
          <div className="notice-bar">
            {error}
            <button onClick={loadData}>Retry</button>
          </div>
        )}

        {loading ? (
          <section className="panel full-panel">
            Loading records from MongoDB...
          </section>
        ) : (
          <>
            {activePage === "Overview" && (
              <>
                <section className="metric-strip">
                  <div className="metric metric-lead">
                    <span className="metric-label">
                      TOTAL APPOINTMENTS
                    </span>
                    <strong>{appointments.length}</strong>
                    <span className="metric-foot">
                      Records in database
                    </span>
                  </div>

                  <div className="metric">
                    <span className="metric-label">WAITING</span>
                    <strong>{waiting.length}</strong>
                    <span className="metric-foot">
                      Awaiting consultation
                    </span>
                  </div>

                  <div className="metric">
                    <span className="metric-label">CONSULTING</span>
                    <strong>{consulting.length}</strong>
                    <span className="metric-foot">
                      Currently consulting
                    </span>
                  </div>

                  <div className="metric">
                    <span className="metric-label">COMPLETED</span>
                    <strong>{completed.length}</strong>
                    <span className="metric-foot">
                      Completed visits
                    </span>
                  </div>
                </section>

                <section className="overview-grid">
                  <div className="panel queue-panel">
                    <div className="panel-heading">
                      <div>
                        <p className="eyebrow">
                          DATABASE / PATIENT FLOW
                        </p>
                        <h2>Appointment register</h2>
                      </div>

                      <button
                        className="text-action"
                        onClick={() => setActivePage("Appointments")}
                      >
                        View all ↗
                      </button>
                    </div>

                    <QueueTable
                      appointments={appointments.slice(0, 5)}
                    />

                    <div className="queue-footer">
                      <span>
                        {appointments.length} database records
                      </span>
                      <button
                        onClick={() => setActivePage("Live Queue")}
                      >
                        Open live queue →
                      </button>
                    </div>
                  </div>

                  <div className="right-column">
                    <div className="now-card">
                      <p className="eyebrow">
                        CURRENT CONSULTATION
                      </p>

                      {currentPatient ? (
                        <>
                          <div className="now-token">
                            {currentPatient.token}
                          </div>
                          <h3>{currentPatient.patient}</h3>
                          <p>{currentPatient.doctor}</p>
                          <span className="now-state">
                            <i />
                            In consultation
                          </span>
                          <button
                            className="light-action"
                            onClick={() =>
                              updateStatus(
                                currentPatient._id,
                                "Completed"
                              )
                            }
                          >
                            Complete consultation <span>↗</span>
                          </button>
                        </>
                      ) : (
                        <>
                          <div className="now-token empty-token">—</div>
                          <h3>No active consultation</h3>
                          <p>Ready for the next patient.</p>
                          <button
                            className="light-action"
                            onClick={callNextPatient}
                          >
                            Call next patient <span>↗</span>
                          </button>
                        </>
                      )}
                    </div>

                    <div className="doctor-panel">
                      <div className="panel-heading compact-heading">
                        <div>
                          <p className="eyebrow">DATABASE DIRECTORY</p>
                          <h2>Doctors</h2>
                        </div>
                        <button
                          className="text-action"
                          onClick={() => setActivePage("Doctors")}
                        >
                          All ↗
                        </button>
                      </div>

                      {doctors.length === 0 ? (
                        <p className="empty-state">
                          No doctors recorded yet.
                        </p>
                      ) : (
                        doctors.map((doctor) => (
                          <div className="doctor-line" key={doctor}>
                            <div className="doctor-avatar">
                              {doctor.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="doctor-identity">
                              <strong>{doctor}</strong>
                              <span>Registered doctor</span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </section>

                <section className="bottom-note">
                  <div>
                    <span className="note-index">NOTE / 001</span>
                    <h2>
                      Better coordination.
                      <br />
                      Less waiting.
                    </h2>
                  </div>
                  <p>
                    QueueCare AI stores appointment records in
                    MongoDB and provides a central interface for
                    managing patient queues.
                  </p>
                </section>
              </>
            )}

            {activePage === "Appointments" && (
              <section className="panel full-panel">
                <div className="panel-heading page-panel-heading">
                  <div>
                    <p className="eyebrow">MONGODB RECORDS</p>
                    <h2>All appointments</h2>
                  </div>
                  <span className="record-count">
                    {filteredAppointments.length} RECORDS
                  </span>
                </div>

                <div className="search-row">
                  <SearchBox value={search} onChange={setSearch} />
                </div>

                <QueueTable appointments={filteredAppointments} />
              </section>
            )}

            {activePage === "Patients" && (
              <section className="panel full-panel">
                <div className="panel-heading page-panel-heading">
                  <div>
                    <p className="eyebrow">MONGODB RECORDS</p>
                    <h2>Patient directory</h2>
                  </div>
                  <span className="record-count">
                    {patients.length} PATIENTS
                  </span>
                </div>

                <div className="search-row">
                  <SearchBox value={search} onChange={setSearch} />
                </div>

                <div className="data-table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Patient</th>
                        <th>Age</th>
                        <th>Token</th>
                        <th>Doctor</th>
                        <th>Department</th>
                      </tr>
                    </thead>
                    <tbody>
                      {patients
                        .filter((item) =>
                          item.patient.toLowerCase().includes(
                            search.toLowerCase()
                          )
                        )
                        .map((item) => (
                          <tr key={item._id}>
                            <td><strong>{item.patient}</strong></td>
                            <td>{item.age}</td>
                            <td className="token-cell">{item.token}</td>
                            <td>{item.doctor}</td>
                            <td>{item.department}</td>
                          </tr>
                        ))}

                      {patients.length === 0 && (
                        <tr>
                          <td colSpan="5">No patients in database.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {activePage === "Doctors" && (
              <section className="panel full-panel">
                <div className="panel-heading page-panel-heading">
                  <div>
                    <p className="eyebrow">MONGODB DIRECTORY</p>
                    <h2>Registered doctors</h2>
                  </div>
                  <span className="record-count">
                    {doctors.length} DOCTORS
                  </span>
                </div>

                <div className="doctor-table">
                  {doctors.length === 0 ? (
                    <p className="empty-state">
                      No doctors recorded. Add an appointment with
                      a doctor to create the first doctor entry.
                    </p>
                  ) : (
                    doctors.map((doctor, index) => (
                      <div className="doctor-row" key={doctor}>
                        <span className="doctor-index">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <div className="doctor-avatar">
                          {doctor.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="doctor-identity">
                          <strong>{doctor}</strong>
                          <span>Registered in appointments</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </section>
            )}

            {activePage === "Live Queue" && (
              <section className="live-layout">
                <div className="panel live-main-panel">
                  <div className="panel-heading page-panel-heading">
                    <div>
                      <p className="eyebrow">QUEUE MANAGEMENT</p>
                      <h2>Patient waiting list</h2>
                    </div>
                    <button
                      className="primary-action small-action"
                      onClick={callNextPatient}
                    >
                      Call next patient <span>↗</span>
                    </button>
                  </div>

                  <div className="live-queue-list">
                    {appointments.length === 0 ? (
                      <p className="empty-state">
                        No appointments in the database.
                      </p>
                    ) : (
                      appointments.map((item, index) => (
                        <div
                          key={item._id}
                          className={`live-queue-item ${
                            item.status === "In Consultation"
                              ? "is-current"
                              : ""
                          }`}
                        >
                          <span className="live-position">
                            {String(index + 1).padStart(2, "0")}
                          </span>

                          <span className="live-token">
                            {item.token}
                          </span>

                          <div className="live-patient">
                            <strong>{item.patient}</strong>
                            <span>
                              {item.doctor} · {item.time}
                            </span>
                          </div>

                          <StatusLabel status={item.status} />

                          <div className="live-actions">
                            {item.status === "Waiting" && (
                              <button
                                onClick={() => {
                                  if (consulting.length > 0) {
                                    showMessage(
                                      "Complete the current consultation first."
                                    );
                                  } else {
                                    updateStatus(
                                      item._id,
                                      "In Consultation"
                                    );
                                  }
                                }}
                              >
                                Call patient
                              </button>
                            )}

                            {item.status === "In Consultation" && (
                              <button
                                onClick={() =>
                                  updateStatus(item._id, "Completed")
                                }
                              >
                                Mark complete
                              </button>
                            )}

                            {item.status === "Completed" && (
                              <span className="muted-dash">
                                Finished
                              </span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <aside className="queue-side-note">
                  <div>
                    <p className="eyebrow">QUEUE STATUS</p>
                    <div className="guide-number">{waiting.length}</div>
                    <h3>Patients waiting</h3>
                    <p>Appointments awaiting consultation.</p>
                  </div>

                  <div>
                    <div className="guide-rule" />
                    <div className="mini-count">
                      <span>CONSULTING</span>
                      <strong>{consulting.length}</strong>
                    </div>
                    <div className="mini-count">
                      <span>COMPLETED</span>
                      <strong>{completed.length}</strong>
                    </div>
                    <div className="mini-count">
                      <span>TOTAL</span>
                      <strong>{appointments.length}</strong>
                    </div>
                  </div>
                </aside>
              </section>
            )}
          </>
        )}

        <footer className="page-footer">
          <span>
            QUEUECARE AI <b>•</b> HOSPITAL QUEUE MANAGEMENT
          </span>
          <span>DATABASE-DRIVEN APPLICATION / 2026</span>
        </footer>
      </main>

      {showBooking && (
        <BookingModal
          onClose={() => setShowBooking(false)}
          onBook={bookAppointment}
          doctors={doctors}
        />
      )}
    </div>
  );
}

export default App;
