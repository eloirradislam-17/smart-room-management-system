
// =========================
// ROOMS
// =========================

function Rooms({ token }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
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
      setRooms(data.rooms || data);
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
    setError("");
    setSuccess("");

    if (Number(form.min) >= Number(form.max)) {
      setError("La température minimale doit être inférieure à la température maximale.");
      return;
    }

    const roomData = {
      name: form.name.trim(),
      description: form.description.trim(),
      temperatureThreshold: {
        min: Number(form.min),
        max: Number(form.max)
      },
      isActive: form.isActive
    };

    try {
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

      await loadRooms();
    } catch (err) {
      setError(err.message);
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
          <button className="secondary-button" onClick={loadRooms}>
            <RefreshCw size={16} />
            Actualiser
          </button>

          <button className="primary-button" onClick={openAddForm}>
            <Plus size={17} />
            Add Room
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      {showForm && (
        <div className="content-card reservation-form-card">
          <div className="card-header">
            <h3>{editingId ? "Modifier la salle" : "Ajouter une salle"}</h3>

            <button
              className="secondary-button"
              type="button"
              onClick={() => setShowForm(false)}
            >
              Fermer
            </button>
          </div>

          <form onSubmit={handleSubmit} className="reservation-form">
            <div className="form-group">
              <label htmlFor="roomName">Nom de la salle</label>
              <input
                id="roomName"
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
              <label htmlFor="roomDescription">Description</label>
              <input
                id="roomDescription"
                type="text"
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                placeholder="Description de la salle"
              />
            </div>

            <div className="form-group">
              <label htmlFor="minTemperature">Température minimale (°C)</label>
              <input
                id="minTemperature"
                type="number"
                value={form.min}
                onChange={(e) =>
                  setForm({ ...form, min: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="maxTemperature">Température maximale (°C)</label>
              <input
                id="maxTemperature"
                type="number"
                value={form.max}
                onChange={(e) =>
                  setForm({ ...form, max: e.target.value })
                }
                required
              />
            </div>

            <div className="form-group full-width">
              <label htmlFor="roomStatus">État de la salle</label>
              <select
                id="roomStatus"
                value={String(form.isActive)}
                onChange={(e) =>
                  setForm({ ...form, isActive: e.target.value === "true" })
                }
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>

            <button type="submit" className="primary-button">
              {editingId ? "Enregistrer les modifications" : "Ajouter la salle"}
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

              <div className="table-actions" style={{ marginTop: "20px" }}>
                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => openEditForm(room)}
                >
                  Modifier
                </button>

                <button
                  type="button"
                  className="secondary-button"
                  onClick={() => deleteRoom(room._id)}
                >
                  <Trash2 size={16} />
                  Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
