
import { useEffect, useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  NavLink,
  Navigate,
  useLocation
} from "react-router-dom";

import {
  LayoutDashboard,
  DoorOpen,
  CalendarDays,
  Activity,
  Settings as SettingsIcon,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  Thermometer,
  Droplets,
  Lightbulb,
  Wifi,
  Plus,
  Trash2,
  RefreshCw,
  Pencil,
  CheckCircle,
  XCircle
} from "lucide-react";

import "./App.css";

const API_URL = "http://localhost:5000/api";

/* =========================
   API AVEC TIMEOUT
========================= */

async function apiRequest(endpoint, options = {}, token = null) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
      signal: controller.signal
    });

    const text = await response.text();
    let data = {};

    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: text };
    }

    if (!response.ok) {
      throw new Error(
        data.message || data.error || `Erreur HTTP ${response.status}`
      );
    }

    return data;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error(
        "Le serveur ne répond pas après 10 secondes. Vérifie le backend."
      );
    }

    if (error instanceof TypeError) {
      throw new Error(
        "Impossible de contacter le serveur sur le port 5000."
      );
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

function getArray(data, key) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.data?.[key])) return data.data[key];
  return [];
}

/* =========================
   LOGIN
========================= */

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });

      const token = data.token || data.data?.token;
      const user = data.user || data.data?.user || {};

      if (!token) {
        throw new Error("Le serveur n'a pas retourné de token.");
      }

      if (!["ADMIN", "USER"].includes(user.role)) {
        throw new Error("Rôle utilisateur non reconnu.");
      }

      onLogin({ token, user });
    } catch (err) {
      setError(err.message || "Identifiants incorrects.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <Activity size={35} />
        </div>

        <h1>Smart Room</h1>
        <p>Management System</p>
        <p>Connectez-vous à votre espace Smart Room.</p>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Votre adresse email"
              required
            />
          </div>

          <div className="form-group">
            <label>Mot de passe</label>

            <div className="password-field">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Votre mot de passe"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? "Masquer" : "Afficher"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="primary-button login-button"
            disabled={loading}
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
}

/* =========================
   DASHBOARD
========================= */

function Dashboard({ token }) {
  const [rooms, setRooms] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lighting, setLighting] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const [roomData, reservationData] = await Promise.all([
        apiRequest("/rooms", {}, token),
        apiRequest("/reservations", {}, token)
      ]);

      setRooms(getArray(roomData, "rooms"));
      setReservations(getArray(reservationData, "reservations"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const activeRooms = rooms.filter((room) => room.isActive).length;

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Dashboard</h2>
          <p>Bienvenue dans votre système Smart Room Management.</p>
        </div>

        <button
          className="secondary-button"
          onClick={loadDashboard}
          type="button"
        >
          <RefreshCw size={16} /> Actualiser
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon"><DoorOpen /></div>
          <h3>Salles</h3>
          <strong>{loading ? "..." : rooms.length}</strong>
          <p>Nombre total de salles</p>
        </div>

        <div className="stat-card">
          <div className="stat-icon"><Wifi /></div>
          <h3>Salles actives</h3>
          <strong>{loading ? "..." : activeRooms}</strong>
          <p>Salles actuellement actives</p>
        </div>

        <div className="stat-card">
          <div className="stat-icon"><CalendarDays /></div>
          <h3>Réservations</h3>
          <strong>{loading ? "..." : reservations.length}</strong>
          <p>Réservations enregistrées</p>
        </div>

        <div className="stat-card">
          <div className="stat-icon"><Activity /></div>
          <h3>Température</h3>
          <strong>24 °C</strong>
          <p>Valeur de démonstration</p>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="content-card">
          <div className="card-header">
            <h3>État de l'environnement</h3>
            <Activity />
          </div>

          <div className="environment-item">
            <Thermometer />
            <div>
              <strong>24 °C</strong>
              <p>Température</p>
            </div>
          </div>

          <div className="environment-item">
            <Droplets />
            <div>
              <strong>55 %</strong>
              <p>Humidité</p>
            </div>
          </div>

          <div className="environment-item">
            <Wifi />
            <div>
              <strong>Connecté</strong>
              <p>État du système</p>
            </div>
          </div>
        </div>

        <div className="content-card">
          <div className="card-header">
            <h3>Contrôle de l'éclairage</h3>
            <Lightbulb />
          </div>

          <p>Contrôlez l'éclairage de la salle.</p>

          <div className="lighting-control">
            <strong>
              {lighting ? "Éclairage activé" : "Éclairage désactivé"}
            </strong>

            <button
              className="primary-button"
              type="button"
              onClick={() => setLighting(!lighting)}
            >
              {lighting ? "Éteindre" : "Allumer"}
            </button>
          </div>

          <p className="small-note">
            Commande de démonstration locale, non reliée à l'ESP32.
          </p>
        </div>
      </div>
    </div>
  );
}

/* =========================
   ROOMS
========================= */


/* =========================
   CLIENT DASHBOARD
========================= */

function ClientDashboard({ token }) {
  const [rooms, setRooms] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const [roomData, reservationData] = await Promise.all([
        apiRequest("/rooms", {}, token),
        apiRequest("/reservations", {}, token)
      ]);

      setRooms(getArray(roomData, "rooms").filter(room => room.isActive));
      setReservations(getArray(reservationData, "reservations"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const pending = reservations.filter(r => r.status === "PENDING").length;
  const confirmed = reservations.filter(r => r.status === "CONFIRMED").length;

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Mon espace</h2>
          <p>Bienvenue dans votre espace Smart Room Management.</p>
        </div>

        <button className="secondary-button" onClick={loadDashboard} type="button">
          <RefreshCw size={16} /> Actualiser
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon"><DoorOpen /></div>
          <h3>Salles disponibles</h3>
          <strong>{loading ? "..." : rooms.length}</strong>
          <p>Salles actives</p>
        </div>

        <div className="stat-card">
          <div className="stat-icon"><CalendarDays /></div>
          <h3>Mes réservations</h3>
          <strong>{loading ? "..." : reservations.length}</strong>
          <p>Total de mes réservations</p>
        </div>

        <div className="stat-card">
          <div className="stat-icon"><Activity /></div>
          <h3>En attente</h3>
          <strong>{loading ? "..." : pending}</strong>
          <p>Réservations à valider</p>
        </div>

        <div className="stat-card">
          <div className="stat-icon"><CheckCircle /></div>
          <h3>Confirmées</h3>
          <strong>{loading ? "..." : confirmed}</strong>
          <p>Réservations acceptées</p>
        </div>
      </div>

      <div className="content-card">
        <div className="card-header">
          <h3>Mes dernières réservations</h3>
          <CalendarDays />
        </div>

        {loading ? (
          <p>Chargement...</p>
        ) : reservations.length === 0 ? (
          <p>Vous n'avez pas encore de réservation.</p>
        ) : (
          <div className="table-container">
            <table className="reservations-table">
              <thead>
                <tr>
                  <th>Salle</th>
                  <th>Date de début</th>
                  <th>Date de fin</th>
                  <th>Statut</th>
                </tr>
              </thead>
              <tbody>
                {reservations.slice(0, 5).map(reservation => (
                  <tr key={reservation._id}>
                    <td>{reservation.room?.name || "Salle"}</td>
                    <td>{reservation.startDate ? new Date(reservation.startDate).toLocaleString() : "-"}</td>
                    <td>{reservation.endDate ? new Date(reservation.endDate).toLocaleString() : "-"}</td>
                    <td>{reservation.status || "En attente"}</td>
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
function Rooms({ token }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const initialForm = {
    name: "",
    description: "",
    min: 18,
    max: 28,
    isActive: true
  };

  const [form, setForm] = useState(initialForm);

  async function loadRooms() {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/rooms", {}, token);
      setRooms(getArray(data, "rooms"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRooms();
  }, []);

  function openAddForm() {
    setForm(initialForm);
    setEditingId(null);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  function openEditForm(room) {
    setForm({
      name: room.name || "",
      description: room.description || "",
      min: room.temperatureThreshold?.min ?? 18,
      max: room.temperatureThreshold?.max ?? 28,
      isActive: room.isActive ?? true
    });

    setEditingId(room._id);
    setError("");
    setSuccess("");
    setShowForm(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (saving) return;

    setError("");
    setSuccess("");

    const name = form.name.trim();

    if (!name) {
      setError("Le nom de la salle est obligatoire.");
      return;
    }

    if (Number(form.min) >= Number(form.max)) {
      setError(
        "La température minimale doit être inférieure à la température maximale."
      );
      return;
    }

    const roomData = {
      name,
      description: form.description.trim(),
      temperatureThreshold: {
        min: Number(form.min),
        max: Number(form.max)
      },
      humidityThreshold: {
        min: 30,
        max: 70
      },
      isActive: form.isActive
    };

    try {
      setSaving(true);

      if (editingId) {
        await apiRequest(
          `/rooms/${editingId}`,
          {
            method: "PUT",
            body: JSON.stringify(roomData)
          },
          token
        );

        setSuccess("Salle modifiée avec succès.");
      } else {
        await apiRequest(
          "/rooms",
          {
            method: "POST",
            body: JSON.stringify(roomData)
          },
          token
        );

        setSuccess("Salle ajoutée avec succès.");
      }

      setShowForm(false);
      setForm(initialForm);
      setEditingId(null);

      // On arrête l'enregistrement avant de recharger la liste.
      setSaving(false);
      await loadRooms();

    } catch (err) {
      setError("Erreur : " + err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteRoom(id) {
    if (!window.confirm("Voulez-vous vraiment supprimer cette salle ?")) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      await apiRequest(
        `/rooms/${id}`,
        { method: "DELETE" },
        token
      );

      setSuccess("Salle supprimée avec succès.");
      await loadRooms();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Rooms</h2>
          <p>Gestion des salles disponibles.</p>
        </div>

        <div className="table-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={loadRooms}
          >
            <RefreshCw size={16} /> Actualiser
          </button>

          <button
            type="button"
            className="primary-button"
            onClick={openAddForm}
          >
            <Plus size={17} /> Add Room
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {showForm && (
        <div className="content-card reservation-form-card">
          <div className="card-header">
            <h3>
              {editingId ? "Modifier la salle" : "Ajouter une salle"}
            </h3>

            <button
              type="button"
              className="secondary-button"
              onClick={() => {
                setShowForm(false);
                setError("");
              }}
            >
              Fermer
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            className="reservation-form"
            noValidate
          >
            <div className="form-group">
              <label>Nom de la salle</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Exemple : Salle 01"
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <input
                type="text"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Description de la salle"
              />
            </div>

            <div className="form-group">
              <label>Température minimale (°C)</label>
              <input
                type="number"
                value={form.min}
                onChange={(e) =>
                  setForm({ ...form, min: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Température maximale (°C)</label>
              <input
                type="number"
                value={form.max}
                onChange={(e) =>
                  setForm({ ...form, max: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group full-width">
              <label>État de la salle</label>
              <select
                value={String(form.isActive)}
                onChange={(e) =>
                  setForm({
                    ...form,
                    isActive: e.target.value === "true"
                  })
                }
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>

            <button
              type="submit"
              className="primary-button"
              disabled={saving}
            >
              {saving
                ? "Enregistrement..."
                : editingId
                  ? "Enregistrer les modifications"
                  : "Ajouter la salle"}
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <p>Chargement des salles...</p>
      ) : rooms.length === 0 ? (
        <div className="content-card">
          Aucune salle disponible.
        </div>
      ) : (
        <div className="rooms-grid">
          {rooms.map((room) => (
            <div className="content-card" key={room._id}>
              <div className="card-header">
                <h3>{room.name}</h3>
                <DoorOpen />
              </div>

              <p>{room.description || "Aucune description."}</p>

              <p>
                <strong>Température min :</strong>{" "}
                {room.temperatureThreshold?.min ?? 18} °C
              </p>

              <p>
                <strong>Température max :</strong>{" "}
                {room.temperatureThreshold?.max ?? 28} °C
              </p>

              <span className="online-status">
                <span className="status-dot"></span>
                {room.isActive ? "Active" : "Inactive"}
              </span>

              <div
                className="table-actions"
                style={{ marginTop: "20px" }}
              >
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => openEditForm(room)}
                >
                  <Pencil size={15} /> Modifier
                </button>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => deleteRoom(room._id)}
                >
                  <Trash2 size={15} /> Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


/* =========================
   CLIENT ROOMS
========================= */

function ClientRooms({ token }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadRooms() {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/rooms", {}, token);
      setRooms(getArray(data, "rooms").filter(room => room.isActive));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRooms();
  }, []);

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Salles disponibles</h2>
          <p>Consultez les salles disponibles pour vos réservations.</p>
        </div>

        <button
          type="button"
          className="secondary-button"
          onClick={loadRooms}
        >
          <RefreshCw size={16} /> Actualiser
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <p>Chargement des salles...</p>
      ) : rooms.length === 0 ? (
        <div className="content-card">
          Aucune salle disponible actuellement.
        </div>
      ) : (
        <div className="rooms-grid">
          {rooms.map(room => (
            <div className="content-card" key={room._id}>
              <div className="card-header">
                <h3>{room.name}</h3>
                <DoorOpen />
              </div>

              <p>{room.description || "Aucune description."}</p>

              <p>
                <strong>Température minimale :</strong>{" "}
                {room.temperatureThreshold?.min ?? 18} °C
              </p>

              <p>
                <strong>Température maximale :</strong>{" "}
                {room.temperatureThreshold?.max ?? 28} °C
              </p>

              <span className="online-status">
                <span className="status-dot"></span>
                Active
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
/* =========================
   RESERVATIONS
========================= */

function ClientReservations({ token }) {
  const [reservations, setReservations] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);

  const initialForm = {
    room: "",
    startDate: "",
    endDate: "",
    purpose: ""
  };

  const [form, setForm] = useState(initialForm);

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [reservationData, roomData] = await Promise.all([
        apiRequest("/reservations", {}, token),
        apiRequest("/rooms", {}, token)
      ]);

      setReservations(getArray(reservationData, "reservations"));
      setRooms(getArray(roomData, "rooms").filter(room => room.isActive));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (new Date(form.endDate) <= new Date(form.startDate)) {
      setError("La date de fin doit être après la date de début.");
      return;
    }

    try {
      setSaving(true);

      await apiRequest(
        "/reservations",
        {
          method: "POST",
          body: JSON.stringify({
            room: form.room,
            startDate: form.startDate,
            endDate: form.endDate,
            purpose: form.purpose
          })
        },
        token
      );

      setSuccess("Votre réservation a été envoyée.");
      setForm(initialForm);
      setShowForm(false);
      await loadData();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function cancelReservation(id) {
    if (!window.confirm("Voulez-vous supprimer cette réservation ?")) return;

    setError("");
    setSuccess("");

    try {
      await apiRequest(
        `/reservations/${id}`,
        { method: "DELETE" },
        token
      );

      setSuccess("Réservation supprimée.");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Mes réservations</h2>
          <p>Consultez et gérez vos réservations de salles.</p>
        </div>

        <div className="table-actions">
          <button type="button" className="secondary-button" onClick={loadData}>
            <RefreshCw size={16} /> Actualiser
          </button>

          <button
            type="button"
            className="primary-button"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={16} /> Nouvelle réservation
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {showForm && (
        <div className="content-card reservation-form-card">
          <h3>Nouvelle réservation</h3>

          <form className="reservation-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Salle</label>
              <select
                value={form.room}
                onChange={e => setForm({ ...form, room: e.target.value })}
                required
              >
                <option value="">Choisir une salle</option>
                {rooms.map(room => (
                  <option key={room._id} value={room._id}>
                    {room.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Date et heure de début</label>
              <input
                type="datetime-local"
                value={form.startDate}
                onChange={e => setForm({ ...form, startDate: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label>Date et heure de fin</label>
              <input
                type="datetime-local"
                value={form.endDate}
                onChange={e => setForm({ ...form, endDate: e.target.value })}
                required
              />
            </div>

            <div className="form-group full-width">
              <label>Motif</label>
              <input
                value={form.purpose}
                onChange={e => setForm({ ...form, purpose: e.target.value })}
                placeholder="Motif de la réservation"
                required
              />
            </div>

            <button type="submit" className="primary-button" disabled={saving}>
              {saving ? "Enregistrement..." : "Envoyer la réservation"}
            </button>
          </form>
        </div>
      )}

      <div className="content-card">
        <div className="card-header">
          <h3>Historique de mes réservations</h3>
          <CalendarDays />
        </div>

        {loading ? (
          <p>Chargement...</p>
        ) : reservations.length === 0 ? (
          <p>Vous n'avez aucune réservation.</p>
        ) : (
          <div className="table-container">
            <table className="reservations-table">
              <thead>
                <tr>
                  <th>Salle</th>
                  <th>Début</th>
                  <th>Fin</th>
                  <th>Motif</th>
                  <th>Statut</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {reservations.map(reservation => (
                  <tr key={reservation._id}>
                    <td>{reservation.room?.name || "Salle"}</td>
                    <td>{reservation.startDate ? new Date(reservation.startDate).toLocaleString() : "-"}</td>
                    <td>{reservation.endDate ? new Date(reservation.endDate).toLocaleString() : "-"}</td>
                    <td>{reservation.purpose || "-"}</td>
                    <td>
                      {reservation.status === "PENDING"
                        ? "En attente"
                        : reservation.status === "CONFIRMED"
                        ? "Confirmée"
                        : "Annulée"}
                    </td>
                    <td>
                      {reservation.status === "PENDING" && (
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => cancelReservation(reservation._id)}
                        >
                          <Trash2 size={16} /> Supprimer
                        </button>
                      )}
                    </td>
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
function Reservations({ token }) {
  const [reservations, setReservations] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);

  const initialForm = {
    room: "",
    user: "",
    startDate: "",
    endDate: "",
    purpose: ""
  };

  const [form, setForm] = useState(initialForm);

  async function loadReservations() {
    setLoading(true);
    setError("");

    try {
      const [reservationData, roomData, userData] =
        await Promise.all([
          apiRequest("/reservations", {}, token),
          apiRequest("/rooms", {}, token),
          apiRequest("/users", {}, token)
        ]);

      setReservations(getArray(reservationData, "reservations"));
      setRooms(getArray(roomData, "rooms"));
      setUsers(getArray(userData, "users"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReservations();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();

    if (saving) return;

    setError("");
    setSuccess("");

    if (!form.room || !form.user) {
      setError("Veuillez choisir une salle et un utilisateur.");
      return;
    }

    if (new Date(form.endDate) <= new Date(form.startDate)) {
      setError("La date de fin doit être après la date de début.");
      return;
    }

    try {
      setSaving(true);

      await apiRequest(
        "/reservations",
        {
          method: "POST",
          body: JSON.stringify({
            room: form.room,
            user: form.user,
            startDate: form.startDate,
            endDate: form.endDate,
            purpose: form.purpose
          })
        },
        token
      );

      setSuccess("Réservation ajoutée avec succès.");
      setForm(initialForm);
      setShowForm(false);
      setSaving(false);
      await loadReservations();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function updateStatus(id, status) {
    setError("");
    setSuccess("");

    try {
      await apiRequest(
        `/reservations/${id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status })
        },
        token
      );

      setSuccess("Statut mis à jour.");
      await loadReservations();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteReservation(id) {
    if (!window.confirm("Supprimer cette réservation ?")) return;

    try {
      await apiRequest(
        `/reservations/${id}`,
        { method: "DELETE" },
        token
      );

      setSuccess("Réservation supprimée.");
      await loadReservations();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Reservations</h2>
          <p>Gestion des réservations des salles.</p>
        </div>

        <div className="table-actions">
          <button
            type="button"
            className="secondary-button"
            onClick={loadReservations}
          >
            <RefreshCw size={16} /> Actualiser
          </button>

          <button
            type="button"
            className="primary-button"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={16} /> Nouvelle réservation
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {showForm && (
        <div className="content-card reservation-form-card">
          <h3>Ajouter une réservation</h3>

          <form
            className="reservation-form"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="form-group">
              <label>Salle</label>
              <select
                value={form.room}
                onChange={(e) =>
                  setForm({ ...form, room: e.target.value })
                }
                required
              >
                <option value="">Choisir une salle</option>
                {rooms.map((room) => (
                  <option key={room._id} value={room._id}>
                    {room.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Utilisateur</label>
              <select
                value={form.user}
                onChange={(e) =>
                  setForm({ ...form, user: e.target.value })
                }
                required
              >
                <option value="">Choisir un utilisateur</option>
                {users.map((user) => (
                  <option key={user._id} value={user._id}>
                    {user.name || user.email}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Date et heure de début</label>
              <input
                type="datetime-local"
                value={form.startDate}
                onChange={(e) =>
                  setForm({ ...form, startDate: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label>Date et heure de fin</label>
              <input
                type="datetime-local"
                value={form.endDate}
                onChange={(e) =>
                  setForm({ ...form, endDate: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group full-width">
              <label>Motif</label>
              <input
                value={form.purpose}
                onChange={(e) =>
                  setForm({ ...form, purpose: e.target.value })
                }
                placeholder="Motif de la réservation"
                required
              />
            </div>

            <button
              type="submit"
              className="primary-button"
              disabled={saving}
            >
              {saving ? "Enregistrement..." : "Enregistrer"}
            </button>
          </form>
        </div>
      )}

      <div className="content-card">
        <div className="card-header">
          <h3>Liste des réservations</h3>
          <CalendarDays />
        </div>

        {loading ? (
          <p>Chargement...</p>
        ) : reservations.length === 0 ? (
          <p>Aucune réservation disponible.</p>
        ) : (
          <div className="table-container">
            <table className="reservations-table">
              <thead>
                <tr>
                  <th>Salle</th>
                  <th>Utilisateur</th>
                  <th>Début</th>
                  <th>Fin</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {reservations.map((reservation) => (
                  <tr key={reservation._id}>
                    <td>{reservation.room?.name || "Salle"}</td>

                    <td>
                      {reservation.user?.name ||
                        reservation.user?.email ||
                        "Utilisateur"}
                    </td>

                    <td>
                      {reservation.startDate
                        ? new Date(reservation.startDate).toLocaleString()
                        : "-"}
                    </td>

                    <td>
                      {reservation.endDate
                        ? new Date(reservation.endDate).toLocaleString()
                        : "-"}
                    </td>

                    <td>{reservation.status || "En attente"}</td>

                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() =>
                            updateStatus(reservation._id, "CONFIRMED")
                          }
                          title="Accepter"
                        >
                          <CheckCircle size={16} />
                        </button>

                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() =>
                            updateStatus(reservation._id, "CANCELLED")
                          }
                          title="Refuser"
                        >
                          <XCircle size={16} />
                        </button>

                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() =>
                            deleteReservation(reservation._id)
                          }
                          title="Supprimer"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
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

/* =========================
   COMFORT
========================= */

function Comfort({ token }) {
  const [measurement, setMeasurement] = useState(null);
  const [measurements, setMeasurements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadMeasurements = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiRequest("/measurements", {}, token);
        const measurements = getArray(data, "measurements");
        setMeasurements(measurements);

        if (measurements.length > 0) {
          setMeasurement(measurements[0]);
        } else {
          setMeasurement(null);
        }
      } catch (err) {
        setError(err.message || "Erreur de récupération des mesures.");
      } finally {
        setLoading(false);
      }
    };

    loadMeasurements();

    const intervalId = setInterval(loadMeasurements, 5000);

    return () => clearInterval(intervalId);
  }, [token]);

  const temperature = measurement?.temperature;
  const humidity = measurement?.humidity;

  const comfort =
    temperature !== undefined &&
    humidity !== undefined &&
    temperature >= 18 &&
    temperature <= 28 &&
    humidity >= 30 &&
    humidity <= 70;

  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Comfort Index</h2>
          <p>Suivi des conditions de confort de la salle.</p>
        </div>
      </div>

      {loading ? (
        <div className="content-card">Chargement des mesures...</div>
      ) : error ? (
        <div className="content-card">{error}</div>
      ) : !measurement ? (
        <div className="content-card">
          Aucune mesure disponible. Le capteur n'a pas encore envoyé de données.
        </div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon"><Thermometer /></div>
              <h3>Température</h3>
              <strong>{temperature} °C</strong>
              <p>Mesure réelle du capteur</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon"><Droplets /></div>
              <h3>Humidité</h3>
              <strong>{humidity} %</strong>
              <p>Mesure réelle du capteur</p>
            </div>

            <div className="stat-card">
              <div className="stat-icon"><Activity /></div>
              <h3>Indice de confort</h3>
              <strong>{comfort ? "Bon" : "À vérifier"}</strong>
              <p>Selon les seuils configurés</p>
            </div>
          </div>

          <div className="content-card">
            <h3>Analyse du confort</h3>
            <p>Température recommandée : 18 à 28 °C.</p>
            <p>Humidité recommandée : 30 à 70 %.</p>
            <p>
              État actuel :{" "}
              <strong>
                {comfort ? "Conditions confortables" : "Conditions à vérifier"}
              </strong>
            </p>
            <p className="small-note">
              Dernière mesure : {new Date(measurement.timestamp).toLocaleString("fr-FR")}
            </p>
          </div>
          <div className="content-card">
            <h3>Historique des mesures</h3>
            <div style={{ overflowX: "auto" }}>
              <table>
                <thead>
                  <tr>
                    <th>Température</th>
                    <th>Humidité</th>
                    <th>Source</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {measurements.slice(0, 10).map((item) => (
                    <tr key={item._id}>
                      <td>{item.temperature} °C</td>
                      <td>{item.humidity} %</td>
                      <td>{item.source}</td>
                      <td>{new Date(item.timestamp).toLocaleString("fr-FR")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
/* =========================
   SETTINGS
========================= */

function Settings({ user, darkMode, setDarkMode }) {
  return (
    <div className="page-content">
      <div className="page-heading">
        <div>
          <h2>Settings</h2>
          <p>Paramètres de votre application.</p>
        </div>
      </div>

      <div className="content-card">
        <div className="card-header">
          <h3>Apparence</h3>
          {darkMode ? <Moon /> : <Sun />}
        </div>

        <p>Choisissez le thème de votre application.</p>

        <button
          className="primary-button"
          type="button"
          onClick={() => setDarkMode(!darkMode)}
        >
          {darkMode ? <Sun size={17} /> : <Moon size={17} />}
          {darkMode
            ? "Activer le mode clair"
            : "Activer le mode sombre"}
        </button>
      </div>

      <div className="content-card">
        <h3>Informations du compte</h3>
        <p>
          <strong>Nom :</strong>{" "}
          {user?.name || "Administrateur"}
        </p>
        <p>
          <strong>Email :</strong>{" "}
          {user?.email || "Non renseigné"}
        </p>
        <p>
          <strong>Rôle :</strong>{" "}
          {user?.role || "ADMIN"}
        </p>
      </div>

      <div className="content-card">
        <h3>À propos</h3>
        <p>Smart Room Management System</p>
        <p>Gestion intelligente des salles et de leur environnement.</p>
      </div>
    </div>
  );
}

/* =========================
   LAYOUT
========================= */

function DashboardLayout({ session, onLogout }) {
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const location = useLocation();

  useEffect(() => {
    document.body.classList.toggle("dark-theme", darkMode);

    return () => {
      document.body.classList.remove("dark-theme");
    };
  }, [darkMode]);

  useEffect(() => {
    setMobileMenu(false);
  }, [location.pathname]);

  const isAdmin = session.user?.role === "ADMIN";

  const navigation = isAdmin
    ? [
        { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
        { path: "/rooms", label: "Rooms", icon: DoorOpen },
        { path: "/reservations", label: "Reservations", icon: CalendarDays },
        { path: "/comfort", label: "Comfort Index", icon: Activity },
        { path: "/settings", label: "Settings", icon: SettingsIcon }
      ]
    : [
        { path: "/dashboard", label: "Mon espace", icon: LayoutDashboard },
        { path: "/rooms", label: "Salles disponibles", icon: DoorOpen },
        { path: "/reservations", label: "Mes réservations", icon: CalendarDays },
        { path: "/settings", label: "Mon profil", icon: SettingsIcon }
      ];

  return (
    <div className={`app-layout ${darkMode ? "dark-theme" : ""}`}>
      {mobileMenu && (
        <button
          className="mobile-overlay"
          onClick={() => setMobileMenu(false)}
          aria-label="Fermer le menu"
        />
      )}

      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <Activity size={27} />

          <div>
            <strong>Smart Room</strong>
            <span>Management</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Fermer"
          >
            <X />
          </button>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-section-title">MENU PRINCIPAL</p>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  isActive ? "nav-link active" : "nav-link"
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <button className="logout-button" onClick={onLogout}>
            <LogOut size={18} />
            Déconnexion
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="top-header">
          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenu(true)}
            aria-label="Ouvrir le menu"
          >
            <Menu />
          </button>

          <div className="header-title">
            <h3>Smart Room Management</h3>
          </div>

          <div className="header-actions">
            <button
              className="theme-toggle"
              onClick={() => setDarkMode(!darkMode)}
              title={darkMode ? "Mode clair" : "Mode sombre"}
              aria-label="Changer de thème"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <div className="header-user">
              <span className="user-avatar">{session.user?.name?.charAt(0)?.toUpperCase() || "U"}</span>
              <span>
                {session.user?.name || (session.user?.role === "ADMIN" ? "Administrateur" : "Utilisateur")}
              </span>
            </div>
          </div>
        </header>

        <Routes>
          <Route
            path="/"
            element={<Navigate to="/dashboard" replace />}
          />

          <Route
            path="/dashboard"
            element={session.user?.role === "ADMIN" ? <Dashboard token={session.token} /> : <ClientDashboard token={session.token} />}
          />

          <Route
            path="/rooms"
            element={session.user?.role === "ADMIN" ? <Rooms token={session.token} /> : <ClientRooms token={session.token} />}
          />

          <Route
            path="/reservations"
            element={session.user?.role === "ADMIN" ? <Reservations token={session.token} /> : <ClientReservations token={session.token} />}
          />

          <Route
            path="/comfort"
            element={<Comfort token={session.token} />}
          />

          <Route
            path="/settings"
            element={
              <Settings
                user={session.user}
                darkMode={darkMode}
                setDarkMode={setDarkMode}
              />
            }
          />

          <Route
            path="*"
            element={<Navigate to="/dashboard" replace />}
          />
        </Routes>
      </main>
    </div>
  );
}

/* =========================
   APP PRINCIPALE
========================= */

function App() {
  const [session, setSession] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem("smartRoomSession")) || null
      );
    } catch {
      return null;
    }
  });

  function handleLogin(newSession) {
    localStorage.setItem(
      "smartRoomSession",
      JSON.stringify(newSession)
    );

    setSession(newSession);
  }

  function handleLogout() {
    localStorage.removeItem("smartRoomSession");
    setSession(null);
  }

  return (
    <BrowserRouter>
      {session?.token ? (
        <DashboardLayout
          session={session}
          onLogout={handleLogout}
        />
      ) : (
        <Login onLogin={handleLogin} />
      )}
    </BrowserRouter>
  );
}

export default App;


















