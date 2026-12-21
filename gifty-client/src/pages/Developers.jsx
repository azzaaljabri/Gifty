import { Row, Col, Card, CardBody, Badge } from "reactstrap";
import { FaUserGraduate, FaBook, FaRobot } from "react-icons/fa";

// TODO: put your real names and student IDs here
const DEVELOPERS = [
  {
    name: "Student 1 Name",
    id: "Student ID",
    role: "Backend & Ordering",
    work: [
      "Express API and server-side validation (index.js)",
      "MongoDB collections with Mongoose models",
      "Redux Toolkit store and slices",
      "Cart, Payment and My Orders pages",
      "Location-based delivery (warehouse, zones, fees)",
      "Server Dockerfile and Render deployment",
    ],
  },
  {
    name: "Student 2 Name",
    id: "Student ID",
    role: "Frontend & Testing",
    work: [
      "Design, layout and components (Header, Footer, cards)",
      "Home, Products, About and FAQs pages",
      "Login and Register with Formik and Yup",
      "Admin page for products and orders",
      "Automated tests with Vitest",
      "Client Dockerfile and nginx",
    ],
  },
];

const REFERENCES = [
  "CSSE4103 class labs and the PostIT Docker deployment guide",
  "React and Vite documentation",
  "Redux Toolkit documentation",
  "Express and Node.js documentation",
  "Mongoose and MongoDB Atlas documentation",
  "Bootstrap and reactstrap documentation",
  "Formik and Yup documentation",
  "react-icons",
  "Vitest and React Testing Library documentation",
  "Docker and Render documentation",
  "MDN Web Docs - Geolocation API",
  "Pexels (free product photos)",
];

// must match the AI tools listed in the Project Report
const AI_TOOLS = [
  {
    tool: "Claude (Anthropic)",
    use: "Help with writing and debugging code, setting up Docker, GitHub and Render, and explaining concepts.",
  },
];

const Developers = () => {
  return (
    <div id="developers" className="pt-5">
      <h1 className="fw-bold mb-2">About the Developers</h1>
      <p className="mb-4">Gifty was built by our team as the CSSE4103 Full Stack Web Development project.</p>

      <Row>
        {DEVELOPERS.map((d) => (
          <Col key={d.name} md="6" className="mb-4">
            <Card className="dev-card h-100">
              <CardBody>
                <div className="dev-icon"><FaUserGraduate /></div>
                <h4 className="fw-bold mb-1">{d.name}</h4>
                <p className="small mb-2">{d.id}</p>
                <Badge pill className="dev-role mb-3">{d.role}</Badge>
                <ul className="mb-0">
                  {d.work.map((w) => <li key={w}>{w}</li>)}
                </ul>
              </CardBody>
            </Card>
          </Col>
        ))}
      </Row>

      <Row>
        <Col md="6" className="mb-4">
          <Card className="dev-card h-100">
            <CardBody>
              <h4 className="fw-bold"><FaBook /> References</h4>
              <ul className="mb-0">
                {REFERENCES.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </CardBody>
          </Card>
        </Col>
        <Col md="6" className="mb-4">
          <Card className="dev-card h-100">
            <CardBody>
              <h4 className="fw-bold"><FaRobot /> AI tools used</h4>
              {AI_TOOLS.map((a) => (
                <p key={a.tool} className="mb-2"><strong>{a.tool}:</strong> {a.use}</p>
              ))}
            </CardBody>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Developers;
