import Event from "../models/Event.js";

// @desc    Get all events for the logged in user
// @route   GET /api/events
// @access  Private
export const getEvents = async (req, res) => {
  try {
    const events = await Event.find({ organizerID: req.user._id })
      .populate("organizerID", "name email")
      .populate("recipesIncluded", "title")
      .sort({ createdAt: -1 });

    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Private
export const getSingleEvent = async (req, res) => {
  try {
    const event = await Event.findOne({
      _id: req.params.id,
      organizerID: req.user._id,
    })
      .populate("organizerID", "name email")
      .populate("recipesIncluded", "title description");

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.status(200).json(event);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Create new event
// @route   POST /api/events
// @access  Private
export const createEvent = async (req, res) => {
  try {
    const { title, description, dateTime, duration, capacity, recipesIncluded } = req.body;

    const event = await Event.create({
      title,
      description,
      dateTime,
      duration,
      capacity,
      recipesIncluded: recipesIncluded || [],
      organizerID: req.user._id,
    });

    const populatedEvent = await Event.findById(event._id)
      .populate("organizerID", "name email")
      .populate("recipesIncluded", "title");

    res.status(201).json(populatedEvent);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private
export const editEvent = async (req, res) => {
  try {
    const event = await Event.findOneAndUpdate(
      { _id: req.params.id, organizerID: req.user._id },
      req.body,
      { new: true, runValidators: true }
    )
      .populate("organizerID", "name email")
      .populate("recipesIncluded", "title");

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.status(200).json(event);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private
export const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findOneAndDelete({
      _id: req.params.id,
      organizerID: req.user._id,
    });

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    res.status(200).json({ message: "Event deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};