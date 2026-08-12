import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { Link, useNavigate } from 'react-router-dom';

const DirectorEndorsedForms = () => {
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/endorsed-forms?status=submitted');
      setForms(res.data.data.data || res.data.data);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleApprove = async (id) => {
    try {
      await api.post(`/endorsed-forms/${id}/approve`);
      alert('Approved');
      load();
    } catch (err) { console.error(err); alert('Approve failed'); }
  };

  const handleReturn = async (id) => {
    const comment = prompt('Comment for return');
    if (!comment) return;
    try {
      await api.post(`/endorsed-forms/${id}/return`, { comment });
      alert('Returned for revision');
      load();
    } catch (err) { console.error(err); alert('Return failed'); }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Submitted Endorsed Forms</h2>
        <button onClick={() => navigate('/director/dashboard')} className="text-sm text-gray-500">Back</button>
      </div>
      {loading ? <p>Loading...</p> : (
        <div className="grid gap-3">
          {forms.map(f => (
            <div key={f.id} className="p-3 border rounded flex justify-between items-center">
              <div>
                <div className="font-semibold">{f.title || `Form #${f.id}`}</div>
                <div className="text-sm text-gray-500">By: {f.creator?.name || f.created_by} • {f.submitted_at}</div>
              </div>
              <div className="flex gap-2">
                <Link to={`/director/endorsed-forms/${f.id}`} className="px-3 py-1 bg-blue-600 text-white rounded">View</Link>
                <button onClick={() => handleReturn(f.id)} className="px-3 py-1 bg-yellow-500 rounded">Return</button>
                <button onClick={() => handleApprove(f.id)} className="px-3 py-1 bg-green-600 text-white rounded">Approve</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DirectorEndorsedForms;
