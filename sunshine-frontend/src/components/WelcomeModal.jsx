import React, { useState, useEffect } from "react";
import { Modal, Button, Form } from "react-bootstrap";

const WelcomeModal = () => {
  const [show, setShow] = useState(false);
  const [formData, setFormData] = useState({ name: "", phone: "" });

  useEffect(() => {
    setShow(true); // Show immediately

    const interval = setInterval(() => {
      setShow(true);
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const handleClose = () => setShow(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const phoneNumber = "7558397994";
    const message = `Hello, I'm ${formData.name} (${formData.phone}). I'm interested in your water sports activities!`;

    const whatsappURL = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(
      message
    )}`;

    window.open(whatsappURL, "_blank");

    setFormData({ name: "", phone: "" });
    handleClose();
  };

  return (
    <Modal
      show={show}
      onHide={handleClose}
      centered
      backdrop="static"
      keyboard={false}
      dialogClassName="welcome-modal"
      contentClassName="border-0 rounded-3 shadow"
    >
      <Modal.Header closeButton className="border-0 pb-0" />
      <Modal.Body className="p-3 p-sm-4 text-center">
        <h5 className="fw-bold mb-3">Welcome to Our Water Sports Adventure!</h5>
        <p className="text-muted small">
          Fill in your details below and our team will reach out to you with
          exciting offers.
        </p>

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3">
            <Form.Control
              type="text"
              name="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
              required
              className="py-2"
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Control
              type="tel"
              name="phone"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChange={handleChange}
              required
              className="py-2"
            />
          </Form.Group>

          <Button type="submit" variant="primary" className="w-100 py-2 fw-semibold">
            Chat on WhatsApp
          </Button>
        </Form>
      </Modal.Body>
    </Modal>
  );
};

export default WelcomeModal;
