import puppeteer from 'puppeteer';

/**
 * Generates a PDF CV from user profile data using Puppeteer (HTML to PDF)
 * @param {object} userData 
 * @param {object} profileData 
 * @param {array} skills 
 */
export const generateCVBuffer = async (userData, profileData, skills) => {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();

  // Basic HTML template for the CV
  const htmlContent = `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="UTF-8">
      <title>Curriculum Vitae - ${userData.username}</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #333; }
        .header { border-bottom: 2px solid #007bff; padding-bottom: 20px; margin-bottom: 20px; }
        .header h1 { margin: 0; color: #007bff; }
        .section { margin-bottom: 20px; }
        .section h2 { border-bottom: 1px solid #ddd; padding-bottom: 5px; color: #555; }
        .skill { display: inline-block; background: #e9ecef; padding: 5px 10px; margin: 3px; border-radius: 4px; font-size: 14px; }
        .bio { font-style: italic; color: #666; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${userData.first_name || userData.username} ${userData.last_name || ''}</h1>
        <p>${userData.email}</p>
        <p>${profileData.github_url || ''} | ${profileData.linkedin_url || ''}</p>
      </div>
      
      <div class="section">
        <h2>À propos</h2>
        <p class="bio">${profileData.bio || 'Aucune biographie fournie.'}</p>
      </div>

      <div class="section">
        <h2>Compétences</h2>
        <div>
          ${skills.map(s => `<span class="skill">${s.skill_id} (${s.years_experience} ans)</span>`).join('')}
        </div>
      </div>
    </body>
    </html>
  `;

  await page.setContent(htmlContent);
  const pdfBuffer = await page.pdf({
    format: 'A4',
    printBackground: true,
    margin: { top: '20mm', bottom: '20mm', left: '20mm', right: '20mm' }
  });

  await browser.close();
  return pdfBuffer;
};
