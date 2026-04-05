"""
CV Parser Module
Parses extracted CV text into structured data (skills, experience, education).
Uses NLP techniques and pattern matching.
"""

import re
from typing import List, Dict, Any, Optional
from dataclasses import dataclass
from datetime import datetime

try:
    import spacy
    nlp = spacy.load("en_core_web_sm")
    HAS_SPACY = True
except:
    HAS_SPACY = False
    nlp = None


@dataclass
class Skill:
    name: str
    category: str  # 'technical', 'soft', 'language'
    confidence: float


@dataclass
class Experience:
    title: str
    company: str
    location: Optional[str]
    start_date: Optional[str]
    end_date: Optional[str]
    is_current: bool
    description: str


@dataclass
class Education:
    degree: str
    institution: str
    field_of_study: Optional[str]
    start_year: Optional[int]
    end_year: Optional[int]
    description: Optional[str]


# Common technical skills for matching
TECHNICAL_SKILLS = {
    'programming': [
        'python', 'javascript', 'java', 'c++', 'c#', 'ruby', 'php', 'swift',
        'kotlin', 'go', 'rust', 'typescript', 'scala', 'perl', 'r', 'matlab'
    ],
    'web': [
        'html', 'css', 'react', 'angular', 'vue', 'nodejs', 'express', 'django',
        'flask', 'spring', 'asp.net', 'laravel', 'rails', 'nextjs', 'nuxt'
    ],
    'databases': [
        'sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch',
        'dynamodb', 'firebase', 'sqlite', 'oracle', 'cassandra'
    ],
    'cloud_devops': [
        'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'gitlab ci',
        'github actions', 'terraform', 'ansible', 'puppet', 'chef'
    ],
    'data_ai': [
        'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'keras',
        'scikit-learn', 'pandas', 'numpy', 'jupyter', 'tableau', 'power bi',
        'nlp', 'computer vision', 'data science', 'big data', 'spark'
    ],
    'mobile': [
        'android', 'ios', 'flutter', 'react native', 'xamarin', 'ionic',
        'cordova', 'phonegap'
    ],
    'tools': [
        'git', 'github', 'gitlab', 'bitbucket', 'jira', 'confluence', 'slack',
        'trello', 'asana', 'notion', 'figma', 'sketch', 'adobe xd'
    ]
}

SOFT_SKILLS = [
    'communication', 'leadership', 'teamwork', 'problem solving', 'critical thinking',
    'creativity', 'adaptability', 'time management', 'project management', 'negotiation',
    'presentation', 'mentoring', 'collaboration', 'decision making', 'analytical'
]


def parse_cv_content(text: str) -> Dict[str, Any]:
    """
    Parse CV text into structured data.
    
    Returns:
        Dictionary with skills, experience, and education
    """
    if not text or not text.strip():
        return {'skills': [], 'experience': [], 'education': []}
    
    # Extract sections
    sections = extract_sections(text)
    
    # Parse each section
    skills = extract_skills(text, sections.get('skills', ''))
    experience = extract_experience(text, sections.get('experience', ''))
    education = extract_education(text, sections.get('education', ''))
    
    return {
        'skills': [s.__dict__ for s in skills],
        'experience': [e.__dict__ for e in experience],
        'education': [e.__dict__ for e in education],
        'raw_text': text[:2000]  # First 2000 chars for context
    }


def extract_sections(text: str) -> Dict[str, str]:
    """
    Extract major CV sections using common headers.
    """
    sections = {}
    text_lower = text.lower()
    
    # Common section headers
    section_patterns = {
        'skills': r'(?:skills|competencies|technologies|technical skills|core competencies)',
        'experience': r'(?:experience|work experience|professional experience|employment|career history)',
        'education': r'(?:education|academic background|qualifications|academic history|degrees)',
        'projects': r'(?:projects|personal projects|side projects)',
        'summary': r'(?:summary|professional summary|objective|profile|about)'
    }
    
    # Find section positions
    section_positions = {}
    for section_name, pattern in section_patterns.items():
        matches = list(re.finditer(pattern, text_lower, re.IGNORECASE))
        if matches:
            section_positions[section_name] = matches[0].start()
    
    # Sort by position
    sorted_sections = sorted(section_positions.items(), key=lambda x: x[1])
    
    # Extract text between sections
    for i, (section_name, start_pos) in enumerate(sorted_sections):
        if i + 1 < len(sorted_sections):
            end_pos = sorted_sections[i + 1][1]
        else:
            end_pos = len(text)
        sections[section_name] = text[start_pos:end_pos].strip()
    
    return sections


