import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../../supabase';
import './Budget.css';

const Budget = () => {
  const { id: showId } = useParams();
  const [show, setShow] = useState(null);
  const [budgetItems, setBudgetItems] = useState([]);
  const [detailsOptions, setDetailsOptions] = useState([]);
  const [contingencyPercentage, setContingencyPercentage] = useState(5);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const formatCurrency = (amount) => {
    if (typeof amount !== 'number') {
      return '0.00';
    }
    return amount.toLocaleString('en-GB', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const fetchAndInitializeBudget = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: options, error: optionsError } = await supabase.rpc('get_details_options');
      if (optionsError) throw optionsError;
      setDetailsOptions(options);

      const { data: showData, error: showError } = await supabase
        .from('dbce_show')
        .select('*, dbce_production(production_artist_name), dbce_venue(*)')
        .eq('id', showId)
        .single();

      if (showError) throw showError;
      setShow(showData);

      const { data: existingItems, error: fetchError } = await supabase
        .from('dbce_show_budget_item')
        .select('*')
        .eq('show_id', showId);
      
      if (fetchError) throw fetchError;
      let currentBudgetItems = existingItems || [];

      if (showData.dbce_venue && currentBudgetItems.length > 0) {
        const venue = showData.dbce_venue;
        const venueCostMapping = {
          'Venue Hire': { rate: venue.venue_rental, number: 0, unit: 'Fixed' },
          'Extra Show Fee': { rate: venue.extra_show_fee, number: 0, unit: 'Fixed' },
          'Get-In Contingency': { rate: venue.hourly_extra_rate, number: 0, unit: 'Hours' },
          'Get-Out Contingency': { rate: venue.hourly_extra_rate, number: 0, unit: 'Hours' }
        };

        const updates = [];
        currentBudgetItems = currentBudgetItems.map(item => {
          const mapping = venueCostMapping[item.line_item];
          if (mapping && item.rate !== mapping.rate) {
            const updatedItem = { ...item, rate: mapping.rate, number: mapping.number, unit: mapping.unit };
            updates.push(
              supabase
                .from('dbce_show_budget_item')
                .update({ rate: mapping.rate, number: mapping.number, unit: mapping.unit })
                .eq('id', item.id)
            );
            return updatedItem;
          }
          return item;
        });

        if (updates.length > 0) {
          await Promise.all(updates);
        }
      }

      if (currentBudgetItems.length === 0) {
        const { data: templateItems, error: templateError } = await supabase
          .from('dbce_categories')
          .select('*');
        
        if (templateError) throw templateError;

        const uniqueItems = [];
        const seenKeys = new Set();

        for (const item of templateItems) {
            const key = [
                item.summary_group,
                item.department,
                item.sub_department || '',
                item.line_item
            ].join('||');

            if (!seenKeys.has(key)) {
                uniqueItems.push({
                    show_id: showId,
                    summary_group: item.summary_group,
                    department: item.department,
                    sub_department: item.sub_department,
                    line_item: item.line_item,
                    unit: '',
                    number: 0,
                    rate: 0,
                    details: null
                });
                seenKeys.add(key);
            }
        }

        if (uniqueItems.length > 0) {
            const { data: insertedItems, error: insertError } = await supabase
                .from('dbce_show_budget_item')
                .insert(uniqueItems)
                .select();

            if (insertError) throw insertError;
            currentBudgetItems = insertedItems;
        } 
      }

      setBudgetItems(currentBudgetItems);

    } catch (err) {
        console.error("Budget Page Error:", err);
        setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [showId]);

  useEffect(() => {
    fetchAndInitializeBudget();
  }, [fetchAndInitializeBudget]);

  const handleUpdate = (id, field, value) => {
    const newBudgetItems = budgetItems.map(item =>
      item.id === id ? { ...item, [field]: value } : item
    );
    setBudgetItems(newBudgetItems);
  };
  
  const handleSave = async (id, field, value) => {
    const valueToSave = value === '' ? null : value;
    const { error } = await supabase
      .from('dbce_show_budget_item')
      .update({ [field]: valueToSave })
      .eq('id', id);

    if (error) {
      setError(`Failed to save ${field}: ${error.message}`);
      fetchAndInitializeBudget(); 
    }
  };

  const handleAddItem = async (summary_group, department) => {
    const { data, error } = await supabase
      .from('dbce_show_budget_item')
      .insert({
        show_id: showId,
        summary_group,
        department,
        sub_department: null,
        line_item: `New Item - ${Date.now()}`,
        unit: '',
        number: 1,
        rate: 0,
        details: null
      })
      .select()
      .single();

    if (error) {
      setError(`Failed to add item: ${error.message}`);
    } else {
      setBudgetItems([...budgetItems, data]);
    }
  };

  const handleDeleteItem = async (id) => {
    const newItems = budgetItems.filter(item => item.id !== id);
    setBudgetItems(newItems);

    const { error } = await supabase
      .from('dbce_show_budget_item')
      .delete()
      .eq('id', id);

    if (error) {
      setError(`Failed to delete item: ${error.message}`);
      fetchAndInitializeBudget();
    }
  };
  
  const groupedItems = budgetItems.reduce((acc, item) => {
    const summary = item.summary_group || 'Uncategorized';
    const dept = item.department || 'General';

    if (!acc[summary]) {
        acc[summary] = { departments: {}, subtotal: 0 };
    }
    if (!acc[summary].departments[dept]) {
        acc[summary].departments[dept] = [];
    }
    
    acc[summary].departments[dept].push(item);
    acc[summary].subtotal += (item.number || 0) * (item.rate || 0);

    return acc;
}, {});

  const isVenueCostItem = (item) => {
    return ['Venue Hire', 'Extra Show Fee', 'Get-In Contingency', 'Get-Out Contingency'].includes(item.line_item);
  };

  const subtotalBudget = budgetItems.reduce((total, item) => total + ((item.number || 0) * (item.rate || 0)), 0);
  const contingencyAmount = subtotalBudget * (contingencyPercentage / 100);
  const grandTotal = subtotalBudget + contingencyAmount;

  if (loading) return <div className="page-loading">Initializing Budget... Please Wait.</div>;
  if (error) return <div className="page-error"><h3>An Error Occurred</h3><p>{error}</p><button onClick={fetchAndInitializeBudget}>Try Again</button></div>;
  if (!show) return <div className="page-error">Show not found.</div>;

  return (
    <div className="budget-page-container">
        <div className="budget-header">
            <div className="header-top-line">
                <h1>Budget: {show.dbce_production.production_artist_name}</h1>
                <div className="header-details">
                    <span>{show.dbce_venue.venue_name}</span> / <span>{new Date(show.local_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
            </div>
            <div className="total-budget-summary">
                <div className="summary-item">
                    <h2>Subtotal</h2>
                    <span className="contingency-value">£{formatCurrency(subtotalBudget)}</span>
                </div>
                <div className="summary-item">
                    <h2>Contingency</h2>
                    <div className="contingency-control">
                        <input 
                            type="number" 
                            value={contingencyPercentage} 
                            onChange={(e) => setContingencyPercentage(parseFloat(e.target.value) || 0)}
                            className="contingency-input"
                        />
                        <span>%</span>
                    </div>
                    <span className="contingency-value">£{formatCurrency(contingencyAmount)}</span>
                </div>
                <div className="summary-item total-budget">
                    <h2>Total</h2>
                    <span>£{formatCurrency(grandTotal)}</span>
                </div>
            </div>
        </div>

        <div className="budget-table">
            <div className="budget-table-header">
                <div>Sub Dept.</div>
                <div>Line Item</div>
                <div>No.</div>
                <div>Units</div>
                <div>Details</div>
                <div>Rate</div>
                <div>Subtotal</div>
                <div></div>
            </div>
            {Object.entries(groupedItems).map(([summary, summaryData]) => (
                <div key={summary} className="summary-group">
                    <div className="summary-group-header">
                         <span className="summary-group-title">{summary}</span>
                         <span className="summary-group-subtotal">£{formatCurrency(summaryData.subtotal)}</span>
                    </div>
                    {Object.entries(summaryData.departments).map(([dept, items]) => (
                        <div key={dept} className="department-group">
                            <h4>{dept}</h4>
                            {items.sort((a, b) => a.id - b.id).map(item => (
                                <div key={item.id} className="budget-item-row">
                                    <div>
                                        <input
                                            type="text"
                                            defaultValue={item.sub_department || ''}
                                            onBlur={(e) => handleSave(item.id, 'sub_department', e.target.value)}
                                            className="item-input"
                                            disabled={isVenueCostItem(item)}
                                        />
                                    </div>
                                    <div>
                                        <input
                                            type="text"
                                            defaultValue={item.line_item}
                                            onBlur={(e) => handleSave(item.id, 'line_item', e.target.value)}
                                            className="item-input"
                                            disabled={isVenueCostItem(item)}
                                        />
                                    </div>
                                    <div>
                                        <input 
                                            type="number"
                                            defaultValue={item.number || 0}
                                            onChange={(e) => handleUpdate(item.id, 'number', parseInt(e.target.value, 10) || 0)}
                                            onBlur={(e) => handleSave(item.id, 'number', parseInt(e.target.value, 10) || 0)}
                                            className="item-input"
                                        />
                                    </div>
                                    <div>
                                        <input 
                                            type="text"
                                            defaultValue={item.unit || ''}
                                            onBlur={(e) => handleSave(item.id, 'unit', e.target.value)}
                                            className="item-input"
                                            disabled={isVenueCostItem(item)}
                                        />
                                    </div>
                                    <div>
                                        <select
                                            value={item.details || ''} 
                                            onChange={(e) => handleSave(item.id, 'details', e.target.value)}
                                            className="item-select"
                                        >
                                            <option value="" disabled>Select...</option>
                                            {detailsOptions.map(opt => (
                                                <option key={opt} value={opt}>{opt}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="rate-cell">
                                        <span className="currency-symbol">£</span>
                                        <input 
                                            type="number"
                                            step="0.01"
                                            defaultValue={item.rate || 0}
                                            onChange={(e) => handleUpdate(item.id, 'rate', parseFloat(e.target.value) || 0)}
                                            onBlur={(e) => handleSave(item.id, 'rate', parseFloat(e.target.value) || 0)}
                                            className="item-input"
                                            disabled={isVenueCostItem(item)}
                                        />
                                    </div>
                                    <div className="item-subtotal">
                                        £{formatCurrency(((item.number || 0) * (item.rate || 0)))}
                                    </div>
                                    <div className="item-actions">
                                        <button onClick={() => handleDeleteItem(item.id)} className="delete-item-btn">
                                            <span>&times;</span>
                                        </button>
                                    </div>
                                </div>
                            ))}
                            <div className="add-item-btn-container">
                                <div>
                                    <button onClick={() => handleAddItem(summary, dept)} className="add-item-btn">
                                        + Add Line
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ))}
        </div>
    </div>
  );
};

export default Budget;
