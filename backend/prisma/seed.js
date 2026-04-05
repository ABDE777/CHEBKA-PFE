import prisma from '../src/database/prisma.js';

async function main() {
  console.log('--- Starting Seeding Process ---');

  // 1. Academic: Universities
  const u1 = await prisma.universities.upsert({
    where: { name: 'ESI SBA - École Supérieure en Informatique de Sidi Bel Abbès' },
    update: {},
    create: {
      name: 'ESI SBA - École Supérieure en Informatique de Sidi Bel Abbès',
      city: 'Sidi Bel Abbès',
      country: 'Algeria',
      faculties: {
        create: [
          {
            name: 'Département de Génie Logiciel',
            specialties: {
              create: [
                { name: 'Systèmes d\'Information et Génie Logiciel (SIGL)' },
                { name: 'Intelligence Artificielle et Science des Données (IASD)' }
              ]
            }
          }
        ]
      }
    }
  });

  const u2 = await prisma.universities.upsert({
    where: { name: 'USTHB - Université des Sciences et de la Technologie Houari Boumediene' },
    update: {},
    create: {
      name: 'USTHB - Université des Sciences et de la Technologie Houari Boumediene',
      city: 'Alger',
      country: 'Algeria',
      faculties: {
        create: [
          {
            name: 'Faculté d\'Informatique',
            specialties: {
              create: [
                { name: 'Réseaux et Télécommunications' },
                { name: 'Systèmes Informatiques (SI)' }
              ]
            }
          }
        ]
      }
    }
  });

  console.log('--- Universities Seeded ---');

  // 2. Skills: Tech Stack
  const skills = [
    { name: 'React', category: 'Frontend' },
    { name: 'Node.js', category: 'Backend' },
    { name: 'PostgreSQL', category: 'Database' },
    { name: 'Prisma', category: 'ORM' },
    { name: 'Keycloak', category: 'Security' },
    { name: 'Docker', category: 'DevOps' },
    { name: 'Python', category: 'Data Science' },
    { name: 'LangChain', category: 'AI' }
  ];

  for (const s of skills) {
    await prisma.skills.upsert({
      where: { name: s.name },
      update: {},
      create: s
    });
  }

  console.log('--- Skills Seeded ---');

  // 2.5 Languages - Comprehensive world languages list
  const languages = [
    // Major world languages
    { name: 'Arabic', code: 'ar' },
    { name: 'English', code: 'en' },
    { name: 'French', code: 'fr' },
    { name: 'Spanish', code: 'es' },
    { name: 'German', code: 'de' },
    { name: 'Chinese (Mandarin)', code: 'zh' },
    { name: 'Japanese', code: 'ja' },
    { name: 'Russian', code: 'ru' },
    { name: 'Portuguese', code: 'pt' },
    { name: 'Italian', code: 'it' },
    { name: 'Turkish', code: 'tr' },
    { name: 'Hindi', code: 'hi' },
    { name: 'Korean', code: 'ko' },
    { name: 'Dutch', code: 'nl' },
    { name: 'Swedish', code: 'sv' },
    // Additional European
    { name: 'Polish', code: 'pl' },
    { name: 'Greek', code: 'el' },
    { name: 'Czech', code: 'cs' },
    { name: 'Hungarian', code: 'hu' },
    { name: 'Romanian', code: 'ro' },
    { name: 'Ukrainian', code: 'uk' },
    { name: 'Danish', code: 'da' },
    { name: 'Finnish', code: 'fi' },
    { name: 'Norwegian', code: 'no' },
    { name: 'Serbian', code: 'sr' },
    { name: 'Croatian', code: 'hr' },
    { name: 'Bulgarian', code: 'bg' },
    { name: 'Slovak', code: 'sk' },
    { name: 'Slovenian', code: 'sl' },
    { name: 'Lithuanian', code: 'lt' },
    { name: 'Latvian', code: 'lv' },
    { name: 'Estonian', code: 'et' },
    // Middle East & North Africa
    { name: 'Persian (Farsi)', code: 'fa' },
    { name: 'Hebrew', code: 'he' },
    { name: 'Amazigh (Berber)', code: 'ber' },
    { name: 'Urdu', code: 'ur' },
    { name: 'Kurdish', code: 'ku' },
    // Asian
    { name: 'Vietnamese', code: 'vi' },
    { name: 'Thai', code: 'th' },
    { name: 'Indonesian', code: 'id' },
    { name: 'Malay', code: 'ms' },
    { name: 'Tagalog (Filipino)', code: 'tl' },
    { name: 'Bengali', code: 'bn' },
    { name: 'Tamil', code: 'ta' },
    { name: 'Telugu', code: 'te' },
    { name: 'Marathi', code: 'mr' },
    { name: 'Gujarati', code: 'gu' },
    { name: 'Punjabi', code: 'pa' },
    { name: 'Kannada', code: 'kn' },
    { name: 'Malayalam', code: 'ml' },
    { name: 'Nepali', code: 'ne' },
    { name: 'Sinhala', code: 'si' },
    { name: 'Burmese', code: 'my' },
    { name: 'Khmer', code: 'km' },
    // African
    { name: 'Swahili', code: 'sw' },
    { name: 'Amharic', code: 'am' },
    { name: 'Yoruba', code: 'yo' },
    { name: 'Zulu', code: 'zu' },
    { name: 'Hausa', code: 'ha' },
    { name: 'Igbo', code: 'ig' },
    { name: 'Afrikaans', code: 'af' },
    // Americas
    { name: 'Quechua', code: 'qu' },
    { name: 'Guarani', code: 'gn' },
    // Other
    { name: 'Esperanto', code: 'eo' },
    { name: 'Sign Language (ASL)', code: 'ase' },
    { name: 'Sign Language (BSL)', code: 'bfi' },
    { name: 'Other', code: 'other' }
  ];

  for (const lang of languages) {
    await prisma.languages.upsert({
      where: { code: lang.code },
      update: {},
      create: lang
    });
  }

  console.log('--- Languages Seeded ---');

  // 3. Demo Companies
  const c1 = await prisma.companies.upsert({
    where: { name: 'Chebka Digital Solutions' },
    update: {},
    create: {
      name: 'Chebka Digital Solutions',
      description: 'Leader in AI-powered recruitment and collaboration platforms.',
      website: 'https://chebka-digital.com',
      is_verified: true,
      verified_at: new Date()
    }
  });

  console.log('--- Companies Seeded ---');

  // 4. Sample Job Offers
  const adminUser = await prisma.users.findFirst({ where: { global_role: 'admin' } });
  if (adminUser) {
    await prisma.job_offers.create({
      data: {
        created_by: adminUser.id,
        company_id: c1.id,
        title: 'Full Stack Engineer (Node/React)',
        description: 'We are looking for a developer to help us build the next generation of recruitment tools.',
        status: 'published',
        employment_type: 'full_time',
        work_mode: 'remote',
        location: 'Sidi Bel Abbès'
      }
    });
  }

  console.log('--- Seeding Completed successfully ---');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
