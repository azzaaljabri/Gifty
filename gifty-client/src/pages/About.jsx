import { Container, Card, CardBody } from "reactstrap"
import Developers from "./Developers"

const About = () => {
    return (
        <Container className="py-4">
            <Card style={{ backgroundColor: "#fadbe5", border: "1px solid #e8a5bb", borderRadius: "8px" }}>
                <CardBody className="p-4">
                    <h1 className="fw-bold mb-2">Welcome to Gifty</h1>
                    <p>At Gifty, we believe that every gift is a beautiful way to show love and appreciation.</p>
                    <p>
                        Gifty is an online gift shop made in Oman. Whether it is a birthday, Eid, a graduation,
                        a new baby or simply a "thank you", we help you find the right gift in a few minutes and
                        send it straight to the people you care about.
                    </p>

                    <h4 className="fw-bold mt-4" style={{ color: "#d63370" }}>Our story</h4>
                    <p>
                        Gifty started with a simple idea: buying a gift should be a happy moment, not a stressful one.
                        Instead of visiting many shops and guessing what is in stock, you can browse everything in one
                        place, see the price clearly and choose the day you want your gift to arrive.
                    </p>

                    <h4 className="fw-bold mt-4" style={{ color: "#d63370" }}>Our mission</h4>
                    <p>To make gift shopping simple, enjoyable, and convenient, with delivery to your door anywhere in Oman.</p>

                    <h4 className="fw-bold mt-4" style={{ color: "#d63370" }}>What we offer</h4>
                    <p>
                        Our collection includes fresh flower bouquets, chocolate and dates hampers, soft teddy bears,
                        home gifts like candles, frames and custom mugs, special gift boxes for every occasion, and
                        beauty gifts such as perfumes, oud and bakhoor. New gifts are added regularly, so there is
                        always something for everyone.
                    </p>

                    <h4 className="fw-bold mt-4" style={{ color: "#d63370" }}>Fast delivery across Oman</h4>
                    <p>
                        All our gifts are carefully packed and shipped from our warehouse in Muscat. Orders inside
                        Muscat arrive the same day for OMR 1, and orders anywhere else in Oman arrive the next day for
                        OMR 2. Orders of OMR 30 or more are delivered for free.
                    </p>

                    <h4 className="fw-bold mt-4" style={{ color: "#d63370" }}>Why choose Gifty?</h4>
                    <p>Carefully selected gifts, affordable prices, and an easy shopping experience.</p>
                    <p>
                        You can pay by card or cash on delivery, follow your order from "Pending" to "Delivered" on
                        the My Orders page, and our team is always happy to help if you have a question.
                    </p>

                    <h4 className="fw-bold mt-4" style={{ color: "#d63370" }}>Our promise</h4>
                    <p className="mb-0">
                        Every order is handled with care, because we know that behind every gift there is a special
                        person and a special moment. Thank you for choosing Gifty to be part of your celebrations.
                    </p>
                </CardBody>
            </Card>

            {/* About the Developers section (in its own file: Developers.jsx) */}
            <Developers />
        </Container>
    )
}

export default About
