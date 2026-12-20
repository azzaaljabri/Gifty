import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useFormik } from "formik";
import { Card, CardBody, Form, FormGroup, Label, Input, Button, Alert, Spinner } from "reactstrap";
import { loginSchema } from "../validations/Validations";
import { login, resetStatus } from "../features/UserSlice";

const Login = () => {
  const { user, isLoading, isError, message } = useSelector((state) => state.users);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(resetStatus());
  }, [dispatch]);

  useEffect(() => {
    if (user) navigate(user.userType === "admin" ? "/admin" : "/");
  }, [user, navigate]);

  const formik = useFormik({
    initialValues: { identifier: "", password: "", remember: false },
    validationSchema: loginSchema,
    onSubmit: (values) => {
      dispatch(login({ identifier: values.identifier, password: values.password }));
    },
  });

  return (
    <Card className="narrow mx-auto">
      <CardBody>
        <h2 className="mb-3">Welcome back to Gifty</h2>
        <Form onSubmit={formik.handleSubmit} noValidate>
          <FormGroup>
            <Label for="identifier">Email or Username</Label>
            <Input id="identifier" type="text" placeholder="name@example.com or username" {...formik.getFieldProps("identifier")}
              invalid={formik.touched.identifier && !!formik.errors.identifier} />
            <div className="err">{formik.touched.identifier && formik.errors.identifier}</div>
          </FormGroup>
          <FormGroup>
            <Label for="password">Password</Label>
            <Input id="password" type="password" placeholder="Enter password" {...formik.getFieldProps("password")}
              invalid={formik.touched.password && !!formik.errors.password} />
            <div className="err">{formik.touched.password && formik.errors.password}</div>
          </FormGroup>
          <FormGroup check className="mb-3">
            <Input type="checkbox" id="remember" name="remember" checked={formik.values.remember} onChange={formik.handleChange} />
            <Label check for="remember">Remember me</Label>
          </FormGroup>
          {isError && <Alert color="danger">{message}</Alert>}
          <Button color="danger" block type="submit" disabled={isLoading}>
            {isLoading ? <Spinner size="sm" /> : "Sign In"}
          </Button>
          <p className="mt-3 text-center">
            New to Gifty? <Link to="/register">Create an account</Link>
          </p>
        </Form>
      </CardBody>
    </Card>
  );
};

export default Login;
