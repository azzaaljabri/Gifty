import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import { Row, Col, Input, Label, FormGroup, Spinner, Alert } from "reactstrap";
import ProductCard from "../components/ProductCard";
import { CATEGORIES } from "../config";

const Products = () => {
  const { products, isLoading, isError, message } = useSelector((state) => state.products);
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get("q") || "");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("newest");

  
  useEffect(() => {
    setSearch(params.get("q") || "");
  }, [params]);

  let list = products.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      p.name.toLowerCase().includes(search.toLowerCase())
  );
  if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
  if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);

  return (
    <>
      <h2 className="mb-3">Explore our gifts</h2>
      <Row className="mb-3">
        <Col md="6">
          <FormGroup>
            <Label for="search">Search gifts</Label>
            <Input id="search" value={search} placeholder="Search by name" onChange={(e) => setSearch(e.target.value)} />
          </FormGroup>
        </Col>
        <Col md="3">
          <FormGroup>
            <Label for="category">Category</Label>
            <Input id="category" type="select" value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>All</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </Input>
          </FormGroup>
        </Col>
        <Col md="3">
          <FormGroup>
            <Label for="sort">Sort by</Label>
            <Input id="sort" type="select" value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="newest">Newest</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </Input>
          </FormGroup>
        </Col>
      </Row>

      {isLoading && <Spinner color="danger" />}
      {isError && <Alert color="danger">{message}</Alert>}
      <Row>
        {list.map((p) => (
          <Col key={p._id} xs="12" sm="6" md="3" className="mb-3">
            <ProductCard product={p} />
          </Col>
        ))}
      </Row>
      {!isLoading && list.length === 0 && <p>No gifts found.</p>}
    </>
  );
};

export default Products;
