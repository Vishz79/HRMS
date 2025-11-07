import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { getEvents, createEvent, deleteEvent } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const EventsPage = () => {
  const { token } = useAuth() as { token?: string };
  const [events, setEvents] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    title: "",
    date: "",
    description: "",
  });

  const loadEvents = async () => {
    if (!token) return;
    const data = await getEvents(token);
    setEvents(data);
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!token) return;

    await createEvent(token, formData);
    setFormData({ title: "", date: "", description: "" });
    loadEvents();
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    await deleteEvent(token, id);
    loadEvents();
  };

  useEffect(() => {
    loadEvents();
  }, [token]);

  return (
    <div style={{ padding: "20px" }}>
      <h2>Events</h2>

      {/* Create Event */}
      <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
        <Input
          placeholder="Title"
          value={formData.title}
          onChange={(e) =>
            setFormData({ ...formData, title: e.target.value })
          }
          required
        />
        <Input
          type="date"
          value={formData.date}
          onChange={(e) =>
            setFormData({ ...formData, date: e.target.value })
          }
          required
        />
        <Input
          placeholder="Description"
          value={formData.description}
          onChange={(e) =>
            setFormData({ ...formData, description: e.target.value })
          }
          required
        />
        <Button type="submit">Add Event</Button>
      </form>

      {/* List Events */}
      {events.length === 0 ? (
        <p>No events found</p>
      ) : (
        <ul>
          {events.map((ev) => (
            <li key={ev._id} style={{ marginBottom: "10px" }}>
              <strong>{ev.title}</strong> — {ev.date}
              <div>{ev.description}</div>
              <Button
                variant="destructive"
                style={{ marginTop: "4px" }}
                onClick={() => handleDelete(ev._id)}
              >
                Delete
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default EventsPage;
