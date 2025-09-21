import React from "react";
import './ActivityCard.css'; // Import CSS

// Helper function to render stars
const renderStars = (rating) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <span
        key={i}
        className={i <= rating ? "text-warning" : "text-muted"}
        style={{ fontSize: "1.1rem" }}
      >
        ★
      </span>
    );
  }
  return stars;
};

// Update + Delete SVGs
const UpdateIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="blue" className="bi bi-pencil-square" viewBox="0 0 16 16">
    <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293z"/>
    <path d="M13.752 4.396l-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z"/>
    <path fillRule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5v11z"/>
  </svg>
);

const DeleteIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="red" className="bi bi-trash3-fill" viewBox="0 0 16 16">
    <path d="M11 1.5v1h3.5a.5.5 0 0 1 0 1h-.538l-.853 10.66A2 2 0 0 1 11.115 16h-6.23a2 2 0 0 1-1.994-1.84L2.038 3.5H1.5a.5.5 0 0 1 0-1H5v-1A1.5 1.5 0 0 1 6.5 0h3A1.5 1.5 0 0 1 11 1.5zM4.5 5.029l.5 8.5a.5.5 0 0 0 .998-.06l-.5-8.5a.5.5 0 0 0-.998.06zm6.53-.528a.5.5 0 0 0-.528.47l-.5 8.5a.5.5 0 0 0 .998.058l.5-8.5a.5.5 0 0 0-.47-.528zM8 4.5a.5.5 0 0 0-.5.5v8.5a.5.5 0 0 0 1 0V5a.5.5 0 0 0-.5-.5z"/>
  </svg>
);

const ActivityCard = ({ title, description, image, price, avgRating, reviewCount, isAdmin, onUpdate, onDelete }) => {
  const displayRating = avgRating ? avgRating.toFixed(1) : "0.0";

  return (
    <div className="card-wrapper position-relative" data-aos="zoom-in">
      <div
        className="card shadow-sm h-100"
        style={{ width: "18rem", borderRadius: "12px" }} data-aos="zoom-in"
      >
        {/* --- Direct Update & Delete Icons --- */}
        {isAdmin && (
          <div className="admin-icons">
            <button onClick={onUpdate} className="icon-btn">
              <UpdateIcon />
            </button>
            <button onClick={onDelete} className="icon-btn">
              <DeleteIcon />
            </button>
          </div>
        )}

        {image ? (
          <img
            src={image}
            className="card-img-top"
            alt={title}
            style={{
              height: "180px",
              objectFit: "cover",
              borderTopLeftRadius: "12px",
              borderTopRightRadius: "12px",
            }}
          />
        ) : (
          <div
            style={{
              height: "180px",
              backgroundColor: "#f0f0f0",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              borderTopLeftRadius: "12px",
              borderTopRightRadius: "12px",
            }}
          >
            <span className="text-muted">No Image</span>
          </div>
        )}

        <div className="card-body d-flex flex-column" data-aos="zoom-in">
          <h5 className="card-title">{title}</h5>
          <div className="d-flex align-items-center mb-2">
            <span className="fw-bold text-success pe-2">₹{price}/-</span>
            <span className="fw-bold">{displayRating}</span>
            <span>{renderStars(Math.round(avgRating || 0))}</span>
            <span className="ms-2 text-muted">({reviewCount})</span>
          </div>
          <p className="card-text flex-grow-1" style={{ fontSize: "0.9rem", color: "#6c757d" }}>
            {description.length > 80 ? description.substring(0, 80) + "..." : description}
          </p>
          <div className="mt-auto">
            <button className="btn btn-primary w-100">Dive In!</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActivityCard;
