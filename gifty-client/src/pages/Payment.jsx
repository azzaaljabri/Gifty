import { useEffect, useState } from "react";
import CuteAlert from "../components/CuteAlert";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useFormik } from "formik";
import { Row, Col, Card, CardBody, Form, FormGroup, Label, Input, Button, Alert, Spinner } from "reactstrap";
import { FaMapMarkerAlt } from "react-icons/fa";
import { orderSchema } from "../validations/Validations";
import { getDeliveryQuote, placeOrder, resetOrderStatus } from "../features/OrderSlice";
import { clearCart, cartSubtotal } from "../features/CartSlice";
import { getProducts } from "../features/ProductSlice";
import { omr } from "../config";

const Payment = () => {
  const items = useSelector((state) => state.cart.items);
  const user = useSelector((state) => state.users.user);
  const { quote, isLoading, isSuccess, isError, message } = useSelector((state) => state.orders);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [location, setLocation] = useState(null);
  const [locError, setLocError] = useState("");

  const subtotal = cartSubtotal(items);

  useEffect(() => {
    dispatch(resetOrderStatus());
  }, [dispatch]);

  const [orderPlaced, setOrderPlaced] = useState(false);

  useEffect(() => {
    if (isSuccess) {
      setOrderPlaced(true);
      dispatch(clearCart());
      dispatch(resetOrderStatus());
      dispatch(getProducts()); // stock changed on the server
    }
  }, [isSuccess, dispatch]);

  const closeOrderPlaced = () => {
    setOrderPlaced(false);
    navigate("/myorders");
  };

  // Location-Based Service: get the customer's REAL position from the browser
  const getMyLocation = () => {
    setLocError("");
    if (!navigator.geolocation) {
      setLocError("Your browser does not support location");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setLocation(coords);
        dispatch(getDeliveryQuote({ ...coords, subtotal }));
      },
      () => setLocError("Location permission denied. Please allow location to calculate delivery.")
    );
  };

  const formik = useFormik({
    initialValues: {
      customerName: user ? user.name : "",
      phone: user ? user.phone : "",
      address: "",
      deliveryDate: "",
      paymentMethod: "Card",
      confirm: false,
    },
    validationSchema: orderSchema,
    onSubmit: (values) => {
      if (!location) {
        setLocError("Please click 'Use my location' first");
        return;
      }
      dispatch(
        placeOrder({
          ...values,
          email: user.email,
          lat: location.lat,
          lng: location.lng,
          items: items.map((i) => ({ productId: i.productId, qty: i.qty })),
        })
      );
    },
  });

  if (!user) {
    return (
      <Alert color="warning">
        Please <Link to="/login">sign in</Link> to place your order.
      </Alert>
    );
  }

  const thankYou = (
    <CuteAlert
      isOpen={orderPlaced}
      title="Yay, your order is placed! 🎁"
      message="Thank you for shopping with Gifty. We are wrapping your gift with love - you can follow it on My Orders."
      onClose={closeOrderPlaced}
    />
  );

  if (items.length === 0) {
    return (
      <>
        {thankYou}
        <Alert color="info">Your cart is empty. <Link to="/products">Shop gifts</Link></Alert>
      </>
    );
  }

  const deliveryFee = quote ? quote.deliveryFee : 0;

  return (
    <>
      {thankYou}
      <h2 className="mb-3">Payment & Delivery</h2>
      <Row>
        <Col md="7">
          <Card className="mb-3">
            <CardBody>
              <h4>Delivery Information</h4>
              <Form onSubmit={formik.handleSubmit}>
                <FormGroup>
                  <Label for="customerName">Full Name</Label>
                  <Input id="customerName" name="customerName" {...formik.getFieldProps("customerName")}
                    invalid={formik.touched.customerName && !!formik.errors.customerName} />
                  <div className="err">{formik.touched.customerName && formik.errors.customerName}</div>
                </FormGroup>
                <FormGroup>
                  <Label for="phone">Phone Number</Label>
                  <Input id="phone" name="phone" {...formik.getFieldProps("phone")}
                    invalid={formik.touched.phone && !!formik.errors.phone} />
                  <div className="err">{formik.touched.phone && formik.errors.phone}</div>
                </FormGroup>
                <FormGroup>
                  <Label for="address">Delivery Address</Label>
                  <Input id="address" name="address" placeholder="Street / building / area" {...formik.getFieldProps("address")}
                    invalid={formik.touched.address && !!formik.errors.address} />
                  <div className="err">{formik.touched.address && formik.errors.address}</div>
                </FormGroup>
                <FormGroup>
                  <Label for="deliveryDate">Delivery Date</Label>
                  <Input id="deliveryDate" name="deliveryDate" type="date"
                    min={quote ? quote.earliestDate : new Date().toISOString().slice(0, 10)} {...formik.getFieldProps("deliveryDate")}
                    invalid={formik.touched.deliveryDate && !!formik.errors.deliveryDate} />
                  <div className="err">{formik.touched.deliveryDate && formik.errors.deliveryDate}</div>
                  {quote && <div className="small text-muted">Earliest delivery to your area: {quote.earliestDate}</div>}
                </FormGroup>

                <FormGroup tag="fieldset">
                  <legend className="fs-6 fw-semibold">Payment Method</legend>
                  {["Card", "Cash on Delivery"].map((m) => (
                    <FormGroup check inline key={m}>
                      <Input type="radio" id={m} name="paymentMethod" value={m}
                        checked={formik.values.paymentMethod === m} onChange={formik.handleChange} />
                      <Label check for={m}>{m}</Label>
                    </FormGroup>
                  ))}
                </FormGroup>

                <FormGroup>
                  <Button type="button" color="secondary" outline onClick={getMyLocation}>
                    <FaMapMarkerAlt /> Use my location
                  </Button>
                  {isLoading && <Spinner size="sm" className="ms-2" />}
                  <div className="err">{locError}</div>
                </FormGroup>

                <FormGroup check>
                  <Input type="checkbox" id="confirm" name="confirm"
                    checked={formik.values.confirm} onChange={formik.handleChange} />
                  <Label check for="confirm">I confirm my delivery details are correct</Label>
                  <div className="err">{formik.touched.confirm && formik.errors.confirm}</div>
                </FormGroup>

                {isError && <Alert color="danger" className="mt-2">{message}</Alert>}
                <Button color="danger" type="submit" className="mt-2" disabled={isLoading}>Place Order</Button>
              </Form>
            </CardBody>
          </Card>
        </Col>

        <Col md="5">
          <Card className="mb-3">
            <CardBody>
              <h4>Order Summary</h4>
              {items.map((i) => (
                <p key={i.productId} className="d-flex justify-content-between mb-1">
                  <span>{i.name} x{i.qty}</span><span>{omr(i.price * i.qty)}</span>
                </p>
              ))}
              <hr />
              <p className="d-flex justify-content-between mb-1"><span>Subtotal</span><span>{omr(subtotal)}</span></p>
              <p className="d-flex justify-content-between mb-1">
                <span>Delivery</span>
                <span>{quote ? omr(deliveryFee) : "Share location"}</span>
              </p>
              <p className="d-flex justify-content-between price fs-5">
                <span>Total</span><span>{omr(subtotal + deliveryFee)}</span>
              </p>
            </CardBody>
          </Card>

          {quote && location && (
            <Card>
              <CardBody>
                <h5><FaMapMarkerAlt /> Shipping from {quote.warehouse}</h5>
                <p className="mb-2">
                  Distance: {quote.distanceKm} km &middot; Your area: {quote.zoneName} &middot;{" "}
                  {quote.deliveryDays === 0 ? "Same-day delivery" : "Next-day delivery"}
                </p>
                <iframe
                  title="Your location"
                  className="map"
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${location.lng - 0.02},${location.lat - 0.02},${location.lng + 0.02},${location.lat + 0.02}&layer=mapnik&marker=${location.lat},${location.lng}`}
                />
              </CardBody>
            </Card>
          )}
        </Col>
      </Row>
    </>
  );
};

export default Payment;
