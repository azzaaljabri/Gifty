import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Table, Badge, Alert } from "reactstrap";
import { getMyOrders } from "../features/OrderSlice";
import { omr } from "../config";

export const statusColor = (s) => (s === "Delivered" ? "success" : s === "Pending" ? "warning" : "info");

const MyOrders = () => {
  const user = useSelector((state) => state.users.user);
  const orders = useSelector((state) => state.orders.orders);
  const dispatch = useDispatch();

  useEffect(() => {
    if (user) dispatch(getMyOrders(user.email));
  }, [user, dispatch]);

  if (!user) return <Alert color="warning">Please <Link to="/login">sign in</Link> to see your orders.</Alert>;

  return (
    <>
      <h2 className="mb-3">My Orders</h2>
      {orders.length === 0 ? (
        <p>You have no orders yet.</p>
      ) : (
        <Table responsive bordered hover className="bg-white">
          <thead>
            <tr>
              <th>Date</th><th>Items</th><th>Area</th><th>Delivery</th><th>Total</th><th>Paid</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o._id}>
                <td>{new Date(o.orderDate).toLocaleDateString()}</td>
                <td>{o.items.map((i) => `${i.name} x${i.qty}`).join(", ")}</td>
                <td>{o.zoneName} ({o.distanceKm} km)</td>
                <td>{new Date(o.deliveryDate).toLocaleDateString()}</td>
                <td>{omr(o.total)}</td>
                <td>{o.isPaid ? "Yes" : "No"}</td>
                <td><Badge color={statusColor(o.status)}>{o.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </>
  );
};

export default MyOrders;
