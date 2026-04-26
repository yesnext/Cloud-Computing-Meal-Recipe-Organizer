import Event from "../models/Event.js";

const calculateEventStatus = (status, dateTime, duration) => {
  if (status === "Cancelled") return "Cancelled";
  if (!dateTime || duration == null) return status;

  const now = new Date();
  const startTime = new Date(dateTime);
  const endTime = new Date(startTime.getTime() + duration * 60000);

  if (now > endTime) return "Ended";
  if (now >= startTime && now <= endTime) return "Active";
  return "Upcoming";
};

// Create a new event
export const createEvent = async (req, res) => {
  try {
    const userID = req.user.id;
    const {
      title,
      description,
      dateTime,
      duration,
      capacity,
      recipesIncluded,
      status,
    } = req.body;

    const computedStatus = calculateEventStatus(status || "Upcoming", dateTime, duration);

    const newEvent = new Event({
      title,
      description,
      dateTime,
      duration,
      capacity,
      recipesIncluded,
      organizerID: userID,
      status: computedStatus,
    });

    const savedEvent = await newEvent.save();
    res.status(201).json(savedEvent);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get all events
export const getAllEvents = async (req, res) => {
  try {
    const events = await Event.find()
      .populate("organizerID", "username email")
      .populate("recipesIncluded", "title description");

    // Dynamically update status for events whose time has passed
    const updatedEvents = await Promise.all(events.map(async (event) => {
      const newStatus = calculateEventStatus(event.status, event.dateTime, event.duration);
      if (newStatus !== event.status) {
        event.status = newStatus;
        await event.save();
      }
      return event;
    }));

    res.status(200).json(updatedEvents);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get a single event
export const getEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id)
      .populate("organizerID", "username email")
      .populate("recipesIncluded", "title description");

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    const newStatus = calculateEventStatus(event.status, event.dateTime, event.duration);
    if (newStatus !== event.status) {
      event.status = newStatus;
      await event.save();
    }

    res.status(200).json(event);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update an event
export const updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    let event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    if (event.organizerID.toString() !== req.user.id) {
      return res.status(403).json({ message: "You are not authorized to update this event" });
    }

    // Apply updates
    Object.assign(event, req.body);
    // Recalculate status
    event.status = calculateEventStatus(event.status, event.dateTime, event.duration);

    const updatedEvent = await event.save();
    res.status(200).json(updatedEvent);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete an event
export const deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    if (event.organizerID.toString() !== req.user.id) {
      return res.status(403).json({ message: "You are not authorized to delete this event" });
    }

    await Event.findByIdAndDelete(id);
    res.status(200).json({ message: "Event deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
