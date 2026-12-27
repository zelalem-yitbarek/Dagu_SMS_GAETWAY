/** Dagu pricing plans, shared by the /pricing page and the homepage pricing section. Prices include VAT. */
export const plans = [
  {
    name: "Tester",
    price: "0.00 ETB",
    features: [
      "1-2 Teams",
      "Sender Names given by default",
      "Send and Verify OTP",
      "Import 40 contacts at once",
      "Send 30 bulk messages at once",
      "Max 200 messages daily",
    ],
  },
  {
    name: "Basic",
    price: "2.50 ETB",
    features: [
      "1-10 Teams",
      "Sender Names given by default",
      "Send and Verify OTP",
      "Import 100 contacts at once",
      "Send 100 bulk messages at once",
      "Max 1000 messages daily",
    ],
  },
  {
    name: "Enterprise",
    price: "5.00 ETB",
    features: [
      "20 Teams",
      "Sender Names given by default",
      "Send and Verify OTP",
      "Import unlimited contacts at once",
      "Send 100 bulk messages at once",
      "Unlimited messages daily",
    ],
  },
];

export type Plan = (typeof plans)[number];