def extract_skills(full_text: str, skills_section: str) -> List[Skill]:
    """Extract skills from CV text."""
    skills = []
    found_skills = set()
    
    # Search in dedicated skills section first
    search_text = (skills_section + " " + full_text).lower()
    
    # Extract technical skills
    for category, skill_list in TECHNICAL_SKILLS.items():
        for skill in skill_list:
            # Match whole words only
            pattern = r'\b' + re.escape(skill.lower()) + r'\b'
            if re.search(pattern, search_text):
                if skill not in found_skills:
                    found_skills.add(skill)
                    skills.append(Skill(
                        name=skill,
                        category='technical',
                        confidence=0.9 if skills_section else 0.7
                    ))
    
    # Extract soft skills
    for skill in SOFT_SKILLS:
        pattern = r'\b' + re.escape(skill.lower()) + r'\b'
        if re.search(pattern, search_text):
            if skill not in found_skills:
                found_skills.add(skill)
                skills.append(Skill(
                    name=skill,
                    category='soft',
                    confidence=0.8
                ))
    
    # Look for bullet points in skills section
    if skills_section:
        bullet_skills = re.findall(r'[•\-\*]\s*([^\n]+)', skills_section)
        for bullet in bullet_skills:
            bullet_clean = bullet.strip().lower()
            if len(bullet_clean) > 2 and len(bullet_clean) < 50:
                if bullet_clean not in found_skills:
                    found_skills.add(bullet_clean)
                    skills.append(Skill(
                        name=bullet.strip(),
                        category='technical',
                        confidence=0.75
                    ))
    
    return skills


def extract_experience(text: str, experience_section: str) -> List[Experience]:
    """Extract work experience entries."""
    experiences = []
    
    search_text = experience_section if experience_section else text
    
    # Date patterns
    date_patterns = [
        r'(\d{1,2}/\d{4})\s*-\s*(\d{1,2}/\d{4}|present|current|now)',
        r'(\d{4})\s*-\s*(\d{4}|present|current|now)',
        r'(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{4}\s*-\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(\d{4}|present)',
    ]
    
    # Split by common job delimiters
    job_entries = re.split(r'\n(?=[A-Z][a-z]+.*(?:\d{4}|present))', search_text)
    
    for entry in job_entries[:10]:  # Limit to 10 entries
        entry = entry.strip()
        if len(entry) < 20:
            continue
        
        # Try to extract dates
        start_date = None
        end_date = None
        is_current = False
        
        for pattern in date_patterns:
            match = re.search(pattern, entry, re.IGNORECASE)
            if match:
                start_date = match.group(1)
                end_raw = match.group(2).lower()
                if end_raw in ['present', 'current', 'now']:
                    is_current = True
                    end_date = None
                else:
                    end_date = match.group(2)
                break
        
        # Extract title and company
        lines = entry.split('\n')
        title = lines[0][:100] if lines else "Unknown"
        company = "Unknown"
        location = None
        
        # Try to find company name
        for line in lines[1:3]:
            # Common patterns: "Company Name - Location" or "at Company Name"
            company_match = re.search(r'(?:at|@|with)\s+([A-Z][\w\s&]+)', line)
            if company_match:
                company = company_match.group(1).strip()
                break
            elif '|' in line or '-' in line or ',' in line:
                parts = re.split(r'[\|,\-]', line)
                if len(parts) >= 2:
                    company = parts[0].strip()
                    location = parts[1].strip()
                    break
        
        # Description is the rest
        description = '\n'.join([l for l in lines[1:] if l.strip() and l.strip() not in [company, location]])
        
        if title and title != "Unknown":
            experiences.append(Experience(
                title=title,
                company=company,
                location=location,
                start_date=start_date,
                end_date=end_date,
                is_current=is_current,
                description=description[:500]  # Limit description
            ))
    
    return experiences


def extract_education(text: str, education_section: str) -> List[Education]:
    """Extract education entries."""
    education_list = []
    
    search_text = education_section if education_section else text
    
    # Degree patterns
    degree_patterns = [
        r'\b(bachelor|master|phd|doctorate|associate|diploma|certificate|degree)\s*(?:of|in)?\s*([^\n,]+)',
        r'\b(b\.?s\.?c?|m\.?s\.?c?|ph\.?d|m\.?b\.?a|b\.?a|m\.?a)\b',
    ]
    
    # Split by institutions
    entries = re.split(r'\n(?=[A-Z][a-zA-Z\s&]+University|[A-Z][a-zA-Z\s&]+College|[A-Z][a-zA-Z\s&]+Institute)', search_text)
    
    for entry in entries[:5]:  # Limit to 5 entries
        entry = entry.strip()
        if len(entry) < 10:
            continue
        
        lines = entry.split('\n')
        institution = lines[0][:150] if lines else "Unknown"
        degree = "Unknown"
        field_of_study = None
        
        # Extract degree
        for pattern in degree_patterns:
            match = re.search(pattern, entry, re.IGNORECASE)
            if match:
                degree = match.group(0)
                if len(match.groups()) > 1 and match.group(2):
                    field_of_study = match.group(2).strip()
                break
        
        # Extract years
        year_match = re.search(r'(\d{4})\s*-\s*(\d{4}|present)', entry, re.IGNORECASE)
        start_year = None
        end_year = None
        
        if year_match:
            try:
                start_year = int(year_match.group(1))
                end_str = year_match.group(2).lower()
                if end_str != 'present':
                    end_year = int(end_str)
            except:
                pass
        else:
            # Look for single year (graduation)
            single_year = re.search(r'\b(20\d{2}|19\d{2})\b', entry)
            if single_year:
                try:
                    end_year = int(single_year.group(1))
                except:
                    pass
        
        description = '\n'.join(lines[1:])[:300] if len(lines) > 1 else None
        
        education_list.append(Education(
            degree=degree,
            institution=institution,
            field_of_study=field_of_study,
            start_year=start_year,
            end_year=end_year,
            description=description
        ))
    
    return education_list
