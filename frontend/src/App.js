
import React, { useState } from 'react';
import './App.css';

function App() {
  const [form, setForm] = useState({
    age: '',
    sex: '',
    bmi: '',
    children: '',
    smoker: '',
    region: ''
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validate = () => {
    if (!form.age || isNaN(form.age) || form.age < 0 || form.age > 120) return 'Invalid age';
    if (!form.sex || !['male', 'female'].includes(form.sex.toLowerCase())) return 'Invalid sex';
    if (!form.bmi || isNaN(form.bmi) || form.bmi < 10 || form.bmi > 60) return 'Invalid BMI';
    if (!form.children || isNaN(form.children) || form.children < 0 || form.children > 10) return 'Invalid children';
    if (!form.smoker || !['yes', 'no'].includes(form.smoker.toLowerCase())) return 'Invalid smoker status';
    if (!form.region) return 'Region required';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    try {
      const res = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          age: Number(form.age),
          sex: form.sex,
          bmi: Number(form.bmi),
          children: Number(form.children),
          smoker: form.smoker,
          region: form.region
        })
      });
      if (!res.ok) throw new Error('Prediction failed');
      const data = await res.json();
      setResult(data.predicted_charge);
    } catch (err) {
      setError('Error: ' + err.message);
    }
  };

  return (
    <div className="App">
      <h2 style={{ marginBottom: '1rem' }}>Insurance Premium Predictor</h2>
      <form onSubmit={handleSubmit} className="predict-form">
        <div className="form-group">
          <label>Age</label>
          <input name="age" type="number" min="1" max="150" value={form.age} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Sex</label>
          <select name="sex" value={form.sex} onChange={handleChange} required>
            <option value="">Select</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
        </div>
        <div className="form-group">
          <label>BMI</label>
          <input name="bmi" type="number" step="0.1" min="10" max="60" value={form.bmi} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Children</label>
          <input name="children" type="number" min="0" max="30" value={form.children} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label>Smoker</label>
          <select name="smoker" value={form.smoker} onChange={handleChange} required>
            <option value="">Select</option>
            <option value="yes">Yes</option>
            <option value="no">No</option>
          </select>
        </div>
        <div className="form-group">
          <label>Region/State</label>
          <select name="region" value={form.region} onChange={handleChange} required>
            <option value="">Select</option>
            <option value="southwest">Southwest</option>
            <option value="southeast">Southeast</option>
            <option value="northwest">Northwest</option>
            <option value="northeast">Northeast</option>
          </select>
        </div>
        <button type="submit" className="predict-btn">Predict</button>
      </form>
      {error && <div className="error-msg">{error}</div>}
      {result !== null && <div className="result-msg">Predicted Charge: <b>${result.toFixed(2)}</b></div>}
    </div>
  );
}

export default App;
