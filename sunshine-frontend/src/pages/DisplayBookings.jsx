import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from './firebaseconfig'; 
import { toast } from 'react-toastify';

// UI Helpers
const LoadingSpinner = () => (
  <div className="spinner-container">
    <div className="spinner"></div>
    <p>Loading bookings...</p>
  </div>
);

const ErrorAlert = ({ message }) => (
  <div className="error-alert">
    <strong>Error:</strong> {message}
  </div>
);

const EmptyState = () => (
  <div className="empty-state">
    <h3>No Bookings Found</h3>
    <p>There are no bookings to display at the moment.</p>
  </div>
);

// Icons
const BookingsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v15H6.5A2.5 2.5 0 0 1 4 14.5V4A2.5 2.5 0 0 1 6.5 2z"></path></svg>;
const ItemIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>;
const CalendarIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>;
const LogoutIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>;
const AddIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>;
const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>;

// Feedback via WhatsApp
const sendReview = (phone, item) => {
  const isPackage = !!item.packageId;
  const itemType = isPackage ? 'package' : 'activity';
  const itemId = isPackage ? item.packageId._id : item.activityId._id;
  const itemTitle = isPackage ? item.packageId.name : item.activityId.title;
  const reviewLink = `${window.location.origin}/${itemType}/${itemId}/review`;
  const message = `Hi! Hope you enjoyed your recent ${itemTitle} ${itemType}. Please share your feedback here: ${reviewLink}`;
  
  const encodedMessage = encodeURIComponent(message);
  const whatsappUrl = `https://wa.me/${phone}?text=${encodedMessage}`;
  window.open(whatsappUrl, '_blank');
};

