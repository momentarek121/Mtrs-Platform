import { and, eq } from "drizzle-orm";

type TeamProfile = {
  name: string;
  slug: string;
  programAr: string;
  headlineAr: string;
  biographyAr: string;
  achievementsAr: string[];
};

const team: TeamProfile[] = [
  {
    name: "كابتن مؤمن طارق",
    slug: "moamen-tarek",
    programAr: "مالك مؤسس فريق MTR",
    headlineAr: "حزام أسود في الجوجيتسو والجودو والكونغ فو",
    biographyAr: "صاحب ومؤسس أكاديمية MTR، وخبير في الجوجيتسو والجودو والكونغ فو والمصارعة القتالية.",
    achievementsAr: [
      "أكثر من 400 فايتر ومباراة في الجوجيتسو وKickboxing والكونغ فو والـMMA والـSamBO",
      "بطل الجمهورية في الجوجيتسو بين 2013 و2022",
      "حاصل على أكثر من 45 ميدالية ذهبية",
      "بطل AJP GI وNO-GI",
      "ADCC Champion",
      "MMA Professional Record: 3-0",
      "بطل Sambo الوطني",
      "إجمالي أكثر من 50 ميدالية ذهبية و3 فضية و2 برونزية",
    ],
  },
  {
    name: "مؤمن ياسين حجازي",
    slug: "moamen-yassin-hegazy",
    programAr: "بطل الجوجيتسو والمصارعة",
    headlineAr: "AJP وADCC Champion",
    biographyAr: "من أوائل أبطال فريق MTR، بدأ مشواره في الجوجيتسو عام 2022، ويُعد من أفضل اللاعبين تحت 18 عامًا في مصر.",
    achievementsAr: ["بطل إفريقيا في AJP", "بطل الجمهورية أكثر من 10 مرات", "بطل السامبو الوطني", "بطل منتخب مصر للجريبِلينغ", "حزام أزرق وبوزن 70 كجم حاملًا لحزام EVO", "موسم 2025 بلا هزائم، مع 10 ميداليات وحزام 70 كجم"],
  },
  {
    name: "محمد ياسين حجازي",
    slug: "mohamed-yassin-hegazy",
    programAr: "لاعب جوجيتسو",
    headlineAr: "AJP وADCC Champion",
    biographyAr: "بدأ مسيرته عام 2022 وبرز كحزام أزرق من أبرز المواهب في تاريخ الرياضة المصرية.",
    achievementsAr: ["بطل الجمهورية أكثر من 8 مرات", "بطل منتخب مصر في السامبو", "بطل منتخب مصر للجريبِلينغ", "سجل MMA 0-1", "أكثر من 20 ميدالية"],
  },
  {
    name: "عمرو حازم عبدالفتاح",
    slug: "amr-hazem-abdelfattah",
    programAr: "لاعب أوزان ثقيلة وخفيفة ثقيلة",
    headlineAr: "AJP وADCC Champion",
    biographyAr: "بدأ مسيرته عام 2022، ويُصنف ضمن أقوى اللاعبين في فئتي الوزن الخفيف الثقيل والثقيل.",
    achievementsAr: ["حزام أزرق", "بطل الجمهورية أكثر من 4 مرات"],
  },
  {
    name: "محمد علي عفيفي",
    slug: "mohamed-ali-afifi",
    programAr: "لاعب جوجيتسو",
    headlineAr: "AJP وADCC Champion",
    biographyAr: "بدأ مسيرته عام 2023، ومن أسرع اللاعبين صعودًا على الساحة المصرية والعربية.",
    achievementsAr: ["حزام أزرق", "بطل الجمهورية أكثر من 8 مرات", "بطل مصارعة رومانية سابق"],
  },
  {
    name: "إياد توفيق",
    slug: "eyad-tawfik",
    programAr: "لاعب جوجيتسو",
    headlineAr: "حزام أزرق",
    biographyAr: "بدأ مسيرته عام 2025 ومن اللاعبين الصاعدين بقوة إلى منصات البطولة.",
    achievementsAr: ["بطل الجمهورية 3 مرات", "4 ميداليات ذهبية", "مسيرة بدون هزيمة حتى هذه المرحلة"],
  },
  {
    name: "أحمد توفيق",
    slug: "ahmed-tawfik",
    programAr: "لاعب جوجيتسو وجريبِلينغ",
    headlineAr: "بطل AJP ومن أبرز لاعبي الجريبِلينغ",
    biographyAr: "بدأ مسيرته عام 2024، وبرز في عدة بطولات وبرامج منافسة داخل مصر.",
    achievementsAr: ["حزام أزرق", "بطل الجمهورية أكثر من 4 نسخ", "بطل AJP", "بطل عدد من المنظمات في مصر", "من أفضل لاعبي الجريبِلينغ في وزنه وفئته"],
  },
  {
    name: "فارس حسام البدري",
    slug: "fares-hossam-elbadry",
    programAr: "لاعب جوجيتسو",
    headlineAr: "حزام أزرق ومستحق ترتيبه",
    biographyAr: "بطل مصارعة سابق، وواحد من أسرع اللاعبين استحقاقًا للترقية إلى الحزام الأزرق.",
    achievementsAr: ["بدأ عام 2025", "حزام أزرق", "بطل مصر أكثر من 3 نسخ"],
  },
  {
    name: "محمد تميم عبده",
    slug: "mohamed-tameem-abdo",
    programAr: "لاعب جوجيتسو",
    headlineAr: "حزام أزرق",
    biographyAr: "بدأ عام 2023 ومن أبرز اللاعبين في وزن المنافسة، باستقرار قوي في البطولات.",
    achievementsAr: ["بطل الجمهورية أكثر من 5 مرات", "لا توجد خسارة مسجلة في مسيرته حتى توثيق الداتا"],
  },
  {
    name: "أحمد جلهوم",
    slug: "ahmed-galhoum",
    programAr: "لاعب جوجيتسو",
    headlineAr: "حزام أزرق",
    biographyAr: "لاعب جوجيتسو بدأ عام 2023 ومن أقوى المنافسين في وزنه بمصر.",
    achievementsAr: ["بطل الجمهورية أكثر من 4 مرات", "من أفضل لاعبي وزنه في مصر"],
  },
  {
    name: "ماجد أنور",
    slug: "maged-anwar",
    programAr: "لاعب جوجيتسو",
    headlineAr: "حزام أبيض درجة 4",
    biographyAr: "بدأ عام 2023 ومن المنافسين البارزين في فئة الوزن الخفيف.",
    achievementsAr: ["بطل الجمهورية أكثر من مرتين"],
  },
  {
    name: "مصطفى عطية",
    slug: "mostafa-attia",
    programAr: "لاعب جوجيتسو وجريبِلينغ",
    headlineAr: "حزام أبيض درجة 4",
    biographyAr: "بدأ عام 2025 وبرز سريعًا في البطولات المحلية والعربية.",
    achievementsAr: ["بطل الجمهورية أكثر من مرتين", "بطل EVO للجريبِلينغ", "من أفضل الحزام الأبيض في مصر والوطن العربي"],
  },
  {
    name: "محمد الحمامي",
    slug: "mohamed-elhamamy",
    programAr: "لاعب جوجيتسو",
    headlineAr: "حزام أبيض درجة 4",
    biographyAr: "بدأ عام 2026، ومن أسرع اللاعبين مشاركة في البطولات خلال شهر من بدء التدريب.",
    achievementsAr: ["بطل مصر أكثر من مرتين", "بطل EVO", "من أبرز لاعبي الوزن الخفيف بلا منازع"],
  },
  {
    name: "يوسف عبد العظيم",
    slug: "youssef-abdelazeem",
    programAr: "لاعب جوجيتسو",
    headlineAr: "حزام أبيض درجة 4",
    biographyAr: "بدأ عام 2024 وأظهر تطورًا سريعًا ومشاركات متتابعة في البطولات المصرية، ويلعب بأسلوب الدوزي.",
    achievementsAr: ["بطل الجمهورية أكثر من 4 مرات", "من أفضل لاعبي وزن 60 كجم في مصر"],
  },
  {
    name: "أسر نادر حلمي",
    slug: "assar-nader-helmy",
    programAr: "لاعب جوجيتسو",
    headlineAr: "حزام أزرق وبطل AJP",
    biographyAr: "بدأ عام 2022 ومن اللاعبين المعروفين بقوة الحضور والمنافسة في بطولات مصر.",
    achievementsAr: ["بطل AJP", "بطل الجمهورية أكثر من 3 مرات", "بطل محافظة القناة", "من أفضل لاعبي مصر"],
  },
  {
    name: "آدم سامر",
    slug: "adam-samer",
    programAr: "لاعب جوجيتسو",
    headlineAr: "حزام أبيض وبطل AJP",
    biographyAr: "لاعب صاعد بقوة وتقدم واضح في البطولات.",
    achievementsAr: ["بطل الجمهورية مرتين", "بطل AJP"],
  },
  {
    name: "مصطفى رزق",
    slug: "mostafa-rizk",
    programAr: "لاعب جوجيتسو",
    headlineAr: "حزام أبيض",
    biographyAr: "حقق لقبًا جمهوريًا بعد ثلاثة أشهر فقط من التدريب.",
    achievementsAr: ["بطل الجمهورية", "من أفضل اللاعبين الصاعدين في مصر"],
  },
  {
    name: "مرسي إبراهيم",
    slug: "morsi-ibrahim",
    programAr: "لاعب جوجيتسو",
    headlineAr: "حزام أبيض درجة 3",
    biographyAr: "بدأ عام 2026 ومن أسرع لاعبي وزن 70 كجم تطورًا ومكسبًا على المستوى المصري.",
    achievementsAr: ["بطل الجمهورية مرتين"],
  },
  {
    name: "مازن أحمد",
    slug: "mazen-ahmed",
    programAr: "لاعب جوجيتسو",
    headlineAr: "حزام أبيض",
    biographyAr: "من أسرع اللاعبين تطورًا في وزن 60 كجم بمصر.",
    achievementsAr: ["بطل الجمهورية في نسخة واحدة"],
  },
];

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error("DATABASE_URL must be set");

  const {
    athleteProfilesTable,
    coachProfilesTable,
    customersTable,
    db,
    pool,
  } = await import("@workspace/db");

  try {
    await db.transaction(async (tx) => {
      for (let index = 0; index < team.length; index += 1) {
        const profile = team[index];
        const imageNumber = String(index + 1).padStart(2, "0");
        const imageUrl = `/images/team/team-${imageNumber}.jpg`;

        let [customer] = await tx.select({ id: customersTable.id })
          .from(customersTable)
          .where(and(eq(customersTable.name, profile.name), eq(customersTable.type, "player")))
          .limit(1);
        if (!customer) {
          [customer] = await tx.insert(customersTable).values({
            name: profile.name,
            type: "player",
            status: "active",
            source: "pdf-team-import",
            beltLevel: profile.headlineAr.includes("أزرق") ? "Blue Belt" : profile.headlineAr.includes("أبيض") ? "White Belt" : null,
          }).returning({ id: customersTable.id });
        }

        const content = {
          displayName: profile.name,
          program: { ar: profile.programAr, en: "MTR Athlete" },
          headline: { ar: profile.headlineAr, en: "Jiu-Jitsu & Grappling Athlete" },
          biography: {
            ar: profile.biographyAr,
            en: "An MTR Academy athlete developing through disciplined training, technical work, and competitive experience.",
          },
          imageUrl,
          achievements: profile.achievementsAr.map((achievement, achievementIndex) => ({
            ar: achievement,
            en: achievementIndex === 0
              ? "Verified achievement in the MTR competitive record"
              : "Official MTR athlete achievement",
          })),
        };

        const [existing] = await tx.select({ id: athleteProfilesTable.id })
          .from(athleteProfilesTable)
          .where(eq(athleteProfilesTable.slug, profile.slug))
          .limit(1);
        if (existing) {
          await tx.update(athleteProfilesTable).set({
            customerId: customer.id,
            draftContent: content,
            publishedContent: content,
            publicConsent: true,
            guardianConsent: true,
            isPublished: true,
            displayOrder: index,
            updatedAt: new Date(),
          }).where(eq(athleteProfilesTable.id, existing.id));
        } else {
          await tx.insert(athleteProfilesTable).values({
            customerId: customer.id,
            slug: profile.slug,
            draftContent: content,
            publishedContent: content,
            publicConsent: true,
            guardianConsent: true,
            isPublished: true,
            displayOrder: index,
          });
        }
      }

      const moamen = team[0];
      const moamenContent = {
        displayName: moamen.name,
        title: { ar: "مالك مؤسس وكابتن رياضي", en: "Founder and Head Coach" },
        biography: {
          ar: "قائد أكاديمية MTR ومسيرة رياضية متنوعة في الجوجيتسو والجودو والكونغ فو والمصارعة القتالية.",
          en: "MTR Academy founder and a competitive martial arts coach with experience across Brazilian Jiu-Jitsu, Judo, Kung Fu and combat sports.",
        },
        imageUrl: "/images/team/team-01.jpg",
        specialties: moamen.achievementsAr.map((achievement) => ({
          ar: achievement,
          en: "Brazilian Jiu-Jitsu and combat sports coaching",
        })),
      };
      const [existingCoach] = await tx.select({ id: coachProfilesTable.id })
        .from(coachProfilesTable)
        .where(eq(coachProfilesTable.slug, "moamen-tarek"))
        .limit(1);
      if (existingCoach) {
        await tx.update(coachProfilesTable).set({
          draftContent: moamenContent,
          publishedContent: moamenContent,
          isPublished: true,
          displayOrder: 0,
          updatedAt: new Date(),
        }).where(eq(coachProfilesTable.id, existingCoach.id));
      } else {
        await tx.insert(coachProfilesTable).values({
          slug: "moamen-tarek",
          draftContent: moamenContent,
          publishedContent: moamenContent,
          isPublished: true,
          displayOrder: 0,
        });
      }
    });
  } finally {
    await pool.end();
  }
  console.log(`Seeded ${team.length} athlete profiles and the MTR coach profile.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Could not seed team profiles");
  process.exitCode = 1;
});
