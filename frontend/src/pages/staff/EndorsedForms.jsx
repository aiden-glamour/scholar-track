import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Link } from 'react-router-dom';
import EndorsedFormEditor from '../../components/forms/EndorsedFormEditor';

const StaffEndorsedForms = () => {
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/endorsed-forms');
      setForms(res.data.data.data || res.data.data);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">Endorsed Forms</h2>
        <div className="flex gap-2">
          <button onClick={() => setCreating(true)} className="px-3 py-2 bg-emerald-600 text-white rounded">Create New</button>
          <Link to="/staff/endorsed-forms/list" className="px-3 py-2 bg-gray-100 rounded">View List</Link>
        </div>
      </div>

      {creating && (
        <div>
          <button onClick={() => setCreating(false)} className="mb-3 text-sm text-gray-500">Back to list</button>
          <EndorsedFormEditor onSaved={() => { setCreating(false); load(); }} />
        </div>
      )}

      {!creating && (
        <div>
          {loading ? <p>Loading...</p> : (
            <div className="grid gap-3">
              {forms.map(f => (
                <div key={f.id} className="p-3 border rounded flex justify-between items-center">
                  <div>
                    <div className="font-semibold">{f.title || `Form #${f.id}`}</div>
                    <div className="text-sm text-gray-500">Status: {f.status}</div>
                  </div>
                  <div className="flex gap-2">
                    <Link to={`/staff/endorsed-forms/${f.id}`} className="px-3 py-1 bg-blue-600 text-white rounded">Open</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StaffEndorsedForms;
