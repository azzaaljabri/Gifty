import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useFormik } from "formik";
import { Card, CardBody, Form, FormGroup, Label, Input, Button, Alert, Spinner } from "reactstrap";
import { registerSchema } from "../validations/Validations";
import { registerUser, resetStatus } from "../features/UserSlice";
import CuteAlert from "../components/CuteAlert";

const Register = () => {
  const { isLoading, isSuccess, isError, message } = useSelector((state) => state.users);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(resetStatus());
  }, [dispatch]);

  const [showWelcome, setShowWelcome] = useState(false);

  useEffect(() => {
    if (isSuccess) {
      setShowWelcome(true);
      dispatch(resetStatus());
    }
  }, [isSuccess, dispatch]);

  const closeWelcome = () => {
    setShowWelcome(false);
    navigate("/login");
  };

  const formik = useFormik({
    initialValues: { name: "", username: "", email: "", phone: "", password: "", confirmPassword: "" },
    validationSchema: registerSchema,
    onSubmit: (values) => {
      const { confirmPassword, ...data } = values;
      dispatch(registerUser(data));
    },
  });

  const field = (id, label, type = "text", placeholder = "") => (
    <FormGroup>
      <Label for={id}>{label}</Label>
      <Input id={id} type={type} placeholder={placeholder} {...formik.getFieldProps(id)}
        invalid={formik.touched[id] && !!formik.errors[id]} />
      <div className="err">{formik.touched[id] && formik.errors[id]}</div>
    </FormGroup>
  );

  return (
    <>
    <CuteAlert
      isOpen={showWelcome}
      title="Welcome to Gifty! 🎉"
      message="Your account is ready. Sign in and start finding the perfect gift."
      onClose={closeWelcome}
    />
    <Card className="narrow mx-auto">
      <CardBody>
        <h2 className="mb-3">Create your Gifty account</h2>
        <Form onSubmit={formik.handleSubmit} noValidate>
          {field("name", "Full Name", "text", "Enter your full name")}
          {field("username", "Username", "text", "e.g. aisha_99")}
          {field("email", "Email Address", "email", "name@example.com")}
          {field("phone", "Phone Number", "text", "e.g. 91234567")}
          {field("password", "Password", "password")}
          {field("confirmPassword", "Confirm Password", "password")}
          {isError && <Alert color="danger">{message}</Alert>}
          <Button color="danger" block type="submit" disabled={isLoading}>
            {isLoading ? <Spinner size="sm" /> : "Create Account"}
          </Button>
          <p className="mt-3 text-center">
            Already have an account? <Link to="/login">Sign In</Link>
          </p>
        </Form>
      </CardBody>
    </Card>
    </>
  );
};

export default Register;
