import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Row, Col, Card, CardBody, Input, Button } from "reactstrap";
import { FaTrash } from "react-icons/fa";
import { setQty, removeFromCart, cartSubtotal } from "../features/CartSlice";
import { omr } from "../config";

const Cart = () => {
  const items = useSelector((state) => state.cart.items);
  const dispatch = useDispatch();
  const subtotal = cartSubtotal(items);

  return (
    <>
      <h2 className="mb-3">Your Shopping Cart</h2>
      <Row>
        <Col md="8">
          {items.length === 0 && <p>Your cart is empty.</p>}
          {items.map((i) => (
            <Card key={i.productId} className="mb-2">
              <CardBody className="d-flex align-items-center gap-3">
                <img className="thumb" src={i.image} alt={i.name} />
                <strong className="flex-grow-1">{i.name}</strong>
                <span className="price">{omr(i.price)}</span>
                <Input
                  type="number" min="1" max={i.stock} value={i.qty} style={{ width: 80 }}
                  aria-label={`quantity of ${i.name}`}
                  onChange={(e) => dispatch(setQty({ productId: i.productId, qty: e.target.value }))}
                />
                <Button outline color="danger" onClick={() => dispatch(removeFromCart(i.productId))} aria-label="remove">
                  <FaTrash />
                </Button>
              </CardBody>
            </Card>
          ))}
        </Col>
        <Col md="4">
          <Card>
            <CardBody>
              <h4>Order Summary</h4>
              <p>Subtotal: <strong>{omr(subtotal)}</strong></p>
              <p className="small text-muted">
                Delivery is OMR 1 inside Muscat and OMR 2 outside Muscat (we check your location at checkout).
                Free delivery for orders of OMR 30 or more.
              </p>
              <Link to="/payment">
                <Button color="danger" block disabled={items.length === 0}>Proceed to Payment</Button>
              </Link>
            </CardBody>
          </Card>
        </Col>
      </Row>
    </>
  );
};

export default Cart;
