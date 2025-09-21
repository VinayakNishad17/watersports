import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";

const API = "http://localhost:5000/api";

// ⭐ Star Rating Component
const StarRating = ({ rating, onRatingChange }) => {
  return (
    <div className="d-flex justify-content-center my-2">
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          style={{
            cursor: "pointer",
            fontSize: "2rem",
            color: star <= rating ? "#FFD700" : "#ccc",
            transition: "color 0.2s",
            margin: "0 5px",
          }}
          onClick={() => onRatingChange(star)}
        >
          ★
        </span>
      ))}
    </div>
  );
};

// 📋 ReviewForm Component
const ReviewForm = ({ activityId, packageId, name, onReviewAdded }) => {
  const [userName, setUserName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [image, setImage] = useState(null);

  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    setError(null);

    const formData = new FormData();
    if (activityId) formData.append("activity", activityId);
    if (packageId) formData.append("packageId", packageId);
    formData.append("userName", userName);
    formData.append("rating", rating);
    formData.append("comment", comment);
    if (image) formData.append("image", image);

    try {
      const res = await axios.post(`${API}/reviews`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (onReviewAdded) onReviewAdded(res.data);

      // Reset form
      setUserName("");
      setRating(5);
      setComment("");
      setImage(null);

      setMessage("✅ Review submitted successfully!");
      setTimeout(() => navigate("/"), 1500);
    } catch (err) {
      console.error("Error submitting review", err);
      setError("❌ Failed to submit review. Please try again.");
    }
  };

  return (
    <div className="container my-4">
      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      <h3 className="mb-3 text-center">Share Your Experience</h3>
      {name && <p className="text-muted text-center">How was your {name}?</p>}

      <form onSubmit={handleSubmit} className="p-4 border rounded bg-light shadow-sm">
        {/* Name */}
        <div className="mb-3">
          <label className="form-label">Your Name</label>
          <input
            type="text"
            className="form-control"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            required
          />
        </div>

        {/* Star Rating */}
        <div className="mb-3 text-center">
          <label className="form-label d-block">Rating</label>
          <StarRating rating={rating} onRatingChange={setRating} />
        </div>

        {/* Comment */}
        <div className="mb-3">
          <label className="form-label">Comment</label>
          <textarea
            className="form-control"
            rows="4"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            required
          />
        </div>

        {/* Image Upload */}
        <div className="mb-3">
          <label className="form-label">Upload an Image (optional)</label>
          <input
            type="file"
            className="form-control"
            accept="image/*"
            onChange={(e) => setImage(e.target.files[0])}
          />
        </div>

        {/* Submit */}
        <div className="text-center">
          <button type="submit" className="btn btn-primary px-4">
            Submit Review
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReviewForm;
