import puppeteer from 'puppeteer';

const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatDate = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

const groupSelectedSections = (sections = []) =>
  sections.reduce((accumulator, section) => {
    if (!section?.type || !section?.data) {
      return accumulator;
    }

    if (!accumulator[section.type]) {
      accumulator[section.type] = [];
    }

    accumulator[section.type].push(section.data);
    return accumulator;
  }, {});

const buildSectionsFromCvData = (cvData) => ({
  profile: cvData.profile ? [cvData.profile] : [],
  experience: cvData.experience || [],
  education: cvData.education || [],
  certificate: cvData.certificates || [],
  language: cvData.languages || [],
  skill: cvData.skills || [],
  'soft-skill': cvData.softSkills || [],
  project: cvData.projects || [],
});

const renderProfile = (profile) => {
  if (!profile) return '';

  const fullName = [profile.first_name, profile.last_name].filter(Boolean).join(' ').trim() || 'User Profile';
  const location = [profile.city, profile.country].filter(Boolean).join(', ');

  return `
    <header class="hero">
      <div>
        <h1>${escapeHtml(fullName)}</h1>
        ${profile.headline ? `<p class="headline">${escapeHtml(profile.headline)}</p>` : ''}
        ${profile.bio ? `<p class="bio">${escapeHtml(profile.bio)}</p>` : ''}
      </div>
      <div class="meta">
        ${location ? `<div>${escapeHtml(location)}</div>` : ''}
        ${profile.github_url ? `<div>${escapeHtml(profile.github_url)}</div>` : ''}
        ${profile.linkedin_url ? `<div>${escapeHtml(profile.linkedin_url)}</div>` : ''}
        ${profile.portfolio_url ? `<div>${escapeHtml(profile.portfolio_url)}</div>` : ''}
      </div>
    </header>
  `;
};

const renderListSection = (title, items, renderer) => {
  if (!items?.length) return '';

  return `
    <section class="section">
      <h2>${escapeHtml(title)}</h2>
      <div class="section-body">
        ${items.map(renderer).join('')}
      </div>
    </section>
  `;
};

const renderTagSection = (title, items, mapLabel) => {
  if (!items?.length) return '';

  return `
    <section class="section">
      <h2>${escapeHtml(title)}</h2>
      <div class="tag-list">
        ${items
          .map((item) => `<span class="tag">${escapeHtml(mapLabel(item))}</span>`)
          .join('')}
      </div>
    </section>
  `;
};

