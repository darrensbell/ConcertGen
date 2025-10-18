
import React, { useState } from 'react';
import { supabase } from '../supabase';
import './AddVenue.css'; // We will create this file next

const AddVenue = () => {
  const [venue, setVenue] = useState({
    venue_name: '',
    city: '',
    total_capacity: '',
    venue_rental: '',
    extra_show_fee: '',
    hourly_extra_rate: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setVenue({ ...venue, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage('');

    try {
      const { error } = await supabase.from('dbce_venue').insert([venue]);

      if (error) throw error;

      setSubmitMessage('Venue added successfully!');
      setVenue({ 
        venue_name: '', 
        city: '', 
        total_capacity: '',
        venue_rental: '',
        extra_show_fee: '',
        hourly_extra_rate: ''
      });
    } catch (error) {
      setSubmitMessage(`Error: ${error.message}`);
    } finally {
      setIsSubmitting(false);
      setTimeout(() => setSubmitMessage(''), 5000);
    }
  };

  return (
    <div className="add-venue-container">
      <div className="add-venue-form">
        <h2>Add New Venue</h2>
        <p>Add a new venue to the database. This venue can then be selected when creating a new production.</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Venue Name</label>
            <input
              type="text"
              name="venue_name"
              value={venue.venue_name}
              onChange={handleChange}
              placeholder="e.g., The Fillmore"
              required
            />
          </div>
          <div className="form-group">
            <label>City</label>
            <input
              type="text"
              name="city"
              value={venue.city}
              onChange={handleChange}
              placeholder="e.g., San Francisco"
              required
            />
          </div>
          <div className="form-group">
            <label>Capacity</label>
            <input
              type="number"
              name="total_capacity"
              value={venue.total_capacity}
              onChange={handleChange}
              placeholder="e.g., 1500"
              required
            />
          </div>
          <div className="form-group">
            <label>Venue Rental (£)</label>
            <input
              type="number"
              name="venue_rental"
              value={venue.venue_rental}
              onChange={handleChange}
              placeholder="e.g., 5000"
              step="0.01"
            />
          </div>
          <div className="form-group">
            <label>Extra Show Fee (£)</label>
            <input
              type="number"
              name="extra_show_fee"
              value={venue.extra_show_fee}
              onChange={handleChange}
              placeholder="e.g., 1000"
              step="0.01"
            />
          </div>
          <div className="form-group">
            <label>Hourly Extra Rate (£)</label>
            <input
              type="number"
              name="hourly_extra_rate"
              value={venue.hourly_extra_rate}
              onChange={handleChange}
              placeholder="e.g., 250"
              step="0.01"
            />
          </div>
          <button type="submit" className="submit-btn" disabled={isSubmitting}>
            {isSubmitting ? 'Adding...' : 'Add Venue'}
          </button>
          {submitMessage && <div className="submit-message">{submitMessage}</div>}
        </form>
      </div>
    </div>
  );
};

export default AddVenue;
