import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import axios from 'axios';
import CarForm from './CarForm';
import CarList from './CarList';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { API_BASE_URL } from '../../config';

const AdminDashboard = () => {
    const [cars, setCars] = useState([]);
    const [selectedCar, setSelectedCar] = useState(null);
    const { logout } = useAuth();
    const { t } = useLanguage();
    const navigate = useNavigate();

    const fetchCars = async () => {
        try {
            const res = await axios.get(`${API_BASE_URL}/cars`);
            setCars(res.data);
        } catch (error) {
            console.error("Failed to fetch cars:", error);
        }
    };

    useEffect(() => {
        fetchCars();
    }, []);

    const handleSuccess = () => {
        fetchCars();
        setSelectedCar(null);
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <Container className="py-5 ">
            <div className="mb-5 mt-5 d-flex align-items-center justify-content-between flex-wrap position-relative">
                <div className="flex-grow-1 mb-3 mb-md-0 d-flex gap-2">
                    <Link to={"/Admin-Order-Management"}><Button>{t('orderManagement')}</Button></Link>
                    <Button variant="danger" onClick={handleLogout}>{t('logout')}</Button>
                </div>

                <h1 className="text-center flex-grow-1 m-0 d-none d-md-block">
                    {t('adminDashboard')}
                </h1>

                {/* For small screens, show Admin Dashboard below the button */}
                <h1 className="text-center w-100 d-md-none mt-3">
                    {t('adminDashboard')}
                </h1>
            </div>

            <Row>
                <Col md={4}>
                    <Card>
                        <Card.Header>{selectedCar ? t('saveChanges') : t('addNewCar')}</Card.Header>
                        <Card.Body>
                            <CarForm
                                selectedCar={selectedCar}
                                onSuccess={handleSuccess}
                            />
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={8}>
                    <CarList
                        cars={cars}
                        onEdit={setSelectedCar}
                        onDelete={handleSuccess}
                    />
                </Col>
            </Row>
        </Container>
    );
};

export default AdminDashboard;