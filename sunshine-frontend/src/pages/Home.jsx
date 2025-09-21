import React from "react";
import ActivitiesSection from "../components/ActivitiesSection";
import 'bootstrap/dist/css/bootstrap.min.css';
import HeroCarousel from "../components/HeroCarousel";
import Navbar from "../components/Navbar";
import Packages from "./packages";
import About from "../components/About";
import VideoGallery from "../components/VideoGallery";
import ContactForm from "../components/ContactForm";
import Footer from "../components/Footer";
import FAQ from "../components/FAQ";

const Home = () => {
  return (
    <div>
      <Navbar />
      <HeroCarousel />
      <ActivitiesSection />
      <Packages />
      <About />
      <VideoGallery />
      <FAQ />
      <ContactForm />
      <Footer />
    </div>
  );
};

export default Home;
