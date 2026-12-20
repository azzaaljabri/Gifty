import { useDispatch } from "react-redux";
import { Card, CardBody, CardTitle, CardText, Button, Badge } from "reactstrap";
import { FaCartPlus } from "react-icons/fa";
import { addToCart } from "../features/CartSlice";
import { omr } from "../config";

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const canBuy = product.available && product.stock > 0;

  return (
    <Card className="product-card h-100">
      <div className="product-img">
        <img src={product.image} alt={product.name} />
      </div>
      <CardBody className="d-flex flex-column">
        <CardTitle tag="h6">{product.name}</CardTitle>
        <CardText className="small text-muted mb-1">{product.category}</CardText>
        {product.description && <CardText className="small mb-2">{product.description}</CardText>}
        <CardText className="price">{omr(product.price)}</CardText>
        {canBuy ? (
          <Button color="danger" className="mt-auto" onClick={() => dispatch(addToCart(product))}>
            <FaCartPlus /> Add to cart
          </Button>
        ) : (
          <Badge color="secondary" className="mt-auto p-2">Out of stock</Badge>
        )}
      </CardBody>
    </Card>
  );
};

export default ProductCard;
