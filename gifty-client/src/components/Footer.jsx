import { Link } from "react-router-dom";
import { Container, Row, Col } from "reactstrap";
import {
  FaGift, FaInstagram, FaFacebookF, FaLinkedinIn,
  FaRegEnvelope, FaPhoneAlt, FaMapMarkerAlt,
  FaCcVisa, FaCcMastercard, FaMoneyBillWave,
} from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="gifty-footer">
      <Container className="py-5">
        <Row>
          <Col md="3" className="mb-4">
            <div className="footer-logo"><FaGift size={34} /><div>GIFTY</div></div>
            <div className="footer-social mt-3">
              <a href="#" aria-label="LinkedIn"><FaLinkedinIn /></a>
              <a href="#" aria-label="Instagram"><FaInstagram /></a>
              <a href="#" aria-label="Facebook"><FaFacebookF /></a>
            </div>
          </Col>

          <Col md="3" className="mb-4">
            <h5>Useful Links</h5>
            <ul className="footer-links">
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/products">Products</Link></li>
              <li><Link to="/cart">Cart</Link></li>
              <li><Link to="/myorders">My Orders</Link></li>
              <li><Link to="/faqs">FAQ</Link></li>
              <li><Link to="/about">About the Developers</Link></li>
            </ul>
          </Col>

          <Col md="3" className="mb-4">
            <h5>Contact Details</h5>
            {/* TODO: put your own project contact details here */}
            <p className="footer-contact"><FaRegEnvelope /> <span>info@gifty.om</span></p>
            <p className="footer-contact"><FaPhoneAlt /> <span>+968 2400 0000</span></p>
            <p className="footer-contact"><FaMapMarkerAlt /> <span>Al Khuwair, Muscat, Sultanate of Oman</span></p>
          </Col>

          <Col md="3" className="mb-4">
            <h5>We Accept</h5>
            <div className="footer-pay">
              <span title="Visa"><FaCcVisa /></span>
              <span title="Mastercard"><FaCcMastercard /></span>
              <span title="Cash on Delivery"><FaMoneyBillWave /></span>
            </div>
          </Col>
        </Row>
      </Container>

      <div className="footer-bottom text-center py-3">
        <FaGift /> <strong>Gifty</strong> &copy; 2026. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
