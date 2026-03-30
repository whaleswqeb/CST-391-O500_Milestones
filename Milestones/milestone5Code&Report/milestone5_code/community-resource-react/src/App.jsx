
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';


import Dashboard from './components/dashboard/Dashboard';
import Events from './components/pages/events/Events';
import Resources from './components/pages/resources/Resources';


function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" />} />
          <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/events" element={<Events />} />
         <Route path="/resources" element={<Resources />} /> 
        </Routes>
      </div>
    </Router>
  );
}

export default App;