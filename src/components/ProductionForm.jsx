
import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import './ProductionForm.css';

const ProductionForm = () => {
  const [venues, setVenues] = useState([]);
  const [production, setProduction] = useState({
    production_artist_name: '',
    agent: '',
    agent_email_address: '',
  });

  const [shows, setShows] = useState([
    {
      local_date: '',
      local_time: '19:30',
      venue_id: '', // Changed from venue_name, city, total_capacity
    },
  ]);

  useEffect(() => {
    const fetchVenues = async () => {
      const { data, error } = await supabase.from('dbce_venue').select('*');
      if (error) {
        console.error('Error fetching venues:', error);
      } else {
        setVenues(data);
      }
    };
    fetchVenues();
  }, []);

  const handleProductionChange = (e) => {
    const { name, value } = e.target;
    setProduction({ ...production, [name]: value });
  };

  const handleShowChange = (index, e) => {
    const { name, value } = e.target;
    const newShows = [...shows];
    newShows[index][name] = value;
    setShows(newShows);
  };

  const addShow = () => {
    setShows([
      ...shows,
      {
        local_date: '',
        local_time: '19:30',
        venue_id: '',
      },
    ]);
  };

  const removeShow = (index) => {
    const newShows = shows.filter((_, i) => i !== index);
    setShows(newShows);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      // 1. Insert the Production
      const { data: productionData, error: productionError } = await supabase
        .from('dbce_production')
        .insert([production])
        .select();

      if (productionError) throw productionError;

      const newProductionId = productionData[0].id;

      // 2. Insert Shows with the selected venue_id
      const showsToInsert = shows.map((show) => ({
        production_id: newProductionId,
        venue_id: show.venue_id,
        local_date: show.local_date,
        local_time: show.local_time,
      }));

      console.log('Attempting to insert shows:', showsToInsert);

      const { data: showsData, error: showsError } = await supabase
        .from('dbce_show')
        .insert(showsToInsert)
        .select();

      console.log('Supabase response for shows insert:', { showsData, showsError });

      if (showsError) throw showsError;

      if (!showsData || showsData.length === 0) {
        throw new Error("Show creation failed silently. No data was returned from the database.");
      }

      alert('Production and shows created successfully!');
      // Reset form
      setProduction({
        production_artist_name: '',
        agent: '',
        agent_email_address: '',
      });
      setShows([
        {
          local_date: '',
          local_time: '19:30',
          venue_id: '',
        },
      ]);
    } catch (error) {
      console.error('Error creating production:', error);
      alert(`Error: ${error.message}`);
    }
  };

  return (
    <div className="production-form-container">
      <form onSubmit={handleSubmit} className="production-form">
        <h2>Create New Production</h2>

        <div className="card">
          <h3>Production Details</h3>
          <div className="form-group">
            <label>Artist Name</label>
            <input
              type="text"
              name="production_artist_name"
              value={production.production_artist_name}
              onChange={handleProductionChange}
              placeholder="e.g., The Supadupa Go-Getters"
              required
            />
          </div>
          <div className="form-group">
            <label>Agent</label>
            <input
              type="text"
              name="agent"
              value={production.agent}
              onChange={handleProductionChange}
              placeholder="e.g., Jane Doe"
            />
          </div>
          <div className="form-group">
            <label>Agent Email</label>
            <input
              type="email"
              name="agent_email_address"
              value={production.agent_email_address}
              onChange={handleProductionChange}
              placeholder="e.g., jane.doe@example.com"
            />
          </div>
        </div>

        <h3>Shows</h3>
        {shows.map((show, index) => (
          <div className="card show-card" key={index}>
            <div className="form-group">
              <label>Venue</label>
              <select
                name="venue_id"
                value={show.venue_id}
                onChange={(e) => handleShowChange(index, e)}
                required
              >
                <option value="" disabled>
                  Select a venue
                </option>
                {venues.map((venue) => (
                  <option key={venue.id} value={venue.id}>
                    {venue.venue_name} - {venue.city}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                name="local_date"
                value={show.local_date}
                onChange={(e) => handleShowChange(index, e)}
                required
              />
            </div>
            <div className="form-group">
              <label>Time</label>
              <input
                type="time"
                name="local_time"
                value={show.local_time}
                onChange={(e) => handleShowChange(index, e)}
                required
              />
            </div>
            {shows.length > 1 && (
              <button
                type="button"
                className="remove-show-btn"
                onClick={() => removeShow(index)}
              >
                Remove Show
              </button>
            )}
          </div>
        ))}

        <button type="button" className="add-show-btn" onClick={addShow}>
          + Add Another Show
        </button>

        <div className="form-actions">
          <button type="submit" className="submit-btn">
            Create Production
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductionForm;
