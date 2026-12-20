import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { Row, Col, Button, Spinner, Alert } from "reactstrap";
import { FaTruck, FaMapMarkerAlt, FaCreditCard, FaGift } from "react-icons/fa";
import ProductCard from "../components/ProductCard";


const REASONS = [
  { icon: <FaTruck />, title: "Same-day in Muscat", text: "Order today, get it today" },
  { icon: <FaMapMarkerAlt />, title: "All over Oman", text: "Next-day delivery outside Muscat" },
  { icon: <FaCreditCard />, title: "Card or cash", text: "Visa, Mastercard or cash on delivery" },
  { icon: <FaGift />, title: "Handpicked gifts", text: "Cute gifts for every occasion" },
];

const Home = () => {
  const { products, isLoading, isError, message } = useSelector((state) => state.products);
  
  const FEATURED = ["Red Rose Bouquet", "Chocolate Hamper", "Brown Teddy Bear", "Scented Candle"];
  let featured = FEATURED.map((name) => products.find((p) => p.name === name && p.available)).filter(Boolean);
  
  if (featured.length < 4)
    featured = featured.concat(products.filter((p) => p.available && !featured.includes(p))).slice(0, 4);

  return (
    <>
      <section className="hero mb-4">
        <div>
          <h1>Make someone smile</h1>
          <p>Beautiful gifts for every special moment, delivered to your door across Oman.</p>
          <Link to="/products"><Button color="danger" size="lg">Shop Gifts</Button></Link>
        </div>
        <img className="hero-img" src="/images/gift-box.webp" alt="Gift box" />
      </section>

      <h3 className="mb-3">Featured gifts</h3>
      {isLoading && <Spinner color="danger" />}
      {isError && <Alert color="danger">{message}</Alert>}
      <Row>
        {featured.map((p) => (
          <Col key={p._id} xs="12" sm="6" md="3" className="mb-3">
            <ProductCard product={p} />
          </Col>
        ))}
      </Row>

      <h3 className="mt-5 pt-4 mb-3 text-center">Why Gifty?</h3>
      <Row>
        {REASONS.map((r) => (
          <Col key={r.title} xs="6" md="3" className="mb-3">
            <div className="why-box h-100">
              <div className="why-icon">{r.icon}</div>
              <h6>{r.title}</h6>
              <p className="small mb-0">{r.text}</p>
            </div>
          </Col>
        ))}
      </Row>


      <section className="promo-banner my-4">
        <div>
          <h4 className="mb-1">Free delivery on orders over OMR 30!</h4>
          <p className="mb-0">Treat someone special today 💝</p>
        </div>
        <Link to="/products"><Button color="light" className="promo-btn">Shop now</Button></Link>
      </section>
    </>
  );
};

export default Home;
