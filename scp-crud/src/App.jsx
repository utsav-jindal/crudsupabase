import React, { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";

export default function App() {
  const [scps, setScps] = useState([]);
  const [editingScp, setEditingScp] = useState(null);
  const [formData, setFormData] = useState({
    item_number: "",
    object_class: "Safe",
    description: "",
    containment_procedures: "",
    image_url: ""
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Fetch all SCPs from Supabase
  const fetchSCPs = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('scps')
        .select('*')
        .order('item_number');
      
      if (error) throw error;
      setScps(data || []);
    } catch (err) {
      setError('Error fetching SCPs: ' + err.message);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSCPs();
  }, []);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Create new SCP
  const createSCP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('scps')
        .insert([formData])
        .select();

      if (error) throw error;
      
      setScps(prev => [...prev, data[0]]);
      setFormData({
        item_number: "",
        object_class: "Safe",
        description: "",
        containment_procedures: "",
        image_url: ""
      });
      setError("");
    } catch (err) {
      setError('Error creating SCP: ' + err.message);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Update SCP
  const updateSCP = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('scps')
        .update(formData)
        .eq('id', editingScp.id)
        .select();

      if (error) throw error;
      
      setScps(prev => prev.map(scp => 
        scp.id === editingScp.id ? data[0] : scp
      ));
      setEditingScp(null);
      setFormData({
        item_number: "",
        object_class: "Safe",
        description: "",
        containment_procedures: "",
        image_url: ""
      });
      setError("");
    } catch (err) {
      setError('Error updating SCP: ' + err.message);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Delete SCP
  const deleteSCP = async (id) => {
    if (!window.confirm('Are you sure you want to delete this SCP?')) return;
    
    setLoading(true);
    try {
      const { error } = await supabase
        .from('scps')
        .delete()
        .eq('id', id);

      if (error) throw error;
      
      setScps(prev => prev.filter(scp => scp.id !== id));
      setError("");
    } catch (err) {
      setError('Error deleting SCP: ' + err.message);
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Start editing an SCP
  const startEditing = (scp) => {
    setEditingScp(scp);
    setFormData({
      item_number: scp.item_number,
      object_class: scp.object_class,
      description: scp.description,
      containment_procedures: scp.containment_procedures,
      image_url: scp.image_url || ""
    });
  };

  // Cancel editing
  const cancelEditing = () => {
    setEditingScp(null);
    setFormData({
      item_number: "",
      object_class: "Safe",
      description: "",
      containment_procedures: "",
      image_url: ""
    });
  };

  return (
    <div className="container">
      <h1>SCP Foundation Database</h1>
      <p className="subtitle">Secure, Contain, Protect</p>

      {error && <div className="error">{error}</div>}

      {/* SCP Form */}
      <div className="scp-form">
        <h2>{editingScp ? `Edit ${editingScp.item_number}` : 'Add New SCP'}</h2>
        <form onSubmit={editingScp ? updateSCP : createSCP}>
          <div className="form-grid">
            <div>
              <label>Item Number:</label>
              <input
                type="text"
                name="item_number"
                value={formData.item_number}
                onChange={handleInputChange}
                placeholder="SCP-XXX"
                required
              />
            </div>
            
            <div>
              <label>Object Class:</label>
              <select
                name="object_class"
                value={formData.object_class}
                onChange={handleInputChange}
                required
              >
                <option value="Safe">Safe</option>
                <option value="Euclid">Euclid</option>
                <option value="Keter">Keter</option>
                <option value="Thaumiel">Thaumiel</option>
                <option value="Neutralized">Neutralized</option>
              </select>
            </div>
          </div>

          <label>Description:</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Describe the SCP's appearance, behavior, and anomalous properties..."
            required
          />

          <label>Containment Procedures:</label>
          <textarea
            name="containment_procedures"
            value={formData.containment_procedures}
            onChange={handleInputChange}
            placeholder="Describe how to safely contain the SCP..."
            required
          />

          <label>Image URL (optional):</label>
          <input
            type="url"
            name="image_url"
            value={formData.image_url}
            onChange={handleInputChange}
            placeholder="https://example.com/image.jpg"
          />

          <div className="buttons">
            <button type="submit" className="primary" disabled={loading}>
              {loading ? 'Processing...' : (editingScp ? 'Update SCP' : 'Add SCP')}
            </button>
            {editingScp && (
              <button type="button" onClick={cancelEditing}>
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <hr />

      {/* SCP List */}
      <h2>SCP Entries ({scps.length})</h2>
      {loading && !scps.length ? (
        <div className="loading">Loading SCP database...</div>
      ) : (
        <div className="grid">
          {scps.map((scp) => (
            <div key={scp.id} className="card">
              <div className="card-image">
                <img 
                  src={scp.image_url || `https://picsum.photos/seed/${scp.item_number}/600/400`} 
                  alt={scp.item_number}
                  onError={(e) => {
                    e.target.src = `https://picsum.photos/seed/${scp.item_number}/600/400`;
                  }}
                />
                <div className={`class-badge ${scp.object_class.toLowerCase()}`}>
                  {scp.object_class}
                </div>
              </div>
              
              <div className="card-body">
                <h3>{scp.item_number}</h3>
                <p className="desc">{scp.description}</p>
                <div className="containment-info">
                  <strong>Containment:</strong>
                  <p>{scp.containment_procedures}</p>
                </div>
                
                <div className="card-actions">
                  <button 
                    onClick={() => startEditing(scp)}
                    className="edit-btn"
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => deleteSCP(scp.id)}
                    className="danger"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}