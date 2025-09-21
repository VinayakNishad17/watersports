import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Container, Row, Col, Card, Button, Spinner } from "react-bootstrap";
import "bootstrap/dist/css/bootstrap.min.css";
import BookingForm from "../components/BookingForm";
import NavbarComp from "../components/Navbar";
import Footer from "../components/Footer";
import VideoGallery from "../components/VideoGallery";
import GeneralInfoPage from "../components/GeneralInfoPage";
import FAQ from "../components/FAQ";
import { ArrowRightCircle } from "react-bootstrap-icons";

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

const ReviewsSection = ({ pkg, onImageClick }) => {
  const [showAllReviews, setShowAllReviews] = useState(false);
  const totalReviews = pkg.reviewCount || 0;

  const ratingsCount = [1, 2, 3, 4, 5].map((star) => ({
    star,
    count: pkg.reviews?.filter((r) => r.rating === star).length || 0,
  }));

  return (
    <div id="reviews-section">
      <h2 className="mb-4">Reviews ({totalReviews})</h2>
      <Card className="p-4 mb-4 shadow-sm">
        <Row className="align-items-center">
          <Col xs={12} md={5} className="text-center mb-3 mb-md-0">
            <h1 className="display-4 mb-0 fw-bold">
              {pkg.avgRating?.toFixed(1) || "0.0"}
            </h1>
            <div style={{ fontSize: "1.5rem", color: "#ffc107" }}>
              {renderStars(pkg.avgRating || 0)}
            </div>
            <small className="text-muted">
              Based on {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
            </small>
          </Col>

          <Col xs={12} md={7}>
            {[5, 4, 3, 2, 1].map((star) => {
              const count =
                ratingsCount.find((r) => r.star === star)?.count || 0;
              const percentage = totalReviews ? (count / totalReviews) * 100 : 0;
              return (
                <div key={star} className="d-flex align-items-center mb-1">
                  <span className="me-2">{star}★</span>
                  <div className="progress flex-grow-1" style={{ height: "10px" }}>
                    <div
                      className="progress-bar bg-warning"
                      role="progressbar"
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <span className="text-muted ms-2" style={{ width: "30px" }}>
                    {count}
                  </span>
                </div>
              );
            })}
          </Col>
        </Row>
      </Card>

      {(showAllReviews ? pkg.reviews : pkg.reviews?.slice(0, 3))?.map((r) => (
        <Card key={r._id} className="mb-3 p-3">
          <div>
            <span className="fw-bold">{r.userName}</span>
            <span className="ms-2 text-warning">{renderStars(r.rating)}</span>
          </div>
          <p className="mt-2 mb-1">{r.comment}</p>
          {r.image && (
            <img
              src={`http://localhost:5000${r.image}`}
              alt="review"
              className="mt-2 rounded img-fluid"
              style={{ maxWidth: "150px", cursor: "pointer" }}
              onClick={() => onImageClick(`http://localhost:5000${r.image}`)}
            />
          )}
        </Card>
      ))}

      {pkg.reviews?.length > 3 && (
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
  );
};

const PackageDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pkg, setPackage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showBooking, setShowBooking] = useState(false);
  const [previewImage, setPreviewImage] = useState(null); // for image preview

  useEffect(() => {
    axios
      .get(`${API}/packages/${id}`)
      .then((res) => setPackage(res.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading)
    return (
      <div className="d-flex justify-content-center align-items-center vh-100">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    );

  if (!pkg)
    return (
      <Container className="text-center mt-5">
        <h2>Package not found</h2>
      </Container>
    );

  return (
    <>
      <NavbarComp />

      <Container className="my-5">
        <Row>
          <Col lg={7}>
            {pkg.images?.[0] && (
              <img
                src={`http://localhost:5000${pkg.images[0]}`}
                alt={pkg.name}
                className="img-fluid rounded shadow"
                style={{ maxHeight: "500px", objectFit: "cover", width: "100%" }}
              />
            )}
            <h1 className="mt-4">{pkg.name}</h1>
            <p className="lead">{pkg.description}</p>

            <div id="activities-included" className="my-4">
              <h2>What's Included</h2>
              {pkg.activities?.map((act) => (
                <Card
                  key={act._id}
                  className="mb-3 shadow-sm activity-card"
                  style={{ cursor: "pointer", transition: "transform 0.2s" }}
                  onClick={() => navigate(`/activity/${act._id}`)} // navigate to ActivityDetails
                  onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.02)")}
                  onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
                >
                  <Row className="g-0">
                    <Col sm={4}>
                      {act.images?.[0] && (
                        <img
                          src={`http://localhost:5000/${act.images[0]}`}
                          alt={act.title}
                          className="img-fluid rounded-start w-100 h-100"
                          style={{ objectFit: "cover" }}
                        />
                      )}
                    </Col>
                    <Col sm={8}>
                      <Card.Body>
                        <Card.Title>{act.title}</Card.Title>
                        <Card.Text>
                          <strong>Price:</strong> ₹{act.price} |{" "}
                          <strong>Duration:</strong> {act.duration}
                        </Card.Text>
                        <p>{act.shortDescription || act.description}</p>
                      </Card.Body>
                    </Col>
                  </Row>
                </Card>
              ))}
            </div>

            <ReviewsSection pkg={pkg} onImageClick={setPreviewImage} />

            <VideoGallery />
            <GeneralInfoPage />
            <FAQ />
          </Col>

          <Col lg={5} className="mt-2 mt-lg-0">
            <div className="d-none d-lg-block sticky-top" style={{ top: "100px" }}>
              <Card className="p-4 shadow mb-3">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h4 className="mb-0">Price</h4>
                  <h3 className="fw-bold mb-0">₹{pkg.price}</h3>
                </div>
                <p className="text-muted mb-4">
                  Book your slot now to secure your spot!
                </p>
                <div className="d-grid">
                  <Button
                    variant="primary"
                    size="lg"
                    onClick={() => setShowBooking(true)}
                  >
                    Book Now
                  </Button>
                </div>
              </Card>

              <Card className="p-4 shadow">
                <h4 className="mb-3">Location</h4>
                <iframe
                  title="package-location"
                  width="100%"
                  height="300"
                  style={{ border: 0 }}
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(
                    pkg.location
                  )}&output=embed`}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </Card>
            </div>

            {/* Mobile Booking bar */}
            <div>
              <div className="mobile-booking-bar">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <h5 className="mb-0">Price : ₹{pkg.price}</h5>
                   <Button className="btn btn-primary btn-lg " 
                onClick={() => {setShowBooking(true); document.body.classList.add("modal-open");}}>
                  Book Now
                </Button>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </Container>

      {/* Booking Modal */}
      {showBooking && (
        <>
          <div
            className="modal-backdrop show"
            style={{ backdropFilter: "blur(5px)", zIndex: 2000 }}
          ></div>

          <div className="modal show d-block" tabIndex="-1" style={{ zIndex: 2001 }}>
            <div className="modal-dialog modal-dialog-centered">
              <div className="modal-content">
                <BookingForm
                  packageId={pkg._id}
                  title={pkg.name}
                  onClose={() => setShowBooking(false)}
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
          style={{ background: "rgba(0,0,0,0.8)", zIndex: 2100 }}
          onClick={() => setPreviewImage(null)}
        >
          <button
            className="btn btn-light position-absolute"
            style={{ top: "20px", right: "20px", zIndex: 2200 }}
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

export default PackageDetail;
