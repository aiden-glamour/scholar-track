import React, { useState, useEffect, useRef } from 'react';
import { Bell, CheckCircle, XCircle, Clock, Upload, FileCheck, Trash2, Send } from 'lucide-react';
import api from '../../api/axios';

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch recent actions/notifications
  const fetchNotifications = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user'));
      if (!user) return;

      let exports = [];
      // Only fetch exports if user is admin (to avoid 403)
      if (user.role && user.role.toLowerCase() === 'admin') {
        try {
          const exportRes = await api.get('/exports');
          exports = exportRes.data?.data || [];
        } catch (err) {
          console.log('No access to exports (admin only)');
        }
      }
      
      // Fetch transmittals for form submissions
      let transmittals = [];
      try {
        const transmittalRes = await api.get(`/transmittals?user_id=${user.id}&role=${user.role}`);
        transmittals = transmittalRes.data?.data || [];
      } catch (err) {
        console.log('Unable to fetch transmittals');
      }

      const notifs = [];

      // Add export notifications (Drive uploads)
      exports.slice(0, 10).forEach(exp => {
        notifs.push({
          id: `export-${exp.id}`,
          type: 'drive_upload',
          status: exp.status,
          message: getDriveMessage(exp),
          timestamp: exp.updated_at || exp.created_at,
          icon: Upload,
          link: exp.gdrive_link
        });
      });

      // Add transmittal notifications (including their drive upload status)
      transmittals.slice(0, 10).forEach(trans => {
        // Add transmittal status notification
        notifs.push({
          id: `transmittal-${trans.id}`,
          type: 'transmittal',
          status: trans.status,
          message: getTransmittalMessage(trans),
          timestamp: trans.updated_at || trans.created_at,
          icon: getTransmittalIcon(trans.status)
        });

        // If transmittal has export log, add drive upload notification
        if (trans.export_log) {
          notifs.push({
            id: `transmittal-drive-${trans.id}`,
            type: 'drive_upload',
            status: trans.export_log.status,
            message: `${trans.filename}: ${getDriveMessage(trans.export_log)}`,
            timestamp: trans.export_log.updated_at || trans.export_log.created_at,
            icon: Upload,
            link: trans.export_log.gdrive_link
          });
        }
      });

      // Sort by timestamp
      notifs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      
      setNotifications(notifs.slice(0, 15));
      
      // Count unread (recent processing or pending)
      const unread = notifs.filter(n => 
        n.status === 'processing' || n.status === 'pending' || 
        (new Date() - new Date(n.timestamp)) < 300000 // Last 5 minutes
      ).length;
      setUnreadCount(unread);

    } catch (err) {
      console.error('Failed to fetch notifications', err);
    }
  };

  const getDriveMessage = (exp) => {
    if (exp.status === 'success') return `✓ File uploaded to Google Drive`;
    if (exp.status === 'processing') return `⏳ Uploading to Google Drive...`;
    if (exp.status === 'failed') return `✗ Drive upload failed: ${exp.error_message || 'Unknown error'}`;
    return `📤 Queued for Drive upload`;
  };

  const getTransmittalMessage = (trans) => {
    if (trans.status === 'Approved') return `✓ Transmittal approved by director`;
    if (trans.status === 'Returned') return `↩ Transmittal returned for revision`;
    if (trans.status === 'Pending') return `⏳ Awaiting director review`;
    return `📋 Transmittal ${trans.status.toLowerCase()}`;
  };

  const getTransmittalIcon = (status) => {
    if (status === 'Approved') return FileCheck;
    if (status === 'Returned') return XCircle;
    return Clock;
  };

  const getStatusColor = (status) => {
    if (status === 'success' || status === 'Approved') return 'text-emerald-600';
    if (status === 'failed' || status === 'Returned') return 'text-red-600';
    if (status === 'processing' || status === 'Pending') return 'text-amber-600';
    return 'text-gray-600';
  };

  const getStatusBg = (status) => {
    if (status === 'success' || status === 'Approved') return 'bg-emerald-50';
    if (status === 'failed' || status === 'Returned') return 'bg-red-50';
    if (status === 'processing' || status === 'Pending') return 'bg-amber-50';
    return 'bg-gray-50';
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return 'Just now';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    return date.toLocaleDateString();
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen) fetchNotifications();
        }}
        className="relative p-2 text-gray-600 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all duration-200"
      >
        <Bell className="h-6 w-6" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex items-center justify-center h-5 w-5 text-xs font-bold text-white bg-red-500 rounded-full animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-9999 animate-scaleIn origin-top-right">
          {/* Header */}
          <div className="px-4 py-3 border-b border-gray-200 bg-linear-to-r from-emerald-50 to-teal-50">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-gray-900">Recent Activity</h3>
              <button
                onClick={() => fetchNotifications()}
                className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
              >
                Refresh
              </button>
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-96 overflow-y-auto custom-scrollbar">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-gray-500">
                <Bell className="h-12 w-12 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No recent activity</p>
              </div>
            ) : (
              notifications.map((notif) => {
                const Icon = notif.icon;
                return (
                  <div
                    key={notif.id}
                    className={`px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer ${getStatusBg(notif.status)} hover:opacity-80`}
                    onClick={() => {
                      if (notif.link) window.open(notif.link, '_blank');
                    }}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`shrink-0 mt-1 ${getStatusColor(notif.status)}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 leading-snug">
                          {notif.message}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {formatTime(notif.timestamp)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-2 border-t border-gray-200 bg-gray-50 rounded-b-xl">
            <button
              onClick={() => setIsOpen(false)}
              className="w-full text-sm text-gray-600 hover:text-gray-900 font-medium py-1"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
