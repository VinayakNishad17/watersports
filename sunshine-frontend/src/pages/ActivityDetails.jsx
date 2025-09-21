import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import { Container, Row, Col, Card, Button } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import BookingForm from "../components/BookingForm";
import "../App.css";
import { ArrowRightCircle } from "react-bootstrap-icons"; // Install react-bootstrap-icons if not already
import NavbarComp from "../components/Navbar";
import VideoGallery from "../components/VideoGallery";
import GeneralInfoPage from "../components/GeneralInfoPage";
import FAQ from "../components/FAQ";
import Footer from "../components/Footer";

const API = "http://localhost:5000/api";

const renderStars = (rating) => {
  const roundedRating = Math.round(rating);
  return (
    <>
      {"★".repeat(roundedRating)}
      {"☆".repeat(5 - roundedRating)}
    </>
  );
};

const ActivityDetails = () => {
  const { id } = useParams();
  const [activity, setActivity] = useState(null);
  const [showEnquiry, setShowEnquiry] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const [previewImage, setPreviewImage] = useState(null); // 👈 new state

  useEffect(() => {
    axios.get(`${API}/activities/${id}`).then((res) => setActivity(res.data));
  }, [id]);

  const handleCloseEnquiry = () => {
    setShowEnquiry(false);
    document.body.classList.remove("modal-open");
  };

  if (!activity) {
    return (
      <Container className="text-center mt-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </Container>
    );
  }

  const ratingsCount = [1, 2, 3, 4, 5].map((star) => ({
    star,
    count: activity.reviews?.filter((r) => r.rating === star).length || 0,
  }));
  const totalReviews = activity.reviewCount || 0;

  return (
    <>
      <NavbarComp />
      <Container className="my-5">
        <Row>
          <Col lg={7}>
            {activity.images && activity.images.length > 0 && (
              <img
                src={`http://localhost:5000/${activity.images[0]}`}
                alt={activity.title}
                className="img-fluid rounded shadow"
                style={{ maxHeight: "500px", objectFit: "cover", width: "100%" }}
              />
            )}
            <h1 className="mt-4">{activity.title}</h1>
            <p className="lead">{activity.description}</p>
            <div className="d-flex flex-wrap gap-4 mb-4 text-secondary">
              <span className="d-flex align-items-center">
                <i className="bi bi-clock-fill me-2"></i> {activity.duration} hours
              </span>
              <span className="d-flex align-items-center">
                <i className="bi bi-tag-fill me-2"></i> {activity.category}
              </span>
            </div>

            {/* --- Reviews Section --- */}
            <hr className="my-5" />
            <div id="reviews-section">
              <h2 className="mb-4">Reviews ({totalReviews})</h2>
              <Card className="p-4 mb-4">
                <div className="d-flex align-items-center">
                  <h1 className="display-3 mb-0 me-3 fw-bold">
                    {activity.avgRating?.toFixed(1) || "0.0"}
                  </h1>
                  <div className="d-flex flex-column">
                    <div style={{ fontSize: "1.5rem", color: "gold" }}>
                      {renderStars(activity.avgRating || 0)}
                    </div>
                    <small className="text-muted">
                      Based on {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
                    </small>
                  </div>
                </div>

                <div className="mt-4">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = ratingsCount.find((r) => r.star === star)?.count || 0;
                    const percentage = totalReviews ? (count / totalReviews) * 100 : 0;
                    return (
                      <div key={star} className="d-flex align-items-center mb-2">
                        <span style={{ width: "20px" }}>{star}★</span>
                        <div className="progress flex-grow-1 mx-2" style={{ height: "10px" }}>
                          <div
                            className="progress-bar bg-warning"
                            role="progressbar"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-muted ms-2" style={{ width: "30px" }}>
                          {count}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </Card>

              {/* Show only 3 reviews unless toggled */}
              {(showAllReviews ? activity.reviews : activity.reviews?.slice(0, 3))?.map((r) => (
                <Card key={r._id} className="mb-3 p-3">
                  <div>
                    <span className="fw-bold">{r.userName}</span>
                    <span className="ms-2 text-warning">{renderStars(r.rating)}</span>
                  </div>
                  <p className="mt-2 mb-1">{r.comment}</p>
                  {r.image && (
                    <img
                      src={`http://localhost:5000${r.image}`}
                      alt="review-image"
                      className="mt-2 rounded img-fluid"
                      style={{ maxWidth: "150px", cursor: "pointer" }}
                      onClick={() => setPreviewImage(`http://localhost:5000${r.image}`)}
                    />
                  )}
                </Card>
              ))}

              {/* Show See All / See Less button if reviews > 3 */}
              {activity.reviews?.length > 3 && (
                <div className="text-center mt-3">
                  <Button
                    variant="outline-primary"
                    onClick={() => setShowAllReviews(!showAllReviews)}
                  >
                    {showAllReviews ? "See Less" : "See All Reviews"}{" "}
                    <ArrowRightCircle className="ms-1" />
                  </Button>
                </div>
              )}
            </div>

            <VideoGallery />
            <GeneralInfoPage />
            <FAQ />
          </Col>

          <Col lg={5} className="mt-2 mt-lg-0">
            {/* Desktop (lg and above) → sticky sidebar */}
            <div className="d-none d-lg-block sticky-top" style={{ top: "100px" }}>
              <Card className="p-4 shadow mb-3">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h4 className="mb-0">Price</h4>
                  <h3 className="fw-bold mb-0">₹{activity.price}</h3>
                </div>
                <p className="text-muted text-start mb-4">
                  Book your slot now to secure your spot!
                </p>
                <div className="d-grid">
                  <button
                    className="btn btn-primary btn-lg"
                    onClick={() => {
                      setShowEnquiry(true);
                      document.body.classList.add("modal-open");
                    }}
                  >
                    Book Your Ticket
                  </button>
                </div>
              </Card>

              <Card className="p-4 shadow">
                <h4 className="mb-3">Click here to navigate!!</h4>
                <iframe
                  title="activity-location"
                  width="100%"
                  height="300"
                  style={{ border: 0 }}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(
                    activity.location
                  )}&output=embed`}
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                ></iframe>
              </Card>
            </div>

            {/* Mobile/Tablet (below lg) */}
            {/* Fixed bottom booking bar */}
            <div> {/* 👈 Remove className from here */}
              <div className="mobile-booking-bar"> {/* 👈 Add className here */}
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h5 className="mb-0">Price : ₹{activity.price}</h5>
                   <Button
                  className="btn btn-primary btn-lg"
                  onClick={() => {
                    setShowEnquiry(true);
                    document.body.classList.add("modal-open");
                  }}
                >
                  Book Now
                </Button>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </Container>

      {/* Booking Modal */}
      {showEnquiry && (
        <>
          <div
            className="modal-backdrop show"
            style={{ backdropFilter: "blur(5px)" }}
          ></div>
          <div className="modal show fade d-block" tabIndex="-1" style={{ zIndex: 1050 }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <BookingForm
                  activityId={activity._id}
                  activityTitle={activity.title}
                  onClose={handleCloseEnquiry}
                />
              </div>
            </div>
          </div>
        </>
      )}

      {/* Image Preview Modal */}
      {previewImage && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{ background: "rgba(0,0,0,0.8)", zIndex: 2000 }}
          onClick={() => setPreviewImage(null)} // close on backdrop click
        >
          <button
            className="btn btn-light position-absolute"
            style={{ top: "20px", right: "20px", zIndex: 2100 }}
            onClick={() => setPreviewImage(null)}
          >
            ✖
          </button>
          <img
            src={previewImage}
            alt="preview"
            className="img-fluid"
            style={{
              maxHeight: "90%",
              maxWidth: "90%",
              border: "none",
              boxShadow: "0 0 15px rgba(0,0,0,0.5)",
            }}
          />
        </div>
      )}

      <Footer />
    </>
  );
};

export default ActivityDetails;
