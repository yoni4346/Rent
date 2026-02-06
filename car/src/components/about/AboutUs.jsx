import { Container, Row, Col, Card } from 'react-bootstrap';
import { FaCar, FaUserShield, FaClock } from 'react-icons/fa';
import './AboutUs.css';

const AboutUs = () => {
    return (
        <Container className="py-5 about-page">
            <Row className="mb-5 text-center">
                <Col>
                    <h1 className="display-4 fw-bold">About RentACar</h1>
                    <p className="lead text-muted">
                        Your trusted partner for reliable, affordable, and comfortable car rentals in Ethiopia and beyond.
                    </p>
                </Col>
            </Row>

            <Row className="mb-5 align-items-center">
                <Col md={6}>
                    <img
                        src="https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                        alt="Our Fleet"
                        className="img-fluid rounded shadow"
                    />
                </Col>
                <Col md={6} className="mt-4 mt-md-0">
                    <h2>Who We Are</h2>
                    <p>
                        Founded with a mission to simplify vehicle rental, RentACar has grown to become a leading car rental service provider.
                        We believe in freedom of movement and providing our customers with the perfect vehicle for their journey,
                        whether it's a business trip, family vacation, or daily commute.
                    </p>
                    <p>
                        Our fleet ranges from economical city cars to luxury SUVs, all maintained to the highest safety and cleanliness standards.
                    </p>
                </Col>
            </Row>

            <Row className="text-center">
                <Col md={4} className="mb-4">
                    <Card className="h-100 border-0 shadow-sm feature-card">
                        <Card.Body>
                            <div className="icon-wrapper mb-3 text-primary">
                                <FaCar size={40} />
                            </div>
                            <Card.Title>Premium Fleet</Card.Title>
                            <Card.Text>
                                Choose from a wide variety of high-quality vehicles, regularly serviced and inspected for your safety.
                            </Card.Text>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4} className="mb-4">
                    <Card className="h-100 border-0 shadow-sm feature-card">
                        <Card.Body>
                            <div className="icon-wrapper mb-3 text-primary">
                                <FaUserShield size={40} />
                            </div>
                            <Card.Title>Secure & Safe</Card.Title>
                            <Card.Text>
                                Fully insured rides and 24/7 roadside assistance ensure you travel with complete peace of mind.
                            </Card.Text>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={4} className="mb-4">
                    <Card className="h-100 border-0 shadow-sm feature-card">
                        <Card.Body>
                            <div className="icon-wrapper mb-3 text-primary">
                                <FaClock size={40} />
                            </div>
                            <Card.Title>Flexible Booking</Card.Title>
                            <Card.Text>
                                Easy online booking, flexible pick-up/drop-off options, and transparent pricing with no hidden fees.
                            </Card.Text>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default AboutUs;