const DisplayBookings = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showOverlay, setShowOverlay] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false); // NEW: uploading state
  const [sentFeedbackIds, setSentFeedbackIds] = useState(new Set()); 
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEnquiries = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/enquiries');
        const sortedData = response.data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setEnquiries(sortedData);
      } catch (err) {
        console.error("Error fetching enquiries:", err);
        setError("Failed to fetch bookings. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchEnquiries();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("Logged out successfully");
      navigate("/", { replace: true });
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleUploadAd = async (e) => {
    e.preventDefault();
    if (!selectedFile) return toast.error("Please select an image");
    const formData = new FormData();
    formData.append("image", selectedFile);

    try {
      setUploading(true); // start loading
      await axios.post("http://localhost:5000/api/ads", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      toast.success("Ad uploaded successfully");
      setShowOverlay(false);
      setSelectedFile(null);
    } catch (err) {
      console.error("Error uploading ad:", err);
      toast.error("Failed to upload ad");
    } finally {
      setUploading(false); // stop loading
    }
  };

  const handleSendReview = (phone, item, id) => {
    sendReview(phone, item);
    setSentFeedbackIds(prev => new Set(prev).add(id));
  };

  const dashboardStats = useMemo(() => {
    if (enquiries.length === 0) {
      return { totalBookings: 0, uniqueItemsBooked: 0, latestBookingDate: "N/A" };
    }
    const totalBookings = enquiries.length;
    const uniqueItemIds = new Set(
        enquiries.map(e => e.activityId?._id || e.packageId?._id).filter(Boolean)
    );
    const uniqueItemsBooked = uniqueItemIds.size;
    const latestBookingDate = new Date(enquiries[0].createdAt).toLocaleDateString();

    return { totalBookings, uniqueItemsBooked, latestBookingDate };
  }, [enquiries]);

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorAlert message={error} />;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700&display=swap');
        .bookings-dashboard { font-family: 'Poppins', sans-serif; background-color: #f4f7fa; min-height: 100vh; padding: 1.5rem; }
        .dashboard-header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; margin-bottom: 2rem; }
        .dashboard-header h1 { font-size: 1.75rem; font-weight: 700; color: #1a2c5e; }
        .header-actions { display: flex; gap: 0.75rem; flex-wrap: wrap; }
        .btn-custom { display: inline-flex; align-items: center; gap: 0.5rem; padding: 0.6rem 1.2rem; border: none; border-radius: 0.5rem; font-weight: 500; cursor: pointer; transition: all 0.3s ease; text-decoration: none; }
        .btn-primary { background-color: #4d82f5; color: white; }
        .btn-danger { background-color: #e63946; color: white; }
        .btn-primary:hover { background-color: #3a70e2; transform: translateY(-2px); }
        .btn-danger:hover { background-color: #d62828; transform: translateY(-2px); }
        .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; margin-bottom: 2.5rem; }
        .stat-card { background-color: white; padding: 1.5rem; border-radius: 0.75rem; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05); display: flex; align-items: center; gap: 1rem; }
        .stat-card .icon { background-color: #e8f0ff; color: #4d82f5; width: 50px; height: 50px; border-radius: 50%; display: flex; align-items: center; justify-content: center; }
        .stat-card .value { font-size: 1.8rem; font-weight: 700; color: #1a2c5e; }
        .stat-card .label { font-size: 0.9rem; color: #6c757d; }
        .bookings-table-container { background-color: white; border-radius: 0.75rem; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05); overflow-x: auto; }
        .bookings-table { width: 100%; border-collapse: collapse; }
        .bookings-table th, .bookings-table td { padding: 1rem; text-align: left; border-bottom: 1px solid #e9ecef; }
        .bookings-table th { font-weight: 600; color: #343a40; font-size: 0.9rem; text-transform: uppercase; }
        .bookings-table tbody tr:last-child td { border-bottom: none; }
        .bookings-table tbody tr:hover { background-color: #f8f9fa; }
        .booking-type-badge { padding: 0.2rem 0.6rem; border-radius: 12px; font-size: 0.75rem; font-weight: 500; }
        .badge-activity { background-color: #d1e7dd; color: #0f5132; }
        .badge-package { background-color: #cff4fc; color: #055160; }
        .spinner-container, .error-alert, .empty-state { text-align: center; padding: 4rem; }
        .overlay { position: fixed; top:0; left:0; right:0; bottom:0; background: rgba(0,0,0,0.6); display:flex; align-items:center; justify-content:center; z-index:9999; }
        .overlay-content { background:#fff; padding:2rem; border-radius:0.75rem; width:90%; max-width:400px; position:relative; }
        .overlay-content h2 { margin-bottom:1rem; color:#1a2c5e; }
        .overlay-content form { display:flex; flex-direction:column; gap:1rem; }
        .overlay-content input[type="file"] { padding:0.5rem; border:1px solid #ccc; border-radius:0.5rem; }
        .close-btn { position:absolute; top:1rem; right:1rem; background:none; border:none; cursor:pointer; }
        @keyframes spin { 0% { transform: rotate(0deg);} 100% { transform: rotate(360deg);} }
      `}</style>

      <div className="bookings-dashboard">
        <div className="dashboard-header">
          <h1>Admin Dashboard</h1>
          <div className="header-actions">
            <Link to="/add" className="btn-custom btn-primary"><AddIcon /> Add Activity</Link>
            <Link to="/packages/new" className="btn-custom btn-primary"><AddIcon /> Add Package</Link>
            <Link to="/videos" className="btn-custom btn-primary"><AddIcon /> Add Video</Link>
            <button className="btn-custom btn-primary" onClick={() => setShowOverlay(true)}><AddIcon /> Add Ads</button>
            <button className="btn-custom btn-danger" onClick={handleLogout}><LogoutIcon /> Logout</button>
          </div>
        </div>

        {enquiries.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="icon"><BookingsIcon /></div>
                <div>
                  <div className="value">{dashboardStats.totalBookings}</div>
                  <div className="label">Total Bookings</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="icon"><ItemIcon /></div>
                <div>
                  <div className="value">{dashboardStats.uniqueItemsBooked}</div>
                  <div className="label">Unique Items Booked</div>
                </div>
              </div>
              <div className="stat-card">
                <div className="icon"><CalendarIcon /></div>
                <div>
                  <div className="value">{dashboardStats.latestBookingDate}</div>
                  <div className="label">Latest Booking Date</div>
                </div>
              </div>
            </div>
            
            <div className="bookings-table-container">
              <table className="bookings-table">
                <thead>
                  <tr>
                    <th>Customer Name</th>
                    <th>Phone</th>
                    <th>Item Booked</th>
                    <th>Type</th>
                    <th>Booking Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {enquiries.map((enquiry) => (
                    <tr key={enquiry._id}>
                      <td>{enquiry.name}</td>
                      <td>{enquiry.countryCode} {enquiry.phone}</td>
                      <td>{enquiry.packageId?.name || enquiry.activityId?.title || 'N/A'}</td>
                      <td>
                        {enquiry.packageId ? 
                          <span className="booking-type-badge badge-package">Package</span> : 
                          <span className="booking-type-badge badge-activity">Activity</span>
                        }
                      </td>
                      <td>{new Date(enquiry.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button
                          className="btn-custom btn-primary"
                          style={{padding: '0.4rem 0.8rem', fontSize: '0.8rem'}}
                          onClick={() => handleSendReview(`${enquiry.countryCode}${enquiry.phone}`, enquiry, enquiry._id)}
                          disabled={!enquiry.activityId && !enquiry.packageId || sentFeedbackIds.has(enquiry._id)}
                        >
                          {sentFeedbackIds.has(enquiry._id) ? "Feedback Sent" : "Send Feedback"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Overlay for Add Ads */}
      {showOverlay && (
        <div className="overlay">
          <div className="overlay-content">
            <button className="close-btn" onClick={() => setShowOverlay(false)}>
              <CloseIcon />
            </button>
            <h2>Add New Ad</h2>
            <form onSubmit={handleUploadAd}>
              <input 
                type="file" 
                accept="image/*" 
                onChange={(e) => setSelectedFile(e.target.files[0])} 
              />
              <button 
                type="submit" 
                className="btn-custom btn-primary"
                disabled={uploading}
                style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}
              >
                {uploading ? (
                  <>
                    <div className="spinner" style={{
                      border: "2px solid #f3f3f3",
                      borderTop: "2px solid white",
                      borderRadius: "50%",
                      width: "16px",
                      height: "16px",
                      animation: "spin 1s linear infinite"
                    }}></div>
                    Uploading...
                  </>
                ) : "Upload"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default DisplayBookings;
