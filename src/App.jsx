import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar/Sidebar';
import AddVenue from './pages/AddVenue';
import ProductionList from './components/ProductionList/ProductionList';
import ProductionForm from './components/ProductionForm';
import BudgetPage from './pages/BudgetPage';
import RecoupmentSidebar from './components/RecoupmentSidebar/RecoupmentSidebar';
import './App.css';

const AppContent = () => {
  const location = useLocation();
  const isBudgetPage = location.pathname.includes('/budget');

  return (
    <div className={`app-container ${isBudgetPage ? 'three-column' : 'two-column'}`}>
      <Sidebar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<ProductionList />} />
          <Route path="/add-venue" element={<AddVenue />} />
          <Route path="/add-production" element={<ProductionForm />} />
          <Route path="/production/edit/:id" element={<ProductionForm />} />
          <Route path="/show/:id/budget" element={<BudgetPage />} />
        </Routes>
      </main>
      {isBudgetPage && <RecoupmentSidebar />}
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
