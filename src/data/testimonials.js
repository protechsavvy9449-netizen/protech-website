export const TESTIMONIALS = [
  {
    id: "tanmay-ayush",
    name: "Tanmay Ayush",
    company: "Hexaware Technologies",
    course: "IBM Sterling OMS",
    quote:
      "I attended a session conducted by ProTech Savvy. The training gave a lot of insights on the Sterling OMS platform. The processing module and workflows associated with the order management lifecycle were particularly useful. Being a retail domain SME, a lot of technical platform knowledge was also helpful. Thanks to the ProTech Savvy team for this session.",
    short:
      "The processing module and workflows associated with the order management lifecycle were particularly useful.",
  },
  {
    id: "karan-patil",
    name: "Karan Patil",
    company: "Anunta Technology",
    course: "Google Workspace Administration",
    quote:
      "The session provided a strong foundation in Google Workspace administration, covering user management, security, identity management, collaboration tools, and administrative best practices required to support and manage an organization's Google Workspace environment effectively.",
    short:
      "A strong foundation in Google Workspace administration — user management, security, identity management, and collaboration tools.",
  },
  {
    id: "vamshi-krishna-srirangam",
    name: "Vamshi Krishna Srirangam",
    company: "Hexaware Technologies",
    course: "PSA Certinia",
    quote:
      "Acquired a good understanding of PSA Certinia fundamentals, including the overall workflow, project and resource management basics, and key process navigation. This session helped me understand how the platform is used in day-to-day operations and gave me the confidence to start working on PSA activities.",
    short:
      "This session helped me understand how the platform is used in day-to-day operations and gave me the confidence to start working on PSA activities.",
  },
  {
    id: "mitesh-bhadrecha",
    name: "Mitesh Bhadrecha",
    company: "Hexaware Technologies",
    course: "Codex",
    quote:
      "The training helped me build a strong foundation in using Codex for AI-driven development, enabling me to write more efficient and structured code. I gained a deeper understanding of how well-crafted, precise prompts can significantly improve the quality of outputs. I also learned to approach errors more thoughtfully by identifying underlying issues rather than applying quick fixes. The trainer delivered the sessions in a clear and engaging manner, using practical examples that made complex topics easy to grasp. Their support and teaching style greatly enhanced my confidence in applying these learnings effectively.",
    short:
      "I learned to approach errors more thoughtfully by identifying underlying issues rather than applying quick fixes.",
  },
  {
    id: "suraj-magdum",
    name: "Suraj Magdum",
    company: "Hexaware Technologies",
    course: "Codex",
    quote:
      "The training was well structured and hands-on. Working through the labs helped me connect the concepts with implementation, and the pseudocode exercise made it clear that thinking through the logic first is very important. Overall, the session improved my confidence in approaching coding tasks step by step, and the practical exercises made the learning more effective and easy to remember.",
    short:
      "Working through the labs helped me connect the concepts with implementation.",
  },
  {
    id: "chandan-shivu-naik",
    name: "Chandan Shivu Naik",
    company: "MP Birla",
    course: "Power BI",
    quote:
      "The training was well structured and easy to understand. The trainer explained concepts clearly with practical examples, which helped me grasp more information easily.",
    short:
      "The trainer explained concepts clearly with practical examples, which helped me grasp more information easily.",
  },
  {
    id: "abdul-sattar",
    name: "Abdul Sattar",
    company: "Anunta Technology",
    course: "Wintel",
    quote:
      "The session was interactive and knowledgeable. Mr. Abid was very patient while explaining the concepts and during the labs.",
    short: "The session was interactive and knowledgeable.",
  },
  {
    id: "boopathiraja-kannan",
    name: "Boopathiraja Kannan",
    company: "Anunta Technology",
    course: "Wintel",
    quote:
      "The Wintel training at ProTech Savvy provided a deep dive into Wintel architecture, troubleshooting, and system optimization, along with other essential knowledge. The practical labs and expert insights gave me a much better understanding.",
    short:
      "A deep dive into Wintel architecture, troubleshooting, and system optimization.",
  },
  {
    id: "karthik",
    name: "Karthik",
    company: "Anunta Technology",
    course: "Wintel",
    quote:
      "Many thanks to Mr. Abid Ahmed, who patiently answered all our queries in the lab as well as in theory. The class was very interactive and fun to learn, and the training was very knowledgeable. I would definitely recommend my colleagues take Wintel training from Abid.",
    short:
      "I would definitely recommend my colleagues take Wintel training from Abid.",
  },
  {
    id: "chitla-saikumar",
    name: "Chitla Saikumar",
    company: "Luxoft",
    course: "PL/SQL",
    quote:
      "Thank you so much for the sessions, they will be very helpful in future. The training significantly improved my SQL skills and I am more confident writing queries.",
    short:
      "The training significantly improved my SQL skills and I am more confident writing queries.",
  },
  {
    id: "reetish-pattnayak",
    name: "Reetish Pattnayak",
    company: "Luxoft",
    course: "PL/SQL",
    quote:
      "I was not that familiar with PL/SQL topics. This training helped me learn PL/SQL from basic to advanced concepts, with a lot of hands-on examples that kept me engaged running code and seeing the output. I am more confident now to apply it in my project.",
    short:
      "A lot of hands-on examples that kept me engaged running code and seeing the output.",
  },
  {
    id: "devaraj-bathirappan",
    name: "Devaraj Bathirappan",
    company: "Hexaware Technologies",
    course: "MERN Stack",
    quote:
      "This session has been extremely helpful, as I had limited knowledge of backend development. Through this training, I gained valuable insights into Node.js, backend development, and MongoDB, while also acquiring a solid foundation in React.",
    short:
      "I gained valuable insights into Node.js, backend development, and MongoDB, while also acquiring a solid foundation in React.",
  },
];

export function listTestimonials(limit) {
  return typeof limit === "number" ? TESTIMONIALS.slice(0, limit) : TESTIMONIALS;
}
