import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "../components/Layout";
import Header from "../components/Header";
import { meetingService } from "../services/meetingService";
import { userService } from "../services/userService";
import { Calendar, Clock, Trash2, Plus } from "lucide-react";

const CreateMeeting = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [selectedParticipants, setSelectedParticipants] = useState([]);
  const [filterRole, setFilterRole] = useState("All");
  const [agenda, setAgenda] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    date: "",
    time: "10:00",
    duration: 60,
    department: "",
    priority: "Medium",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const data = await userService.getAllUsers();
      setUsers(data.users);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const toggleParticipant = (userId) => {
    setSelectedParticipants((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  };

  const addAgendaItem = () => {
    setAgenda([...agenda, { title: "", priority: "Medium" }]);
  };

  const updateAgendaItem = (index, field, value) => {
    const updated = [...agenda];
    updated[index][field] = value;
    setAgenda(updated);
  };

  const removeAgendaItem = (index) => {
    setAgenda(agenda.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (selectedParticipants.length === 0) {
      setError("Please select at least one participant");
      return;
    }

    setLoading(true);

    try {
      const meetingData = {
        ...formData,
        participantIds: selectedParticipants,
        agenda: agenda.filter((item) => item.title.trim() !== ""),
      };

      const response = await meetingService.createMeeting(meetingData);
      // Navigate directly to live meeting dashboard
      navigate(`/meetings/${response.meeting._id}/live`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create meeting");
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers =
    filterRole === "All"
      ? users
      : users.filter((user) => user.role === filterRole);

  return (
    <Layout>
      <Header
        title="Create New Meeting"
        subtitle="Fill in the details below to schedule a new meeting."
      />

      <div className="p-8">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Meeting Overview */}
            <div className="lg:col-span-2 space-y-6">
              <div className="card">
                <h2 className="text-xl font-bold text-gray-900 mb-6">
                  Meeting Overview
                </h2>

                {error && (
                  <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm">
                    {error}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Meeting Title *
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      className="input-field"
                      placeholder="Project Alpha Planning Session"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Date *
                      </label>
                      <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        className="input-field"
                        min={new Date().toISOString().split("T")[0]}
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Time *
                      </label>
                      <input
                        type="time"
                        name="time"
                        value={formData.time}
                        onChange={handleChange}
                        className="input-field"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Department *
                      </label>
                      <input
                        type="text"
                        name="department"
                        value={formData.department}
                        onChange={handleChange}
                        className="input-field"
                        placeholder="Computer Science"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Priority *
                      </label>
                      <div className="flex gap-2">
                        {["High", "Medium", "Low"].map((priority) => (
                          <button
                            key={priority}
                            type="button"
                            onClick={() =>
                              setFormData({ ...formData, priority })
                            }
                            className={`flex-1 py-2 rounded-lg font-medium transition-colors ${
                              formData.priority === priority
                                ? "bg-primary-600 text-white"
                                : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                            }`}
                          >
                            {priority}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      className="input-field"
                      rows={3}
                      placeholder="Brief description of the meeting..."
                    />
                  </div>
                </div>
              </div>

              {/* Meeting Agenda */}
              <div className="card">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">
                    Meeting Agenda
                  </h2>
                  <button
                    type="button"
                    onClick={addAgendaItem}
                    className="btn-secondary flex items-center gap-2 text-sm"
                  >
                    <Plus size={16} />
                    Add Item
                  </button>
                </div>

                {agenda.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>No agenda items yet</p>
                    <button
                      type="button"
                      onClick={addAgendaItem}
                      className="btn-primary mt-4"
                    >
                      Add First Item
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {agenda.map((item, index) => (
                      <div key={index} className="flex gap-3 items-start">
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) =>
                            updateAgendaItem(index, "title", e.target.value)
                          }
                          className="input-field flex-1"
                          placeholder="Review Q1 Performance Report"
                        />
                        <select
                          value={item.priority}
                          onChange={(e) =>
                            updateAgendaItem(index, "priority", e.target.value)
                          }
                          className="input-field w-32"
                        >
                          <option value="High">High</option>
                          <option value="Medium">Medium</option>
                          <option value="Low">Low</option>
                          <option value="Optional">Optional</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => removeAgendaItem(index)}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                        >
                          <Trash2 size={20} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Invite Participants */}
            <div className="card h-fit sticky top-8">
              <h2 className="text-xl font-bold text-gray-900 mb-4">
                Invite Participants
              </h2>
              <p className="text-sm text-gray-600 mb-4">
                Select participants from the university directory.
              </p>

              {/* Search and Filter */}
              <input
                type="text"
                placeholder="Search by name or role..."
                className="input-field mb-3"
              />

              <div className="flex gap-2 mb-4">
                {["All", "Faculty", "Student", "Admin"].map((role) => (
                  <button
                    key={role}
                    type="button"
                    onClick={() => setFilterRole(role)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium ${
                      filterRole === role
                        ? "bg-primary-600 text-white"
                        : "bg-gray-200 text-gray-800"
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>

              {/* Selected count */}
              <div className="mb-3 text-sm text-gray-600">
                {selectedParticipants.length} selected
              </div>

              {/* Participants list */}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {filteredUsers.map((user) => (
                  <div
                    key={user._id}
                    onClick={() => toggleParticipant(user._id)}
                    className={`flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-colors ${
                      selectedParticipants.includes(user._id)
                        ? "border-primary-600 bg-primary-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedParticipants.includes(user._id)}
                      onChange={() => {}}
                      className="w-4 h-4"
                    />
                    <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center text-white text-sm font-semibold">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.role}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-gray-200 space-y-3">
                <button
                  type="button"
                  onClick={() => navigate("/meetings")}
                  className="btn-secondary w-full"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full disabled:opacity-50"
                >
                  {loading ? "Creating..." : "Start Meeting"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default CreateMeeting;
