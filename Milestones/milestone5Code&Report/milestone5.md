# Milestone 5 – React Frontend Implementation

**Course:** Web Application Development  
**Application Name:** Community Resource & Event Management System  
**Author:** Adewale Olaom 
**Instructor:** Robert (Bobby) Estey  
**Date:** March 27, 2026 

---

## Project Overview

The Community Resource and Event Management System is a web application designed to help community organizations — such as churches, non-profits, clubs, and student groups — manage shared resources and schedule events. This milestone transitions the frontend from Angular (Milestone 4) to React, while maintaining full integration with the existing Node.js/Express REST API and MySQL database backend.

---

# 1. Introduction

Milestone 5 focuses on rebuilding the frontend client using **React**, replacing the Angular client developed in Milestone 4. The React application connects to the same Node.js/Express REST API and MySQL database used in previous milestones.

The React frontend provides a complete user interface for managing community resources and events, including full CRUD (Create, Read, Update, Delete) functionality. Navigation is handled through React Router, and the application uses a **Bootstrap NavBar** for consistent, responsive navigation across all pages.

Key objectives of this milestone include:

- Building a functional React application integrated with the existing REST API
- Implementing list, create, read, update, and delete operations for resources and events
- Providing Bootstrap-based application navigation
- Ensuring the UI reflects the effect of all CRUD operations in real time

**Screen Cast URL:** https://www.loom.com/share/fa26a74b9f204c3dba3708644053e697

---

# 2. Design Updates

## 2.1 Summary of Changes

This milestone introduces the React frontend as a replacement for the Angular client. The backend API and database schema remain unchanged from Milestone 3 and Milestone 4. The primary changes are confined to the frontend layer.

| Update | Description | Status |
|--------|-------------|--------|
| Frontend framework | Replaced Angular with React (Create React App) | Complete |
| Navigation | Replaced Angular Router with React Router v6 | Complete |
| UI framework | Bootstrap 5 via CDN integrated into React components | Complete |
| State management | React component state (useState, useEffect hooks) | Complete |
| API communication | Axios used for HTTP requests to REST API | Complete |
| CRUD – Resources | Full list, create, read, update, delete implemented | Complete |
| CRUD – Events | Full list, create, read, update, delete implemented | Complete |
| Form validation | Client-side validation on required fields | Complete |
| Bootstrap NavBar | Responsive navbar with links to all major views | Complete |

## 2.2 Known Issues / TO DO Items

| Issue | Description | Priority |
|-------|-------------|----------|
| No authentication | The application does not require user login; all operations are open | Low |
| No pagination | Resource and event lists load all records at once | Low |
| Error handling | API errors are logged to console but not always displayed to the user | Medium |
| Image preview | Image URL field accepts input but no preview is rendered | Low |

---

# 3. React Application Architecture

The React application follows a component-based architecture with a service layer for API communication.

## 3.1 Architectural Layers

**Component Layer**  
Handles UI rendering and user interaction. Each page (resource list, resource form, event list, event form) is a separate functional component.

**Service Layer**  
A dedicated `api.js` module using Axios centralizes all HTTP communication with the backend REST API.

**Routing Layer**  
React Router v6 manages client-side navigation between views without page reloads.

**State Layer**  
React hooks (`useState`, `useEffect`) manage component-level state for data fetching and form inputs.

## 3.2 Project Structure

```
src/
├── components/
│   ├── NavBar.js
│   ├── ResourceList.js
│   ├── ResourceForm.js
│   ├── EventList.js
│   └── EventForm.js
├── services/
│   └── api.js
├── App.js
└── index.js
```

---

# 4. Application Navigation and Bootstrap NavBar

Navigation is implemented using **React Router v6** with a **Bootstrap 5 NavBar** component rendered across all pages.

## 4.1 Route Configuration

| Route | Component | Description |
|-------|-----------|-------------|
| `/` | ResourceList | Default home view showing all resources |
| `/resources` | ResourceList | Lists all resources |
| `/resources/create` | ResourceForm | Form to create a new resource |
| `/resources/edit/:id` | ResourceForm | Form to edit an existing resource |
| `/events` | EventList | Lists all events |
| `/events/create` | EventForm | Form to create a new event |
| `/events/edit/:id` | EventForm | Form to edit an existing event |

## 4.2 Bootstrap NavBar

The `NavBar` component is rendered in `App.js` above the router outlet, making it persistent across all pages. It includes links to Resources and Events, and is fully responsive using Bootstrap's mobile collapse behavior.

---

# 5. Resource Management Interface

## 5.1 Resource List

