import { useState } from "react";
import { Accordion, AccordionBody, AccordionHeader, AccordionItem } from "reactstrap";

const faqs = [
  ["How is the delivery fee calculated?",
    "All gifts are shipped from our warehouse in Muscat. When you click 'Use my location' at checkout, we check where you are: delivery is OMR 1 inside Muscat and OMR 2 anywhere else in Oman."],
  ["How long does delivery take?", "Orders inside Muscat arrive the same day. Orders anywhere else in Oman arrive the next day."],
  ["Is delivery ever free?", "Yes, orders of OMR 30 or more get free delivery."],
  ["Which payment methods do you accept?", "Card or Cash on Delivery."],
  ["Can I choose the delivery date?", "Yes, pick any date from today onwards on the payment page."],
  ["How can I track my order?", "Sign in and open 'My Orders' to see the status of each order."],
];

const Faqs = () => {
  const [open, setOpen] = useState("0");
  const toggle = (id) => setOpen(open === id ? "" : id);

  return (
    <>
      <h2 className="mb-3">Frequently Asked Questions</h2>
      <Accordion open={open} toggle={toggle}>
        {faqs.map(([q, a], i) => (
          <AccordionItem key={q}>
            <AccordionHeader targetId={String(i)}>{q}</AccordionHeader>
            <AccordionBody accordionId={String(i)}>{a}</AccordionBody>
          </AccordionItem>
        ))}
      </Accordion>
    </>
  );
};

export default Faqs;
