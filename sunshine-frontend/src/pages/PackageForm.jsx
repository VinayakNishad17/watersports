import React, { useEffect, useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from 'react-toastify';
const API = "http://localhost:5000/api";

const PackageForm = ({ onCreated }) => {
  const [activities, setActivities] = useState([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [selectedActivities, setSelectedActivities] = useState([]);
  const [description, setDescription] = useState("");
  const [images, setImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    axios
      .get(`${API}/activities`)
      .then((res) => setActivities(res.data || []))
      .catch((err) => console.error("Failed to load activities", err));
  }, []);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);

    // Create image previews
    const previews = files.map(file => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("price", price);
      formData.append("description", description);
      // Backend expects activities as a JSON string
      formData.append("activities", JSON.stringify(selectedActivities));

      images.forEach((img) => formData.append("images", img));

      const res = await axios.post(`${API}/packages`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      onCreated && onCreated(res.data);
       toast.success("Package created successfully!");

      // Reset form
      setName("");
      setPrice("");
      setDescription("");
      setImages([]);
      setImagePreviews([]);
      setSelectedActivities([]);
      // Clear success message after a few seconds
      setTimeout(() => setSuccess(""), 3000);

    } catch (err) {
       toast.error(err.response?.data?.message || "Failed to create package");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleActivitySelection = (id) => {
    setSelectedActivities(prev =>
      prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]
    );
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap');
        
        .package-form-container {
            font-family: 'Poppins', sans-serif;
            background-color: #ffffff;
            padding: 2rem;
            border-radius: 12px;
            box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1);
            max-width: 800px;
            margin: 2rem auto;
        }

        .package-form-container h3 {
            text-align: center;
            font-weight: 600;
            color: #333;
            margin-bottom: 2rem;
        }

        .form-grid {
            display: grid;
            grid-template-columns: 1fr;
            gap: 1.5rem;
        }

        @media (min-width: 768px) {
            .form-grid {
                grid-template-columns: 1fr 1fr;
            }
        }

        .form-group {
            display: flex;
            flex-direction: column;
        }

        .form-group.full-width {
            grid-column: 1 / -1;
        }

        .form-label {
            font-weight: 500;
            margin-bottom: 0.5rem;
            margin-top: 0.5rem;
            color: #555;
        }

        .form-control, .form-textarea {
            width: 100%;
            padding: 0.8rem 1rem;
            border: 1px solid #ddd;
            border-radius: 8px;
            font-family: 'Poppins', sans-serif;
            font-size: 1rem;
            transition: border-color 0.3s, box-shadow 0.3s;
        }

        .form-control:focus, .form-textarea:focus {
            outline: none;
            border-color: #007bff;
            box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.15);
        }

        .input-group {
            display: flex;
        }

        .input-group-text {
            background-color: #f8f9fa;
            border: 1px solid #ddd;
            padding: 0.8rem 1rem;
            border-right: none;
            border-radius: 8px 0 0 8px;
        }
        
        .input-group .form-control {
            border-radius: 0 8px 8px 0;
        }

        /* Activity Selector */
        .activity-selector {
            max-height: 150px;
            overflow-y: auto;
            border: 1px solid #ddd;
            border-radius: 8px;
            padding: 0.5rem;
        }
        
        .activity-item {
            display: flex;
            align-items: center;
            padding: 0.5rem;
            cursor: pointer;
            border-radius: 6px;
        }
        .activity-item:hover {
            background-color: #f8f9fa;
        }
        .activity-item input[type="checkbox"] {
            margin-right: 0.75rem;
        }

        /* Image Upload */
        .image-upload-box {
            border: 2px dashed #ddd;
            border-radius: 8px;
            padding: 1.5rem;
            text-align: center;
            cursor: pointer;
            transition: border-color 0.3s, background-color 0.3s;
        }
        .image-upload-box:hover {
            border-color: #007bff;
            background-color: #f8f9fa;
        }
        .image-previews {
            display: flex;
            gap: 1rem;
            flex-wrap: wrap;
            margin-top: 1rem;
        }
        .preview-image {
            width: 80px;
            height: 80px;
            object-fit: cover;
            border-radius: 8px;
            border: 1px solid #ddd;
        }

        .submit-btn {
            background-color: #007bff;
            color: white;
            border: none;
            padding: 0.9rem 1.5rem;
            border-radius: 8px;
            font-weight: 500;
            cursor: pointer;
            transition: background-color 0.3s, transform 0.2s;
            width: 100%;
        }

        .submit-btn:hover {
            background-color: #0056b3;
            transform: translateY(-2px);
        }
        .submit-btn:disabled {
            background-color: #6c757d;
            cursor: not-allowed;
        }
      `}</style>
      <div className="package-form-container">
        <form onSubmit={handleSubmit} encType="multipart/form-data">
          <h3>Create New Package</h3>
          
          {error && <div className="alert alert-danger">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <div className="form-group full-width">
            <label className="form-label">Package Name</label>
            <input
              className="form-control"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Ultimate Goa Adventure"
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Price</label>
              <div className="input-group">
                <span className="input-group-text">₹</span>
                <input
                  className="form-control"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  type="number"
                  min="0"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Select Activities</label>
              <div className="activity-selector">
                {activities.map((act) => (
                  <label key={act._id} className="activity-item">
                    <input
                      type="checkbox"
                      id={`act-${act._id}`}
                      checked={selectedActivities.includes(act._id)}
                      onChange={() => toggleActivitySelection(act._id)}
                    />
                    {`${act.title} (₹${act.price || 0})`}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="form-group full-width">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the package..."
            ></textarea>
          </div>

          <div className="form-group full-width">
            <label className="form-label">Package Images</label>
            <label htmlFor="image-upload" className="image-upload-box">
              Click to browse or drag & drop images
            </label>
            <input
              id="image-upload"
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageChange}
              style={{ display: 'none' }}
            />
            {imagePreviews.length > 0 && (
                <div className="image-previews">
                    {imagePreviews.map((src, index) => (
                        <img key={index} src={src} alt={`Preview ${index + 1}`} className="preview-image" />
                    ))}
                </div>
            )}
          </div>

          <button type="submit" className="submit-btn" disabled={submitting}>
            {submitting ? "Saving..." : "Create Package"}
          </button>
        </form>
      </div>
        <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
};

export default PackageForm;