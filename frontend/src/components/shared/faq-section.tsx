import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const FAQS = [
  {
    q: 'Do you offer bulk / wholesale pricing?',
    a: 'Yes, our platform is built for business and bulk ordering. Reach out with your business details and preferred quantities for the best pricing.',
  },
  {
    q: 'How do I place an order?',
    a: 'Browse products, add them to your cart, and fill in your business or delivery details at checkout. Your order is sent to us directly on WhatsApp for confirmation.',
  },
  {
    q: 'Is online payment required?',
    a: 'No online payment is required at checkout. Our team will confirm order details and payment terms with you directly over WhatsApp.',
  },
  {
    q: 'Can I track my order status?',
    a: 'Our team will keep you updated on your order status directly. For any questions, reach out via the contact details in our footer.',
  },
];

export function FaqSection() {
  return (
    <section className="container-px py-16 md:py-20 max-w-3xl mx-auto">
      <div className="text-center mb-10">
        <p className="eyebrow mb-3">FAQs</p>
        <h2 className="font-display text-3xl md:text-4xl text-ink">Questions, answered</h2>
      </div>
      <Accordion type="single" collapsible>
        {FAQS.map((faq) => (
          <AccordionItem key={faq.q} value={faq.q}>
            <AccordionTrigger>{faq.q}</AccordionTrigger>
            <AccordionContent>{faq.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}
