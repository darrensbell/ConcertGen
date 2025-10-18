
import React, { useState, useEffect } from 'react';
import { supabase } from '../../supabase';
import { Link } from 'react-router-dom';
import './ProductionList.css';

const ProductionList = () => {
  const [productions, setProductions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProductionsAndShows = async () => {
      try {
        // Fetch productions and their related shows in a single query
        const { data, error } = await supabase
          .from('dbce_production')
          .select('*, dbce_show(*, dbce_venue(venue_name))') // Also fetch venue name
          .order('created_at', { ascending: false });

        if (error) {
          throw error;
        }

        setProductions(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProductionsAndShows();
  }, []);

  const handleDelete = async (productionId) => {
    if (window.confirm('Are you sure you want to delete this production and all its associated shows?')) {
      try {
        const { error: deleteShowsError } = await supabase
          .from('dbce_show')
          .delete()
          .eq('production_id', productionId);

        if (deleteShowsError) throw deleteShowsError;

        const { error: deleteProductionError } = await supabase
          .from('dbce_production')
          .delete()
          .eq('id', productionId);

        if (deleteProductionError) throw deleteProductionError;

        setProductions(productions.filter((p) => p.id !== productionId));
        alert('Production deleted successfully!');
      } catch (error) {
        console.error('Error deleting production:', error);
        alert(`Error: ${error.message}`);
      }
    }
  };

  if (loading) {
    return <div className="loading">Loading productions...</div>;
  }

  if (error) {
    return <div className="error">Error: {error}</div>;
  }

  return (
    <div className="production-list-container">
      <div className="production-list-header">
        <h1>My Productions</h1>
        <Link to="/add-production" className="add-production-link">
          + Add New Production
        </Link>
      </div>
      {productions.length > 0 ? (
        <div className="production-grid">
          {productions.map((production) => (
            <div className="production-card" key={production.id}>
              <div className="production-card-header">
                 <h2>{production.production_artist_name}</h2>
                 <div className="card-actions">
                    <Link to={`/production/edit/${production.id}`} className="edit-btn">
                        Edit
                    </Link>
                    <button
                        onClick={() => handleDelete(production.id)}
                        className="delete-btn"
                    >
                        Delete
                    </button>
                </div>
              </div>
              <p className="agent-details">
                <strong>Agent:</strong> {production.agent || 'N/A'} 
                (<em>{production.agent_email_address || 'No contact'}</em>)
              </p>
              <div className="shows-section">
                <h4>Shows</h4>
                {production.dbce_show && production.dbce_show.length > 0 ? (
                  <ul className="show-list">
                    {production.dbce_show.sort((a, b) => new Date(a.local_date) - new Date(b.local_date)).map((show) => (
                      <li key={show.id} className="show-item">
                        <div className="show-info">
                          <span className="show-date">{new Date(show.local_date).toLocaleDateString()}</span>
                           <span className="show-venue">{show.dbce_venue?.venue_name || 'Venue not specified'}</span>
                        </div>
                        <Link to={`/show/${show.id}/budget`} className="budget-btn">
                          Manage Budget
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="no-shows-message">No shows scheduled for this production.</p>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="no-productions">
          <h3>No productions yet.</h3>
          <p>Get started by adding a new one.</p>
        </div>
      )}
    </div>
  );
};

export default ProductionList;
