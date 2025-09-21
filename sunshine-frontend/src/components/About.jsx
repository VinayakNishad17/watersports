import React from "react";
import { Container, Row, Col, Image } from "react-bootstrap";

const About = () => {
  return (
    <section id="about" className="py-5 ">
      <Container>
        <Row className="align-items-center">
          {/* Left Side - Image */}
          <Col md={6} className="mb-4 mb-md-0">
            <Image
              src="https://dynamic-media-cdn.tripadvisor.com/media/photo-o/0a/ae/ac/b6/shake.jpg?w=900&h=500&s=1"
              alt="About Nerul Paradise"
              fluid
              rounded
              className="shadow"
              data-aos="fade-left"
            />
          </Col>

          {/* Right Side - Text */}
          <Col md={6}>
            <h2 className="mb-3 text-center" data-aos="fade-up">About Nerul Paradise</h2>
            <p className="text-muted text-center" data-aos="fade-up">
              Welcome to <strong className="text-dark">Nerul Paradise</strong>, your go-to destination
              for thrilling water sports in Goa. Whether you are seeking an
              adrenaline rush or a relaxing time on the waves, we’ve got
              activities tailored for everyone.
            </p>
            <p className="text-muted text-center" data-aos="fade-up">
              From <em>Jet Ski rides</em> and <em>Parasailing</em> to{" "}
              <em>Banana Boat adventures</em>, we ensure you have the safest and
              most unforgettable experiences. Our expert team guarantees fun,
              excitement, and memories that will last a lifetime.
            </p>
            <p className="text-primary fw-bold text-center">
              ~Dive into adventure with Nerul Paradise!
            </p>
          </Col>
        </Row>
      </Container>
    </section>
  );
};

export default About;
