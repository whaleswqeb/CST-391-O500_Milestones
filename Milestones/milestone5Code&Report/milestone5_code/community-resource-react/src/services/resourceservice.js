import API from "./api";

const resourcesService = {
 
  getResources: async () => {
    try {
      const response = await API.get("/resources");
      return response.data.resources || [];
    } catch (error) {
      console.error("Error fetching resources:", error);
      throw error;
    }
  },


  createResource: async (resourceData) => {
    try {
      const response = await API.post("/resources", resourceData);
      return response.data;
    } catch (error) {
      console.error("Error creating resource:", error);
      throw error;
    }
  },


  updateResource: async (resourceData) => {
    try {
      const response = await API.put("/resources", resourceData);
      return response.data;
    } catch (error) {
      console.error("Error updating resource:", error);
      throw error;
    }
  },


  deleteResource: async (id) => {
    try {
      const response = await API.delete(`/resources/${id}`);
      return response.data;
    } catch (error) {
      console.error("Error deleting resource:", error);
      throw error;
    }
  },

 
  searchByName: async (searchTerm) => {
    try {
      const response = await API.get(`/resources/search/name/${searchTerm}`);
      return response.data;
    } catch (error) {
      console.error("Error searching resources:", error);
      throw error;
    }
  },

 
  getByCategory: async (category) => {
    try {
      const response = await API.get(`/resources/category/${category}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching resources by category:", error);
      throw error;
    }
  },


  getByAvailability: async (status) => {
    try {
      const response = await API.get(`/resources/availability/${status}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching resources by availability:", error);
      throw error;
    }
  },
};

export default resourcesService;
