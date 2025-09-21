// src/components/Footer.jsx
import React from "react";
import { Container } from "react-bootstrap";
import { FaInstagram, FaFacebook, FaYoutube } from "react-icons/fa";
import {MdLocationOn, MdPhone, MdEmail} from "react-icons/md";

const Footer = () => {
    return (
        <footer className="bg-dark text-white text-center py-4" id="contact" data-aos="fade">
            <Container className="pb-5 mb-5">
                <p>© 2025 Nerul Paradise. All Rights Reserved.</p>

                {/* Contact Info */}
            
                <p className="text-white">
                    <MdLocationOn className="me-1" />
                    <a
                        href="https://www.google.com/maps?q=Nerul,Goa"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white text-decoration-none"
                    >
                        Nerul, Goa
                    </a>{" "}
                    | <MdPhone className="me-1" />
                    <a
                        href="https://wa.me/919876543210"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white text-decoration-none"
                    >
                        +91 9876543210
                    </a>{" "}
                    | <MdEmail className="me-1" />
                    <a
                        href="mailto:info@nerulparadise.in"
                        className="text-white text-decoration-none"
                    >
                        info@nerulparadise.in
                    </a>
                </p>


                {/* Social Media Links */}
                <div className="d-flex justify-content-center gap-4 mt-3">
                    <a
                        href="https://instagram.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white fs-4"
                    >
                        <FaInstagram />
                    </a>
                    <a
                        href="https://facebook.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white fs-4"
                    >
                        <FaFacebook />
                    </a>
                    <a
                        href="https://youtube.com/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white fs-4"
                    >
                        <FaYoutube />
                    </a>
                </div>
            </Container>
        </footer>
    );
};

export default Footer;
