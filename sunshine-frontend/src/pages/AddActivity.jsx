import React, { useState } from "react";
import axios from "axios";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useNavigate } from "react-router-dom";

const API = "http://localhost:5000/api";

const AddActivity = () => {
  const [title, setTitle] = useState("");
  const [shortDescription, setShortDescription] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [duration, setDuration] = useState("");
  const [category, setCategory] = useState("");
  const [images, setImages] = useState([]);
  const navigate = useNavigate();

  
  const [imagePreviews, setImagePreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);

    const previews = files.map(file => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("shortDescription", shortDescription);
      formData.append("description", description);
      formData.append("price", price);
      formData.append("duration", duration);
      formData.append("category", category);
      images.forEach(image => {
        formData.append("images", image);
      });

      await axios.post(`${API}/activities`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // ✅ Use toast for success message
      toast.success("Activity added successfully!");

      // Reset form fields
      setTitle("");
      setShortDescription("");
      setDescription("");
      setPrice("");
      setDuration("");
      setCategory("");
      setImages([]);
      setImagePreviews([]);
      navigate("/")
      
    } catch (err) {
      toast.error(err.response?.data?.message || "Error adding activity. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
        <style>{`
            /* All previous styles remain the same */
            @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600&display=swap');
            
            .add-activity-page {
                font-family: 'Poppins', sans-serif;
                background-color: #f4f7fa;
                min-height: 100vh;
                padding: 2rem 1rem;
            }

            .form-container {
                background-color: #ffffff;
                padding: 2.5rem;
                border-radius: 12px;
                box-shadow: 0 8px 30px rgba(0, 0, 0, 0.1);
                max-width: 800px;
                margin: auto;
            }

            .form-container h2 {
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
            
            .full-width {
                grid-column: 1 / -1;
            }

            .form-label {
                font-weight: 500;
                margin-bottom: 0.5rem;
                color: #555;
            }

            .form-control, .form-textarea {
                width: 100%;
                padding: 0.8rem 1rem;
                border: 1px solid #ddd;
                border-radius: 8px;
                font-size: 1rem;
                transition: border-color 0.3s, box-shadow 0.3s;
            }

            .form-control:focus, .form-textarea:focus {
                outline: none;
                border-color: #007bff;
                box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.15);
            }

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
                width: 100px;
                height: 100px;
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
        <div className="add-activity-page">
            {/* ✅ Add ToastContainer to render the notifications */}
            <ToastContainer
                position="top-right"
                autoClose={5000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
            />
            <div className="form-container">
                <h2 className="text-primary">Add New Activity</h2>
                
                {/* No longer need the old alert divs */}

                <form onSubmit={handleSubmit}>
                    <div className="form-group full-width">
                        <label className="form-label">Title</label>
                        <input className="form-control" value={title} onChange={(e) => setTitle(e.target.value)} required />
                    </div>

                    <div className="form-group full-width">
                        <label className="form-label">Short Description</label>
                        <input className="form-control" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} />
                    </div>

                    <div className="form-group full-width">
                        <label className="form-label">Full Description</label>
                        <textarea className="form-textarea" value={description} onChange={(e) => setDescription(e.target.value)} rows="4" />
                    </div>
                    
                    <div className="form-grid">
                        <div className="form-group">
                            <label className="form-label">Price (₹)</label>
                            <input className="form-control" type="number" value={price} onChange={(e) => setPrice(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Duration</label>
                            <input className="form-control" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="e.g., 30 mins" />
                        </div>
                    </div>

                    <div className="form-group full-width">
                        <label className="form-label">Category</label>
                        <input className="form-control" value={category} onChange={(e) => setCategory(e.target.value)} placeholder="e.g., Adventure" />
                    </div>

                    <div className="form-group full-width">
                        <label className="form-label">Upload Images</label>
                        <label htmlFor="file-upload" className="image-upload-box">
                            Click to browse or drag & drop files
                        </label>
                        <input id="file-upload" type="file" multiple onChange={handleImageChange} style={{ display: 'none' }} />
                        
                        {imagePreviews.length > 0 && (
                            <div className="image-previews">
                                {imagePreviews.map((src, index) => (
                                    <img key={index} src={src} alt={`Preview ${index + 1}`} className="preview-image" />
                                ))}
                            </div>
                        )}
                    </div>

                    <div className="d-grid mt-3">
                        <button type="submit" className="submit-btn" disabled={submitting}>
                            {submitting ? "Adding..." : "Add Activity"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </>
  );
};

export default AddActivity;

