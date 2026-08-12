import React, { useEffect, useState } from 'react';
import api from '../../api/axios';
import { format } from 'date-fns';
import EditableExcelModal from '../../components/common/EditableExcelModal';

export default function ExportLogs() {
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [filters, setFilters] = useState({
    user_id: '',
    exportable_type: '',
    status: '',
    from_date: '',
    to_date: ''
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    perPage: 15,
    total: 0
  });

  const fetchStats = async () => {
    try {
      const response = await api.get('/admin/export-logs/stats');
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const fetchLogs = async (page = 1) => {
    setLoading(true);
    try {
      const params = {
        ...filters,
        page,
        per_page: pagination.perPage
      };
      const response = await api.get('/admin/export-logs', { params });
      setLogs(response.data.data);
      setPagination({
        currentPage: page,
        perPage: pagination.perPage,
        total: response.data.total
      });
    } catch (error) {
      console.error('Error fetching logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = async (logId) => {
    try {
      await api.post(`/admin/export-logs/${logId}/retry`);
      await fetchLogs(pagination.currentPage);
      alert('Export retry initiated');
    } catch (error) {
      console.error('Error retrying export:', error);
      alert('Failed to retry export');
    }
  };

  const handleClear = async (status, days) => {
    if (!window.confirm(`Are you sure you want to clear ${status} logs older than ${days} days?`)) {
      return;
    }
    try {
      await api.post('/admin/export-logs/clear', {
        status,
        older_than_days: days
      });
      await fetchLogs(1);
      await fetchStats();
      alert('Logs cleared successfully');
    } catch (error) {
      console.error('Error clearing logs:', error);
      alert('Failed to clear logs');
    }
  };

  useEffect(() => {
    fetchStats();
    fetchLogs();
  }, []);

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold mb-4">Export Logs Dashboard</h1>

        {/* Stats Cards */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-2">Overall</h3>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-gray-600">Total</p>
                  <p className="text-2xl font-bold">{stats.summary.total}</p>
                </div>
                <div>
                  <p className="text-gray-600">Success</p>
                  <p className="text-2xl font-bold text-green-600">{stats.summary.success}</p>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-2">Today</h3>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-gray-600">Total</p>
                  <p className="text-2xl font-bold">{stats.today.total}</p>
                </div>
                <div>
                  <p className="text-gray-600">Failed</p>
                  <p className="text-2xl font-bold text-red-600">{stats.today.failed}</p>
                </div>
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-2">Processing</h3>
              <p className="text-2xl font-bold text-blue-600">{stats.summary.processing}</p>
              <p className="text-sm text-gray-600 mt-1">Current Jobs</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-2">Failed</h3>
              <p className="text-2xl font-bold text-red-600">{stats.summary.failed}</p>
              <button
                onClick={() => handleClear('failed', 7)}
                className="mt-2 text-sm bg-red-100 text-red-600 px-2 py-1 rounded hover:bg-red-200"
              >
                Clear Old Failures
              </button>
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="bg-white p-4 rounded-lg shadow mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <select
              value={filters.status}
              onChange={(e) => setFilters({...filters, status: e.target.value})}
              className="border rounded p-2"
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
            </select>

            <select
              value={filters.exportable_type}
              onChange={(e) => setFilters({...filters, exportable_type: e.target.value})}
              className="border rounded p-2"
            >
              <option value="">All Types</option>
              <option value="App\Models\Transmittal">Transmittal</option>
              <option value="App\Models\Billing">Billing</option>
              <option value="App\Models\Certification">Certification</option>
            </select>

            <input
              type="date"
              value={filters.from_date}
              onChange={(e) => setFilters({...filters, from_date: e.target.value})}
              className="border rounded p-2"
              placeholder="From Date"
            />

            <input
              type="date"
              value={filters.to_date}
              onChange={(e) => setFilters({...filters, to_date: e.target.value})}
              className="border rounded p-2"
              placeholder="To Date"
            />

            <button
              onClick={() => fetchLogs(1)}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Apply Filters
            </button>
          </div>
        </div>

        {/* Logs Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center">Loading...</td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-4 text-center">No logs found</td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {log.exportable_type.split('\\').pop()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {log.user?.name || 'Unknown'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs rounded ${
                        log.status === 'success' ? 'bg-green-100 text-green-800' :
                        log.status === 'failed' ? 'bg-red-100 text-red-800' :
                        log.status === 'processing' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {format(new Date(log.created_at), 'MMM d, yyyy HH:mm')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setSelectedLog(log.id);
                            setModalOpen(true);
                          }}
                          className="flex items-center px-2 py-1 text-sm bg-emerald-100 text-emerald-600 rounded hover:bg-emerald-200"
                        >
                          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          View
                        </button>
                        {log.status === 'failed' && (
                          <button
                            onClick={() => handleRetry(log.id)}
                            className="flex items-center px-2 py-1 text-sm bg-blue-100 text-blue-600 rounded hover:bg-blue-200"
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            Retry
                          </button>
                        )}
                        {log.gdrive_link && (
                          <a
                            href={log.gdrive_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center px-2 py-1 text-sm bg-green-100 text-green-600 rounded hover:bg-green-200"
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                            </svg>
                            View
                          </a>
                        )}
                        {log.error && (
                          <button
                            onClick={() => alert(log.error)}
                            className="flex items-center px-2 py-1 text-sm bg-red-100 text-red-600 rounded hover:bg-red-200"
                          >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Error
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="px-6 py-4 flex items-center justify-between border-t">
            <div>
              <p className="text-sm text-gray-700">
                Showing {((pagination.currentPage - 1) * pagination.perPage) + 1} to {Math.min(pagination.currentPage * pagination.perPage, pagination.total)} of {pagination.total} results
              </p>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => fetchLogs(pagination.currentPage - 1)}
                disabled={pagination.currentPage === 1}
                className={`px-3 py-1 rounded ${
                  pagination.currentPage === 1
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
              >
                Previous
              </button>
              <button
                onClick={() => fetchLogs(pagination.currentPage + 1)}
                disabled={pagination.currentPage * pagination.perPage >= pagination.total}
                className={`px-3 py-1 rounded ${
                  pagination.currentPage * pagination.perPage >= pagination.total
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                }`}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Editable Modal */}
      <EditableExcelModal
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setSelectedLog(null);
        }}
        exportLogId={selectedLog}
        userRole="admin"
        onSave={() => {
          fetchLogs(pagination.currentPage);
          fetchStats();
        }}
      />
    </div>
  );
}
