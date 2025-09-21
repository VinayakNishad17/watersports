// src/pages/EditPackage.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const API = "http://localhost:5000/api";

const EditPackage = () => {
  const { id } = useParams(); // packageId from route
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [activities, setActivities] = useState([]);
  const [selectedActivities, setSelectedActivities] = useState([]);
  const [images, setImages] = useState([]); // new files
  const [imagePreviews, setImagePreviews] = useState([]); // for new file previews
  const [existingImages, setExistingImages] = useState([]); // already saved images from DB
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch all activities (for selection)
  useEffect(() => {
    axios
      .get(`${API}/activities`)
      .then((res) => setActivities(res.data || []))
      .catch((err) => console.error("Failed to load activities", err));
  }, []);

  // Fetch the package details
  useEffect(() => {
    const fetchPackage = async () => {
      try {
        const res = await axios.get(`${API}/packages/${id}`);
        const pkg = res.data;

        setName(pkg.name);
        setPrice(pkg.price);
        setDescription(pkg.description);
        setSelectedActivities(pkg.activities?.map((a) => a._id) || []);

        // existing images from DB
        setExistingImages(pkg.images || []);
      } catch (err) {
        console.error("Error fetching package", err);
        setError("Failed to load package details");
      } finally {
        setLoading(false);
      }
    };
    fetchPackage();
  }, [id]);

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);

    // create preview for new images
    const previews = files.map((file) => URL.createObjectURL(file));
    setImagePreviews(previews);
  };

  const toggleActivitySelection = (activityId) => {
    setSelectedActivities((prev) =>
      prev.includes(activityId)
        ? prev.filter((a) => a !== activityId)
        : [...prev, activityId]
    );
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("price", price);
      formData.append("description", description);
      formData.append("activities", JSON.stringify(selectedActivities));

      // keep existing images
      formData.append("existingImages", JSON.stringify(existingImages));

      // add new images
      images.forEach((img) => formData.append("images", img));

      await axios.put(`${API}/packages/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSuccess("Package updated successfully!");
      setTimeout(() => navigate("/"), 1500);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Failed to update package");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center my-5">Loading package...</div>;
  }

  return (
    <div className="container my-5">
      <h2>Edit Package</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleUpdate} encType="multipart/form-data">
        <div className="mb-3">
          <label className="form-label">Package Name</label>
          <input
            className="form-control"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Price</label>
          <input
            className="form-control"
            type="number"
            min="0"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Description</label>
          <textarea
            className="form-control"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="mb-3">
          <label className="form-label">Select Activities</label>
          <div
            className="border p-2 rounded"
            style={{ maxHeight: "150px", overflowY: "auto" }}
          >
            {activities.map((act) => (
              <label key={act._id} className="d-block">
                <input
                  type="checkbox"
                  checked={selectedActivities.includes(act._id)}
                  onChange={() => toggleActivitySelection(act._id)}
                />{" "}
                {act.title} (₹{act.price})
              </label>
            ))}
          </div>
        </div>

        <div className="mb-3">
          <label className="form-label">Upload New Images</label>
          <input
            type="file"
            className="form-control"
            multiple
            accept="image/*"
            onChange={handleImageChange}
          />
        </div>

        {/* Show existing images */}
        {existingImages.length > 0 && (
          <div className="mb-3">
            <h6>Existing Images</h6>
            <div className="d-flex gap-2 flex-wrap">
              {existingImages.map((src, i) => (
                <img
                  key={i}
                  src={`http://localhost:5000${src}`}
                  alt="existing"
                  className="rounded"
                  style={{
                    width: "100px",
                    height: "100px",
                    objectFit: "cover",
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Show new image previews */}
        {imagePreviews.length > 0 && (
          <div className="mb-3">
            <h6>New Images</h6>
            <div className="d-flex gap-2 flex-wrap">
              {imagePreviews.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt="preview"
                  className="rounded"
                  style={{
                    width: "100px",
                    height: "100px",
                    objectFit: "cover",
                  }}
                />
              ))}
            </div>
          </div>
        )}

        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? "Updating..." : "Update Package"}
        </button>
      </form>
    </div>
  );
};

export default EditPackage;