The Resource List component fetches all resources from the backend API on mount using `useEffect`. Resources are displayed in a Bootstrap-styled table with columns for:

- Resource Name
- Category
- Availability Status
- Location

Each row includes **Edit** and **Delete** action buttons. Clicking Delete sends a `DELETE /api/resources/:id` request and removes the item from the list without a full page reload.

## 5.2 Resource Create / Edit Form

The Resource Form is used for both creating and editing resources. When accessed via `/resources/edit/:id`, the form pre-populates with existing data fetched from `GET /api/resources/:id`.

Form fields include:

- Resource Name (required)
- Category (required)
- Availability Status
- Location
- Image URL

On submit, the form dispatches either a `POST /api/resources` (create) or `PUT /api/resources/:id` (update) request. After a successful operation, the user is redirected to the resource list.

---

# 6. Event Management Interface

## 6.1 Event List

The Event List component retrieves all events from the backend and displays them in a Bootstrap table. Columns include:

- Event Title
- Event Date
- Associated Resource
- Description

Edit and Delete buttons are available on each row. Deleting an event sends a `DELETE /api/events/:id` request and updates the UI immediately.

## 6.2 Event Create / Edit Form

The Event Form handles both creation and editing of events. The resource selector dynamically populates from `GET /api/resources`, ensuring users can only associate events with resources that exist in the system.

Form fields include:

- Event Title (required)
- Event Date (required)
- Associated Resource (dropdown, required)
- Description

On submit, the form sends either `POST /api/events` or `PUT /api/events/:id` to the backend.

---

# 7. REST API Documentation

The following endpoints are used by the React frontend. All endpoints return and accept JSON.

## 7.1 Resources

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| GET | `/api/resources` | Retrieve all resources | — |
| GET | `/api/resources/:id` | Retrieve a single resource | — |
| POST | `/api/resources` | Create a new resource | `{ name, category, status, location, imageUrl }` |
| PUT | `/api/resources/:id` | Update an existing resource | `{ name, category, status, location, imageUrl }` |
| DELETE | `/api/resources/:id` | Delete a resource | — |

## 7.2 Events

| Method | Endpoint | Description | Request Body |
|--------|----------|-------------|--------------|
| GET | `/api/events` | Retrieve all events | — |
| GET | `/api/events/:id` | Retrieve a single event | — |
| POST | `/api/events` | Create a new event | `{ title, date, resourceId, description }` |
| PUT | `/api/events/:id` | Update an existing event | `{ title, date, resourceId, description }` |
| DELETE | `/api/events/:id` | Delete an event | — |

**Base URL:** `http://localhost:3000`  
**Content-Type:** `application/json`

---

# 8. Backend Integration

The React frontend communicates with the Node.js/Express backend using Axios. All API calls are centralized in `src/services/api.js`.

Example service methods:

```javascript
// Get all resources
export const getResources = () => axios.get('/api/resources');

// Create a resource
export const createResource = (data) => axios.post('/api/resources', data);

// Update a resource
export const updateResource = (id, data) => axios.put(`/api/resources/${id}`, data);

// Delete a resource
export const deleteResource = (id) => axios.delete(`/api/resources/${id}`);
```

The backend validates requests and returns appropriate HTTP status codes (`200`, `201`, `400`, `404`, `500`). The React frontend handles these responses to provide user feedback.

---

# 9. Testing and Validation

The following CRUD operations were tested through the React UI and verified against the MySQL database:

| Operation | Resource | Event | Result |
|-----------|----------|-------|--------|
| List (GET all) | ✅ | ✅ | Displays all records from database |
| Read (GET by ID) | ✅ | ✅ | Pre-populates edit form correctly |
| Create (POST) | ✅ | ✅ | New record appears in list and database |
| Update (PUT) | ✅ | ✅ | Changes reflected in list and database |
| Delete (DELETE) | ✅ | ✅ | Record removed from list and database |

API requests and responses were verified using browser developer tools (Network tab) to confirm correct HTTP methods, request payloads, and response status codes.

---

# 10. Conclusion

Milestone 5 successfully delivers a React frontend for the Community Resource and Event Management System. The React application provides a clean, Bootstrap-styled interface for full CRUD management of resources and events, integrated with the existing Node.js/Express/MySQL backend.

The transition from Angular to React demonstrates the adaptability of the system's REST API architecture — the backend required no changes, and the new React client connected seamlessly. The use of React hooks, React Router, Bootstrap, and Axios reflects modern frontend development practices.

The application is fully functional and ready for demonstration via screencast as required by the milestone deliverables.
