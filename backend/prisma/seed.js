const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  const password = await bcrypt.hash("password123", 10);

  const alice = await prisma.user.upsert({
    where: { email: "alice@example.com" },
    update: {},
    create: {
      email: "alice@example.com",
      name: "Alice Johnson",
      password,
      bio: "Experienced tutor and designer. Love helping people learn!",
      location: "Portland, OR",
      timeCredits: 15,
    },
  });

  const bob = await prisma.user.upsert({
    where: { email: "bob@example.com" },
    update: {},
    create: {
      email: "bob@example.com",
      name: "Bob Smith",
      password,
      bio: "Full-stack developer and repair enthusiast.",
      location: "Seattle, WA",
      timeCredits: 20,
    },
  });

  const carol = await prisma.user.upsert({
    where: { email: "carol@example.com" },
    update: {},
    create: {
      email: "carol@example.com",
      name: "Carol Davis",
      password,
      bio: "Professional chef and gardening lover.",
      location: "San Francisco, CA",
      timeCredits: 12,
    },
  });

  const services = [
    {
      id: "python-programming-tutoring",
      title: "Python Programming Tutoring",
      description: "I'll teach you Python from basics to advanced concepts including data structures, algorithms, and web development with Django/Flask.",
      category: "Tutoring",
      timeValue: 2,
      providerId: alice.id,
    },
    {
      id: "furniture-repair-restoration",
      title: "Furniture Repair & Restoration",
      description: "Expert furniture repair including wood refinishing, upholstery fixes, and structural repairs. Bring your broken furniture back to life!",
      category: "Repair",
      timeValue: 3,
      providerId: bob.id,
    },
    {
      id: "logo-brand-design",
      title: "Logo & Brand Design",
      description: "Professional logo design and brand identity creation. Includes 3 concept revisions and final files in all formats.",
      category: "Design",
      timeValue: 4,
      providerId: alice.id,
    },
    {
      id: "homemade-italian-cooking",
      title: "Homemade Italian Cooking",
      description: "I'll cook a full Italian dinner for you - pasta, sauce, bread, and dessert. All ingredients included in the time credit.",
      category: "Cooking",
      timeValue: 3,
      providerId: carol.id,
    },
    {
      id: "website-development",
      title: "Website Development",
      description: "Custom responsive website built with modern technologies. Perfect for small businesses or personal portfolios.",
      category: "Tech",
      timeValue: 5,
      providerId: bob.id,
    },
    {
      id: "garden-design-setup",
      title: "Garden Design & Setup",
      description: "Complete garden planning, soil preparation, and planting. I'll help you create a beautiful and productive garden space.",
      category: "Gardening",
      timeValue: 4,
      providerId: carol.id,
    },
    {
      id: "house-deep-cleaning",
      title: "House Deep Cleaning",
      description: "Thorough deep cleaning of your home including kitchen, bathrooms, floors, and windows. Eco-friendly products used.",
      category: "Cleaning",
      timeValue: 3,
      providerId: carol.id,
    },
    {
      id: "mobile-app-development",
      title: "Mobile App Development",
      description: "Cross-platform mobile app development using React Native. From idea to App Store deployment.",
      category: "Tech",
      timeValue: 6,
      providerId: bob.id,
    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { id: service.id },
      update: {},
      create: service,
    });
  }

  console.log("Seed complete!");
  console.log("Users: alice@example.com, bob@example.com, carol@example.com");
  console.log("Password for all: password123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