const buildCvHtml = ({ template = 'modern', sections = {} }) => {
  const profile = sections.profile?.[0] || null;

  return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <title>Resume</title>
      <style>
        body {
          font-family: Arial, Helvetica, sans-serif;
          margin: 0;
          padding: 0;
          color: #0f172a;
          background: #f8fafc;
        }
        .page {
          max-width: 820px;
          margin: 0 auto;
          background: white;
          min-height: 100vh;
          padding: 40px 48px 56px;
        }
        .hero {
          display: flex;
          justify-content: space-between;
          gap: 24px;
          border-bottom: 3px solid ${template === 'classic' ? '#334155' : '#2563eb'};
          padding-bottom: 24px;
          margin-bottom: 28px;
        }
        .hero h1 {
          margin: 0 0 8px;
          font-size: 32px;
        }
        .headline {
          margin: 0 0 8px;
          font-size: 18px;
          color: #2563eb;
          font-weight: 600;
        }
        .bio {
          margin: 0;
          line-height: 1.6;
          color: #334155;
        }
        .meta {
          min-width: 220px;
          font-size: 12px;
          color: #475569;
          line-height: 1.6;
        }
        .section {
          margin-top: 24px;
        }
        .section h2 {
          margin: 0 0 14px;
          font-size: 14px;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: #475569;
        }
        .entry {
          margin-bottom: 14px;
        }
        .entry-header {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 4px;
        }
        .entry-title {
          font-weight: 700;
        }
        .entry-subtitle {
          color: #475569;
          font-size: 13px;
        }
        .entry-description {
          color: #334155;
          font-size: 13px;
          line-height: 1.55;
        }
        .tag-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }
        .tag {
          padding: 6px 10px;
          border-radius: 999px;
          background: #eff6ff;
          color: #1d4ed8;
          font-size: 12px;
          font-weight: 600;
        }
        a {
          color: #2563eb;
          text-decoration: none;
        }
      </style>
    </head>
    <body>
      <div class="page">
        ${renderProfile(profile)}
        ${renderListSection('Experience', sections.experience, (item) => `
          <div class="entry">
            <div class="entry-header">
              <div>
                <div class="entry-title">${escapeHtml(item.job_title || item.title || '')}</div>
                <div class="entry-subtitle">${escapeHtml(item.company_name || '')}</div>
              </div>
              <div class="entry-subtitle">${escapeHtml(
                `${formatDate(item.start_date)}${item.is_current ? ' - Present' : item.end_date ? ` - ${formatDate(item.end_date)}` : ''}`
              )}</div>
            </div>
            ${item.description ? `<div class="entry-description">${escapeHtml(item.description)}</div>` : ''}
          </div>
        `)}
        ${renderListSection('Education', sections.education, (item) => `
          <div class="entry">
            <div class="entry-header">
              <div>
                <div class="entry-title">${escapeHtml(item.degree || '')}</div>
                <div class="entry-subtitle">${escapeHtml(item.institution_name || '')}</div>
              </div>
              <div class="entry-subtitle">${escapeHtml(
                `${formatDate(item.start_date)}${item.end_date ? ` - ${formatDate(item.end_date)}` : ''}`
              )}</div>
            </div>
            ${item.field_of_study ? `<div class="entry-description">${escapeHtml(item.field_of_study)}</div>` : ''}
          </div>
        `)}
        ${renderTagSection('Technical Skills', sections.skill, (item) => item.skills?.name || item.skill_name || 'Skill')}
        ${renderTagSection('Soft Skills', sections['soft-skill'], (item) => item.soft_skills?.name || item.skill_name || item.name || 'Skill')}
        ${renderListSection('Projects', sections.project, (item) => `
          <div class="entry">
            <div class="entry-title">${escapeHtml(item.title || '')}</div>
            ${item.description ? `<div class="entry-description">${escapeHtml(item.description)}</div>` : ''}
            ${item.url ? `<div class="entry-subtitle"><a href="${escapeHtml(item.url)}">${escapeHtml(item.url)}</a></div>` : ''}
          </div>
        `)}
        ${renderListSection('Certificates', sections.certificate, (item) => `
          <div class="entry">
            <div class="entry-title">${escapeHtml(item.title || '')}</div>
            <div class="entry-subtitle">${escapeHtml(item.issuing_organization || '')}</div>
          </div>
        `)}
        ${renderTagSection('Languages', sections.language, (item) => {
          const name = item.languages?.name || item.language_name || 'Language';
          return `${name}${item.proficiency_level ? ` (${item.proficiency_level})` : ''}`;
        })}
      </div>
    </body>
    </html>
  `;
};

const renderPdf = async (html) => {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });

    return await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' },
    });
  } finally {
    await browser.close();
  }
};

export const generateCVBufferFromCvData = async ({ template = 'modern', sections = [], data = null }) => {
  const groupedSections = sections.length ? groupSelectedSections(sections) : buildSectionsFromCvData(data || {});
  const html = buildCvHtml({ template, sections: groupedSections });
  return renderPdf(html);
};

export const generateCVBuffer = async (userData, profileData, skills = []) => {
  return generateCVBufferFromCvData({
    template: 'modern',
    data: {
      profile: {
        ...profileData,
        first_name: profileData?.first_name || userData?.first_name,
        last_name: profileData?.last_name || userData?.last_name,
      },
      skills,
      experience: [],
      education: [],
      certificates: [],
      languages: [],
      softSkills: [],
      projects: [],
    },
  });
};
