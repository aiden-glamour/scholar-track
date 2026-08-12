import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { FileText } from 'lucide-react';

export default function Review() {
	const [applications, setApplications] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);

	const fetchForwarded = async () => {
		try {
			setError(null);
			const res = await api.get('/uploads');
			const data = res.data?.data || [];
			const forwarded = data.filter(a => a.status === 'Forwarded');
			setApplications(forwarded);
		} catch (err) {
			console.error('Error fetching forwarded applications:', err);
			setError(err.message || 'Failed to load');
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchForwarded();
		const interval = setInterval(fetchForwarded, 10000);
		return () => clearInterval(interval);
	}, []);

	const handleValidate = async (id) => {
		try {
				const note = window.prompt('Optional note for record (e.g., approved with comments):');
				const user = JSON.parse(localStorage.getItem('user')) || {};
				await api.post(`/applications/${id}/validate`, { note, user_id: user.id });
			alert('Application validated.');
			fetchForwarded();
		} catch (err) {
			console.error('Validate error:', err);
			alert(err.response?.data?.message || 'Failed to validate');
		}
	};

	const handleRequestChanges = async (id) => {
		try {
			const note = window.prompt('Describe required changes for the student:');
			if (note === null) return; // cancelled
				const user = JSON.parse(localStorage.getItem('user')) || {};
				await api.post(`/applications/${id}/reject`, { note, final: false, user_id: user.id });
			alert('Changes requested and application returned to staff.');
			fetchForwarded();
		} catch (err) {
			console.error('Request changes error:', err);
			alert(err.response?.data?.message || 'Failed to request changes');
		}
	};

	return (
		<div className="min-h-screen bg-[honeydew] p-6">
			<div className="max-w-6xl mx-auto bg-white shadow-lg rounded-2xl p-6">
				<h1 className="text-2xl font-bold text-emerald-800 mb-6">Director Review — Forwarded Applications</h1>

				{loading ? (
					<p className="text-gray-600">Loading forwarded applications...</p>
				) : error ? (
					<p className="text-red-600">Error: {error}</p>
				) : applications.length === 0 ? (
					<p className="text-gray-600">No forwarded applications at the moment.</p>
				) : (
					<div className="overflow-x-auto">
						<table className="min-w-full text-sm text-gray-700">
							<thead className="bg-emerald-100 text-emerald-800">
								<tr>
									<th className="px-4 py-2 text-left">Student</th>
									<th className="px-4 py-2 text-left">Course</th>
									<th className="px-4 py-2 text-left">Uploaded</th>
									<th className="px-4 py-2 text-left">Actions</th>
								</tr>
							</thead>
							<tbody>
								{applications.map(app => (
									<tr key={app.id} className="border-b hover:bg-emerald-50 transition">
										<td className="px-4 py-2">{app.name}</td>
										<td className="px-4 py-2">{app.course || 'N/A'}</td>
										<td className="px-4 py-2">{new Date(app.created_at).toLocaleString()}</td>
										<td className="px-4 py-2 flex gap-3">
											<button
												onClick={() => window.open(`http://127.0.0.1:8000/storage/${app.filepath}`, '_blank')}
												className="px-3 py-1 bg-blue-500 text-white rounded-md"
											>
												<FileText size={14} /> View
											</button>
											<button
												onClick={() => handleValidate(app.id)}
												className="px-3 py-1 bg-green-600 text-white rounded-md"
											>
												Validate
											</button>
											<button
												onClick={() => handleRequestChanges(app.id)}
												className="px-3 py-1 bg-yellow-500 text-white rounded-md"
											>
												Request Changes
											</button>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</div>
		</div>
	);
}
