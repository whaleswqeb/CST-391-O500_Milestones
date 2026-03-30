import API from "./api";

const eventsService = {

  getEvents: async () => {
    try {
      const response = await API.get("/events");
    
      return response.data.events || response.data || [];
    } catch (error) {
      console.error("Error fetching events:", error);
      throw error;
    }
  },


  createEvent: async (eventData) => {
    try {
      const response = await API.post("/events", eventData);
      return response.data;
    } catch (error) {
      console.error("Error creating event:", error);
      throw error;
    }
  },


  updateEvent: async (eventData) => {
    try {
      const response = await API.put("/events", eventData);
      return response.data;
    } catch (error) {
      console.error("Error updating event:", error);
      throw error;
    }
  },


  deleteEvent: async (id) => {
    try {
      const response = await API.delete(`/events/${id}`);
      return response.data;
    } catch (error) {
      console.error("Error deleting event:", error);
      throw error;
    }
  },


  searchByTitle: async (searchTerm) => {
    try {
      const response = await API.get(`/events/search/title/${searchTerm}`);
      return response.data;
    } catch (error) {
      console.error("Error searching events:", error);
      throw error;
    }
  },


  getByDate: async (date) => {
    try {
      const response = await API.get(`/events/date/${date}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching events by date:", error);
      throw error;
    }
  },


  getByResource: async (resourceId) => {
    try {
      const response = await API.get(`/events/resource/${resourceId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching events by resource:", error);
      throw error;
    }
  },
};

export default eventsService;
