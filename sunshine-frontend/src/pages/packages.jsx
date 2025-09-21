import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebaseconfig";
import axios from 'axios'; // Import axios for easier data fetching

const EditIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
    </svg>
);

const DeleteIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="3 6 5 6 21 6"></polyline>
        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>
);

const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
    </svg>
);

const StarIcon = ({ filled = false }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
    </svg>
);


const Packages = () => {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (user) => {
            setIsAdmin(user?.email === "vn07244@gmail.com");
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        const fetchPackagesWithRatings = async () => {
            try {
                const packagesRes = await axios.get("http://localhost:5000/api/packages");
                const fetchedPackages = packagesRes.data;

                const packagesWithRatings = await Promise.all(
                    fetchedPackages.map(async (pkg) => {
                        try {
                            // Fetch reviews for each package
                            const reviewsRes = await axios.get(`http://localhost:5000/api/reviews/package/${pkg._id}`);
                            const reviews = reviewsRes.data;

                            const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
                            const averageRating = reviews.length > 0 ? (totalRating / reviews.length) : 0;

                            return {
                                ...pkg,
                                averageRating: averageRating.toFixed(1), // Format to one decimal place
                                reviewCount: reviews.length,
                            };
                        } catch (reviewErr) {
                            console.error(`Error fetching reviews for package ${pkg._id}:`, reviewErr);
                            return {
                                ...pkg,
                                averageRating: 0,
                                reviewCount: 0,
                            };
                        }
                    })
                );
                setPackages(packagesWithRatings);
            } catch (err) {
                console.error("Error fetching packages:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchPackagesWithRatings();
    }, []);

    const handleDelete = async (packageId, e) => {
        e.stopPropagation();
        if (window.confirm("Are you sure?")) {
            try {
                const res = await fetch(`http://localhost:5000/api/packages/${packageId}`, { method: 'DELETE' });
                if (res.ok) {
                    setPackages(packages.filter(p => p._id !== packageId));
                    alert("Package deleted!");
                } else alert("Failed to delete.");
            } catch (err) {
                console.error("Error deleting package:", err);
            }
        }
    };

    const handleEdit = (packageId, e) => {
        e.stopPropagation();
        navigate(`/admin/edit-package/${packageId}`);
    };

    if (loading) return <div className="d-flex justify-content-center align-items-center vh-100"><div className="spinner-border"></div></div>;

    return (
        <>
            <style>{`
                .packages-section { background-color: #fff; padding: 3rem 1rem; max-width: 1200px; margin: 0 auto; }
                .packages-grid { display: grid; gap: 2rem; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); padding: 0 1rem; }
                .package-card {
                    border-radius: 16px;
                    overflow: hidden;
                    position: relative;
                    cursor: pointer;
                    color: white;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                    display: flex;
                    flex-direction: column;
                    justify-content: flex-end;
                    height: 400px;
                    max-width: 350px; /* Added max-width here */
                    width: 100%; /* Ensure it takes full width up to max-width */
                    background-size: cover;
                    background-position: center;
                    transition: transform 0.4s ease, box-shadow 0.4s ease;
                }
                .package-card:hover { transform: translateY(-10px); box-shadow: 0 20px 40px rgba(0,0,0,0.2); }
                .card-overlay { position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(to top, rgba(0,0,0,0.7), rgba(0,0,0,0.1)); z-index: 1; }
                .card-content { padding: 1.5rem; position: relative; z-index: 2; }
                .card-content .package-name { font-size: 1.75rem; font-weight: 700; margin-bottom: 0.5rem; }
                .card-content .package-price { font-size: 2.25rem; font-weight: bold; color: #ffee00ff; margin-bottom: 1rem; }
                .card-content .activities-list { list-style: none; padding: 0; margin: 0; font-size: 0.9rem; }
                .card-content .activities-list li { display: flex; align-items: center; gap: 10px; margin-bottom: 0.5rem; }
                .admin-actions { position: absolute; top: 15px; right: 15px; z-index: 3; display: flex; gap: 8px; }
                .admin-actions .btn { background-color: rgba(255, 255, 255, 0.2); border: 1px solid rgba(255, 255, 255, 0.5); color: white; backdrop-filter: blur(5px); }
                .rating-display { display: flex; align-items: center; gap: 5px; font-size: 0.95rem; color: #ffee00ff; margin-bottom: 0.75rem; }
                .rating-display .star-icon { color: #ffee00ff; }
                .rating-display .count { color: rgba(255, 255, 255, 0.8); font-size: 0.85rem; }
            `}</style>

            <div className="container-fluid packages-section">
                <div className="container text-center mb-4">
                    <h1>Our Exciting Packages</h1>
                    <p className="text-muted">Scroll to discover your next adventure!</p>
                </div>
                <div className="packages-grid">
                    {packages.map(pkg => (
                        <div key={pkg._id}
                            className="package-card"
                            style={{ backgroundImage: `url(${pkg.imageUrl || "https://plus.unsplash.com/premium_photo-1661843448781-3ee4d83fbd7b?w=1000&auto=format&fit=crop&q=60"})` }}
                            onClick={() => navigate(`/package/${pkg._id}`)}
                        >
                            <div className="card-overlay"></div>
                            {isAdmin && (
                                <div className="admin-actions">
                                    <button className="btn btn-sm" onClick={(e) => handleEdit(pkg._id, e)}><EditIcon /></button>
                                    <button className="btn btn-sm" onClick={(e) => handleDelete(pkg._id, e)}><DeleteIcon /></button>
                                </div>
                            )}
                            <div className="card-content">
                                <h3 className="package-name">{pkg.name}</h3>
                                {pkg.reviewCount > 0 && (
                                    <div className="rating-display">
                                        <StarIcon filled={true} />
                                        <span>{pkg.averageRating}</span>
                                        <span className="count">({pkg.reviewCount} Reviews)</span>
                                    </div>
                                )}
                                {pkg.reviewCount === 0 && (
                                    <div className="rating-display">
                                        <span className="count">No reviews yet</span>
                                    </div>
                                )}
                                <p className="package-price">₹{pkg.price}</p>
                                <ul className="activities-list">
                                    {/* Ensure pkg.activities is an array before mapping */}
                                    {Array.isArray(pkg.activities) && pkg.activities.slice(0, 3).map(act => (
                                        <li key={act._id || act.title}><CheckIcon /> {act.title}</li>
                                    ))}
                                    {Array.isArray(pkg.activities) && pkg.activities.length > 3 && <li>... and more!</li>}
                                </ul>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
};

export default Packages;