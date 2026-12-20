import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Navbar, NavbarBrand, NavbarToggler, Collapse, Nav, NavItem,
  Form, Input, Button, Badge,
} from "reactstrap";
import { FaGift, FaShoppingCart, FaSearch, FaUser, FaSignOutAlt } from "react-icons/fa";
import { logout } from "../features/UserSlice";

const Header = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const user = useSelector((state) => state.users.user);
  const cartCount = useSelector((state) => state.cart.items.reduce((n, i) => n + i.qty, 0));
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/products?q=${encodeURIComponent(search)}`);
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <Navbar expand="lg" light sticky="top" className="gifty-nav px-4">
      <NavbarBrand tag={Link} to="/" className="logo">
        <FaGift /> Gifty
      </NavbarBrand>
      <NavbarToggler onClick={() => setIsOpen(!isOpen)} />
      <Collapse isOpen={isOpen} navbar>
        <Nav className="me-auto" navbar>
          <NavItem><NavLink className="nav-link" to="/">Home</NavLink></NavItem>
          <NavItem><NavLink className="nav-link" to="/products">Products</NavLink></NavItem>
          <NavItem><NavLink className="nav-link" to="/about">About Us</NavLink></NavItem>
          <NavItem><NavLink className="nav-link" to="/faqs">FAQs</NavLink></NavItem>
          {user && user.userType === "customer" && (
            <NavItem><NavLink className="nav-link" to="/myorders">My Orders</NavLink></NavItem>
          )}
          {user && user.userType === "admin" && (
            <NavItem><NavLink className="nav-link" to="/admin">Admin</NavLink></NavItem>
          )}
        </Nav>

        <Form className="d-flex me-3 my-2" onSubmit={handleSearch}>
          <Input
            type="search"
            placeholder="Search gifts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button color="danger" className="ms-2" type="submit" aria-label="search">
            <FaSearch />
          </Button>
        </Form>

        <Nav navbar className="align-items-center">
          <NavItem>
            <NavLink className="nav-link" to="/cart">
              <FaShoppingCart /> Cart <Badge color="danger" pill>{cartCount}</Badge>
            </NavLink>
          </NavItem>
          {user ? (
            <>
              <NavItem className="nav-link"><FaUser /> {user.name}</NavItem>
              <Button outline color="danger" size="sm" onClick={handleLogout}>
                <FaSignOutAlt /> Logout
              </Button>
            </>
          ) : (
            <NavItem><NavLink className="nav-link" to="/login"><FaUser /> Sign In</NavLink></NavItem>
          )}
        </Nav>
      </Collapse>
    </Navbar>
  );
};

export default Header;
