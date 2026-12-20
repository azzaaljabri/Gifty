import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useFormik } from "formik";
import {
  Row, Col, Card, CardBody, Form, FormGroup, Label, Input, Button, Table, Alert, Badge,
} from "reactstrap";
import { FaEdit, FaTrash, FaPlus } from "react-icons/fa";
import { productSchema } from "../validations/Validations";
import { addProduct, updateProduct, deleteProduct } from "../features/ProductSlice";
import { getOrders, updateOrderStatus } from "../features/OrderSlice";
import { statusColor } from "./MyOrders";
import { omr, CATEGORIES } from "../config";
import CuteAlert from "../components/CuteAlert";

const blank = { name: "", category: "Flowers", price: "", stock: "", description: "", image: "", available: true };


const resizeImage = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 800 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.onerror = () => reject(new Error("This file is not a picture"));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Could not read the file"));
    reader.readAsDataURL(file);
  });

const Admin = () => {
  const user = useSelector((state) => state.users.user);
  const { products, isError, message } = useSelector((state) => state.products);
  const orders = useSelector((state) => state.orders.orders);
  const dispatch = useDispatch();
  const [editId, setEditId] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [popup, setPopup] = useState(null); 
  const [toDelete, setToDelete] = useState(null); 

  useEffect(() => {
    if (user && user.userType === "admin") dispatch(getOrders());
  }, [user, dispatch]);

  const formik = useFormik({
    initialValues: blank,
    validationSchema: productSchema,
    enableReinitialize: true,
    onSubmit: async (values, { resetForm }) => {
      const data = { ...values, price: Number(values.price), stock: Number(values.stock) };
      const result = editId
        ? await dispatch(updateProduct({ ...data, _id: editId }))
        : await dispatch(addProduct(data));
      if (!result.error) {
        resetForm({ values: blank });
        setEditId(null);
        setFileKey((k) => k + 1);
      }
    },
  });

  if (!user || user.userType !== "admin") {
    return <Alert color="warning">Admins only. Please <Link to="/login">sign in</Link> with an admin account.</Alert>;
  }

  const startEdit = (p) => {
    setEditId(p._id);
    formik.setValues({
      name: p.name, category: p.category, price: p.price, stock: p.stock,
      description: p.description, image: p.image, available: p.available,
    });
    window.scrollTo(0, 0);
  };

  const handlePicture = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPopup({ title: "Oops! 🙈", message: "Please choose a picture file." });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setPopup({ title: "Oops! 🙈", message: "This picture is too big (max 10 MB)." });
      return;
    }
    try {
      const dataUrl = await resizeImage(file);
      formik.setFieldValue("image", dataUrl);
    } catch (err) {
      setPopup({ title: "Oops! 🙈", message: err.message });
    }
  };

  const handleDelete = (p) => {
    setToDelete(p);
  };

  const confirmDelete = () => {
    dispatch(deleteProduct(toDelete._id));
    setToDelete(null);
  };

  const err = (name) => <div className="err">{formik.touched[name] && formik.errors[name]}</div>;

  return (
    <>
      <CuteAlert
        isOpen={!!popup}
        type="error"
        title={popup?.title}
        message={popup?.message}
        onClose={() => setPopup(null)}
      />
      <CuteAlert
        isOpen={!!toDelete}
        type="confirm"
        title="Delete this gift? 🥺"
        message={toDelete ? `"${toDelete.name}" will be removed from the shop.` : ""}
        confirmText="Yes, delete"
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
      />
      <h2 className="mb-3">Admin Dashboard</h2>

      <Card className="mb-4">
        <CardBody>
          <h4>{editId ? "Update Product" : "Add Product"}</h4>
          <Form onSubmit={formik.handleSubmit}>
            <Row>
              <Col md="4">
                <FormGroup>
                  <Label for="name">Product name</Label>
                  <Input id="name" {...formik.getFieldProps("name")} invalid={formik.touched.name && !!formik.errors.name} />
                  {err("name")}
                </FormGroup>
              </Col>
              <Col md="4">
                <FormGroup>
                  <Label for="category">Category</Label>
                  <Input id="category" type="select" {...formik.getFieldProps("category")}>
                    {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </Input>
                </FormGroup>
              </Col>
              <Col md="2">
                <FormGroup>
                  <Label for="price">Price (OMR)</Label>
                  <Input id="price" type="number" step="0.001" {...formik.getFieldProps("price")} invalid={formik.touched.price && !!formik.errors.price} />
                  {err("price")}
                </FormGroup>
              </Col>
              <Col md="2">
                <FormGroup>
                  <Label for="stock">Stock</Label>
                  <Input id="stock" type="number" {...formik.getFieldProps("stock")} invalid={formik.touched.stock && !!formik.errors.stock} />
                  {err("stock")}
                </FormGroup>
              </Col>
              <Col md="5">
                <FormGroup>
                  <Label for="description">Description</Label>
                  <Input id="description" {...formik.getFieldProps("description")} />
                </FormGroup>
              </Col>
              <Col md="4">
                <FormGroup>
                  <Label for="image">Picture</Label>
                  <Input key={fileKey} id="image" type="file" accept="image/*" onChange={handlePicture}
                    invalid={formik.touched.image && !!formik.errors.image} />
                  <div className="err">{formik.submitCount > 0 && formik.errors.image}</div>
                  {formik.values.image && (
                    <img src={formik.values.image} alt="preview" className="thumb mt-1" />
                  )}
                </FormGroup>
              </Col>
              <Col md="3" className="d-flex align-items-center">
                <FormGroup check>
                  <Input type="checkbox" id="available" name="available" checked={formik.values.available} onChange={formik.handleChange} />
                  <Label check for="available">Available for sale</Label>
                </FormGroup>
              </Col>
            </Row>
            {isError && <Alert color="danger">{message}</Alert>}
            <Button color="danger" type="submit">
              {editId ? <><FaEdit /> Save Changes</> : <><FaPlus /> Add Product</>}
            </Button>
            {editId && (
              <Button color="secondary" outline className="ms-2" type="button"
                onClick={() => { setEditId(null); formik.resetForm({ values: blank }); setFileKey((k) => k + 1); }}>
                Cancel
              </Button>
            )}
          </Form>
        </CardBody>
      </Card>

      <h4>Products ({products.length})</h4>
      <Table responsive bordered hover className="bg-white mb-4">
        <thead>
          <tr><th>Picture</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Available</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {products.map((p) => (
            <tr key={p._id}>
              <td><img src={p.image} alt={p.name} className="thumb" /></td>
              <td>{p.name}</td>
              <td>{p.category}</td>
              <td>{omr(p.price)}</td>
              <td>{p.stock}</td>
              <td>{p.available ? <Badge color="success">Yes</Badge> : <Badge color="secondary">No</Badge>}</td>
              <td>
                <Button size="sm" color="primary" outline onClick={() => startEdit(p)}><FaEdit /> Update</Button>{" "}
                <Button size="sm" color="danger" outline onClick={() => handleDelete(p)}><FaTrash /> Delete</Button>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      <h4>Orders ({orders.length})</h4>
      <Table responsive bordered hover className="bg-white">
        <thead>
          <tr><th>Customer</th><th>Phone</th><th>Area</th><th>Delivery date</th><th>Total</th><th>Paid</th><th>Status</th></tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td>{o.customerName}</td>
              <td>{o.phone}</td>
              <td>{o.zoneName} ({o.distanceKm} km)</td>
              <td>{new Date(o.deliveryDate).toLocaleDateString()}</td>
              <td>{omr(o.total)}</td>
              <td>{o.isPaid ? "Yes" : "No"}</td>
              <td>
                <Badge color={statusColor(o.status)} className="mb-1">{o.status}</Badge>
                <Input type="select" bsSize="sm" value={o.status}
                  onChange={(e) => dispatch(updateOrderStatus({ id: o._id, status: e.target.value }))}>
                  <option>Pending</option>
                  <option>Out for delivery</option>
                  <option>Delivered</option>
                </Input>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </>
  );
};

export default Admin;